(function (global) {
  'use strict';

  const Data = global.RourkelaTransitData;
  const Router = global.RourkelaRouter;
  if (!Data || !Router) return;

  const TILE_PROVIDERS = {
    google: {
      url: 'https://mt{s}.google.com/vt/lyrs=m&hl=en&x={x}&y={y}&z={z}',
      options: { subdomains: ['0', '1', '2', '3'], attribution: 'Map data &copy; Google', maxZoom: 20 }
    },
    esri: {
      url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',
      options: { attribution: 'Tiles &copy; Esri', maxZoom: 19 }
    },
    osm: {
      url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
      options: { attribution: '&copy; OpenStreetMap contributors', maxZoom: 19, crossOrigin: true }
    }
  };

  const state = {
    afterDark: false,
    avoidPotholes: false,
    showPotholes: true,
    showNetwork: false,
    activeTab: 'route',
    communityFilter: 'All',
    crowdMode: 'route',
    fromHubId: 'station',
    toHubId: 'nit-gate',
    selectedOptionKey: 'cheapest',
    quotedAmount: 180,
    activePlan: null,
    mapPickMode: null, // null | 'hub' | 'hazard'
    hubMarkers: {},
    hazardMarkers: {},
    activeComplaintHazard: null,
    isSpeaking: false,
    sheetMode: 'half',
    dropdownFocus: { pickup: -1, drop: -1 }
  };

  let map = null;
  let baseTileLayer = null;
  let currentTileProviderKey = 'google';
  let tileErrorCount = 0;
  let networkLayerGroup = null;
  let activeRouteGroup = null;
  let hubLayerGroup = null;
  let hazardLayerGroup = null;
  let toastTimer = null;

  const $ = (id) => document.getElementById(id);

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function refreshIcons() {
    if (global.lucide && typeof global.lucide.createIcons === 'function') {
      try {
        global.lucide.createIcons();
      } catch {
        // Guard against slow CDN icon hydration issues
      }
    }
  }

  function showToast(message) {
    const banner = $('toast-banner');
    const msgEl = $('toast-message');
    if (!banner || !msgEl) return;

    msgEl.textContent = message;
    banner.classList.remove('hidden');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => banner.classList.add('hidden'), 3200);
  }

  function getSafetyLabel(hub) {
    if (hub.nightSafety === 'well-lit') return `Well-Lit (${hub.lightingScore}/5)`;
    if (hub.nightSafety === 'moderate') return `Moderate (${hub.lightingScore}/5)`;
    return `Isolated (${hub.lightingScore}/5)`;
  }

  function getTierClass(tier) {
    if (tier === 'Verified Local') return 'tier-local';
    if (tier === 'Campus Scout') return 'tier-scout';
    return 'tier-new';
  }

  function getTierBadgeHtml(tier) {
    const t = tier || 'New Commuter';
    const cls = getTierClass(t);
    const icon = t === 'Verified Local' ? 'shield-check' : (t === 'Campus Scout' ? 'award' : 'shield');
    return `<span class="trust-badge ${cls}"><i data-lucide="${icon}" class="icon-11"></i>${esc(t)}</span>`;
  }

  function getSeverityClass(sev) {
    if (sev === 'Deep Pothole') return 'sev-deep';
    if (sev === 'Waterlogging') return 'sev-water';
    if (sev === 'No Streetlight') return 'sev-dark';
    return 'sev-bumpy';
  }

  function getSeverityShort(sev) {
    if (sev === 'Deep Pothole') return 'P';
    if (sev === 'Waterlogging') return 'W';
    if (sev === 'No Streetlight') return 'D';
    return 'B';
  }

  function getComfortClass(tier) {
    if (tier === 'smooth') return 'comfort-smooth';
    if (tier === 'rough') return 'comfort-rough';
    if (tier === 'waterlog') return 'comfort-waterlog';
    return 'comfort-bumpy';
  }

  /* -------------------------------------------------------------------------- */
  /* Street Geometry & Google Maps Directions Helpers                           */
  /* -------------------------------------------------------------------------- */
  function buildCustomCurve(hFrom, hTo) {
    const lat1 = hFrom.lat;
    const lng1 = hFrom.lng;
    const lat2 = hTo.lat;
    const lng2 = hTo.lng;
    const midLat = (lat1 + lat2) / 2;
    const midLng = (lng1 + lng2) / 2;
    const dLat = lat2 - lat1;
    const dLng = lng2 - lng1;
    const norm = Math.hypot(dLat, dLng) || 1;
    const offset = Math.min(0.0045, norm * 0.14);
    const ctrlLat = midLat + (-dLng / norm) * offset;
    const ctrlLng = midLng + (dLat / norm) * offset;

    const pts = [];
    const steps = 12;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const u = 1 - t;
      pts.push([
        u * u * lat1 + 2 * u * t * ctrlLat + t * t * lat2,
        u * u * lng1 + 2 * u * t * ctrlLng + t * t * lng2
      ]);
    }
    return pts;
  }

  function buildEdgePath(leg, hFrom, hTo) {
    if (Array.isArray(leg.waypoints) && leg.waypoints.length >= 2) {
      const pts = [[hFrom.lat, hFrom.lng]];
      for (const wp of leg.waypoints) {
        const last = pts[pts.length - 1];
        if (Math.abs(wp[0] - last[0]) > 0.00002 || Math.abs(wp[1] - last[1]) > 0.00002) {
          pts.push([wp[0], wp[1]]);
        }
      }
      const end = pts[pts.length - 1];
      if (Math.abs(hTo.lat - end[0]) > 0.00002 || Math.abs(hTo.lng - end[1]) > 0.00002) {
        pts.push([hTo.lat, hTo.lng]);
      }
      return pts;
    }
    return buildCustomCurve(hFrom, hTo);
  }

  function buildGoogleMapsDirectionsUrl(route, hubMap, fromHub, toHub) {
    const start = fromHub || (route && hubMap[route.legs[0].from]);
    const end = toHub || (route && hubMap[route.legs[route.legs.length - 1].to]);
    if (!start || !end) return 'https://www.google.com/maps/@22.2485,84.8685,13z';

    const params = [
      'api=1',
      `origin=${encodeURIComponent(`${start.lat},${start.lng}`)}`,
      `destination=${encodeURIComponent(`${end.lat},${end.lng}`)}`,
      'travelmode=driving'
    ];
    if (route && route.legs && route.legs.length > 1) {
      const stopCoords = route.legs
        .slice(0, -1)
        .map((l) => hubMap[l.to])
        .filter(Boolean)
        .map((h) => `${h.lat},${h.lng}`);
      if (stopCoords.length) {
        params.push(`waypoints=${encodeURIComponent(stopCoords.join('|'))}`);
      }
    }
    return `https://www.google.com/maps/dir/?${params.join('&')}`;
  }

  function snapCustomRouteToStreets(corridorId, fromHub, toHub) {
    if (!corridorId || !fromHub || !toHub || typeof XMLHttpRequest === 'undefined') return;
    try {
      const xhr = new XMLHttpRequest();
      const url = `https://router.project-osrm.org/route/v1/driving/${fromHub.lng},${fromHub.lat};${toHub.lng},${toHub.lat}?overview=full&geometries=geojson`;
      xhr.open('GET', url, true);
      xhr.timeout = 4000;
      xhr.onload = () => {
        if (xhr.status !== 200) return;
        try {
          const res = JSON.parse(xhr.responseText);
          const coords = res && res.routes && res.routes[0] && res.routes[0].geometry && res.routes[0].geometry.coordinates;
          if (!Array.isArray(coords) || coords.length < 2) return;
          const pts = coords.map((c) => [Number(c[1].toFixed(5)), Number(c[0].toFixed(5))]);
          if (Data.updateCustomEdgeWaypoints(corridorId, pts)) {
            recomputeAndRender();
          }
        } catch {
          // Ignore invalid OSRM JSON
        }
      };
      xhr.send();
    } catch {
      // Keep fallback curve if offline
    }
  }

  /* -------------------------------------------------------------------------- */
  /* Leaflet Map & Tile Setup                                                   */
  /* -------------------------------------------------------------------------- */
  function setTileProvider(providerKey) {
    if (!map || !global.L) return;
    const cfg = TILE_PROVIDERS[providerKey] || TILE_PROVIDERS.esri;
    currentTileProviderKey = providerKey;
    tileErrorCount = 0;

    if (baseTileLayer && map.hasLayer(baseTileLayer)) {
      map.removeLayer(baseTileLayer);
    }

    baseTileLayer = global.L.tileLayer(cfg.url, cfg.options);
    baseTileLayer.on('tileerror', () => {
      tileErrorCount += 1;
      if (tileErrorCount === 4) {
        const nextMap = { google: 'esri', esri: 'osm', osm: 'google' };
        setTileProvider(nextMap[currentTileProviderKey] || 'esri');
      }
    });
    baseTileLayer.addTo(map);
    syncMapTileTheme();
  }

  function syncMapTileTheme() {
    if (!map) return;
    const pane = map.getPane('tilePane');
    if (pane) pane.classList.toggle('css-dark-tiles', state.afterDark);
  }

  function initMap() {
    if (!global.L || !$('map')) return;

    map = global.L.map('map', {
      center: [22.2485, 84.8685],
      zoom: 13,
      zoomControl: false
    });

    global.L.control.zoom({ position: 'bottomright' }).addTo(map);
    setTileProvider(currentTileProviderKey);

    networkLayerGroup = global.L.layerGroup().addTo(map);
    activeRouteGroup = global.L.layerGroup().addTo(map);
    hazardLayerGroup = global.L.layerGroup().addTo(map);
    hubLayerGroup = global.L.layerGroup().addTo(map);

    map.on('click', handleMapClick);
    global.addEventListener('resize', () => map && map.invalidateSize());
    setTimeout(() => map && map.invalidateSize(), 150);
  }

  /* -------------------------------------------------------------------------- */
  /* Hub & Hazard Popups + Map Markers                                          */
  /* -------------------------------------------------------------------------- */
  function factorBarHtml(label, value) {
    const score = Math.max(1, Math.min(5, Number(value) || 3));
    const cls = score >= 4 ? '' : (score === 3 ? 'mid' : 'low');
    return `
      <div class="factor-bar-item">
        <div class="factor-label-row">
          <span>${esc(label)}</span>
          <span class="mono">${score}/5</span>
        </div>
        <div class="factor-track"><div class="factor-fill ${cls}" style="width: ${score * 20}%;"></div></div>
      </div>`;
  }

  function buildHubPopupHtml(hub) {
    const sb = hub.safetyBreakdown || { lighting: 3, crowd: 3, shops: 3, autoAvail: 3 };
    return `
      <div class="hub-popup">
        <div class="hub-popup-title">${esc(hub.name)}</div>
        <div class="hub-popup-local">${esc(hub.localName)} &middot; ${esc(hub.odiaName)}</div>
        <span class="hub-popup-safety safety-${esc(hub.nightSafety)}">${esc(getSafetyLabel(hub))}</span>
        <div class="popup-4factor-grid">
          ${factorBarHtml('Lighting', sb.lighting)}
          ${factorBarHtml('Crowd', sb.crowd)}
          ${factorBarHtml('Shops', sb.shops)}
          ${factorBarHtml('Autos', sb.autoAvail)}
        </div>
        <div class="popup-auditor-meta">
          Audited ${esc(hub.lastAuditAgo || 'recently')} by <strong>${esc(hub.lastAuditor || 'Local Scout')}</strong>
          ${getTierBadgeHtml(hub.lastAuditTier || 'Verified Local')}
        </div>
        <div class="hub-popup-note">${esc(hub.standNote)}</div>
        <div class="hub-popup-actions">
          <button type="button" class="popup-action-btn pickup" data-hub-action="pickup" data-hub-id="${esc(hub.id)}">Set Pickup</button>
          <button type="button" class="popup-action-btn drop" data-hub-action="drop" data-hub-id="${esc(hub.id)}">Set Drop</button>
        </div>
        <button type="button" class="popup-audit-trigger" data-audit-hub="${esc(hub.id)}">Submit Quick Safety Audit</button>
      </div>`;
  }

  function buildHazardPopupHtml(hz) {
    const votes = Data.getUserHazardVotes();
    const voted = votes[hz.id] === 'confirmed';
    const canComplaint = (hz.confirmations || 0) >= 3;
    return `
      <div class="hub-popup">
        <div class="hub-popup-title">${esc(hz.title)}</div>
        <div class="hub-popup-local">${esc(hz.severity)} &middot; ${hz.lat.toFixed(4)}, ${hz.lng.toFixed(4)}</div>
        <div class="popup-auditor-meta">
          Posted ${esc(hz.relativeTime || 'recently')} by <strong>${esc(hz.authorName)}</strong>
          ${getTierBadgeHtml(hz.authorTier)}
        </div>
        <div class="hub-popup-note">${esc(hz.note)}</div>
        <div class="hub-popup-actions">
          <button type="button" class="popup-action-btn pickup" data-hazard-action="confirm" data-hazard-id="${esc(hz.id)}" ${voted ? 'disabled' : ''}>
            ${voted ? 'Confirmed' : 'Still There'} (${hz.confirmations || 1})
          </button>
          <button type="button" class="popup-action-btn drop" data-hazard-action="fixed" data-hazard-id="${esc(hz.id)}">Mark Fixed</button>
        </div>
        ${canComplaint ? `<button type="button" class="popup-complaint-btn" data-hazard-complaint="${esc(hz.id)}">Generate RMC / PWD Complaint</button>` : ''}
      </div>`;
  }

  function renderHubMarkers() {
    if (!map || !hubLayerGroup || !global.L) return;
    hubLayerGroup.clearLayers();
    state.hubMarkers = {};

    for (const hub of Data.getHubs()) {
      const cls = [
        'hub-marker-pin',
        `safety-${hub.nightSafety}`,
        hub.isCustom ? 'is-custom' : ''
      ].filter(Boolean).join(' ');

      const icon = global.L.divIcon({
        className: 'custom-div-icon',
        html: `<div class="${cls}"></div>`,
        iconSize: [14, 14],
        iconAnchor: [7, 7]
      });

      const marker = global.L.marker([hub.lat, hub.lng], { icon })
        .bindTooltip(hub.shortName || hub.name, { direction: 'top', offset: [0, -8] })
        .bindPopup(buildHubPopupHtml(hub), { maxWidth: 300 });

      marker.on('popupopen', () => refreshIcons());
      marker.addTo(hubLayerGroup);
      state.hubMarkers[hub.id] = marker;
    }
  }

  function renderHazardMarkers() {
    if (!map || !hazardLayerGroup || !global.L) return;
    hazardLayerGroup.clearLayers();
    state.hazardMarkers = {};
    if (!state.showPotholes) return;

    for (const hz of Data.getActiveHazards()) {
      const icon = global.L.divIcon({
        className: 'custom-div-icon',
        html: `<div class="hazard-map-pin ${getSeverityClass(hz.severity)}">${getSeverityShort(hz.severity)}</div>`,
        iconSize: [21, 21],
        iconAnchor: [10, 10]
      });

      const marker = global.L.marker([hz.lat, hz.lng], { icon })
        .bindPopup(buildHazardPopupHtml(hz), { maxWidth: 300 });

      marker.on('popupopen', () => refreshIcons());
      marker.addTo(hazardLayerGroup);
      state.hazardMarkers[hz.id] = marker;
    }
  }

  function renderNetworkOverlay() {
    if (!map || !networkLayerGroup || !global.L) return;
    networkLayerGroup.clearLayers();
    if (!state.showNetwork) return;

    const hubMap = Data.getHubMap();
    const edges = Data.getEdges();
    const drawnPairs = new Set();

    for (const edge of edges) {
      const pairKey = [edge.from, edge.to].sort().join('::') + '::' + edge.vehicle;
      if (drawnPairs.has(pairKey)) continue;
      drawnPairs.add(pairKey);

      const hFrom = hubMap[edge.from];
      const hTo = hubMap[edge.to];
      if (!hFrom || !hTo) continue;

      const blockedAtNight = state.afterDark && !edge.nightAvailable;
      global.L.polyline(buildEdgePath(edge, hFrom, hTo), {
        color: edge.vehicle === 'E-Rickshaw' ? '#0D9488' : '#374151',
        weight: 2.2,
        opacity: blockedAtNight ? 0.08 : (state.afterDark ? 0.34 : 0.22),
        dashArray: edge.vehicle === 'E-Rickshaw' ? '4, 6' : null,
        interactive: false
      }).addTo(networkLayerGroup);
    }
  }

  function getSelectedRouteObject() {
    if (!state.activePlan) return null;
    if (state.selectedOptionKey === 'fastest' && state.activePlan.fastest) {
      return state.activePlan.fastest;
    }
    return state.activePlan.cheapest || state.activePlan.fastest || null;
  }

  function renderActiveRouteOnMap() {
    if (!map || !activeRouteGroup || !global.L) return;
    activeRouteGroup.clearLayers();

    const hubMap = Data.getHubMap();
    const fromHub = hubMap[state.fromHubId];
    const toHub = hubMap[state.toHubId];
    if (!fromHub || !toHub) return;

    const route = getSelectedRouteObject();
    const boundsPoints = [];
    const fullPolylinePts = [];

    if (route && route.legs.length > 0) {
      route.legs.forEach((leg, idx) => {
        const hA = hubMap[leg.from];
        const hB = hubMap[leg.to];
        if (!hA || !hB) return;

        const isToto = leg.vehicle === 'E-Rickshaw';
        const pts = buildEdgePath(leg, hA, hB);
        pts.forEach((pt) => {
          boundsPoints.push(pt);
          fullPolylinePts.push(pt);
        });

        // White halo casing for street-contrast against Google Maps tiles
        global.L.polyline(pts, {
          color: state.afterDark ? '#0F1115' : '#FFFFFF',
          weight: 9,
          opacity: state.afterDark ? 0.72 : 0.92,
          lineCap: 'round',
          lineJoin: 'round',
          interactive: false
        }).addTo(activeRouteGroup);

        // Dark charcoal or teal street-hugging casing
        global.L.polyline(pts, {
          color: isToto ? '#0F766E' : '#121212',
          weight: 5.5,
          opacity: 0.96,
          lineCap: 'round',
          lineJoin: 'round'
        })
          .bindTooltip(`${leg.vehicle} &middot; ₹${leg.fare} &middot; ${leg.minutes} min`, { sticky: true })
          .addTo(activeRouteGroup);

        // Animated flow dash overlay
        global.L.polyline(pts, {
          color: isToto ? '#2DD4BF' : '#F9C935',
          weight: 2.6,
          opacity: 1,
          dashArray: '8, 10',
          lineCap: 'round',
          className: 'route-flow-animated',
          interactive: false
        }).addTo(activeRouteGroup);

        // Transfer chowk badge
        if (idx > 0) {
          global.L.marker([hA.lat, hA.lng], {
            icon: global.L.divIcon({
              className: 'custom-div-icon',
              html: `<div class="transfer-node-pin" title="Changeover at ${esc(hA.name)}">${idx}</div>`,
              iconSize: [26, 26],
              iconAnchor: [13, 13]
            }),
            zIndexOffset: 750
          })
            .bindTooltip(`Transfer here: ${hA.name}`, { direction: 'top', offset: [0, -14] })
            .addTo(activeRouteGroup);
        }
      });

      // Floating ETA & fare pill on route midpoint
      if (fullPolylinePts.length > 0) {
        const midPt = fullPolylinePts[Math.floor(fullPolylinePts.length / 2)];
        global.L.marker(midPt, {
          icon: global.L.divIcon({
            className: 'custom-div-icon',
            html: `<div class="route-eta-pill"><span class="route-eta-dot"></span><span>₹${route.totalFare} &middot; ${route.totalMinutes}m</span></div>`,
            iconSize: [108, 28],
            iconAnchor: [54, 14]
          }),
          zIndexOffset: 820,
          interactive: false
        }).addTo(activeRouteGroup);
      }
    } else {
      const fallbackPts = buildCustomCurve(fromHub, toHub);
      fallbackPts.forEach((pt) => boundsPoints.push(pt));
      global.L.polyline(fallbackPts, {
        color: '#DC2626',
        weight: 4,
        dashArray: '8, 10',
        opacity: 0.85
      }).addTo(activeRouteGroup);
    }

    // Zomato-style floating PICKUP and DROP label pills
    global.L.marker([fromHub.lat, fromHub.lng], {
      icon: global.L.divIcon({
        className: 'custom-div-icon',
        html: `<div class="zomato-pin-card is-pickup"><span class="pin-dot"></span><span>${esc(fromHub.shortName || fromHub.name)}</span></div>`,
        iconSize: [136, 30],
        iconAnchor: [68, 36]
      }),
      zIndexOffset: 900
    })
      .bindPopup(buildHubPopupHtml(fromHub), { maxWidth: 300 })
      .addTo(activeRouteGroup);

    global.L.marker([toHub.lat, toHub.lng], {
      icon: global.L.divIcon({
        className: 'custom-div-icon',
        html: `<div class="zomato-pin-card is-drop"><span class="pin-dot"></span><span>${esc(toHub.shortName || toHub.name)}</span></div>`,
        iconSize: [136, 30],
        iconAnchor: [68, 36]
      }),
      zIndexOffset: 900
    })
      .bindPopup(buildHubPopupHtml(toHub), { maxWidth: 300 })
      .addTo(activeRouteGroup);

    const desktopOffset = global.innerWidth > 768;
    map.fitBounds(global.L.latLngBounds(boundsPoints.length ? boundsPoints : [[fromHub.lat, fromHub.lng], [toHub.lat, toHub.lng]]), {
      paddingTopLeft: desktopOffset ? [460, 84] : [36, 86],
      paddingBottomRight: desktopOffset ? [54, 70] : [36, 260],
      maxZoom: 15,
      animate: true
    });
  }

  /* -------------------------------------------------------------------------- */
  /* Top Floating Controls, Profile Pill & Stats                                */
  /* -------------------------------------------------------------------------- */
  function syncToggleButtons() {
    document.body.classList.toggle('theme-night', state.afterDark);

    const nightBtn = $('night-mode-toggle');
    const nightState = $('night-mode-state');
    if (nightBtn) nightBtn.setAttribute('aria-pressed', String(state.afterDark));
    if (nightState) nightState.textContent = state.afterDark ? 'ON' : 'OFF';

    const mobNight = $('mobile-night-toggle');
    if (mobNight) mobNight.setAttribute('aria-pressed', String(state.afterDark));

    const avoidBtn = $('avoid-potholes-toggle');
    const avoidState = $('avoid-potholes-state');
    if (avoidBtn) avoidBtn.setAttribute('aria-pressed', String(state.avoidPotholes));
    if (avoidState) avoidState.textContent = state.avoidPotholes ? 'ON' : 'OFF';

    const hazLayerBtn = $('potholes-layer-toggle');
    if (hazLayerBtn) hazLayerBtn.setAttribute('aria-pressed', String(state.showPotholes));

    const netCheck = $('network-layer-checkbox');
    if (netCheck) netCheck.checked = state.showNetwork;

    syncMapTileTheme();
  }

  function renderProfilePill() {
    const profile = Data.getUserProfile();
    const nameEl = $('profile-pill-name');
    const badgeEl = $('profile-pill-badge');
    const iconEl = $('profile-pill-icon');

    if (nameEl) nameEl.textContent = profile.name.split(' ')[0] || 'Guest';
    if (badgeEl) {
      badgeEl.classList.remove('is-verified', 'is-scout');
      if (profile.tier === 'Verified Local') {
        badgeEl.textContent = 'Verified';
        badgeEl.classList.add('is-verified');
      } else if (profile.tier === 'Campus Scout') {
        badgeEl.textContent = 'Scout';
        badgeEl.classList.add('is-scout');
      } else {
        badgeEl.textContent = 'New';
      }
    }
    if (iconEl) {
      iconEl.setAttribute('data-lucide', Data.isTierVerified(profile.tier) ? 'shield-check' : 'shield');
      refreshIcons();
    }
  }

  function updateNetworkStats() {
    const hubs = Data.getHubs();
    const edges = Data.getEdges();
    const hazards = Data.getActiveHazards();

    const statsEl = $('stats-counter-text');
    if (statsEl) statsEl.textContent = `${hubs.length} HUBS`;

    const summaryEl = $('crowd-footer-summary');
    if (summaryEl) {
      summaryEl.innerHTML = `<span class="mono">${hubs.length}</span> junctions &middot; <span class="mono">${Math.round(edges.length / 2)}</span> corridors &middot; <span class="mono">${hazards.length}</span> active hazards saved locally.`;
    }
  }

  /* -------------------------------------------------------------------------- */
  /* Dropdown Selectors & Comboboxes                                            */
  /* -------------------------------------------------------------------------- */
  function syncSelectElements() {
    const hubs = Data.getHubs();
    const buildOpts = (selectedId) =>
      hubs.map((h) => `<option value="${esc(h.id)}" ${h.id === selectedId ? 'selected' : ''}>${esc(h.name)}</option>`).join('');

    const selectSpecs = [
      ['audit-from-select', state.fromHubId],
      ['audit-to-select', state.toHubId],
      ['crowd-from-hub', state.fromHubId],
      ['crowd-to-hub', state.toHubId],
      ['post-hub-select', state.fromHubId],
      ['split-from-select', state.fromHubId],
      ['split-to-select', state.toHubId],
      ['profile-home-select', Data.getUserProfile().homeChowk]
    ];

    for (const [elId, chosenId] of selectSpecs) {
      const el = $(elId);
      if (!el) continue;
      const prev = el.value;
      el.innerHTML = buildOpts(prev && hubs.some((h) => h.id === prev) ? prev : chosenId);
    }

    const auditFrom = $('audit-from-select');
    const auditTo = $('audit-to-select');
    if (auditFrom) auditFrom.value = state.fromHubId;
    if (auditTo) auditTo.value = state.toHubId;
  }

  function syncHubInputs() {
    const hubMap = Data.getHubMap();
    const fromHub = hubMap[state.fromHubId];
    const toHub = hubMap[state.toHubId];

    const pInput = $('pickup-search-input');
    const pMeta = $('pickup-meta-line');
    const dInput = $('drop-search-input');
    const dMeta = $('drop-meta-line');

    if (pInput && fromHub) pInput.value = fromHub.name;
    if (pMeta && fromHub) pMeta.textContent = `${fromHub.localName} / ${fromHub.odiaName}`;
    if (dInput && toHub) dInput.value = toHub.name;
    if (dMeta && toHub) dMeta.textContent = `${toHub.localName} / ${toHub.odiaName}`;

    const mobFrom = $('mobile-from-label');
    const mobTo = $('mobile-to-label');
    if (mobFrom && fromHub) mobFrom.textContent = fromHub.shortName || fromHub.name;
    if (mobTo && toHub) mobTo.textContent = toHub.shortName || toHub.name;

    const auditFrom = $('audit-from-select');
    const auditTo = $('audit-to-select');
    if (auditFrom) auditFrom.value = state.fromHubId;
    if (auditTo) auditTo.value = state.toHubId;

    document.querySelectorAll('.demo-chip').forEach((chip) => {
      const match = chip.dataset.from === state.fromHubId && chip.dataset.to === state.toHubId;
      chip.classList.toggle('active', match);
    });
  }

  function renderHubDropdown(kind, query) {
    const listEl = $(kind === 'pickup' ? 'pickup-dropdown' : 'drop-dropdown');
    const inputEl = $(kind === 'pickup' ? 'pickup-search-input' : 'drop-search-input');
    if (!listEl || !inputEl) return;

    const q = String(query || '').trim().toLowerCase();
    const activeId = kind === 'pickup' ? state.fromHubId : state.toHubId;
    const hubs = Data.getHubs().filter((h) => {
      if (!q) return true;
      return `${h.name} ${h.localName} ${h.odiaName} ${h.hindiName}`.toLowerCase().includes(q);
    });

    listEl.innerHTML = hubs.length
      ? hubs
          .map((h, i) => `
            <li class="hub-dropdown-item ${h.id === activeId ? 'selected' : ''} ${state.dropdownFocus[kind] === i ? 'focused' : ''}" data-hub-id="${esc(h.id)}" role="option">
              <div class="hub-dd-main">
                <div class="hub-dd-name">${esc(h.name)}</div>
                <div class="hub-dd-sub">${esc(h.localName)} &middot; ${esc(h.odiaName)}</div>
              </div>
              <span class="hub-dd-safety safety-${esc(h.nightSafety)}">${h.lightingScore}/5</span>
            </li>`)
          .join('')
      : '<li class="hub-dd-empty">No matching Rourkela chowk found</li>';

    listEl.classList.remove('hidden');
    inputEl.setAttribute('aria-expanded', 'true');
  }

  function closeAllDropdowns() {
    ['pickup', 'drop'].forEach((k) => {
      const listEl = $(k === 'pickup' ? 'pickup-dropdown' : 'drop-dropdown');
      const inputEl = $(k === 'pickup' ? 'pickup-search-input' : 'drop-search-input');
      if (listEl) listEl.classList.add('hidden');
      if (inputEl) inputEl.setAttribute('aria-expanded', 'false');
      state.dropdownFocus[k] = -1;
    });
  }

  /* -------------------------------------------------------------------------- */
  /* Tab 1: Disruption Banner, Route Cards & Step-by-Step Timeline              */
  /* -------------------------------------------------------------------------- */
  function renderDisruptionBanner() {
    const slot = $('disruption-banner-slot');
    if (!slot) return;

    const active = Data.getActiveDisruptions();
    if (!active.length) {
      slot.classList.add('hidden');
      slot.innerHTML = '';
      return;
    }

    const alert = active[0];
    slot.classList.remove('hidden');
    slot.innerHTML = `
      <div class="disruption-bar">
        <div class="disruption-bar-left">
          <i data-lucide="triangle-alert" class="icon-16"></i>
          <div>
            <span class="disruption-bar-title">${esc(alert.title)}</span>
            <span>${esc(alert.detail)}</span>
            <div class="disruption-actions">
              <button type="button" class="disruption-link-btn" data-jump-post="${esc(alert.id)}">Show on Map</button>
            </div>
          </div>
        </div>
        <button type="button" class="disruption-dismiss-btn" data-dismiss-disruption="${esc(alert.id)}" aria-label="Dismiss alert">
          <i data-lucide="x" class="icon-14"></i>
        </button>
      </div>`;
    refreshIcons();
  }

  function renderRouteOptions() {
    const listEl = $('ride-options-list');
    const warnEl = $('night-warnings-stack');
    const distEl = $('route-distance-pill');
    if (!listEl || !state.activePlan) return;

    const plan = state.activePlan;
    const bench = plan.privateBenchmark;

    if (distEl) distEl.textContent = `${bench.roadKm} KM`;

    if (warnEl) {
      if (plan.nightWarnings.length) {
        warnEl.classList.remove('hidden');
        warnEl.innerHTML = plan.nightWarnings
          .map((w) => `
            <div class="night-alert-box severity-${esc(w.severity)}">
              <i data-lucide="${w.severity === 'smooth' ? 'circle-check' : 'triangle-alert'}" class="icon-16"></i>
              <div>
                <span class="night-alert-title">${esc(w.title)}</span>
                <span>${esc(w.detail)}</span>
              </div>
            </div>`)
          .join('');
      } else {
        warnEl.classList.add('hidden');
        warnEl.innerHTML = '';
      }
    }

    const cards = [];
    const buildOptionCard = (key, title, badgeText, badgeCls, iconName, routeObj, savings) => {
      const selected = state.selectedOptionKey === key;
      const hopsText = routeObj.transfers === 0 ? 'Direct (No transfer)' : `${routeObj.transfers} changeover${routeObj.transfers > 1 ? 's' : ''}`;
      const cb = routeObj.comfortBadge || { tier: 'smooth', label: 'Smooth Road' };

      const modeChips = [];
      if (routeObj.vehicleCounts['Shared Auto'] > 0) modeChips.push(`<span class="mode-chip-auto">${routeObj.vehicleCounts['Shared Auto']} Shared Auto</span>`);
      if (routeObj.vehicleCounts['E-Rickshaw'] > 0) modeChips.push(`<span class="mode-chip-toto">${routeObj.vehicleCounts['E-Rickshaw']} E-Rickshaw</span>`);

      return `
        <button type="button" class="ride-option-card ${selected ? 'selected' : ''}" data-option-key="${key}">
          <div class="ride-card-top">
            <div class="ride-card-left">
              <div class="vehicle-thumb"><i data-lucide="${iconName}" class="icon-22"></i></div>
              <div class="ride-card-info">
                <div class="ride-title-line">
                  <span class="ride-card-title">${esc(title)}</span>
                  <span class="ride-badge ${badgeCls}">${esc(badgeText)}</span>
                </div>
                <div class="ride-card-metrics">
                  <span class="mono">${routeObj.totalMinutes} min</span>
                  <span>&middot;</span>
                  <span>${esc(hopsText)}</span>
                  <span class="comfort-badge ${getComfortClass(cb.tier)}">${esc(cb.label)}</span>
                </div>
              </div>
            </div>
            <div class="ride-card-price-col">
              <span class="ride-fare-big mono">₹${routeObj.totalFare}</span>
              ${savings > 0 ? `<span class="ride-fare-strike">₹${bench.mid}</span>` : ''}
            </div>
          </div>
          <div class="ride-card-subline">
            <div class="mode-pills-inline">${modeChips.join('')}</div>
            <span class="mono">${routeObj.trustScore}% Trust</span>
          </div>
        </button>`;
    };

    if (plan.cheapest) {
      const badge = plan.cheapestSavings > 0 ? `SAVE ₹${plan.cheapestSavings}` : 'LOWEST FARE';
      cards.push(buildOptionCard('cheapest', 'Cheapest Shared Route', badge, 'badge-save', 'route', plan.cheapest, plan.cheapestSavings));
    }

    if (plan.fastest && !plan.sameBestRoute) {
      cards.push(buildOptionCard('fastest', 'Fastest Shared / Toto', 'FEWEST HOPS', 'badge-fastest', 'zap', plan.fastest, plan.fastestSavings));
    }

    if (!plan.cheapest && !plan.fastest) {
      cards.push(`
        <div class="empty-route-card">
          <strong>No active shared service after 8 PM</strong>
          Shared autos on this corridor shut down after evening cutoff. Check the Fair Private Auto rate below or add a late route.
        </div>`);
    }

    cards.push(`
      <div class="ride-option-card is-benchmark">
        <div class="ride-card-top">
          <div class="ride-card-left">
            <div class="vehicle-thumb"><i data-lucide="car" class="icon-22"></i></div>
            <div class="ride-card-info">
              <div class="ride-title-line">
                <span class="ride-card-title">Fair Private Auto</span>
                <span class="ride-badge badge-benchmark">${state.afterDark ? 'NIGHT +25%' : 'BENCHMARK'}</span>
              </div>
              <div class="ride-card-metrics">
                <span class="mono">${bench.minutes} min</span>
                <span>&middot;</span>
                <span>Door-to-door direct</span>
              </div>
            </div>
          </div>
          <div class="ride-card-price-col">
            <span class="ride-fare-big ride-fare-benchmark-range mono">₹${bench.min}–₹${bench.max}</span>
          </div>
        </div>
        <div class="benchmark-actions-row">
          <button type="button" class="mini-link-btn" id="jump-to-audit-btn">Check Quote Overcharge</button>
          <button type="button" class="mini-link-btn" id="open-driver-card-inline-btn">Driver Card</button>
        </div>
      </div>`);

    listEl.innerHTML = cards.join('');
    refreshIcons();
  }

  function renderTimeline() {
    const el = $('route-timeline-card');
    if (!el || !state.activePlan) return;

    const route = getSelectedRouteObject();
    const hubMap = Data.getHubMap();
    const confirmedIds = Data.getConfirmedEdgeIds();

    if (!route || !route.legs.length) {
      const directGmapsUrl = buildGoogleMapsDirectionsUrl(null, hubMap, hubMap[state.fromHubId], hubMap[state.toHubId]);
      el.innerHTML = `
        <div class="timeline-head">
          <span class="timeline-head-title">STEP-BY-STEP BOARDING GUIDE</span>
        </div>
        <p style="margin:0;font-size:13px;color:var(--ink-muted);">Turn off After 8 PM Mode or add a custom night shuttle in the Add Route tab.</p>
        <a class="gmaps-dir-btn" id="open-gmaps-dir-btn" href="${esc(directGmapsUrl)}" target="_blank" rel="noopener noreferrer">
          <i data-lucide="navigation" class="icon-15"></i>
          <span>Open Route in Google Maps</span>
        </a>`;
      refreshIcons();
      return;
    }

    const destHub = hubMap[state.toHubId];
    const legsHtml = route.legs
      .map((leg, idx) => {
        const hFrom = hubMap[leg.from];
        const hTo = hubMap[leg.to];
        const isToto = leg.vehicle === 'E-Rickshaw';
        const isConfirmed = confirmedIds.includes(leg.id);

        return `
          <div class="timeline-leg ${isToto ? 'is-toto' : ''}">
            <span class="leg-node-dot ${idx > 0 ? 'is-transfer' : ''}"></span>
            <div class="leg-hub-header">
              <span class="leg-hub-name">${idx === 0 ? 'Board' : 'Transfer'}: ${esc(hFrom ? hFrom.name : leg.from)}</span>
            </div>
            <div class="leg-hub-local">${esc(hFrom ? hFrom.localName : '')}</div>
            <div class="leg-detail-box">
              <div class="leg-detail-top">
                <span class="leg-vehicle-tag ${isToto ? 'toto' : 'auto'}">${esc(leg.vehicle)} to ${esc(hTo ? hTo.shortName || hTo.name : leg.to)}</span>
                <span class="leg-price-time">₹${leg.fare} &middot; ${leg.minutes}m</span>
              </div>
              <div class="leg-tip-text">${esc(leg.standTip)}</div>
              <div class="leg-trust-strip">
                <span class="trust-author-inline">
                  <strong>${esc(leg.authorName || 'Aarav M.')}</strong>
                  ${getTierBadgeHtml(leg.authorTier)}
                  <span>&middot; ${esc(leg.updatedAgo || 'recently')}</span>
                </span>
                <span class="trust-score-bar-wrap">
                  <span class="trust-mini-bar"><span class="trust-mini-fill" style="width:${leg.trustScore || 90}%;"></span></span>
                  <span class="mono">${leg.trustScore || 90}%</span>
                </span>
              </div>
              <div class="leg-meta-footer">
                <span class="leg-freq-cutoff">${esc(leg.frequency)} &middot; Last ${esc(leg.lastRide)}</span>
                <button type="button" class="confirm-fare-btn ${isConfirmed ? 'confirmed' : ''}" data-confirm-edge="${esc(leg.id)}" ${isConfirmed ? 'disabled' : ''}>
                  <i data-lucide="${isConfirmed ? 'check' : 'thumbs-up'}" class="icon-13"></i>
                  <span>${isConfirmed ? 'Verified' : 'Confirm Fare'} (${leg.verifications})</span>
                </button>
              </div>
            </div>
            ${idx < route.legs.length - 1 ? `<span class="transfer-divider-pill"><i data-lucide="arrow-left-right" class="icon-12"></i>Switch to ${esc(route.legs[idx + 1].vehicle)} at ${esc(hTo ? hTo.shortName : leg.to)}</span>` : ''}
          </div>`;
      })
      .join('');

    const gmapsUrl = buildGoogleMapsDirectionsUrl(route, hubMap, hubMap[state.fromHubId], destHub);

    el.innerHTML = `
      <div class="timeline-head">
        <span class="timeline-head-title">BOARDING &amp; TRANSFER STEPS</span>
        <button type="button" class="timeline-driver-btn" id="open-driver-card-timeline-btn">
          <i data-lucide="volume-2" class="icon-14"></i>
          <span>Driver Card</span>
        </button>
      </div>
      <div class="timeline-legs">
        ${legsHtml}
        <div class="timeline-end-node">
          <span class="end-node-square"></span>
          <div class="leg-hub-name">Drop: ${esc(destHub ? destHub.name : state.toHubId)}</div>
          <div class="leg-hub-local">${esc(destHub ? destHub.standNote : '')}</div>
        </div>
      </div>
      <a class="gmaps-dir-btn" id="open-gmaps-dir-btn" href="${esc(gmapsUrl)}" target="_blank" rel="noopener noreferrer">
        <i data-lucide="navigation" class="icon-15"></i>
        <span>Open Route in Google Maps</span>
      </a>
      <div class="timeline-footer-actions">
        <button type="button" class="secondary-outline-btn" id="timeline-share-split-btn">
          <i data-lucide="users" class="icon-15"></i>
          <span>Split Auto</span>
        </button>
        <button type="button" class="secondary-outline-btn" id="timeline-report-hazard-btn">
          <i data-lucide="triangle-alert" class="icon-15"></i>
          <span>Report Road Issue</span>
        </button>
      </div>`;
    refreshIcons();
  }

  /* -------------------------------------------------------------------------- */
  /* Tab 2: Fair-Fare Overcharge Checker & Driver Landmark Card                 */
  /* -------------------------------------------------------------------------- */
  function renderOverchargeVerdict() {
    const card = $('overcharge-verdict-card');
    if (!card || !state.activePlan) return;

    const v = Router.evaluateQuote(state.quotedAmount, state.activePlan);
    if (!v) {
      card.className = 'verdict-card';
      card.innerHTML = '<div class="verdict-headline">Enter a quoted price in rupees above</div>';
      return;
    }

    const negStop = Math.max(0, v.privateStopPct - v.fairStopPct);
    const icon = v.tier === 'fair' ? 'circle-check' : (v.tier === 'negotiate' ? 'triangle-alert' : 'octagon-alert');

    card.className = `verdict-card tier-${v.tier}`;
    card.innerHTML = `
      <div class="verdict-badge-row">
        <span class="verdict-pill ${v.tier}">
          <i data-lucide="${icon}" class="icon-16"></i>
          <span>${esc(v.badge)}</span>
        </span>
        ${v.ratioText ? `<span class="verdict-ratio-chip">${esc(v.ratioText)}&times; shared</span>` : ''}
      </div>
      <div class="verdict-headline">${esc(v.headline)}</div>
      <p class="verdict-explanation">${esc(v.explanation)}</p>
      <div class="verdict-meter-wrap">
        <div class="verdict-meter-bar">
          <div class="meter-zone-fair" style="width:${v.fairStopPct}%;"></div>
          <div class="meter-zone-negotiate" style="width:${negStop}%;"></div>
          <div class="meter-zone-overpriced"></div>
          <div class="meter-needle" style="left:${v.markerPct}%;"></div>
        </div>
        <div class="meter-labels">
          <span>Shared Fair</span>
          <span>Private Reserve</span>
          <span>Overcharge</span>
        </div>
      </div>
      <div class="verdict-stats-grid">
        <div class="verdict-stat-cell">
          <span class="verdict-stat-label">SHARED ROUTE</span>
          <span class="verdict-stat-val">${v.sharedFare !== null ? `₹${v.sharedFare}` : 'Closed'}</span>
        </div>
        <div class="verdict-stat-cell">
          <span class="verdict-stat-label">PRIVATE RANGE</span>
          <span class="verdict-stat-val">${esc(v.privateRange)}</span>
        </div>
        <div class="verdict-stat-cell">
          <span class="verdict-stat-label">OVERBENCHMARK</span>
          <span class="verdict-stat-val">${v.abovePrivate > 0 ? `+₹${v.abovePrivate}` : 'None'}</span>
        </div>
      </div>
      <div class="verdict-tip-box">
        <i data-lucide="info" class="icon-16"></i>
        <span>${esc(v.actionTip)}</span>
      </div>`;
    refreshIcons();
  }

  function populateDriverCardModal() {
    const hubMap = Data.getHubMap();
    const fromHub = hubMap[state.fromHubId];
    const toHub = hubMap[state.toHubId];
    if (!fromHub || !toHub) return;

    const route = getSelectedRouteObject();
    const askFare = route ? route.totalFare : (state.activePlan ? state.activePlan.privateBenchmark.min : 25);
    const spoken = toHub.spokenName || toHub.name;

    if ($('driver-from-name')) $('driver-from-name').textContent = `From: ${fromHub.name}`;
    if ($('driver-odia-text')) $('driver-odia-text').textContent = toHub.odiaName || toHub.name;
    if ($('driver-hindi-text')) $('driver-hindi-text').textContent = toHub.hindiName || toHub.name;
    if ($('driver-english-text')) $('driver-english-text').textContent = toHub.name;
    if ($('driver-local-text')) $('driver-local-text').textContent = `Stand Callout: ${toHub.localName}`;
    if ($('driver-phrase-preview')) $('driver-phrase-preview').textContent = `"Bhaiya, ${spoken} share re jiba? ₹${askFare}"`;
    if ($('driver-fare-amount')) $('driver-fare-amount').textContent = `₹${askFare}`;
  }

  function speakDriverPhrase(langMode) {
    if (!('speechSynthesis' in global)) {
      if ($('speech-status-line')) $('speech-status-line').textContent = 'Speech not supported in this browser; show screen to driver.';
      return;
    }

    const hubMap = Data.getHubMap();
    const toHub = hubMap[state.toHubId];
    if (!toHub) return;

    const route = getSelectedRouteObject();
    const askFare = route ? route.totalFare : (state.activePlan ? state.activePlan.privateBenchmark.min : 25);
    const spoken = toHub.spokenName || toHub.name;

    global.speechSynthesis.cancel();

    const text =
      langMode === 'english'
        ? `Please take me to ${toHub.name}. The shared auto rate is ${askFare} rupees.`
        : `Bhaiya, ${spoken} chaloge kya? Shared rate ${askFare} rupaye.`;

    const utter = new SpeechSynthesisUtterance(text);
    const voices = global.speechSynthesis.getVoices() || [];
    const targetVoice =
      langMode === 'english'
        ? voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('en-in')) || voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('en'))
        : voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('hi-in')) || voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('en-in'));

    if (targetVoice) utter.voice = targetVoice;
    utter.lang = langMode === 'english' ? 'en-IN' : 'hi-IN';
    utter.rate = 0.94;

    const btn = $('speak-driver-btn');
    const lbl = $('speak-btn-label');
    const status = $('speech-status-line');

    utter.onstart = () => {
      if (btn) btn.classList.add('speaking');
      if (lbl) lbl.textContent = 'Playing Voice...';
      if (status) status.textContent = text;
    };
    utter.onend = () => {
      if (btn) btn.classList.remove('speaking');
      if (lbl) lbl.textContent = 'Speak Aloud to Driver';
    };
    utter.onerror = () => {
      if (btn) btn.classList.remove('speaking');
      if (lbl) lbl.textContent = 'Speak Aloud to Driver';
      if (status) status.textContent = 'Audio unavailable here — hold the yellow card toward driver.';
    };

    global.speechSynthesis.speak(utter);
  }

  /* -------------------------------------------------------------------------- */
  /* Tab 3: Unified Community Updates, Road Hazards & Student Splits            */
  /* -------------------------------------------------------------------------- */
  function categoryClass(cat) {
    if (cat === 'Disruptions') return 'cat-disruptions';
    if (cat === 'Potholes') return 'cat-potholes';
    if (cat === 'Safety') return 'cat-safety';
    return 'cat-fare';
  }

  function renderCommunityTab() {
    const feedEl = $('community-feed-list');
    const hazSection = $('hazards-feed-section');
    const hazListEl = $('pulse-hazards-list');
    const hazCountEl = $('pulse-hazard-count');
    const splitSection = $('auto-split-section');
    const splitListEl = $('auto-split-list');

    const filter = state.communityFilter;
    const hubMap = Data.getHubMap();
    const posts = Data.getCommunityPosts();
    const hazards = Data.getActiveHazards();
    const votes = Data.getUserHazardVotes();
    const splits = Data.getAutoSplits();

    // Update active filter pill
    document.querySelectorAll('#community-filter-pills .filter-pill').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.filter === filter);
    });

    // Posts feed (avoid repeating hazardId cards already rendered richly right below)
    if (feedEl) {
      const showFeed = filter === 'All' || filter === 'Fare Alerts' || filter === 'Disruptions';
      feedEl.classList.toggle('hidden', !showFeed);

      const visiblePosts = posts.filter((p) => {
        if (p.hazardId) return false;
        if (filter === 'All') return true;
        return p.category === filter;
      });

      feedEl.innerHTML = visiblePosts.length
        ? visiblePosts
            .map((p) => {
              const hub = hubMap[p.hubId];
              return `
                <article class="feed-card">
                  <div class="card-meta-top">
                    <span class="cat-badge ${categoryClass(p.category)}">${esc(p.category)}</span>
                    <span class="mono" style="font-size:11px;color:var(--ink-muted);">${esc(p.relativeTime)}</span>
                  </div>
                  <div class="card-title-bold">${esc(p.title)}</div>
                  <div class="card-note-body">${esc(p.detail)}</div>
                  <div class="card-author-line">
                    <strong>${esc(p.authorName)}</strong>
                    ${getTierBadgeHtml(p.authorTier)}
                    ${hub ? `<span>&middot; ${esc(hub.shortName || hub.name)}</span>` : ''}
                  </div>
                  <div class="card-actions-wrap">
                    <button type="button" class="card-action-pill" data-focus-coords="${p.lat},${p.lng}" data-focus-hub="${esc(p.hubId || '')}">
                      <i data-lucide="map-pin" class="icon-12"></i>
                      <span>Show on Map</span>
                    </button>
                  </div>
                </article>`;
            })
            .join('')
        : (showFeed ? '<div class="feed-card"><div class="card-note-body">No alerts posted in this category yet.</div></div>' : '');
    }

    // Active Road Hazards list
    if (hazSection && hazListEl) {
      const showHaz = filter === 'All' || filter === 'Potholes';
      hazSection.classList.toggle('hidden', !showHaz);
      if (hazCountEl) hazCountEl.textContent = `${hazards.length} ACTIVE`;

      hazListEl.innerHTML = hazards.length
        ? hazards
            .map((hz) => {
              const voted = votes[hz.id] === 'confirmed';
              const canComplaint = (hz.confirmations || 0) >= 3;
              return `
                <article class="hazard-card">
                  <div class="card-meta-top">
                    <span class="severity-badge ${getSeverityClass(hz.severity)}">${esc(hz.severity)}</span>
                    <span class="mono" style="font-size:11px;color:var(--ink-muted);">${esc(hz.relativeTime)}</span>
                  </div>
                  <div class="card-title-bold">${esc(hz.title)}</div>
                  <div class="card-note-body">${esc(hz.note)}</div>
                  <div class="card-author-line">
                    <strong>${esc(hz.authorName)}</strong>
                    ${getTierBadgeHtml(hz.authorTier)}
                    <span>&middot; ${hz.confirmations || 1} confirmed</span>
                  </div>
                  <div class="card-actions-wrap">
                    <button type="button" class="card-action-pill ${voted ? 'is-done' : ''}" data-hazard-action="confirm" data-hazard-id="${esc(hz.id)}" ${voted ? 'disabled' : ''}>
                      <i data-lucide="${voted ? 'check' : 'thumbs-up'}" class="icon-12"></i>
                      <span>${voted ? 'Confirmed' : 'Still There (+1)'}</span>
                    </button>
                    <button type="button" class="card-action-pill" data-hazard-action="fixed" data-hazard-id="${esc(hz.id)}">
                      <span>Mark Fixed</span>
                    </button>
                    <button type="button" class="card-action-pill" data-focus-hazard="${esc(hz.id)}">
                      <i data-lucide="map-pin" class="icon-12"></i>
                      <span>Show on Map</span>
                    </button>
                    ${canComplaint ? `<button type="button" class="card-action-pill is-complaint" data-hazard-complaint="${esc(hz.id)}"><i data-lucide="file-text" class="icon-12"></i><span>RMC Ticket</span></button>` : ''}
                  </div>
                </article>`;
            })
            .join('')
        : '<div class="hazard-card"><div class="card-note-body">All reported Rourkela corridors are currently marked patched.</div></div>';
    }

    // Student Auto Split Pool
    if (splitSection && splitListEl) {
      const showSplits = filter === 'All' || filter === 'Auto Split';
      splitSection.classList.toggle('hidden', !showSplits);

      splitListEl.innerHTML = splits
        .map((sp) => {
          const fromHub = hubMap[sp.fromId];
          const toHub = hubMap[sp.toId];
          const disabled = !sp.joinedByMe && sp.spotsLeft <= 0;
          return `
            <article class="split-card">
              <div class="split-card-top">
                <div class="split-route-title">${esc(fromHub ? fromHub.shortName : sp.fromId)} &rarr; ${esc(toHub ? toHub.shortName : sp.toId)}</div>
                <span class="split-price-tag">₹${sp.seatPrice}/seat</span>
              </div>
              <div class="split-meta-row">
                <span class="mono">${esc(sp.timeLabel)}</span>
                <span class="mono">${sp.spotsLeft} spot${sp.spotsLeft === 1 ? '' : 's'} left</span>
              </div>
              <div class="card-note-body">${esc(sp.note)}</div>
              <div class="card-meta-top" style="margin-bottom:0;">
                <span style="display:inline-flex;align-items:center;gap:5px;font-size:11px;color:var(--ink-muted);">
                  <strong>${esc(sp.authorName)}</strong> ${getTierBadgeHtml(sp.authorTier)}
                </span>
                <button type="button" class="split-join-btn ${sp.joinedByMe ? 'joined' : ''}" data-join-split="${esc(sp.id)}" ${disabled ? 'disabled' : ''}>
                  ${sp.joinedByMe ? 'Joined Split' : (sp.spotsLeft <= 0 ? 'Full' : 'Join Split')}
                </button>
              </div>
            </article>`;
        })
        .join('');
    }

    refreshIcons();
  }

  /* -------------------------------------------------------------------------- */
  /* Modals: Profile / Verify, RMC Complaint Ticket & Safety Audit              */
  /* -------------------------------------------------------------------------- */
  function renderProfileModal() {
    const profile = Data.getUserProfile();
    const badgeEl = $('profile-current-tier-badge');
    const weightEl = $('profile-weight-pill');
    const barEl = $('profile-action-progress-bar');
    const capEl = $('profile-action-progress-text');

    if (badgeEl) {
      badgeEl.textContent = profile.tier;
      badgeEl.className = `trust-badge ${getTierClass(profile.tier)}`;
    }
    if (weightEl) {
      weightEl.textContent = `${Data.getTierWeight(profile.tier)}x WEIGHT`;
    }
    if (barEl && capEl) {
      const done = profile.actionsCount || 0;
      if (Data.isTierVerified(profile.tier)) {
        barEl.style.width = '100%';
        capEl.textContent = `${profile.tier} active — your confirmations & reports carry 2x weight (${done} logged).`;
      } else {
        const pct = Math.min(100, Math.round((done / 2) * 100));
        barEl.style.width = `${pct}%`;
        capEl.textContent = `Confirm ${Math.max(0, 2 - done)} more fare or hazard to unlock Verified Local (2x weight).`;
      }
    }

    if ($('profile-name-input')) $('profile-name-input').value = profile.name;
    if ($('profile-home-select')) $('profile-home-select').value = profile.homeChowk;

    const lbEl = $('scouts-leaderboard-list');
    if (lbEl) {
      lbEl.innerHTML = Data.getLeaderboard()
        .slice(0, 6)
        .map((row, idx) => `
          <div class="leaderboard-row ${row.isMe ? 'is-me' : ''}">
            <div class="lb-left">
              <span class="lb-rank">#${idx + 1}</span>
              <strong>${esc(row.name)}</strong>
              ${getTierBadgeHtml(row.tier)}
            </div>
            <span class="mono" style="font-weight:800;">${row.reports || 0}</span>
          </div>`)
        .join('');
    }
    refreshIcons();
  }

  function openComplaintModal(hazardId) {
    const hz = Data.getActiveHazards().find((item) => item.id === hazardId);
    if (!hz) return;

    state.activeComplaintHazard = hz;
    const hub = Data.getHubMap()[hz.nearestHubId];
    const hubName = hub ? hub.name : 'Rourkela Urban Corridor';
    const ticketId = `RKL-RMC-${hz.id.slice(-4).toUpperCase()}`;

    if ($('complaint-ticket-id')) $('complaint-ticket-id').textContent = ticketId;
    if ($('complaint-severity-badge')) {
      $('complaint-severity-badge').textContent = hz.severity;
      $('complaint-severity-badge').className = `severity-badge ${getSeverityClass(hz.severity)}`;
    }
    if ($('complaint-hub-name')) $('complaint-hub-name').textContent = hubName;
    if ($('complaint-coords')) $('complaint-coords').textContent = `${hz.lat.toFixed(4)}, ${hz.lng.toFixed(4)}`;
    if ($('complaint-confirm-count')) $('complaint-confirm-count').textContent = `${hz.confirmations} Locals`;

    const ticketText = [
      `TO: Municipal Commissioner, Rourkela Municipal Corporation (RMC) / PWD`,
      `REF: ${ticketId}`,
      `SUBJECT: Urgent Road Hazard Repair Request — ${hz.severity} near ${hubName}`,
      ``,
      `GPS Coordinates: ${hz.lat.toFixed(5)}, ${hz.lng.toFixed(5)}`,
      `Nearest Landmark: ${hubName} (${hub ? hub.localName : ''})`,
      `Hazard Type: ${hz.severity}`,
      `Commuter Confirmations: ${hz.confirmations} verified reports`,
      `Details: ${hz.note}`,
      ``,
      `Logged via CHOWK Rourkela Commuter Network.`
    ].join('\n');

    if ($('complaint-ticket-body')) $('complaint-ticket-body').value = ticketText;
    if ($('complaint-modal')) $('complaint-modal').classList.remove('hidden');
  }

  function openSafetyAuditModal(hubId) {
    const hub = Data.getHubMap()[hubId];
    if (!hub) return;

    const sb = hub.safetyBreakdown || { lighting: 3, crowd: 3, shops: 3, autoAvail: 3 };
    if ($('audit-modal-hub-id')) $('audit-modal-hub-id').value = hub.id;
    if ($('audit-modal-hub-name')) $('audit-modal-hub-name').textContent = hub.name;

    const pairs = [
      ['audit-lighting-range', 'audit-lighting-val', sb.lighting],
      ['audit-crowd-range', 'audit-crowd-val', sb.crowd],
      ['audit-shops-range', 'audit-shops-val', sb.shops],
      ['audit-autos-range', 'audit-autos-val', sb.autoAvail]
    ];
    for (const [rangeId, valId, score] of pairs) {
      const rEl = $(rangeId);
      const vEl = $(valId);
      if (rEl) rEl.value = String(score);
      if (vEl) vEl.textContent = `${score}/5`;
    }

    if ($('safety-audit-modal')) $('safety-audit-modal').classList.remove('hidden');
  }

  /* -------------------------------------------------------------------------- */
  /* Core Recompute & Map Coordinate Pickers                                    */
  /* -------------------------------------------------------------------------- */
  function recomputeAndRender() {
    const hubMap = Data.getHubMap();
    if (!hubMap[state.fromHubId]) state.fromHubId = Data.SEED_HUBS[1].id;
    if (!hubMap[state.toHubId] || state.toHubId === state.fromHubId) {
      const alt = Data.getHubs().find((h) => h.id !== state.fromHubId);
      if (alt) state.toHubId = alt.id;
    }

    state.activePlan = Router.planTrip(
      state.fromHubId,
      state.toHubId,
      hubMap,
      Data.getEdges(),
      {
        afterDark: state.afterDark,
        avoidPotholes: state.avoidPotholes,
        hazards: Data.getActiveHazards()
      }
    );

    if (state.selectedOptionKey === 'fastest' && (!state.activePlan || state.activePlan.sameBestRoute || !state.activePlan.fastest)) {
      state.selectedOptionKey = 'cheapest';
    }

    syncHubInputs();
    renderDisruptionBanner();
    renderRouteOptions();
    renderTimeline();
    renderOverchargeVerdict();
    renderActiveRouteOnMap();
    renderNetworkOverlay();
    updateNetworkStats();
  }

  function setActiveTab(tabKey) {
    state.activeTab = tabKey;
    document.querySelectorAll('.panel-tab').forEach((btn) => {
      const active = btn.dataset.tab === tabKey;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    document.querySelectorAll('.tab-view').forEach((panel) => {
      panel.classList.toggle('active', panel.id === `tab-view-${tabKey}`);
    });
    if (tabKey === 'overcharge') renderOverchargeVerdict();
    if (tabKey === 'community') renderCommunityTab();
  }

  function setSheetMode(mode) {
    const panel = $('control-panel');
    const hint = $('sheet-drag-hint');
    if (!panel) return;
    state.sheetMode = mode;
    panel.classList.remove('sheet-peek', 'sheet-half', 'sheet-full');
    panel.classList.add(`sheet-${mode}`);
    if (hint) {
      hint.textContent = mode === 'full' ? 'Swipe down to view map' : (mode === 'peek' ? 'Swipe up for route options' : 'Swipe up for route details');
    }
  }

  function startMapPick(mode) {
    state.mapPickMode = mode;
    if ($('map')) $('map').classList.add('picking-location');
    const banner = $('map-pick-banner');
    const txt = $('map-pick-banner-text');
    if (banner) banner.classList.remove('hidden');
    if (txt) {
      txt.textContent = mode === 'hazard' ? 'Click anywhere on the map to pin road hazard coordinates' : 'Click anywhere on the map to place the new chowk';
    }
    if (mode === 'hub' && $('pick-on-map-btn')) $('pick-on-map-btn').classList.add('active-picking');
    if (mode === 'hazard' && $('pick-hazard-map-btn')) $('pick-hazard-map-btn').classList.add('active-picking');
    if (global.innerWidth <= 768) setSheetMode('peek');
  }

  function cancelMapPick() {
    state.mapPickMode = null;
    if ($('map')) $('map').classList.remove('picking-location');
    if ($('map-pick-banner')) $('map-pick-banner').classList.add('hidden');
    if ($('pick-on-map-btn')) $('pick-on-map-btn').classList.remove('active-picking');
    if ($('pick-hazard-map-btn')) $('pick-hazard-map-btn').classList.remove('active-picking');
  }

  function handleMapClick(ev) {
    if (!state.mapPickMode || !ev || !ev.latlng) return;
    const latStr = ev.latlng.lat.toFixed(4);
    const lngStr = ev.latlng.lng.toFixed(4);

    if (state.mapPickMode === 'hub') {
      if ($('hub-lat-input')) $('hub-lat-input').value = latStr;
      if ($('hub-lng-input')) $('hub-lng-input').value = lngStr;
      showToast(`Chowk location set: ${latStr}, ${lngStr}`);
    } else if (state.mapPickMode === 'hazard') {
      if ($('hazard-lat-input')) $('hazard-lat-input').value = latStr;
      if ($('hazard-lng-input')) $('hazard-lng-input').value = lngStr;
      showToast(`Hazard pin set: ${latStr}, ${lngStr}`);
    }

    cancelMapPick();
    if (global.innerWidth <= 768) setSheetMode('half');
  }

  function applyUnlockNotification(tier) {
    if (!tier) return;
    renderProfilePill();
    showToast(`Unlocked ${tier}! Your votes now carry 2x community weight.`);
  }

  function panToLocation(lat, lng, markerToOpen) {
    if (!map) return;
    map.setView([lat, lng], 15, { animate: true });
    if (markerToOpen) setTimeout(() => markerToOpen.openPopup(), 260);
    if (global.innerWidth <= 768) setSheetMode('peek');
  }

  /* -------------------------------------------------------------------------- */
  /* Event Wiring                                                               */
  /* -------------------------------------------------------------------------- */
  function bindEvents() {
    // Tabs
    document.querySelectorAll('.panel-tab').forEach((btn) => {
      btn.addEventListener('click', () => setActiveTab(btn.dataset.tab));
    });

    // Top-right controls & Mobile actions
    const toggleNight = () => {
      state.afterDark = !state.afterDark;
      Data.savePrefs({ afterDark: state.afterDark });
      syncToggleButtons();
      renderHubMarkers();
      recomputeAndRender();
      showToast(state.afterDark ? 'After 8 PM Safety Mode enabled' : 'Daytime map & full fleet active');
    };
    if ($('night-mode-toggle')) $('night-mode-toggle').addEventListener('click', toggleNight);
    if ($('mobile-night-toggle')) $('mobile-night-toggle').addEventListener('click', toggleNight);

    if ($('avoid-potholes-toggle')) {
      $('avoid-potholes-toggle').addEventListener('click', () => {
        state.avoidPotholes = !state.avoidPotholes;
        Data.savePrefs({ avoidPotholes: state.avoidPotholes });
        syncToggleButtons();
        recomputeAndRender();
        showToast(state.avoidPotholes ? 'Avoiding deep potholes & waterlogged stretches' : 'Standard shortest-fare routing active');
      });
    }

    if ($('potholes-layer-toggle')) {
      $('potholes-layer-toggle').addEventListener('click', () => {
        state.showPotholes = !state.showPotholes;
        Data.savePrefs({ showPotholes: state.showPotholes });
        syncToggleButtons();
        renderHazardMarkers();
      });
    }

    if ($('network-layer-checkbox')) {
      $('network-layer-checkbox').addEventListener('change', (ev) => {
        state.showNetwork = Boolean(ev.target.checked);
        Data.savePrefs({ showNetwork: state.showNetwork });
        renderNetworkOverlay();
      });
    }

    if ($('legend-toggle-btn')) {
      $('legend-toggle-btn').addEventListener('click', () => {
        const pop = $('map-legend-popover');
        if (!pop) return;
        const hidden = pop.classList.toggle('hidden');
        $('legend-toggle-btn').setAttribute('aria-pressed', String(!hidden));
        $('legend-toggle-btn').setAttribute('aria-expanded', String(!hidden));
      });
    }
    if ($('legend-close-btn')) {
      $('legend-close-btn').addEventListener('click', () => {
        if ($('map-legend-popover')) $('map-legend-popover').classList.add('hidden');
        if ($('legend-toggle-btn')) {
          $('legend-toggle-btn').setAttribute('aria-pressed', 'false');
          $('legend-toggle-btn').setAttribute('aria-expanded', 'false');
        }
      });
    }

    const openProfileModal = () => {
      renderProfileModal();
      if ($('profile-modal')) $('profile-modal').classList.remove('hidden');
    };
    if ($('profile-pill-btn')) $('profile-pill-btn').addEventListener('click', openProfileModal);
    if ($('mobile-profile-btn')) $('mobile-profile-btn').addEventListener('click', openProfileModal);

    if ($('reset-demo-btn')) {
      $('reset-demo-btn').addEventListener('click', () => {
        Data.resetAllCrowdData();
        state.afterDark = false;
        state.avoidPotholes = false;
        state.showPotholes = true;
        state.showNetwork = false;
        state.fromHubId = 'station';
        state.toHubId = 'nit-gate';
        syncToggleButtons();
        renderProfilePill();
        syncSelectElements();
        renderHubMarkers();
        renderHazardMarkers();
        recomputeAndRender();
        renderCommunityTab();
        showToast('Demo data reset to seeded Rourkela state');
      });
    }

    // Swap hubs (Desktop, Mobile, Tab 2)
    const swapHubs = () => {
      const tmp = state.fromHubId;
      state.fromHubId = state.toHubId;
      state.toHubId = tmp;
      if ($('swap-hubs-btn')) $('swap-hubs-btn').classList.toggle('rotated');
      recomputeAndRender();
    };
    if ($('swap-hubs-btn')) $('swap-hubs-btn').addEventListener('click', swapHubs);
    if ($('mobile-swap-btn')) $('mobile-swap-btn').addEventListener('click', swapHubs);
    if ($('audit-swap-btn')) $('audit-swap-btn').addEventListener('click', swapHubs);

    // Searchable pickup/drop comboboxes
    [
      ['pickup', 'pickup-search-input', 'pickup-clear-btn', 'pickup-dropdown'],
      ['drop', 'drop-search-input', 'drop-clear-btn', 'drop-dropdown']
    ].forEach(([kind, inputId, btnId, ddId]) => {
      const inputEl = $(inputId);
      const btnEl = $(btnId);
      const ddEl = $(ddId);
      if (!inputEl || !ddEl) return;

      inputEl.addEventListener('focus', () => {
        inputEl.select();
        renderHubDropdown(kind, '');
      });
      inputEl.addEventListener('input', () => {
        state.dropdownFocus[kind] = 0;
        renderHubDropdown(kind, inputEl.value);
      });
      if (btnEl) {
        btnEl.addEventListener('click', () => {
          const isOpen = !ddEl.classList.contains('hidden');
          closeAllDropdowns();
          if (!isOpen) renderHubDropdown(kind, '');
        });
      }
      ddEl.addEventListener('click', (ev) => {
        const item = ev.target.closest('[data-hub-id]');
        if (!item) return;
        const chosen = item.dataset.hubId;
        if (kind === 'pickup') {
          if (chosen === state.toHubId) state.toHubId = state.fromHubId;
          state.fromHubId = chosen;
        } else {
          if (chosen === state.fromHubId) state.fromHubId = state.toHubId;
          state.toHubId = chosen;
        }
        closeAllDropdowns();
        recomputeAndRender();
      });
      inputEl.addEventListener('keydown', (ev) => {
        const items = Array.from(ddEl.querySelectorAll('[data-hub-id]'));
        if (ev.key === 'Escape') {
          closeAllDropdowns();
          inputEl.blur();
          return;
        }
        if (!items.length) return;
        if (ev.key === 'ArrowDown') {
          ev.preventDefault();
          state.dropdownFocus[kind] = Math.min(items.length - 1, state.dropdownFocus[kind] + 1);
          items.forEach((el, idx) => el.classList.toggle('focused', idx === state.dropdownFocus[kind]));
        } else if (ev.key === 'ArrowUp') {
          ev.preventDefault();
          state.dropdownFocus[kind] = Math.max(0, state.dropdownFocus[kind] - 1);
          items.forEach((el, idx) => el.classList.toggle('focused', idx === state.dropdownFocus[kind]));
        } else if (ev.key === 'Enter' && state.dropdownFocus[kind] >= 0 && items[state.dropdownFocus[kind]]) {
          ev.preventDefault();
          items[state.dropdownFocus[kind]].click();
        }
      });
    });

    document.addEventListener('click', (ev) => {
      if (!ev.target.closest('.hub-combobox')) closeAllDropdowns();
    });

    document.addEventListener('keydown', (ev) => {
      if (ev.key !== 'Escape') return;
      cancelMapPick();
      closeAllDropdowns();
      ['driver-card-modal', 'profile-modal', 'complaint-modal', 'safety-audit-modal', 'map-legend-popover'].forEach((id) => {
        if ($(id)) $(id).classList.add('hidden');
      });
    });

    // Demo route chips
    document.querySelectorAll('.demo-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        state.fromHubId = chip.dataset.from;
        state.toHubId = chip.dataset.to;
        recomputeAndRender();
      });
    });

    // Ride option card click & dynamic Tab 1 actions (delegated cleanly)
    const tabRouteEl = $('tab-view-route');
    if (tabRouteEl) {
      tabRouteEl.addEventListener('click', (ev) => {
        const cardBtn = ev.target.closest('.ride-option-card[data-option-key]');
        if (cardBtn) {
          state.selectedOptionKey = cardBtn.dataset.optionKey;
          renderRouteOptions();
          renderTimeline();
          renderActiveRouteOnMap();
          return;
        }

        const confirmBtn = ev.target.closest('[data-confirm-edge]');
        if (confirmBtn) {
          const res = Data.confirmEdgeFare(confirmBtn.dataset.confirmEdge);
          if (res && !res.alreadyConfirmed) {
            recomputeAndRender();
            renderProfilePill();
            showToast(`Fare confirmed (+${res.weightApplied} weight)`);
            applyUnlockNotification(res.unlockedTier);
          }
          return;
        }

        const dismissBtn = ev.target.closest('[data-dismiss-disruption]');
        if (dismissBtn) {
          Data.dismissDisruption(dismissBtn.dataset.dismissDisruption);
          renderDisruptionBanner();
          return;
        }

        const jumpPostBtn = ev.target.closest('[data-jump-post]');
        if (jumpPostBtn) {
          const post = Data.getCommunityPosts().find((p) => p.id === jumpPostBtn.dataset.jumpPost);
          if (post) panToLocation(post.lat, post.lng, state.hubMarkers[post.hubId]);
          return;
        }

        if (ev.target.closest('#jump-to-audit-btn')) {
          setActiveTab('overcharge');
          return;
        }
        if (ev.target.closest('#open-driver-card-inline-btn') || ev.target.closest('#open-driver-card-timeline-btn')) {
          populateDriverCardModal();
          if ($('driver-card-modal')) $('driver-card-modal').classList.remove('hidden');
          return;
        }
        if (ev.target.closest('#timeline-share-split-btn')) {
          setActiveTab('community');
          state.communityFilter = 'Auto Split';
          renderCommunityTab();
          if ($('auto-split-form')) $('auto-split-form').classList.remove('hidden');
          return;
        }
        if (ev.target.closest('#timeline-report-hazard-btn')) {
          setActiveTab('community');
          if ($('hazard-report-form')) $('hazard-report-form').classList.remove('hidden');
          if ($('community-post-form')) $('community-post-form').classList.add('hidden');
        }
      });
    }

    // Tab 2: Overcharge Checker
    if ($('audit-from-select')) {
      $('audit-from-select').addEventListener('change', (ev) => {
        if (ev.target.value === state.toHubId) state.toHubId = state.fromHubId;
        state.fromHubId = ev.target.value;
        recomputeAndRender();
      });
    }
    if ($('audit-to-select')) {
      $('audit-to-select').addEventListener('change', (ev) => {
        if (ev.target.value === state.fromHubId) state.fromHubId = state.toHubId;
        state.toHubId = ev.target.value;
        recomputeAndRender();
      });
    }
    if ($('driver-quote-input')) {
      $('driver-quote-input').addEventListener('input', (ev) => {
        state.quotedAmount = Number(ev.target.value);
        document.querySelectorAll('.quote-pill').forEach((p) => {
          p.classList.toggle('active', Number(p.dataset.quote) === state.quotedAmount);
        });
        renderOverchargeVerdict();
      });
    }
    document.querySelectorAll('.quote-pill').forEach((pill) => {
      pill.addEventListener('click', () => {
        state.quotedAmount = Number(pill.dataset.quote);
        if ($('driver-quote-input')) $('driver-quote-input').value = String(state.quotedAmount);
        document.querySelectorAll('.quote-pill').forEach((p) => p.classList.toggle('active', p === pill));
        renderOverchargeVerdict();
      });
    });
    if ($('open-driver-card-from-audit')) {
      $('open-driver-card-from-audit').addEventListener('click', () => {
        populateDriverCardModal();
        if ($('driver-card-modal')) $('driver-card-modal').classList.remove('hidden');
      });
    }

    // Tab 3: Community Filters, Composers, Hazards & Auto Splits
    document.querySelectorAll('#community-filter-pills .filter-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.communityFilter = btn.dataset.filter || 'All';
        renderCommunityTab();
      });
    });

    if ($('toggle-post-composer-btn')) {
      $('toggle-post-composer-btn').addEventListener('click', () => {
        if ($('community-post-form')) $('community-post-form').classList.toggle('hidden');
        if ($('hazard-report-form')) $('hazard-report-form').classList.add('hidden');
      });
    }
    if ($('toggle-hazard-composer-btn')) {
      $('toggle-hazard-composer-btn').addEventListener('click', () => {
        if ($('hazard-report-form')) $('hazard-report-form').classList.toggle('hidden');
        if ($('community-post-form')) $('community-post-form').classList.add('hidden');
      });
    }
    if ($('toggle-split-composer-btn')) {
      $('toggle-split-composer-btn').addEventListener('click', () => {
        if ($('auto-split-form')) $('auto-split-form').classList.toggle('hidden');
      });
    }

    document.querySelectorAll('#hazard-severity-pills .severity-pill').forEach((pill) => {
      pill.addEventListener('click', () => {
        document.querySelectorAll('#hazard-severity-pills .severity-pill').forEach((p) => p.classList.remove('active'));
        pill.classList.add('active');
        if ($('hazard-severity-input')) $('hazard-severity-input').value = pill.dataset.severity;
      });
    });

    if ($('pick-hazard-map-btn')) $('pick-hazard-map-btn').addEventListener('click', () => startMapPick('hazard'));
    if ($('pick-on-map-btn')) $('pick-on-map-btn').addEventListener('click', () => startMapPick('hub'));
    if ($('map-pick-cancel-btn')) $('map-pick-cancel-btn').addEventListener('click', cancelMapPick);

    if ($('community-post-form')) {
      $('community-post-form').addEventListener('submit', (ev) => {
        ev.preventDefault();
        const res = Data.addCommunityPost({
          category: $('post-category-select') ? $('post-category-select').value : 'Fare Alerts',
          hubId: $('post-hub-select') ? $('post-hub-select').value : 'bisra-chowk',
          title: $('post-title-input') ? $('post-title-input').value : '',
          detail: $('post-detail-input') ? $('post-detail-input').value : ''
        });
        ev.target.reset();
        ev.target.classList.add('hidden');
        renderProfilePill();
        renderCommunityTab();
        renderDisruptionBanner();
        showToast('Update published to Rourkela feed');
        applyUnlockNotification(res.unlockedTier);
      });
    }

    if ($('hazard-report-form')) {
      $('hazard-report-form').addEventListener('submit', (ev) => {
        ev.preventDefault();
        const severity = $('hazard-severity-input') ? $('hazard-severity-input').value : 'Deep Pothole';
        const res = Data.addHazard({
          severity,
          title: $('hazard-title-input') ? $('hazard-title-input').value : severity,
          lat: $('hazard-lat-input') ? $('hazard-lat-input').value : 22.2485,
          lng: $('hazard-lng-input') ? $('hazard-lng-input').value : 84.8880,
          note: $('hazard-note-input') ? $('hazard-note-input').value : ''
        });
        ev.target.reset();
        ev.target.classList.add('hidden');
        state.showPotholes = true;
        syncToggleButtons();
        renderHazardMarkers();
        recomputeAndRender();
        renderCommunityTab();
        renderProfilePill();
        panToLocation(res.hazard.lat, res.hazard.lng, state.hazardMarkers[res.hazard.id]);
        showToast('Road hazard pinned to live map');
        applyUnlockNotification(res.unlockedTier);
      });
    }

    if ($('auto-split-form')) {
      $('auto-split-form').addEventListener('submit', (ev) => {
        ev.preventDefault();
        const fromId = $('split-from-select') ? $('split-from-select').value : 'nit-gate';
        const toId = $('split-to-select') ? $('split-to-select').value : 'station';
        if (fromId === toId) {
          showToast('Pick different From and To junctions');
          return;
        }
        const res = Data.addAutoSplit({
          fromId,
          toId,
          timeLabel: $('split-time-input') ? $('split-time-input').value : 'Today 7:15 PM',
          seatPrice: $('split-price-input') ? $('split-price-input').value : 45,
          spotsLeft: $('split-seats-input') ? $('split-seats-input').value : 2,
          note: $('split-note-input') ? $('split-note-input').value : ''
        });
        ev.target.reset();
        ev.target.classList.add('hidden');
        renderProfilePill();
        renderCommunityTab();
        showToast('Auto Split pool posted');
        applyUnlockNotification(res.unlockedTier);
      });
    }

    // Tab 4: Crowd-Add Route & Chowk Builder
    document.querySelectorAll('.crowd-subtab').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.crowdMode = btn.dataset.crowdMode || 'route';
        document.querySelectorAll('.crowd-subtab').forEach((b) => b.classList.toggle('active', b === btn));
        if ($('crowd-route-form')) $('crowd-route-form').classList.toggle('active', state.crowdMode === 'route');
        if ($('crowd-hub-form')) $('crowd-hub-form').classList.toggle('active', state.crowdMode === 'hub');
      });
    });

    if ($('crowd-route-form')) {
      $('crowd-route-form').addEventListener('submit', (ev) => {
        ev.preventDefault();
        const from = $('crowd-from-hub') ? $('crowd-from-hub').value : '';
        const to = $('crowd-to-hub') ? $('crowd-to-hub').value : '';
        if (!from || !to || from === to) {
          showToast('Choose two distinct junctions for this route');
          return;
        }
        const added = Data.addCustomRoute({
          from,
          to,
          fare: $('crowd-fare') ? $('crowd-fare').value : 15,
          minutes: $('crowd-minutes') ? $('crowd-minutes').value : 8,
          lastRide: $('crowd-cutoff') ? $('crowd-cutoff').value : '21:30',
          vehicle: $('crowd-vehicle') ? $('crowd-vehicle').value : 'Shared Auto',
          frequency: $('crowd-frequency') ? $('crowd-frequency').value : 'Every 5 min',
          standTip: $('crowd-stand-tip') ? $('crowd-stand-tip').value : '',
          nightAvailable: $('crowd-night-available') ? $('crowd-night-available').checked : true,
          bidirectional: $('crowd-bidirectional') ? $('crowd-bidirectional').checked : true
        });
        state.fromHubId = from;
        state.toHubId = to;
        const hubMap = Data.getHubMap();
        snapCustomRouteToStreets(added.corridorId, hubMap[from], hubMap[to]);
        renderProfilePill();
        recomputeAndRender();
        setActiveTab('route');
        showToast('New corridor added & Dijkstra graph rebuilt');
        applyUnlockNotification(added._unlockedTier);
      });
    }

    if ($('crowd-hub-form')) {
      $('crowd-hub-form').addEventListener('submit', (ev) => {
        ev.preventDefault();
        const added = Data.addCustomHub({
          name: $('hub-name-input') ? $('hub-name-input').value : '',
          localName: $('hub-local-input') ? $('hub-local-input').value : '',
          lightingScore: $('hub-lighting-select') ? $('hub-lighting-select').value : 3,
          odiaName: $('hub-odia-input') ? $('hub-odia-input').value : '',
          hindiName: $('hub-hindi-input') ? $('hub-hindi-input').value : '',
          lat: $('hub-lat-input') ? $('hub-lat-input').value : 22.241,
          lng: $('hub-lng-input') ? $('hub-lng-input').value : 84.802,
          standNote: $('hub-stand-note') ? $('hub-stand-note').value : ''
        });
        ev.target.reset();
        syncSelectElements();
        renderHubMarkers();
        renderProfilePill();
        recomputeAndRender();
        panToLocation(added.lat, added.lng, state.hubMarkers[added.id]);
        showToast(`Added "${added.name}" to live map`);
        applyUnlockNotification(added._unlockedTier);
      });
    }

    // Delegated actions across Community Tab & Leaflet Popups
    document.addEventListener('click', (ev) => {
      // Hub popup actions
      const hubBtn = ev.target.closest('[data-hub-action]');
      if (hubBtn) {
        const chosen = hubBtn.dataset.hubId;
        if (hubBtn.dataset.hubAction === 'pickup') {
          if (chosen === state.toHubId) state.toHubId = state.fromHubId;
          state.fromHubId = chosen;
        } else {
          if (chosen === state.fromHubId) state.fromHubId = state.toHubId;
          state.toHubId = chosen;
        }
        map && map.closePopup();
        setActiveTab('route');
        recomputeAndRender();
        return;
      }

      const auditBtn = ev.target.closest('[data-audit-hub]');
      if (auditBtn) {
        map && map.closePopup();
        openSafetyAuditModal(auditBtn.dataset.auditHub);
        return;
      }

      // Hazard actions (Feed or Popup)
      const hazBtn = ev.target.closest('[data-hazard-action]');
      if (hazBtn) {
        const hzId = hazBtn.dataset.hazardId;
        const action = hazBtn.dataset.hazardAction;
        if (action === 'confirm') {
          const res = Data.confirmHazard(hzId);
          if (res && !res.alreadyVoted) {
            renderHazardMarkers();
            recomputeAndRender();
            renderCommunityTab();
            renderProfilePill();
            showToast(`Hazard confirmed (+${res.weightApplied} weight)`);
            applyUnlockNotification(res.unlockedTier);
          }
        } else if (action === 'fixed') {
          const res = Data.markHazardFixed(hzId);
          if (res) {
            map && map.closePopup();
            renderHazardMarkers();
            recomputeAndRender();
            renderCommunityTab();
            renderProfilePill();
            showToast('Hazard marked patched & cleared');
            applyUnlockNotification(res.unlockedTier);
          }
        }
        return;
      }

      const compBtn = ev.target.closest('[data-hazard-complaint]');
      if (compBtn) {
        map && map.closePopup();
        openComplaintModal(compBtn.dataset.hazardComplaint);
        return;
      }

      const focusHazBtn = ev.target.closest('[data-focus-hazard]');
      if (focusHazBtn) {
        const hz = Data.getActiveHazards().find((h) => h.id === focusHazBtn.dataset.focusHazard);
        if (hz) {
          state.showPotholes = true;
          syncToggleButtons();
          renderHazardMarkers();
          panToLocation(hz.lat, hz.lng, state.hazardMarkers[hz.id]);
        }
        return;
      }

      const focusCoordBtn = ev.target.closest('[data-focus-coords]');
      if (focusCoordBtn) {
        const parts = focusCoordBtn.dataset.focusCoords.split(',').map(Number);
        const hubMarker = state.hubMarkers[focusCoordBtn.dataset.focusHub];
        if (parts.length === 2 && Number.isFinite(parts[0]) && Number.isFinite(parts[1])) {
          panToLocation(parts[0], parts[1], hubMarker);
        }
        return;
      }

      const splitBtn = ev.target.closest('[data-join-split]');
      if (splitBtn) {
        const res = Data.toggleJoinSplit(splitBtn.dataset.joinSplit);
        if (res) {
          renderCommunityTab();
          renderProfilePill();
          showToast(res.joinedNow ? 'Seat reserved in auto split' : 'Left auto split');
          applyUnlockNotification(res.unlockedTier);
        }
      }
    });

    // Modals: Close handlers & forms
    [
      ['driver-modal-close-btn', 'driver-card-modal'],
      ['profile-modal-close-btn', 'profile-modal'],
      ['complaint-modal-close-btn', 'complaint-modal'],
      ['safety-audit-close-btn', 'safety-audit-modal']
    ].forEach(([btnId, modalId]) => {
      if ($(btnId)) $(btnId).addEventListener('click', () => $(modalId) && $(modalId).classList.add('hidden'));
      if ($(modalId)) {
        $(modalId).addEventListener('click', (ev) => {
          if (ev.target === $(modalId)) $(modalId).classList.add('hidden');
        });
      }
    });

    if ($('speak-driver-btn')) $('speak-driver-btn').addEventListener('click', () => speakDriverPhrase('local'));
    if ($('speak-english-btn')) $('speak-english-btn').addEventListener('click', () => speakDriverPhrase('english'));

    if ($('profile-save-btn')) {
      $('profile-save-btn').addEventListener('click', () => {
        Data.saveUserProfile({
          name: $('profile-name-input') ? $('profile-name-input').value : 'Guest Commuter',
          homeChowk: $('profile-home-select') ? $('profile-home-select').value : 'station'
        });
        renderProfilePill();
        renderProfileModal();
        showToast('Commuter handle saved');
      });
    }

    if ($('fill-sample-roll-btn')) {
      $('fill-sample-roll-btn').addEventListener('click', () => {
        if ($('verify-credential-input')) $('verify-credential-input').value = '123CS0042';
      });
    }

    if ($('verify-credential-btn')) {
      $('verify-credential-btn').addEventListener('click', () => {
        const res = Data.verifyByEmailOrRoll($('verify-credential-input') ? $('verify-credential-input').value : '');
        if ($('verify-feedback-line')) $('verify-feedback-line').textContent = res.message;
        renderProfilePill();
        renderProfileModal();
        if (res.ok) showToast('Verified as Campus Scout (2x weight)');
      });
    }

    if ($('copy-complaint-btn')) {
      $('copy-complaint-btn').addEventListener('click', () => {
        const body = $('complaint-ticket-body') ? $('complaint-ticket-body').value : '';
        if (global.navigator && global.navigator.clipboard) {
          global.navigator.clipboard.writeText(body).then(() => showToast('RMC civic grievance copied to clipboard')).catch(() => showToast('Select text box to copy'));
        }
      });
    }
    if ($('print-complaint-btn')) {
      $('print-complaint-btn').addEventListener('click', () => global.print && global.print());
    }

    // Safety Audit Sliders + Form Submit
    [
      ['audit-lighting-range', 'audit-lighting-val'],
      ['audit-crowd-range', 'audit-crowd-val'],
      ['audit-shops-range', 'audit-shops-val'],
      ['audit-autos-range', 'audit-autos-val']
    ].forEach(([rangeId, valId]) => {
      if ($(rangeId) && $(valId)) {
        $(rangeId).addEventListener('input', (ev) => {
          $(valId).textContent = `${ev.target.value}/5`;
        });
      }
    });

    if ($('safety-audit-form')) {
      $('safety-audit-form').addEventListener('submit', (ev) => {
        ev.preventDefault();
        const hubId = $('audit-modal-hub-id') ? $('audit-modal-hub-id').value : '';
        const res = Data.submitSafetyAudit(hubId, {
          lighting: $('audit-lighting-range') ? $('audit-lighting-range').value : 3,
          crowd: $('audit-crowd-range') ? $('audit-crowd-range').value : 3,
          shops: $('audit-shops-range') ? $('audit-shops-range').value : 3,
          autoAvail: $('audit-autos-range') ? $('audit-autos-range').value : 3
        });
        if ($('safety-audit-modal')) $('safety-audit-modal').classList.add('hidden');
        renderHubMarkers();
        recomputeAndRender();
        renderProfilePill();
        showToast('4-Factor Chowk Safety Audit saved');
        applyUnlockNotification(res.actionRes && res.actionRes.unlockedTier);
      });
    }

    // Mobile Bottom Sheet Handle & Top Bar
    if ($('mobile-route-pill')) {
      $('mobile-route-pill').addEventListener('click', () => {
        setActiveTab('route');
        setSheetMode('full');
        if ($('pickup-search-input')) $('pickup-search-input').focus();
      });
    }

    const handle = $('sheet-drag-handle');
    if (handle) {
      let startY = null;
      let startH = null;
      const panel = $('control-panel');

      handle.addEventListener('click', () => {
        const order = { peek: 'half', half: 'full', full: 'peek' };
        setSheetMode(order[state.sheetMode] || 'half');
      });

      handle.addEventListener('touchstart', (ev) => {
        if (!panel || !ev.touches.length) return;
        startY = ev.touches[0].clientY;
        startH = panel.getBoundingClientRect().height;
        panel.classList.add('dragging');
      }, { passive: true });

      handle.addEventListener('touchmove', (ev) => {
        if (startY === null || !panel || !ev.touches.length) return;
        const delta = startY - ev.touches[0].clientY;
        const clamped = Math.max(120, Math.min(global.innerHeight * 0.9, startH + delta));
        panel.style.height = `${clamped}px`;
      }, { passive: true });

      handle.addEventListener('touchend', () => {
        if (startY === null || !panel) return;
        const h = panel.getBoundingClientRect().height;
        panel.style.height = '';
        panel.classList.remove('dragging');
        startY = null;
        startH = null;
        const pct = h / global.innerHeight;
        setSheetMode(pct > 0.72 ? 'full' : (pct < 0.34 ? 'peek' : 'half'));
      });
    }
  }

  /* -------------------------------------------------------------------------- */
  /* Bootstrap                                                                  */
  /* -------------------------------------------------------------------------- */
  function init() {
    const prefs = Data.getPrefs();
    state.afterDark = Boolean(prefs.afterDark);
    state.avoidPotholes = Boolean(prefs.avoidPotholes);
    state.showPotholes = prefs.showPotholes !== false;
    state.showNetwork = Boolean(prefs.showNetwork);

    initMap();
    syncToggleButtons();
    renderProfilePill();
    syncSelectElements();
    renderHubMarkers();
    renderHazardMarkers();
    recomputeAndRender();
    renderCommunityTab();
    bindEvents();
    refreshIcons();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
