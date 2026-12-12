// router.js — Multi-hop Dijkstra pathfinding, road-waypoint hazard matching,
// private-auto benchmark, after-8-PM filtering, and overcharge evaluation.

(function (global) {
  'use strict';

  const EARTH_RADIUS_KM = 6371;
  const ROAD_WINDING_FACTOR = 1.35;
  const TRANSFER_WAIT_MINUTES = 3;

  const toRadians = (deg) => (deg * Math.PI) / 180;

  function getHaversineKm(hubA, hubB) {
    if (!hubA || !hubB || hubA.id === hubB.id) return 0;

    const dLat = toRadians(hubB.lat - hubA.lat);
    const dLng = toRadians(hubB.lng - hubA.lng);
    const lat1 = toRadians(hubA.lat);
    const lat2 = toRadians(hubB.lat);

    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
    return EARTH_RADIUS_KM * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  function distPointToSegmentMeters(lat, lng, ptA, ptB) {
    if (!ptA || !ptB) return Infinity;
    const latA = Array.isArray(ptA) ? ptA[0] : ptA.lat;
    const lngA = Array.isArray(ptA) ? ptA[1] : ptA.lng;
    const latB = Array.isArray(ptB) ? ptB[0] : ptB.lat;
    const lngB = Array.isArray(ptB) ? ptB[1] : ptB.lng;

    const refLat = (((latA + latB) * 0.5) * Math.PI) / 180;
    const mPerLat = 111132;
    const mPerLng = 111320 * Math.cos(refLat);

    const ax = lngA * mPerLng;
    const ay = latA * mPerLat;
    const bx = lngB * mPerLng;
    const by = latB * mPerLat;
    const px = lng * mPerLng;
    const py = lat * mPerLat;

    const dx = bx - ax;
    const dy = by - ay;
    const lenSq = dx * dx + dy * dy;
    const t = lenSq === 0 ? 0 : Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / lenSq));

    const rx = px - (ax + t * dx);
    const ry = py - (ay + t * dy);
    return Math.sqrt(rx * rx + ry * ry);
  }

  function distPointToEdgeMeters(lat, lng, edge, hubA, hubB) {
    const pts = Array.isArray(edge.waypoints) && edge.waypoints.length >= 2
      ? edge.waypoints
      : [hubA, hubB];

    let minMeters = Infinity;
    for (let i = 0; i < pts.length - 1; i++) {
      const d = distPointToSegmentMeters(lat, lng, pts[i], pts[i + 1]);
      if (d < minMeters) minMeters = d;
    }
    return minMeters;
  }

  function evaluateEdgeHazards(edge, hubA, hubB, activeHazards, afterDark) {
    const matched = [];
    let penalty = 0;

    if (!activeHazards || activeHazards.length === 0) {
      return { matched, penalty };
    }

    for (const h of activeHazards) {
      if (!h || h.status === 'fixed') continue;

      const isMatch =
        h.corridorId && edge.corridorId
          ? h.corridorId === edge.corridorId
          : distPointToEdgeMeters(h.lat, h.lng, edge, hubA, hubB) <= 240;

      if (!isMatch) continue;

      matched.push(h);
      if (h.severity === 'Deep Pothole') {
        penalty += 140;
      } else if (h.severity === 'Waterlogging') {
        penalty += edge.vehicle === 'E-Rickshaw' ? 175 : 110;
      } else if (h.severity === 'Bumpy Stretch') {
        penalty += 55;
      } else if (h.severity === 'No Streetlight') {
        penalty += afterDark ? 95 : 10;
      }
    }

    return { matched, penalty };
  }

  function computePrivateAutoBenchmark(hubA, hubB, afterDark) {
    const straightKm = getHaversineKm(hubA, hubB);
    const roadKm = Math.max(0.8, straightKm * ROAD_WINDING_FACTOR);

    const rawDayMid = roadKm <= 1.5 ? 40 : 40 + (roadKm - 1.5) * 22;
    const dayMid = Math.max(40, Math.round(rawDayMid / 5) * 5);
    const mid = Math.round((dayMid * (afterDark ? 1.25 : 1.0)) / 5) * 5;
    const min = Math.max(35, Math.round((mid * 0.9) / 5) * 5);
    const max = Math.max(min + 15, Math.round((mid * 1.1) / 5) * 5);

    return {
      straightKm: Number(straightKm.toFixed(2)),
      roadKm: Number(roadKm.toFixed(1)),
      min,
      mid,
      max,
      dayMid,
      estimatedMinutes: Math.max(4, Math.round(roadKm * 2.35)),
      nightApplied: Boolean(afterDark)
    };
  }

  function buildAdjacency(hubMap, edges, afterDark) {
    const adj = {};
    for (const id of Object.keys(hubMap)) adj[id] = [];

    for (const edge of edges) {
      if (!hubMap[edge.from] || !hubMap[edge.to]) continue;
      if (afterDark && !edge.nightAvailable) continue;
      adj[edge.from].push(edge);
    }
    return adj;
  }

  function runDijkstra(startId, endId, hubMap, edges, options = {}) {
    const mode = options.mode === 'fastest' ? 'fastest' : 'cheapest';
    const afterDark = Boolean(options.afterDark);
    const avoidPotholes = Boolean(options.avoidPotholes);
    const hazards = Array.isArray(options.hazards) ? options.hazards : [];

    if (!startId || !endId || startId === endId || !hubMap[startId] || !hubMap[endId]) {
      return null;
    }

    const adj = buildAdjacency(hubMap, edges, afterDark);
    const dist = {};
    const prevEdge = {};
    const visited = {};
    const queue = [{ id: startId, cost: 0 }];

    for (const id of Object.keys(hubMap)) dist[id] = Infinity;
    dist[startId] = 0;

    while (queue.length > 0) {
      let bestIdx = 0;
      for (let q = 1; q < queue.length; q++) {
        if (queue[q].cost < queue[bestIdx].cost) bestIdx = q;
      }
      const { id: u } = queue.splice(bestIdx, 1)[0];

      if (visited[u]) continue;
      visited[u] = true;
      if (u === endId) break;

      for (const edge of adj[u] || []) {
        const v = edge.to;
        if (visited[v]) continue;

        const transferPenalty = u === startId ? 0 : TRANSFER_WAIT_MINUTES;
        let edgeCost =
          mode === 'cheapest'
            ? edge.fare * 10000 + (edge.minutes + transferPenalty) * 10 + (u === startId ? 0 : 15)
            : (edge.minutes + transferPenalty) * 10000 + edge.fare * 10;

        if (avoidPotholes && hazards.length > 0) {
          const hazEval = evaluateEdgeHazards(edge, hubMap[edge.from], hubMap[edge.to], hazards, afterDark);
          edgeCost += hazEval.penalty * 2200;
        }

        const candidate = dist[u] + edgeCost;
        if (candidate < dist[v]) {
          dist[v] = candidate;
          prevEdge[v] = edge;
          queue.push({ id: v, cost: candidate });
        }
      }
    }

    if (!prevEdge[endId]) return null;

    const legs = [];
    let cursor = endId;
    for (let guard = 0; cursor !== startId && guard < 50; guard++) {
      const step = prevEdge[cursor];
      if (!step) return null;
      legs.unshift(step);
      cursor = step.from;
    }

    return summarizeRoute(legs, hubMap, mode, afterDark, hazards);
  }

  function summarizeRoute(legs, hubMap, mode, afterDark, hazards) {
    let totalFare = 0;
    let rideMinutes = 0;
    let totalDistanceKm = 0;
    let trustSum = 0;
    let hasTotoWaterlogWarning = false;

    const pathHubIds = [legs[0].from];
    const isolatedStops = [];
    const vehicleCounts = { 'Shared Auto': 0, 'E-Rickshaw': 0 };
    const seenHazards = new Set();
    const uniqueHazards = [];

    for (const leg of legs) {
      totalFare += Number(leg.fare) || 0;
      rideMinutes += Number(leg.minutes) || 0;
      pathHubIds.push(leg.to);
      trustSum += Number(leg.trustScore) || 88;

      const hFrom = hubMap[leg.from];
      const hTo = hubMap[leg.to];
      totalDistanceKm += getHaversineKm(hFrom, hTo) * ROAD_WINDING_FACTOR;

      vehicleCounts[leg.vehicle === 'E-Rickshaw' ? 'E-Rickshaw' : 'Shared Auto'] += 1;

      const legHaz = evaluateEdgeHazards(leg, hFrom, hTo, hazards || [], afterDark);
      for (const hz of legHaz.matched) {
        if (hz.severity === 'Waterlogging' && leg.vehicle === 'E-Rickshaw') {
          hasTotoWaterlogWarning = true;
        }
        if (!seenHazards.has(hz.id)) {
          seenHazards.add(hz.id);
          uniqueHazards.push(hz);
        }
      }
    }

    for (const id of pathHubIds) {
      const hub = hubMap[id];
      if (hub && hub.nightSafety === 'isolated') isolatedStops.push(hub);
    }

    let deepCount = 0;
    let waterlogCount = 0;
    let bumpyCount = 0;
    let darkCount = 0;
    for (const hz of uniqueHazards) {
      if (hz.severity === 'Deep Pothole') deepCount++;
      else if (hz.severity === 'Waterlogging') waterlogCount++;
      else if (hz.severity === 'Bumpy Stretch') bumpyCount++;
      else if (hz.severity === 'No Streetlight') darkCount++;
    }

    const potholeCount = deepCount + bumpyCount + waterlogCount;
    let comfortBadge;
    if (hasTotoWaterlogWarning) {
      comfortBadge = { tier: 'waterlog', label: 'Waterlogged — Avoid in E-Rickshaw' };
    } else if (potholeCount === 0 && darkCount === 0) {
      comfortBadge = { tier: 'smooth', label: 'Smooth Road' };
    } else if (deepCount > 0 || potholeCount >= 2) {
      comfortBadge = {
        tier: 'rough',
        label: `${potholeCount} Pothole${potholeCount > 1 ? 's' : ''} Reported`
      };
    } else if (potholeCount === 1) {
      comfortBadge = { tier: 'bumpy', label: '1 Bumpy Stretch' };
    } else {
      comfortBadge = { tier: 'bumpy', label: 'Low Light Stretch' };
    }

    const transfers = Math.max(0, legs.length - 1);
    const waitMinutes = transfers * TRANSFER_WAIT_MINUTES;

    return {
      mode,
      afterDark: Boolean(afterDark),
      legs,
      pathHubIds,
      transfers,
      totalFare,
      rideMinutes,
      waitMinutes,
      totalMinutes: rideMinutes + waitMinutes,
      totalDistanceKm: Number(totalDistanceKm.toFixed(1)),
      isolatedStops,
      vehicleCounts,
      hazards: uniqueHazards,
      hazardCount: uniqueHazards.length,
      potholeCount,
      comfortBadge,
      trustScore: Math.min(99, Math.round(trustSum / Math.max(1, legs.length))),
      signature: legs.map((l) => l.id).join('>')
    };
  }

  function buildNightWarnings(dayCheapest, nightCheapest, nightFastest, hubMap) {
    const warnings = [];
    if (!dayCheapest && !nightCheapest) return warnings;

    if (dayCheapest && !nightCheapest) {
      const cutoffLegs = dayCheapest.legs
        .filter((l) => !l.nightAvailable)
        .slice()
        .sort((a, b) => String(a.lastRide || '99:99').localeCompare(String(b.lastRide || '99:99')));

      if (cutoffLegs.length > 0) {
        const closed = cutoffLegs[0];
        const fromHub = hubMap[closed.from];
        const toHub = hubMap[closed.to];
        warnings.push({
          severity: 'danger',
          title: `Shared transit shuts down after ${closed.lastRide}`,
          detail: `${closed.vehicle || 'Shared Auto'} from ${fromHub ? fromHub.name : closed.from} to ${toHub ? toHub.name : closed.to} stops after ${closed.lastRide}. Expect +25% night private auto rate.`
        });
      } else {
        warnings.push({
          severity: 'danger',
          title: 'No active shared route after 8:00 PM',
          detail: 'Use the Private Auto Night Benchmark below or verify stand availability before boarding.'
        });
      }
      return warnings;
    }

    if (dayCheapest && nightCheapest && dayCheapest.signature !== nightCheapest.signature) {
      const blocked = dayCheapest.legs.filter((l) => !l.nightAvailable);
      const diff = nightCheapest.totalFare - dayCheapest.totalFare;
      if (blocked.length > 0) {
        const stopped = blocked[0];
        const sFrom = hubMap[stopped.from];
        const sTo = hubMap[stopped.to];
        const diffLabel = diff > 0 ? ` (+₹${diff})` : '';
        warnings.push({
          severity: 'amber',
          title: `Night Reroute Active — Cutoff at ${stopped.lastRide}`,
          detail: `${stopped.vehicle} (${sFrom ? sFrom.name : stopped.from} → ${sTo ? sTo.name : stopped.to}) stops at ${stopped.lastRide}. Rerouted via active night corridor${diffLabel}.`
        });
      }
    }

    const activeRoute = nightCheapest || nightFastest;
    if (activeRoute && activeRoute.isolatedStops.length > 0) {
      const names = activeRoute.isolatedStops.map((h) => h.name).join(', ');
      warnings.push({
        severity: 'amber',
        title: `Low Streetlight Alert: ${names}`,
        detail: 'This corridor passes an isolated junction after 8 PM (Lighting Score ≤ 2/5). Wait near lit shops while transferring.'
      });
    }

    return warnings;
  }

  function planTrip(startId, endId, hubMap, edges, optionsOrAfterDark) {
    const opts =
      typeof optionsOrAfterDark === 'object' && optionsOrAfterDark !== null
        ? optionsOrAfterDark
        : { afterDark: Boolean(optionsOrAfterDark) };

    const afterDark = Boolean(opts.afterDark);
    const avoidPotholes = Boolean(opts.avoidPotholes);
    const hazards = Array.isArray(opts.hazards) ? opts.hazards : [];

    const fromHub = hubMap[startId];
    const toHub = hubMap[endId];
    if (!fromHub || !toHub || startId === endId) return null;

    const privateBenchmark = computePrivateAutoBenchmark(fromHub, toHub, afterDark);
    const dayCheapest = runDijkstra(startId, endId, hubMap, edges, {
      mode: 'cheapest',
      afterDark: false,
      avoidPotholes: false,
      hazards
    });
    const baselineCheapest = runDijkstra(startId, endId, hubMap, edges, {
      mode: 'cheapest',
      afterDark,
      avoidPotholes: false,
      hazards
    });
    const activeCheapest = runDijkstra(startId, endId, hubMap, edges, {
      mode: 'cheapest',
      afterDark,
      avoidPotholes,
      hazards
    });
    const activeFastest = runDijkstra(startId, endId, hubMap, edges, {
      mode: 'fastest',
      afterDark,
      avoidPotholes,
      hazards
    });

    const warnings = afterDark ? buildNightWarnings(dayCheapest, activeCheapest, activeFastest, hubMap) : [];

    if (avoidPotholes && baselineCheapest && activeCheapest && baselineCheapest.signature !== activeCheapest.signature) {
      warnings.push({
        severity: 'smooth',
        title: 'Smooth-Road Reroute Active',
        detail: `Avoided ${baselineCheapest.potholeCount} reported pothole/waterlogged stretch${baselineCheapest.potholeCount > 1 ? 'es' : ''} on the standard corridor.`
      });
    }

    return {
      fromHub,
      toHub,
      afterDark,
      avoidPotholes,
      cheapest: activeCheapest,
      fastest: activeFastest,
      dayCheapest,
      privateBenchmark,
      cheapestSavings: activeCheapest ? Math.max(0, privateBenchmark.mid - activeCheapest.totalFare) : 0,
      fastestSavings: activeFastest ? Math.max(0, privateBenchmark.mid - activeFastest.totalFare) : 0,
      nightWarnings: warnings,
      sameBestRoute: Boolean(activeCheapest && activeFastest && activeCheapest.signature === activeFastest.signature)
    };
  }

  function evaluateQuote(quotedAmount, tripPlan) {
    const quote = Number(quotedAmount);
    if (!tripPlan || !Number.isFinite(quote) || quote <= 0) return null;

    const shared = tripPlan.cheapest;
    const bench = tripPlan.privateBenchmark;
    const sharedFare = shared ? shared.totalFare : null;
    const ratioText = sharedFare ? (quote / sharedFare).toFixed(1) : null;
    const abovePrivate = quote - bench.mid;

    const gaugeMax = Math.max(bench.max * 1.65, quote * 1.1, 180);
    const markerPct = Math.max(3, Math.min(97, (quote / gaugeMax) * 100));
    const fairStopPct = sharedFare ? Math.max(8, Math.min(38, ((sharedFare * 1.35) / gaugeMax) * 100)) : 15;
    const privateStopPct = Math.max(fairStopPct + 12, Math.min(78, (bench.max / gaugeMax) * 100));

    if (sharedFare !== null) {
      if (quote <= Math.max(sharedFare + 5, Math.round(sharedFare * 1.25))) {
        return {
          tier: 'fair',
          badge: 'Fair Price',
          headline: 'Spot-on local shared fare',
          explanation: `Quoted ₹${quote} aligns with the verified ₹${sharedFare} shared route across ${shared.legs.length} ${shared.legs.length === 1 ? 'hop' : 'hops'}.`,
          actionTip: 'Confirm your exact drop chowk before boarding and keep small change handy.',
          sharedFare,
          privateMid: bench.mid,
          privateRange: `₹${bench.min}–₹${bench.max}`,
          ratioText,
          abovePrivate,
          markerPct,
          fairStopPct,
          privateStopPct
        };
      }

      if (quote <= bench.max) {
        const extraOverShared = quote - sharedFare;
        const isWithinPrivate = quote >= bench.min;
        return {
          tier: 'negotiate',
          badge: 'Slightly High — Negotiate',
          headline: isWithinPrivate
            ? `Private reserve rate — ₹${extraOverShared} above shared`
            : 'Above shared rate — counter lower',
          explanation: `Quoted ₹${quote} is ${ratioText}× the ₹${sharedFare} shared route${isWithinPrivate ? ` (within fair private reserve range ₹${bench.min}–₹${bench.max}).` : `. Shared autos/totos run this stretch for ₹${sharedFare}.`}`,
          actionTip: isWithinPrivate
            ? `If booking a full private auto, counter near ₹${bench.min}. Or save ₹${extraOverShared} on shared!`
            : `Ask for a shared seat ("share re jiba?") at ₹${sharedFare} or walk to ${tripPlan.fromHub.localName}.`,
          sharedFare,
          privateMid: bench.mid,
          privateRange: `₹${bench.min}–₹${bench.max}`,
          ratioText,
          abovePrivate,
          markerPct,
          fairStopPct,
          privateStopPct
        };
      }

      return {
        tier: 'overpriced',
        badge: 'Overpriced / Newcomer Tax',
        headline: `Do not pay ₹${quote} — walk away or negotiate hard`,
        explanation: `Quoted ₹${quote} is ${ratioText}× the ₹${sharedFare} shared route and ₹${Math.max(1, abovePrivate)} above the ₹${bench.mid} fair private rate.`,
        actionTip: `Offer ₹${bench.min}–₹${bench.mid} max for a private auto, or show the Driver Card for the ₹${sharedFare} shared route.`,
        sharedFare,
        privateMid: bench.mid,
        privateRange: `₹${bench.min}–₹${bench.max}`,
        ratioText,
        abovePrivate,
        markerPct,
        fairStopPct,
        privateStopPct
      };
    }

    if (quote <= bench.mid) {
      return {
        tier: 'fair',
        badge: 'Fair Price',
        headline: 'Fair night / private reserve rate',
        explanation: `Shared autos have stopped on this corridor after 8 PM. Quoted ₹${quote} is fair against the ₹${bench.min}–₹${bench.max} private benchmark.`,
        actionTip: 'Share vehicle plate details with a friend if traveling late.',
        sharedFare: null,
        privateMid: bench.mid,
        privateRange: `₹${bench.min}–₹${bench.max}`,
        ratioText: null,
        abovePrivate,
        markerPct,
        fairStopPct: 35,
        privateStopPct: 72
      };
    }

    if (quote <= bench.max) {
      return {
        tier: 'negotiate',
        badge: 'Slightly High — Negotiate',
        headline: 'Upper end of night private fare',
        explanation: `Quoted ₹${quote} is ₹${abovePrivate} above the ₹${bench.mid} midpoint for this ${bench.roadKm} km night trip.`,
        actionTip: `Counter cleanly at ₹${bench.min}–₹${bench.mid}.`,
        sharedFare: null,
        privateMid: bench.mid,
        privateRange: `₹${bench.min}–₹${bench.max}`,
        ratioText: null,
        abovePrivate,
        markerPct,
        fairStopPct: 35,
        privateStopPct: 72
      };
    }

    return {
      tier: 'overpriced',
      badge: 'Overpriced / Newcomer Tax',
      headline: `Excessive quote for ${bench.roadKm} km distance`,
      explanation: `Quoted ₹${quote} is ₹${abovePrivate} above the ₹${bench.mid} fair private benchmark (even with +25% after-8-PM surcharge).`,
      actionTip: `Negotiate down to ₹${bench.mid} or check another auto stand.`,
      sharedFare: null,
      privateMid: bench.mid,
      privateRange: `₹${bench.min}–₹${bench.max}`,
      ratioText: null,
      abovePrivate,
      markerPct,
      fairStopPct: 35,
      privateStopPct: 72
    };
  }

  global.RourkelaRouter = {
    getHaversineKm,
    distPointToSegmentMeters,
    computePrivateAutoBenchmark,
    runDijkstra,
    planTrip,
    evaluateQuote
  };
})(window);
