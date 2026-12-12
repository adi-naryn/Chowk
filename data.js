// data.js — Seeded Rourkela transit graph, real road waypoints, hazards,
// verified commuter profiles, community alerts, safety audits, and auto splits.

(function (global) {
  'use strict';

  const STORAGE_KEYS = {
    customHubs: 'chowk_custom_hubs_v2',
    customEdges: 'chowk_custom_edges_v2',
    verifications: 'chowk_fare_verifications_v2',
    userConfirmedEdges: 'chowk_user_confirmed_edges_v2',
    edgeAuthors: 'chowk_edge_authors_v2',
    prefs: 'chowk_prefs_v2',
    userProfile: 'chowk_user_profile_v2',
    hazards: 'chowk_hazards_v2',
    hazardVotes: 'chowk_hazard_votes_v2',
    posts: 'chowk_community_posts_v2',
    splits: 'chowk_auto_splits_v2',
    joinedSplits: 'chowk_joined_splits_v2',
    safetyAudits: 'chowk_safety_audits_v2'
  };

  const SEED_PROFILES = [
    { id: 'aarav', name: 'Aarav M.', tier: 'Verified Local', homeChowk: 'nit-gate', reports: 48 },
    { id: 'rohan', name: 'Rohan D.', tier: 'Verified Local', homeChowk: 'bisra-chowk', reports: 41 },
    { id: 'priya', name: 'Priya S.', tier: 'Campus Scout', homeChowk: 'sector-2', reports: 36 },
    { id: 'sneha', name: 'Sneha P.', tier: 'Verified Local', homeChowk: 'ambagan', reports: 29 },
    { id: 'bikram', name: 'Bikram K.', tier: 'Campus Scout', homeChowk: 'koel-nagar', reports: 22 },
    { id: 'ananya', name: 'Ananya R.', tier: 'New Commuter', homeChowk: 'chhend', reports: 5 }
  ];

  const DEFAULT_PROFILE = {
    id: 'me',
    name: 'Guest Commuter',
    homeChowk: 'nit-gate',
    tier: 'New Commuter',
    actionsCount: 0,
    verifiedVia: null
  };

  const SEED_HUBS = [
    {
      id: 'nit-gate',
      name: 'NIT Rourkela Main Gate',
      shortName: 'NIT Main Gate',
      localName: 'NIT Gate / Sector 2 Side',
      odiaName: 'ଏନ୍.ଆଇ.ଟି. ମୁଖ୍ୟ ଫାଟକ',
      hindiName: 'एन.आई.टी. मुख्य द्वार',
      spokenName: 'NIT Main Gate',
      lat: 22.25339,
      lng: 84.90097,
      lightingScore: 4,
      nightSafety: 'well-lit',
      safetyBreakdown: { lighting: 4, crowd: 5, shops: 4, autoAvail: 5 },
      lastAuditor: 'Aarav M.',
      lastAuditTier: 'Verified Local',
      lastAuditAgo: '24m ago',
      standNote: 'Shared autos and totos queue right outside Gate 1 near the tea stalls & SBI ATM.'
    },
    {
      id: 'station',
      name: 'Rourkela Railway Station',
      shortName: 'Rourkela Station',
      localName: 'Station Gate 1 / ଟେସନ୍',
      odiaName: 'ରାଉରକେଲା ରେଳ ଷ୍ଟେସନ',
      hindiName: 'राउरकेला रेलवे स्टेशन',
      spokenName: 'Rourkela Railway Station Gate One',
      lat: 22.22740,
      lng: 84.86360,
      lightingScore: 5,
      nightSafety: 'well-lit',
      safetyBreakdown: { lighting: 5, crowd: 5, shops: 5, autoAvail: 5 },
      lastAuditor: 'Rohan D.',
      lastAuditTier: 'Verified Local',
      lastAuditAgo: '15m ago',
      standNote: 'Walk 40m past the prepaid booth to Gate 1 exit for ₹10 shared autos to Bisra Chowk.'
    },
    {
      id: 'bisra-chowk',
      name: 'Bisra Chowk',
      shortName: 'Bisra Chowk',
      localName: 'Bisra Chowk / Station Chowk',
      odiaName: 'ବିସ୍ରା ଛକ',
      hindiName: 'बिसरा चौक',
      spokenName: 'Bisra Chowk',
      lat: 22.22668,
      lng: 84.86502,
      lightingScore: 5,
      nightSafety: 'well-lit',
      safetyBreakdown: { lighting: 5, crowd: 5, shops: 4, autoAvail: 5 },
      lastAuditor: 'Rohan D.',
      lastAuditTier: 'Verified Local',
      lastAuditAgo: '18m ago',
      standNote: 'Primary transfer stand: Sector 2 & NIT autos queue opposite the Bisra clock tower.'
    },
    {
      id: 'sector-2',
      name: 'Sector 2 Chowk',
      shortName: 'Sector 2',
      localName: 'Sector 2 Bus Stand / Durga Puja Padia',
      odiaName: 'ସେକ୍ଟର ୨ ଛକ',
      hindiName: 'सेक्टर 2 चौक',
      spokenName: 'Sector Two Chowk',
      lat: 22.24848,
      lng: 84.88800,
      lightingScore: 4,
      nightSafety: 'well-lit',
      safetyBreakdown: { lighting: 4, crowd: 4, shops: 4, autoAvail: 5 },
      lastAuditor: 'Priya S.',
      lastAuditTier: 'Campus Scout',
      lastAuditAgo: '32m ago',
      standNote: 'Board NIT-bound e-rickshaws or Koel Nagar autos beside Sector 2 market complex.'
    },
    {
      id: 'ambagan',
      name: 'Ambagan Market',
      shortName: 'Ambagan',
      localName: 'Ambagan / Ispat Market',
      odiaName: 'ଆମ୍ବବାଗାନ ବଜାର',
      hindiName: 'अंबागान मार्केट',
      spokenName: 'Ambagan Market',
      lat: 22.25568,
      lng: 84.86302,
      lightingScore: 4,
      nightSafety: 'well-lit',
      safetyBreakdown: { lighting: 4, crowd: 5, shops: 5, autoAvail: 4 },
      lastAuditor: 'Sneha P.',
      lastAuditTier: 'Verified Local',
      lastAuditAgo: '40m ago',
      standNote: 'Shared autos and e-rickshaws wait outside the Ambagan Daily Market main arch.'
    },
    {
      id: 'igh',
      name: 'Ispat General Hospital (IGH)',
      shortName: 'IGH Hospital',
      localName: 'IGH Gate / Sector 19 Hospital',
      odiaName: 'ଆଇ.ଜି.ଏଚ୍. ହସ୍ପିଟାଲ',
      hindiName: 'इस्पात जनरल अस्पताल (आईजीएच)',
      spokenName: 'IGH Hospital Gate',
      lat: 22.26413,
      lng: 84.86510,
      lightingScore: 4,
      nightSafety: 'well-lit',
      safetyBreakdown: { lighting: 4, crowd: 4, shops: 4, autoAvail: 4 },
      lastAuditor: 'Priya S.',
      lastAuditTier: 'Campus Scout',
      lastAuditAgo: '50m ago',
      standNote: '24x7 medical stand opposite IGH Casualty Gate; totos queue inside the main approach.'
    },
    {
      id: 'panposh',
      name: 'Panposh Chowk',
      shortName: 'Panposh',
      localName: 'Panposh Bridge / Gandhi Chowk',
      odiaName: 'ପାନପୋଷ ଛକ',
      hindiName: 'पानपोष चौक',
      spokenName: 'Panposh Gandhi Chowk',
      lat: 22.24816,
      lng: 84.81042,
      lightingScore: 4,
      nightSafety: 'well-lit',
      safetyBreakdown: { lighting: 4, crowd: 4, shops: 4, autoAvail: 4 },
      lastAuditor: 'Rohan D.',
      lastAuditTier: 'Verified Local',
      lastAuditAgo: '1h ago',
      standNote: 'Chhend and Civil Township autos line up before the Brahmani bridge approach.'
    },
    {
      id: 'udit-nagar',
      name: 'Udit Nagar Court Chowk',
      shortName: 'Udit Nagar',
      localName: 'Udit Nagar / Kacheri Chowk',
      odiaName: 'ଉଦିତ ନଗର କୋର୍ଟ ଛକ',
      hindiName: 'उदित नगर कोर्ट चौक',
      spokenName: 'Udit Nagar Kacheri Chowk',
      lat: 22.22915,
      lng: 84.84837,
      lightingScore: 4,
      nightSafety: 'well-lit',
      safetyBreakdown: { lighting: 4, crowd: 4, shops: 4, autoAvail: 4 },
      lastAuditor: 'Aarav M.',
      lastAuditTier: 'Verified Local',
      lastAuditAgo: '45m ago',
      standNote: 'Stand along Kacheri Road outside the Collectorate & Court main signal.'
    },
    {
      id: 'civil-township',
      name: 'Civil Township',
      shortName: 'Civil Township',
      localName: 'Civil Township / Main Road',
      odiaName: 'ସିଭିଲ୍ ଟାଉନସିପ୍',
      hindiName: 'सिविल टाउनशिप',
      spokenName: 'Civil Township',
      lat: 22.23803,
      lng: 84.82801,
      lightingScore: 3,
      nightSafety: 'moderate',
      safetyBreakdown: { lighting: 3, crowd: 3, shops: 3, autoAvail: 4 },
      lastAuditor: 'Sneha P.',
      lastAuditTier: 'Verified Local',
      lastAuditAgo: '1h ago',
      standNote: 'E-rickshaws and shared autos stop at the Civil Township T-junction near banks.'
    },
    {
      id: 'chhend',
      name: 'Chhend Colony',
      shortName: 'Chhend Colony',
      localName: 'Chhend / Gopabandhu Nagar',
      odiaName: 'ଛେଣ୍ଡ କଲୋନୀ',
      hindiName: 'छेंड कॉलोनी',
      spokenName: 'Chhend Colony',
      lat: 22.25104,
      lng: 84.82700,
      lightingScore: 3,
      nightSafety: 'moderate',
      safetyBreakdown: { lighting: 3, crowd: 3, shops: 3, autoAvail: 3 },
      lastAuditor: 'Ananya R.',
      lastAuditTier: 'New Commuter',
      lastAuditAgo: '2h ago',
      standNote: 'Shared autos wait at Kalinga Vihar Chhend entrance; totos run inside sector lanes.'
    },
    {
      id: 'koel-nagar',
      name: 'Koel Nagar',
      shortName: 'Koel Nagar',
      localName: 'Koel Nagar C-Block Chowk',
      odiaName: 'କୋଏଲ ନଗର',
      hindiName: 'कोएल नगर',
      spokenName: 'Koel Nagar C Block',
      lat: 22.26100,
      lng: 84.89664,
      lightingScore: 3,
      nightSafety: 'moderate',
      safetyBreakdown: { lighting: 3, crowd: 3, shops: 3, autoAvail: 3 },
      lastAuditor: 'Bikram K.',
      lastAuditTier: 'Campus Scout',
      lastAuditAgo: '1h ago',
      standNote: 'E-rickshaws and Ring Road autos stop near Koel Nagar Market C-Block arch.'
    },
    {
      id: 'hockey-stadium',
      name: 'Birsa Munda Hockey Stadium',
      shortName: 'Hockey Stadium',
      localName: 'Hockey Stadium / BPUT Gate',
      odiaName: 'ବିର୍ସା ମୁଣ୍ଡା ହକି ଷ୍ଟାଡିୟମ୍',
      hindiName: 'बिरसा मुंडा हॉकी स्टेडियम',
      spokenName: 'Birsa Munda Hockey Stadium',
      lat: 22.25298,
      lng: 84.84419,
      lightingScore: 3,
      nightSafety: 'moderate',
      safetyBreakdown: { lighting: 3, crowd: 3, shops: 2, autoAvail: 3 },
      lastAuditor: 'Bikram K.',
      lastAuditTier: 'Campus Scout',
      lastAuditAgo: '2h ago',
      standNote: 'Flag down Ring Road autos outside BPUT / Stadium Gate 1; sparse after 9 PM.'
    },
    {
      id: 'hanuman-vatika',
      name: 'Hanuman Vatika',
      shortName: 'Hanuman Vatika',
      localName: 'Hanuman Vatika Mandir',
      odiaName: 'ହନୁମାନ ବାଟିକା',
      hindiName: 'हनुमान वाटिका',
      spokenName: 'Hanuman Vatika Mandir',
      lat: 22.24710,
      lng: 84.83541,
      lightingScore: 3,
      nightSafety: 'moderate',
      safetyBreakdown: { lighting: 3, crowd: 3, shops: 3, autoAvail: 3 },
      lastAuditor: 'Aarav M.',
      lastAuditTier: 'Verified Local',
      lastAuditAgo: '2h ago',
      standNote: 'Shared autos and totos pause outside temple main gate until evening aarti.'
    },
    {
      id: 'sector-19',
      name: 'Sector 19',
      shortName: 'Sector 19',
      localName: 'Sector 19 Market / Ispat Club',
      odiaName: 'ସେକ୍ଟର ୧୯',
      hindiName: 'सेक्टर 19',
      spokenName: 'Sector Nineteen Market',
      lat: 22.26204,
      lng: 84.86146,
      lightingScore: 3,
      nightSafety: 'moderate',
      safetyBreakdown: { lighting: 3, crowd: 3, shops: 3, autoAvail: 4 },
      lastAuditor: 'Priya S.',
      lastAuditTier: 'Campus Scout',
      lastAuditAgo: '1h ago',
      standNote: 'E-rickshaws loop from Sector 19 shopping row toward IGH and Ambagan.'
    },
    {
      id: 'sector-5',
      name: 'Sector 5 / Ring Road',
      shortName: 'Sector 5',
      localName: 'Sector 5 / Sector 6 Ring Road',
      odiaName: 'ସେକ୍ଟର ୫ / ରିଙ୍ଗ ରୋଡ୍',
      hindiName: 'सेक्टर 5 रिंग रोड',
      spokenName: 'Sector Five Ring Road',
      lat: 22.25655,
      lng: 84.87550,
      lightingScore: 2,
      nightSafety: 'isolated',
      safetyBreakdown: { lighting: 2, crowd: 2, shops: 2, autoAvail: 3 },
      lastAuditor: 'Sneha P.',
      lastAuditTier: 'Verified Local',
      lastAuditAgo: '55m ago',
      standNote: 'Ring Road crossing near Sector 5 post office — dimly lit stretch after 8:30 PM.'
    },
    {
      id: 'sector-4',
      name: 'Sector 4 Market',
      shortName: 'Sector 4',
      localName: 'Sector 4 Market / Telephone Bhavan',
      odiaName: 'ସେକ୍ଟର ୪ ବଜାର',
      hindiName: 'सेक्टर 4 मार्केट',
      spokenName: 'Sector Four Market',
      lat: 22.25023,
      lng: 84.87909,
      lightingScore: 3,
      nightSafety: 'moderate',
      safetyBreakdown: { lighting: 3, crowd: 3, shops: 4, autoAvail: 3 },
      lastAuditor: 'Priya S.',
      lastAuditTier: 'Campus Scout',
      lastAuditAgo: '1h ago',
      standNote: 'Autos pause along Ring Road facing the Sector 4 Market row.'
    },
    {
      id: 'bondamunda',
      name: 'Bondamunda Station',
      shortName: 'Bondamunda',
      localName: 'Bondamunda / Diesel Colony',
      odiaName: 'ବନ୍ଧମୁଣ୍ଡା ଷ୍ଟେସନ',
      hindiName: 'बंडामुंडा स्टेशन',
      spokenName: 'Bondamunda Station',
      lat: 22.25915,
      lng: 84.94041,
      lightingScore: 2,
      nightSafety: 'isolated',
      safetyBreakdown: { lighting: 2, crowd: 2, shops: 2, autoAvail: 2 },
      lastAuditor: 'Rohan D.',
      lastAuditTier: 'Verified Local',
      lastAuditAgo: '3h ago',
      standNote: 'Shared autos depart near Bondamunda level crossing; last ride typically 20:00.'
    },
    {
      id: 'sti-chowk',
      name: 'STI Chowk',
      shortName: 'STI Chowk',
      localName: 'STI Chowk / Vedvyas Road',
      odiaName: 'ଏସ୍.ଟି.ଆଇ. ଛକ',
      hindiName: 'एस.ଟି.आई. चौक',
      spokenName: 'STI Chowk',
      lat: 22.23327,
      lng: 84.82027,
      lightingScore: 2,
      nightSafety: 'isolated',
      safetyBreakdown: { lighting: 2, crowd: 2, shops: 1, autoAvail: 2 },
      lastAuditor: 'Rohan D.',
      lastAuditTier: 'Verified Local',
      lastAuditAgo: '2h ago',
      standNote: 'Highway underpass junction; avoid waiting on the outer shoulder after 8 PM.'
    }
  ];

  // Road-following waypoints aligned to Rourkela's Ring Road, Station Road,
  // Kacheri Road, Panposh Road, and Steel Township avenues.
  const SEED_CORRIDORS = [
    {
      id: 'station__bisra-chowk',
      a: 'station',
      b: 'bisra-chowk',
      fare: 10,
      vehicle: 'Shared Auto',
      minutes: 3,
      frequency: 'Every 2 min',
      lastRide: '23:15',
      nightAvailable: true,
      verifications: 214,
      authorName: 'Aarav M.',
      authorTier: 'Verified Local',
      updatedAgo: '12m ago',
      trustScore: 98,
      waypoints: [[22.2274, 84.8636], [22.2274, 84.86367], [22.22685, 84.86366], [22.22688, 84.86371], [22.22713, 84.86415], [22.22749, 84.86489], [22.22757, 84.86521], [22.22727, 84.86521], [22.22674, 84.86504], [22.22668, 84.86502]],
      standTipForward: 'Exit Station Gate 1 past prepaid booth; yell "Bisra Chowk" for ₹10 seat.',
      standTipReverse: 'Catch any station-side auto under the Bisra clock tower corner.'
    },
    {
      id: 'station__udit-nagar',
      a: 'station',
      b: 'udit-nagar',
      fare: 10,
      vehicle: 'Shared Auto',
      minutes: 5,
      frequency: 'Every 4 min',
      lastRide: '22:30',
      nightAvailable: true,
      verifications: 162,
      authorName: 'Sneha P.',
      authorTier: 'Verified Local',
      updatedAgo: '26m ago',
      trustScore: 95,
      waypoints: [[22.2274, 84.8636], [22.2274, 84.86367], [22.22685, 84.86366], [22.22682, 84.86362], [22.22637, 84.86283], [22.22627, 84.86264], [22.22574, 84.86164], [22.22527, 84.86078], [22.22533, 84.86055], [22.22556, 84.85965], [22.22558, 84.8595], [22.22564, 84.8591], [22.22576, 84.85827], [22.22588, 84.85746], [22.22597, 84.85663], [22.22597, 84.85659], [22.22603, 84.85602], [22.2261, 84.8553], [22.22614, 84.85482], [22.22617, 84.85454], [22.22622, 84.85399], [22.22624, 84.85365], [22.22625, 84.85358], [22.22629, 84.85308], [22.22629, 84.85303], [22.22635, 84.85221], [22.22643, 84.85109], [22.22649, 84.85019], [22.22649, 84.85013], [22.22653, 84.84963], [22.22662, 84.84828], [22.22667, 84.8476], [22.2271, 84.84768], [22.22774, 84.84768], [22.228, 84.84768], [22.22816, 84.84768], [22.22821, 84.84767], [22.22825, 84.84767], [22.22888, 84.84766], [22.22927, 84.84648], [22.22971, 84.84664], [22.22963, 84.8469], [22.22915, 84.84837]],
      standTipForward: 'Board outside Station Road auto bay heading toward Kacheri / Udit Nagar.',
      standTipReverse: 'Flag down Station-bound autos on Kacheri Road opposite Court signal.'
    },
    {
      id: 'bisra-chowk__udit-nagar',
      a: 'bisra-chowk',
      b: 'udit-nagar',
      fare: 10,
      vehicle: 'E-Rickshaw',
      minutes: 5,
      frequency: 'Every 3 min',
      lastRide: '21:45',
      nightAvailable: true,
      verifications: 118,
      authorName: 'Rohan D.',
      authorTier: 'Verified Local',
      updatedAgo: '41m ago',
      trustScore: 92,
      waypoints: [[22.22668, 84.86502], [22.22612, 84.86478], [22.22514, 84.86464], [22.22463, 84.86459], [22.22481, 84.86432], [22.22493, 84.86397], [22.22496, 84.8637], [22.22497, 84.86361], [22.22497, 84.86355], [22.22506, 84.86271], [22.22512, 84.86207], [22.22519, 84.86138], [22.22524, 84.86091], [22.22527, 84.86078], [22.22533, 84.86055], [22.22556, 84.85965], [22.22558, 84.8595], [22.22564, 84.8591], [22.22576, 84.85827], [22.22588, 84.85746], [22.22597, 84.85663], [22.22597, 84.85659], [22.22603, 84.85602], [22.2261, 84.8553], [22.22614, 84.85482], [22.22617, 84.85454], [22.22622, 84.85399], [22.22624, 84.85365], [22.22625, 84.85358], [22.22629, 84.85308], [22.22629, 84.85303], [22.22635, 84.85221], [22.22643, 84.85109], [22.22649, 84.85019], [22.22649, 84.85013], [22.22653, 84.84963], [22.22662, 84.84828], [22.22667, 84.8476], [22.2271, 84.84768], [22.22774, 84.84768], [22.228, 84.84768], [22.22816, 84.84768], [22.22821, 84.84767], [22.22825, 84.84767], [22.22888, 84.84766], [22.22927, 84.84648], [22.22971, 84.84664], [22.22963, 84.8469], [22.22915, 84.84837]],
      standTipForward: 'Green totos queue beside Bisra medical lane heading to Court Chowk.',
      standTipReverse: 'E-rickshaws wait outside Court gate for Bisra & Railway Station.'
    },
    {
      id: 'bisra-chowk__sector-2',
      a: 'bisra-chowk',
      b: 'sector-2',
      fare: 10,
      vehicle: 'Shared Auto',
      minutes: 11,
      frequency: 'Every 3 min',
      lastRide: '22:15',
      nightAvailable: true,
      verifications: 179,
      authorName: 'Aarav M.',
      authorTier: 'Verified Local',
      updatedAgo: '18m ago',
      trustScore: 96,
      waypoints: [[22.22668, 84.86502], [22.22612, 84.86478], [22.22514, 84.86464], [22.22463, 84.86459], [22.22424, 84.86519], [22.22345, 84.86626], [22.22318, 84.86669], [22.22302, 84.86707], [22.22307, 84.8671], [22.2231, 84.86713], [22.22315, 84.86719], [22.22319, 84.86729], [22.22318, 84.86741], [22.22314, 84.86751], [22.22306, 84.86759], [22.22326, 84.86809], [22.22362, 84.86864], [22.22406, 84.86915], [22.22449, 84.8695], [22.22475, 84.86965], [22.22503, 84.86979], [22.22541, 84.86994], [22.22576, 84.87003], [22.22615, 84.87011], [22.22662, 84.87013], [22.22774, 84.87014], [22.22798, 84.87014], [22.22823, 84.87014], [22.22961, 84.87015], [22.23, 84.87016], [22.23024, 84.87021], [22.23053, 84.87033], [22.2308, 84.8705], [22.23131, 84.87087], [22.23149, 84.87101], [22.23296, 84.87219], [22.23298, 84.87218], [22.233, 84.87219], [22.23302, 84.8722], [22.23304, 84.87222], [22.23305, 84.87224], [22.23305, 84.87227], [22.23429, 84.87319], [22.23488, 84.87355], [22.23583, 84.87409], [22.23638, 84.87441], [22.23703, 84.87471], [22.23715, 84.87477], [22.2376, 84.87502], [22.23895, 84.87571], [22.2396, 84.87605], [22.24017, 84.87634], [22.24049, 84.87651], [22.24155, 84.87706], [22.24198, 84.87727], [22.24202, 84.87726], [22.24207, 84.87726], [22.24208, 84.87727], [22.2421, 84.87728], [22.24214, 84.87733], [22.24215, 84.87737], [22.24298, 84.87781], [22.24454, 84.87864], [22.24571, 84.87924], [22.24592, 84.87932], [22.24596, 84.87931], [22.24601, 84.87931], [22.24604, 84.87933], [22.24608, 84.87938], [22.24609, 84.87942], [22.24609, 84.87947], [22.24607, 84.87951], [22.24603, 84.87955], [22.24599, 84.87956], [22.24594, 84.87956], [22.2459, 84.87985], [22.24593, 84.88004], [22.24607, 84.88097], [22.24611, 84.88122], [22.24612, 84.88148], [22.24613, 84.8817], [22.24619, 84.88283], [22.24622, 84.88347], [22.24625, 84.88405], [22.24631, 84.88528], [22.24631, 84.88532], [22.24637, 84.88654], [22.24638, 84.88662], [22.24643, 84.88715], [22.24648, 84.88766], [22.24719, 84.8876], [22.24758, 84.88761], [22.24801, 84.88758], [22.24845, 84.88755], [22.24848, 84.888]],
      standTipForward: 'Wait on the Ring Road corner opposite Bisra clock tower; confirm "Sector 2".',
      standTipReverse: 'Board Station/Bisra autos at Sector 2 main market bus-bay.'
    },
    {
      id: 'bisra-chowk__nit-gate',
      a: 'bisra-chowk',
      b: 'nit-gate',
      fare: 20,
      vehicle: 'Shared Auto',
      minutes: 13,
      frequency: 'Every 6 min',
      lastRide: '22:30',
      nightAvailable: true,
      verifications: 96,
      authorName: 'Bikram K.',
      authorTier: 'Campus Scout',
      updatedAgo: '34m ago',
      trustScore: 91,
      waypoints: [[22.22668, 84.86502], [22.22612, 84.86478], [22.22514, 84.86464], [22.22463, 84.86459], [22.22424, 84.86519], [22.22345, 84.86626], [22.22318, 84.86669], [22.22302, 84.86707], [22.22307, 84.8671], [22.2231, 84.86713], [22.22315, 84.86719], [22.22319, 84.86729], [22.22318, 84.86741], [22.22314, 84.86751], [22.22306, 84.86759], [22.22326, 84.86809], [22.22362, 84.86864], [22.22406, 84.86915], [22.22449, 84.8695], [22.22475, 84.86965], [22.22503, 84.86979], [22.22541, 84.86994], [22.22576, 84.87003], [22.22615, 84.87011], [22.22662, 84.87013], [22.22774, 84.87014], [22.22798, 84.87014], [22.22823, 84.87014], [22.22961, 84.87015], [22.23, 84.87016], [22.23024, 84.87021], [22.23053, 84.87033], [22.2308, 84.8705], [22.23131, 84.87087], [22.23149, 84.87101], [22.23296, 84.87219], [22.23298, 84.87218], [22.233, 84.87219], [22.23302, 84.8722], [22.23304, 84.87222], [22.23305, 84.87224], [22.23305, 84.87227], [22.23429, 84.87319], [22.23488, 84.87355], [22.23583, 84.87409], [22.23638, 84.87441], [22.23703, 84.87471], [22.23715, 84.87477], [22.2376, 84.87502], [22.23895, 84.87571], [22.2396, 84.87605], [22.24017, 84.87634], [22.24049, 84.87651], [22.24155, 84.87706], [22.24198, 84.87727], [22.24202, 84.87726], [22.24207, 84.87726], [22.24208, 84.87727], [22.2421, 84.87728], [22.24214, 84.87733], [22.24215, 84.87737], [22.24298, 84.87781], [22.24454, 84.87864], [22.24571, 84.87924], [22.24592, 84.87932], [22.24596, 84.87931], [22.24601, 84.87931], [22.24604, 84.87933], [22.24608, 84.87938], [22.24609, 84.87942], [22.24609, 84.87947], [22.24607, 84.87951], [22.24603, 84.87955], [22.24599, 84.87956], [22.24594, 84.87956], [22.2459, 84.87985], [22.24593, 84.88004], [22.24607, 84.88097], [22.24611, 84.88122], [22.24612, 84.88148], [22.24613, 84.8817], [22.24619, 84.88283], [22.24622, 84.88347], [22.24625, 84.88405], [22.24631, 84.88528], [22.24631, 84.88532], [22.24637, 84.88654], [22.24638, 84.88662], [22.24643, 84.88715], [22.24648, 84.88766], [22.2465, 84.88793], [22.24659, 84.88876], [22.24664, 84.88944], [22.24667, 84.88972], [22.24668, 84.89005], [22.24675, 84.89138], [22.2468, 84.89266], [22.24684, 84.89343], [22.24688, 84.8942], [22.24754, 84.89416], [22.24806, 84.89414], [22.24866, 84.8941], [22.24925, 84.89407], [22.24969, 84.89405], [22.24974, 84.89433], [22.24999, 84.89503], [22.25074, 84.89472], [22.25158, 84.89701], [22.25194, 84.89799], [22.25214, 84.89852], [22.25229, 84.89893], [22.25267, 84.89998], [22.2527, 84.90004], [22.25276, 84.90002], [22.25317, 84.9004], [22.2532, 84.9005], [22.25324, 84.90058], [22.25339, 84.90097]],
      standTipForward: 'Direct Ring Road express shared auto; boards 4 riders at Bisra corner.',
      standTipReverse: 'Catch Ring Road express autos right outside NIT Main Gate for Bisra.'
    },
    {
      id: 'sector-2__nit-gate',
      a: 'sector-2',
      b: 'nit-gate',
      fare: 5,
      vehicle: 'E-Rickshaw',
      minutes: 4,
      frequency: 'Every 2 min',
      lastRide: '20:30',
      nightAvailable: false,
      verifications: 243,
      authorName: 'Priya S.',
      authorTier: 'Campus Scout',
      updatedAgo: '9m ago',
      trustScore: 99,
      waypoints: [[22.24848, 84.888], [22.24856, 84.88933], [22.249, 84.8893], [22.24907, 84.89067], [22.24914, 84.89191], [22.24915, 84.89207], [22.24925, 84.89407], [22.24969, 84.89405], [22.24974, 84.89433], [22.24999, 84.89503], [22.25074, 84.89472], [22.25158, 84.89701], [22.25194, 84.89799], [22.25214, 84.89852], [22.25229, 84.89893], [22.25267, 84.89998], [22.2527, 84.90004], [22.25276, 84.90002], [22.25317, 84.9004], [22.2532, 84.9005], [22.25324, 84.90058], [22.25339, 84.90097]],
      standTipForward: 'Student e-rickshaws shuttle continuously from Sector 2 padia to NIT Gate.',
      standTipReverse: 'Board campus-gate totos straight to Sector 2 Durga Puja padia.'
    },
    {
      id: 'sector-2__sector-4',
      a: 'sector-2',
      b: 'sector-4',
      fare: 10,
      vehicle: 'E-Rickshaw',
      minutes: 4,
      frequency: 'Every 4 min',
      lastRide: '21:30',
      nightAvailable: true,
      verifications: 89,
      authorName: 'Priya S.',
      authorTier: 'Campus Scout',
      updatedAgo: '48m ago',
      trustScore: 89,
      waypoints: [[22.24848, 84.888], [22.24845, 84.88755], [22.2489, 84.88752], [22.24934, 84.88749], [22.24932, 84.88661], [22.24925, 84.88505], [22.24921, 84.88425], [22.2492, 84.88382], [22.24904, 84.88356], [22.24901, 84.88342], [22.24961, 84.88265], [22.24941, 84.88247], [22.24936, 84.88238], [22.24934, 84.8822], [22.2493, 84.8819], [22.24929, 84.88176], [22.24927, 84.88133], [22.24927, 84.88129], [22.24925, 84.8808], [22.24924, 84.88055], [22.24927, 84.88031], [22.24929, 84.88018], [22.24931, 84.87998], [22.24929, 84.87964], [22.24925, 84.8792], [22.25013, 84.87911], [22.25023, 84.87909]],
      standTipForward: 'Wait at Sector 2 west corner for Sector 4 / Telephone Bhavan totos.',
      standTipReverse: 'E-rickshaws wait outside Sector 4 market arch toward Sector 2.'
    },
    {
      id: 'nit-gate__koel-nagar',
      a: 'nit-gate',
      b: 'koel-nagar',
      fare: 10,
      vehicle: 'E-Rickshaw',
      minutes: 5,
      frequency: 'Every 4 min',
      lastRide: '21:15',
      nightAvailable: true,
      verifications: 131,
      authorName: 'Bikram K.',
      authorTier: 'Campus Scout',
      updatedAgo: '22m ago',
      trustScore: 93,
      waypoints: [[22.25339, 84.90097], [22.25341, 84.90102], [22.25365, 84.90093], [22.25406, 84.90077], [22.2543, 84.9008], [22.25467, 84.90064], [22.25416, 84.89923], [22.2545, 84.89913], [22.25453, 84.89912], [22.2551, 84.89918], [22.25517, 84.89918], [22.25688, 84.89935], [22.25738, 84.89947], [22.25799, 84.89951], [22.25859, 84.89958], [22.25882, 84.89968], [22.25972, 84.89981], [22.25975, 84.89936], [22.25977, 84.89917], [22.25978, 84.89904], [22.25981, 84.89867], [22.26004, 84.8979], [22.26009, 84.89771], [22.2601, 84.89763], [22.26017, 84.89646], [22.26002, 84.89627], [22.26005, 84.89609], [22.26025, 84.89614], [22.26077, 84.89625], [22.26097, 84.8963], [22.26121, 84.89632], [22.26123, 84.89664], [22.261, 84.89664]],
      standTipForward: 'Totos queue across from NIT Main Gate heading to Koel Nagar C-Block.',
      standTipReverse: 'Board at Koel Nagar C-Block arch toward NIT back/main gate.'
    },
    {
      id: 'nit-gate__sector-4',
      a: 'nit-gate',
      b: 'sector-4',
      fare: 10,
      vehicle: 'E-Rickshaw',
      minutes: 5,
      frequency: 'Every 4 min',
      lastRide: '20:15',
      nightAvailable: false,
      verifications: 108,
      authorName: 'Aarav M.',
      authorTier: 'Verified Local',
      updatedAgo: '52m ago',
      trustScore: 91,
      waypoints: [[22.25339, 84.90097], [22.25341, 84.90102], [22.25365, 84.90093], [22.25406, 84.90077], [22.2543, 84.9008], [22.25467, 84.90064], [22.25416, 84.89923], [22.2545, 84.89913], [22.25453, 84.89912], [22.2551, 84.89918], [22.25517, 84.89918], [22.2549, 84.89834], [22.2548, 84.89823], [22.25444, 84.89818], [22.25431, 84.89814], [22.25421, 84.89807], [22.25405, 84.89769], [22.25348, 84.89603], [22.25319, 84.89517], [22.25256, 84.89338], [22.25232, 84.89295], [22.25225, 84.89195], [22.25223, 84.89172], [22.25227, 84.89162], [22.25233, 84.89134], [22.2523, 84.89109], [22.25221, 84.89075], [22.25206, 84.89015], [22.25198, 84.88971], [22.25196, 84.88932], [22.25193, 84.88884], [22.2519, 84.88821], [22.25186, 84.88797], [22.25177, 84.88726], [22.25169, 84.88669], [22.25168, 84.88656], [22.25164, 84.88585], [22.25162, 84.88541], [22.2516, 84.88497], [22.2516, 84.88493], [22.25159, 84.88483], [22.25163, 84.88448], [22.25165, 84.8843], [22.25162, 84.8835], [22.25065, 84.88358], [22.25059, 84.88355], [22.2503, 84.88328], [22.24994, 84.88295], [22.24961, 84.88265], [22.24941, 84.88247], [22.24936, 84.88238], [22.24934, 84.8822], [22.2493, 84.8819], [22.24929, 84.88176], [22.24927, 84.88133], [22.24927, 84.88129], [22.24925, 84.8808], [22.24924, 84.88055], [22.24927, 84.88031], [22.24929, 84.88018], [22.24931, 84.87998], [22.24929, 84.87964], [22.24925, 84.8792], [22.25013, 84.87911], [22.25023, 84.87909]],
      standTipForward: 'Campus-side totos run to Sector 4 market before 8:15 PM cutoff.',
      standTipReverse: 'Catch NIT-bound totos beside Sector 4 Telephone Bhavan.'
    },
    {
      id: 'nit-gate__sector-5',
      a: 'nit-gate',
      b: 'sector-5',
      fare: 15,
      vehicle: 'Shared Auto',
      minutes: 6,
      frequency: 'Every 6 min',
      lastRide: '22:00',
      nightAvailable: true,
      verifications: 74,
      authorName: 'Rohan D.',
      authorTier: 'Verified Local',
      updatedAgo: '1h ago',
      trustScore: 87,
      waypoints: [[22.25339, 84.90097], [22.25341, 84.90102], [22.25365, 84.90093], [22.25406, 84.90077], [22.2543, 84.9008], [22.25467, 84.90064], [22.25416, 84.89923], [22.2545, 84.89913], [22.25453, 84.89912], [22.2551, 84.89918], [22.25517, 84.89918], [22.2549, 84.89834], [22.2548, 84.89823], [22.25444, 84.89818], [22.25431, 84.89814], [22.25421, 84.89807], [22.25405, 84.89769], [22.25348, 84.89603], [22.25319, 84.89517], [22.25256, 84.89338], [22.25232, 84.89295], [22.25225, 84.89195], [22.25223, 84.89172], [22.25227, 84.89162], [22.25233, 84.89134], [22.2523, 84.89109], [22.25221, 84.89075], [22.25206, 84.89015], [22.25198, 84.88971], [22.25196, 84.88932], [22.25193, 84.88884], [22.2519, 84.88821], [22.25186, 84.88797], [22.25177, 84.88726], [22.25169, 84.88669], [22.25168, 84.88656], [22.25164, 84.88585], [22.25162, 84.88541], [22.2516, 84.88497], [22.2516, 84.88493], [22.25159, 84.88483], [22.25163, 84.88448], [22.25165, 84.8843], [22.25162, 84.8835], [22.25065, 84.88358], [22.25059, 84.88355], [22.2503, 84.88328], [22.24994, 84.88295], [22.24961, 84.88265], [22.24941, 84.88247], [22.24936, 84.88238], [22.24934, 84.8822], [22.2493, 84.8819], [22.24929, 84.88176], [22.24927, 84.88133], [22.24927, 84.88129], [22.24925, 84.8808], [22.24924, 84.88055], [22.24927, 84.88031], [22.24929, 84.88018], [22.24949, 84.88019], [22.25032, 84.88014], [22.25186, 84.88004], [22.25213, 84.88], [22.25242, 84.87992], [22.25284, 84.87977], [22.25306, 84.87966], [22.25329, 84.87951], [22.25329, 84.87946], [22.25332, 84.87942], [22.25334, 84.8794], [22.25338, 84.87939], [22.25341, 84.87939], [22.25368, 84.87915], [22.25398, 84.8788], [22.25422, 84.87837], [22.25439, 84.878], [22.25452, 84.87756], [22.25458, 84.87712], [22.2547, 84.87711], [22.25561, 84.87709], [22.25604, 84.87708], [22.25626, 84.87707], [22.25656, 84.87706], [22.25655, 84.8755]],
      standTipForward: 'Flag down passing Ring Road shared autos outside NIT Main Gate.',
      standTipReverse: 'Wait on Ring Road outside Sector 5 post office toward NIT.'
    },
    {
      id: 'nit-gate__bondamunda',
      a: 'nit-gate',
      b: 'bondamunda',
      fare: 20,
      vehicle: 'Shared Auto',
      minutes: 14,
      frequency: 'Every 10 min',
      lastRide: '20:00',
      nightAvailable: false,
      verifications: 63,
      authorName: 'Aarav M.',
      authorTier: 'Verified Local',
      updatedAgo: '2h ago',
      trustScore: 84,
      waypoints: [[22.25339, 84.90097], [22.25341, 84.90102], [22.2535, 84.90128], [22.25386, 84.9023], [22.25389, 84.90238], [22.25358, 84.90252], [22.25302, 84.90276], [22.25343, 84.90389], [22.25357, 84.90427], [22.25374, 84.90477], [22.25366, 84.90481], [22.25356, 84.90486], [22.2529, 84.90511], [22.25323, 84.90609], [22.25346, 84.90673], [22.25356, 84.907], [22.25364, 84.90722], [22.25379, 84.90762], [22.25389, 84.90791], [22.25402, 84.90826], [22.25408, 84.90842], [22.2541, 84.90848], [22.25415, 84.90864], [22.25426, 84.90896], [22.25439, 84.90929], [22.25468, 84.9101], [22.25479, 84.91042], [22.2551, 84.91128], [22.25524, 84.91165], [22.25532, 84.91187], [22.25534, 84.91192], [22.25536, 84.91199], [22.25553, 84.91243], [22.25555, 84.91243], [22.25557, 84.91242], [22.25562, 84.91241], [22.25563, 84.91244], [22.25563, 84.9125], [22.25563, 84.91254], [22.25566, 84.91258], [22.2557, 84.91261], [22.25577, 84.91265], [22.25582, 84.91266], [22.2557, 84.9128], [22.25554, 84.91299], [22.25505, 84.91356], [22.25448, 84.9143], [22.25408, 84.91518], [22.25359, 84.91611], [22.25312, 84.91701], [22.25274, 84.9179], [22.25256, 84.91832], [22.25249, 84.91902], [22.25244, 84.91949], [22.25243, 84.9196], [22.25247, 84.92005], [22.25248, 84.92012], [22.25188, 84.9201], [22.25133, 84.92007], [22.25113, 84.92001], [22.25097, 84.91997], [22.25089, 84.91995], [22.25091, 84.92066], [22.25063, 84.92066], [22.25059, 84.92115], [22.25028, 84.92122], [22.25004, 84.92122], [22.25001, 84.92126], [22.24993, 84.92133], [22.24975, 84.92129], [22.24957, 84.92135], [22.24957, 84.92194], [22.24956, 84.92282], [22.24924, 84.92275], [22.24872, 84.92263], [22.24763, 84.9226], [22.24751, 84.92219], [22.24702, 84.92232], [22.2461, 84.92255], [22.24554, 84.92263], [22.24455, 84.92261], [22.24421, 84.92324], [22.24459, 84.92473], [22.24503, 84.92608], [22.24518, 84.92657], [22.24537, 84.92724], [22.24542, 84.92741], [22.24556, 84.92775], [22.24565, 84.92798], [22.24607, 84.92925], [22.24625, 84.92978], [22.24645, 84.93035], [22.24654, 84.93068], [22.2467, 84.93133], [22.24671, 84.93277], [22.2468, 84.93316], [22.2468, 84.93322], [22.24682, 84.93398], [22.24683, 84.93433], [22.24683, 84.93454], [22.24686, 84.93469], [22.24698, 84.93544], [22.24704, 84.93586], [22.24705, 84.93602], [22.24703, 84.93644], [22.24708, 84.93715], [22.24705, 84.93752], [22.24705, 84.93764], [22.24736, 84.93764], [22.24765, 84.93775], [22.24794, 84.93795], [22.24813, 84.93817], [22.2485, 84.93861], [22.24894, 84.93917], [22.24951, 84.93985], [22.24984, 84.94028], [22.25003, 84.9405], [22.25012, 84.94056], [22.25019, 84.94058], [22.25038, 84.94057], [22.25089, 84.94054], [22.25137, 84.94052], [22.25207, 84.94049], [22.25421, 84.94043], [22.25641, 84.94036], [22.2575, 84.94032], [22.25774, 84.94032], [22.25827, 84.94031], [22.2587, 84.94033], [22.25896, 84.94038], [22.25915, 84.94041]],
      standTipForward: 'Stand on the outer lane past Koel Nagar turnoff; stops around 8:00 PM.',
      standTipReverse: 'Shared autos depart near Bondamunda level crossing toward NIT.'
    },
    {
      id: 'koel-nagar__bondamunda',
      a: 'koel-nagar',
      b: 'bondamunda',
      fare: 15,
      vehicle: 'Shared Auto',
      minutes: 12,
      frequency: 'Every 12 min',
      lastRide: '20:15',
      nightAvailable: false,
      verifications: 51,
      authorName: 'Bikram K.',
      authorTier: 'Campus Scout',
      updatedAgo: '3h ago',
      trustScore: 82,
      waypoints: [[22.261, 84.89664], [22.26123, 84.89664], [22.26189, 84.89668], [22.26187, 84.89687], [22.26186, 84.89698], [22.26182, 84.8972], [22.26179, 84.89739], [22.26165, 84.89854], [22.26201, 84.89857], [22.262, 84.89882], [22.26198, 84.89926], [22.26198, 84.89929], [22.26198, 84.89936], [22.26195, 84.89956], [22.26195, 84.89961], [22.26192, 84.89982], [22.26191, 84.89992], [22.26187, 84.90018], [22.26175, 84.90092], [22.2616, 84.9016], [22.26158, 84.90167], [22.26151, 84.90179], [22.26155, 84.90192], [22.26174, 84.90224], [22.26185, 84.9025], [22.2619, 84.90292], [22.26186, 84.90309], [22.26191, 84.90358], [22.26192, 84.90384], [22.26162, 84.90476], [22.26126, 84.90472], [22.26091, 84.90467], [22.26078, 84.90466], [22.26076, 84.90467], [22.26075, 84.90469], [22.26073, 84.90477], [22.26072, 84.90485], [22.26023, 84.9048], [22.26017, 84.90496], [22.25962, 84.90484], [22.25935, 84.90475], [22.25927, 84.90502], [22.25909, 84.90559], [22.25886, 84.9055], [22.25856, 84.90539], [22.2585, 84.90537], [22.25831, 84.9053], [22.25811, 84.90522], [22.25797, 84.90517], [22.25755, 84.90501], [22.25742, 84.90495], [22.25724, 84.90579], [22.25717, 84.90678], [22.25715, 84.90711], [22.25716, 84.90728], [22.25671, 84.90804], [22.25637, 84.90854], [22.25629, 84.90917], [22.25622, 84.90974], [22.25618, 84.91091], [22.25611, 84.91206], [22.25593, 84.91253], [22.25582, 84.91266], [22.2557, 84.9128], [22.25554, 84.91299], [22.25505, 84.91356], [22.25448, 84.9143], [22.25408, 84.91518], [22.25359, 84.91611], [22.25312, 84.91701], [22.25274, 84.9179], [22.25256, 84.91832], [22.25249, 84.91902], [22.25244, 84.91949], [22.25243, 84.9196], [22.25247, 84.92005], [22.25248, 84.92012], [22.25188, 84.9201], [22.25133, 84.92007], [22.25113, 84.92001], [22.25097, 84.91997], [22.25089, 84.91995], [22.25091, 84.92066], [22.25063, 84.92066], [22.25059, 84.92115], [22.25028, 84.92122], [22.25004, 84.92122], [22.25001, 84.92126], [22.24993, 84.92133], [22.24975, 84.92129], [22.24957, 84.92135], [22.24957, 84.92194], [22.24956, 84.92282], [22.24924, 84.92275], [22.24872, 84.92263], [22.24763, 84.9226], [22.24751, 84.92219], [22.24702, 84.92232], [22.2461, 84.92255], [22.24554, 84.92263], [22.24455, 84.92261], [22.24421, 84.92324], [22.24459, 84.92473], [22.24503, 84.92608], [22.24518, 84.92657], [22.24537, 84.92724], [22.24542, 84.92741], [22.24556, 84.92775], [22.24565, 84.92798], [22.24607, 84.92925], [22.24625, 84.92978], [22.24645, 84.93035], [22.24654, 84.93068], [22.2467, 84.93133], [22.24671, 84.93277], [22.2468, 84.93316], [22.2468, 84.93322], [22.24682, 84.93398], [22.24683, 84.93433], [22.24683, 84.93454], [22.24686, 84.93469], [22.24698, 84.93544], [22.24704, 84.93586], [22.24705, 84.93602], [22.24703, 84.93644], [22.24708, 84.93715], [22.24705, 84.93752], [22.24705, 84.93764], [22.24736, 84.93764], [22.24765, 84.93775], [22.24794, 84.93795], [22.24813, 84.93817], [22.2485, 84.93861], [22.24894, 84.93917], [22.24951, 84.93985], [22.24984, 84.94028], [22.25003, 84.9405], [22.25012, 84.94056], [22.25019, 84.94058], [22.25038, 84.94057], [22.25089, 84.94054], [22.25137, 84.94052], [22.25207, 84.94049], [22.25421, 84.94043], [22.25641, 84.94036], [22.2575, 84.94032], [22.25774, 84.94032], [22.25827, 84.94031], [22.2587, 84.94033], [22.25896, 84.94038], [22.25915, 84.94041]],
      standTipForward: 'Bondamunda autos pick up near Koel Nagar water tank; rare after 8:15 PM.',
      standTipReverse: 'Wait at Bondamunda Diesel Colony gate for Koel Nagar autos.'
    },
    {
      id: 'koel-nagar__sector-5',
      a: 'koel-nagar',
      b: 'sector-5',
      fare: 15,
      vehicle: 'Shared Auto',
      minutes: 8,
      frequency: 'Every 6 min',
      lastRide: '21:15',
      nightAvailable: true,
      verifications: 66,
      authorName: 'Sneha P.',
      authorTier: 'Verified Local',
      updatedAgo: '1h ago',
      trustScore: 86,
      waypoints: [[22.261, 84.89664], [22.26123, 84.89664], [22.26121, 84.89632], [22.26047, 84.89519], [22.26073, 84.89499], [22.26058, 84.89476], [22.26097, 84.89446], [22.26133, 84.89419], [22.26144, 84.8941], [22.26166, 84.89393], [22.26182, 84.8938], [22.26223, 84.89348], [22.26239, 84.89336], [22.26262, 84.89318], [22.26305, 84.89285], [22.26332, 84.89264], [22.26343, 84.89256], [22.26339, 84.8925], [22.26312, 84.8921], [22.26215, 84.89065], [22.2619, 84.89027], [22.26184, 84.89019], [22.26125, 84.88935], [22.26104, 84.88904], [22.25984, 84.88727], [22.2597, 84.88706], [22.25943, 84.88665], [22.25854, 84.88532], [22.25845, 84.88519], [22.25822, 84.8848], [22.25765, 84.88387], [22.25752, 84.8837], [22.25681, 84.88287], [22.25627, 84.88225], [22.25614, 84.88202], [22.2561, 84.88184], [22.2561, 84.88159], [22.25606, 84.88158], [22.25604, 84.88156], [22.25603, 84.88153], [22.25602, 84.88151], [22.25603, 84.88147], [22.25605, 84.88145], [22.25607, 84.88143], [22.2561, 84.88143], [22.2561, 84.88109], [22.25609, 84.88015], [22.25609, 84.87985], [22.25608, 84.87938], [22.25608, 84.87924], [22.25608, 84.87892], [22.25608, 84.87859], [22.25607, 84.87843], [22.25604, 84.87708], [22.25626, 84.87707], [22.25656, 84.87706], [22.25655, 84.8755]],
      standTipForward: 'Walk to Koel Nagar C-Block main road for Ring Road autos to Sector 5.',
      standTipReverse: 'Board Ring Road autos at Sector 5 crossing heading east.'
    },
    {
      id: 'bisra-chowk__ambagan',
      a: 'bisra-chowk',
      b: 'ambagan',
      fare: 15,
      vehicle: 'Shared Auto',
      minutes: 10,
      frequency: 'Every 4 min',
      lastRide: '22:00',
      nightAvailable: true,
      verifications: 152,
      authorName: 'Sneha P.',
      authorTier: 'Verified Local',
      updatedAgo: '19m ago',
      trustScore: 95,
      waypoints: [[22.22668, 84.86502], [22.22612, 84.86478], [22.22514, 84.86464], [22.22463, 84.86459], [22.22424, 84.86519], [22.22345, 84.86626], [22.22318, 84.86669], [22.22302, 84.86707], [22.22307, 84.8671], [22.2231, 84.86713], [22.22315, 84.86719], [22.22319, 84.86729], [22.22318, 84.86741], [22.22314, 84.86751], [22.22306, 84.86759], [22.22326, 84.86809], [22.22362, 84.86864], [22.22406, 84.86915], [22.22449, 84.8695], [22.22475, 84.86965], [22.22503, 84.86979], [22.22541, 84.86994], [22.22576, 84.87003], [22.22615, 84.87011], [22.22662, 84.87013], [22.22774, 84.87014], [22.22798, 84.87014], [22.22823, 84.87014], [22.22961, 84.87015], [22.23, 84.87016], [22.23024, 84.87021], [22.23053, 84.87033], [22.2308, 84.8705], [22.23131, 84.87087], [22.23149, 84.87101], [22.23296, 84.87219], [22.23298, 84.87218], [22.233, 84.87219], [22.23302, 84.8722], [22.23304, 84.87222], [22.23305, 84.87224], [22.23305, 84.87227], [22.23429, 84.87319], [22.23488, 84.87355], [22.23583, 84.87409], [22.23638, 84.87441], [22.23703, 84.87471], [22.23715, 84.87477], [22.2376, 84.87502], [22.23895, 84.87571], [22.2396, 84.87605], [22.24017, 84.87634], [22.24049, 84.87651], [22.24155, 84.87706], [22.24198, 84.87727], [22.24202, 84.87726], [22.24207, 84.87726], [22.24208, 84.87727], [22.2421, 84.87728], [22.24214, 84.87733], [22.24215, 84.87737], [22.24298, 84.87781], [22.24454, 84.87864], [22.24571, 84.87924], [22.24592, 84.87932], [22.24596, 84.87931], [22.24601, 84.87931], [22.24604, 84.87933], [22.24608, 84.87938], [22.24609, 84.87942], [22.24657, 84.87965], [22.24707, 84.87984], [22.24752, 84.87997], [22.24808, 84.88008], [22.2485, 84.88014], [22.24893, 84.88018], [22.24929, 84.88018], [22.24949, 84.88019], [22.25032, 84.88014], [22.25186, 84.88004], [22.25213, 84.88], [22.25242, 84.87992], [22.25284, 84.87977], [22.25306, 84.87966], [22.25329, 84.87951], [22.25329, 84.87946], [22.25332, 84.87942], [22.25334, 84.8794], [22.25338, 84.87939], [22.25341, 84.87939], [22.25368, 84.87915], [22.25398, 84.8788], [22.25422, 84.87837], [22.25439, 84.878], [22.25452, 84.87756], [22.25458, 84.87712], [22.25459, 84.87703], [22.25458, 84.87643], [22.25446, 84.87472], [22.25442, 84.87394], [22.25433, 84.87259], [22.25431, 84.87219], [22.25417, 84.8699], [22.25415, 84.86951], [22.25399, 84.86691], [22.25397, 84.86687], [22.25394, 84.86682], [22.25393, 84.86678], [22.25393, 84.86673], [22.25396, 84.86663], [22.25397, 84.86661], [22.25388, 84.86477], [22.25386, 84.86473], [22.25384, 84.86468], [22.25385, 84.86463], [22.25388, 84.86458], [22.25391, 84.86455], [22.25386, 84.86378], [22.25384, 84.86356], [22.25384, 84.86355], [22.25381, 84.86347], [22.25382, 84.86343], [22.25384, 84.8634], [22.25385, 84.86338], [22.25387, 84.86337], [22.2539, 84.86336], [22.25394, 84.86336], [22.25398, 84.86337], [22.25401, 84.86341], [22.25402, 84.86345], [22.25402, 84.86347], [22.25428, 84.86347], [22.25459, 84.86353], [22.25475, 84.86358], [22.255, 84.86356], [22.25513, 84.86351], [22.25534, 84.8634], [22.25554, 84.86328], [22.25568, 84.86302]],
      standTipForward: 'Board from the Ispat Market / Ambagan corner at Bisra Chowk.',
      standTipReverse: 'Ambagan Daily Market main arch has frequent shared autos to Bisra.'
    },
    {
      id: 'sector-4__ambagan',
      a: 'sector-4',
      b: 'ambagan',
      fare: 10,
      vehicle: 'Shared Auto',
      minutes: 6,
      frequency: 'Every 4 min',
      lastRide: '22:00',
      nightAvailable: true,
      verifications: 112,
      authorName: 'Priya S.',
      authorTier: 'Campus Scout',
      updatedAgo: '37m ago',
      trustScore: 92,
      waypoints: [[22.25023, 84.87909], [22.25013, 84.87911], [22.24925, 84.8792], [22.24929, 84.87964], [22.24931, 84.87998], [22.24929, 84.88018], [22.24949, 84.88019], [22.25032, 84.88014], [22.25186, 84.88004], [22.25213, 84.88], [22.25242, 84.87992], [22.25284, 84.87977], [22.25306, 84.87966], [22.25329, 84.87951], [22.25329, 84.87946], [22.25332, 84.87942], [22.25334, 84.8794], [22.25338, 84.87939], [22.25341, 84.87939], [22.25368, 84.87915], [22.25398, 84.8788], [22.25422, 84.87837], [22.25439, 84.878], [22.25452, 84.87756], [22.25458, 84.87712], [22.25459, 84.87703], [22.25458, 84.87643], [22.25446, 84.87472], [22.25442, 84.87394], [22.25433, 84.87259], [22.25431, 84.87219], [22.25417, 84.8699], [22.25415, 84.86951], [22.25399, 84.86691], [22.25397, 84.86687], [22.25394, 84.86682], [22.25393, 84.86678], [22.25393, 84.86673], [22.25396, 84.86663], [22.25397, 84.86661], [22.25388, 84.86477], [22.25386, 84.86473], [22.25384, 84.86468], [22.25385, 84.86463], [22.25388, 84.86458], [22.25391, 84.86455], [22.25386, 84.86378], [22.25384, 84.86356], [22.25384, 84.86355], [22.25381, 84.86347], [22.25382, 84.86343], [22.25384, 84.8634], [22.25385, 84.86338], [22.25387, 84.86337], [22.2539, 84.86336], [22.25394, 84.86336], [22.25398, 84.86337], [22.25401, 84.86341], [22.25402, 84.86345], [22.25402, 84.86347], [22.25428, 84.86347], [22.25459, 84.86353], [22.25475, 84.86358], [22.255, 84.86356], [22.25513, 84.86351], [22.25534, 84.8634], [22.25554, 84.86328], [22.25568, 84.86302]],
      standTipForward: 'Ring Road shared autos pass Sector 4 market arch directly to Ambagan.',
      standTipReverse: 'Wait outside Ambagan fruit market lane for Sector 4 Ring Road autos.'
    },
    {
      id: 'sector-4__sector-5',
      a: 'sector-4',
      b: 'sector-5',
      fare: 10,
      vehicle: 'E-Rickshaw',
      minutes: 4,
      frequency: 'Every 5 min',
      lastRide: '20:30',
      nightAvailable: false,
      verifications: 68,
      authorName: 'Priya S.',
      authorTier: 'Campus Scout',
      updatedAgo: '1h ago',
      trustScore: 85,
      waypoints: [[22.25023, 84.87909], [22.25013, 84.87911], [22.24925, 84.8792], [22.24929, 84.87964], [22.24931, 84.87998], [22.24929, 84.88018], [22.24949, 84.88019], [22.25032, 84.88014], [22.25186, 84.88004], [22.25213, 84.88], [22.25242, 84.87992], [22.25284, 84.87977], [22.25306, 84.87966], [22.25329, 84.87951], [22.25329, 84.87946], [22.25332, 84.87942], [22.25334, 84.8794], [22.25338, 84.87939], [22.25341, 84.87939], [22.25368, 84.87915], [22.25398, 84.8788], [22.25422, 84.87837], [22.25439, 84.878], [22.25452, 84.87756], [22.25458, 84.87712], [22.2547, 84.87711], [22.25561, 84.87709], [22.25604, 84.87708], [22.25626, 84.87707], [22.25656, 84.87706], [22.25655, 84.8755]],
      standTipForward: 'Internal sector e-rickshaw connector along Sector 4–5 avenue.',
      standTipReverse: 'Totos pause near Sector 5 post office heading toward Sector 4 market.'
    },
    {
      id: 'sector-5__igh',
      a: 'sector-5',
      b: 'igh',
      fare: 20,
      vehicle: 'Shared Auto',
      minutes: 6,
      frequency: 'Every 5 min',
      lastRide: '22:00',
      nightAvailable: true,
      verifications: 94,
      authorName: 'Sneha P.',
      authorTier: 'Verified Local',
      updatedAgo: '44m ago',
      trustScore: 90,
      waypoints: [[22.25655, 84.8755], [22.25655, 84.8752], [22.25654, 84.87401], [22.25787, 84.87406], [22.25838, 84.87407], [22.25955, 84.87411], [22.26112, 84.87415], [22.26113, 84.87415], [22.26113, 84.87414], [22.26113, 84.87413], [22.26114, 84.87411], [22.26114, 84.8741], [22.26115, 84.87408], [22.26118, 84.87407], [22.2612, 84.87406], [22.26121, 84.87407], [22.26121, 84.87405], [22.26123, 84.87388], [22.26128, 84.8734], [22.26128, 84.87332], [22.26128, 84.87327], [22.26129, 84.87305], [22.26132, 84.87286], [22.26136, 84.87262], [22.26138, 84.87252], [22.26164, 84.87144], [22.26184, 84.87064], [22.26187, 84.87051], [22.26196, 84.87006], [22.26197, 84.86983], [22.26193, 84.86957], [22.26181, 84.8693], [22.2616, 84.86878], [22.26155, 84.86868], [22.26152, 84.86861], [22.26143, 84.86841], [22.26138, 84.8683], [22.2608, 84.86749], [22.26073, 84.86741], [22.26071, 84.86741], [22.26067, 84.8674], [22.26065, 84.86738], [22.26064, 84.86736], [22.26063, 84.86733], [22.26064, 84.86729], [22.26066, 84.86727], [22.26068, 84.86725], [22.26071, 84.86725], [22.26074, 84.86726], [22.26077, 84.86728], [22.26272, 84.86595], [22.26271, 84.86593], [22.2627, 84.8659], [22.26271, 84.86586], [22.26273, 84.86584], [22.26275, 84.86582], [22.26278, 84.86582], [22.26281, 84.86583], [22.26284, 84.86585], [22.26285, 84.86588], [22.26366, 84.86533], [22.26374, 84.86548], [22.26407, 84.86525], [22.26412, 84.86517], [22.26413, 84.8651]],
      standTipForward: 'Board Ring Road autos opposite Sector 5 post office; drop at IGH gate.',
      standTipReverse: 'Cross outside IGH gate for Ring Road autos toward Sector 5.'
    },
    {
      id: 'sector-5__sector-19',
      a: 'sector-5',
      b: 'sector-19',
      fare: 10,
      vehicle: 'E-Rickshaw',
      minutes: 5,
      frequency: 'Every 5 min',
      lastRide: '20:30',
      nightAvailable: false,
      verifications: 57,
      authorName: 'Rohan D.',
      authorTier: 'Verified Local',
      updatedAgo: '2h ago',
      trustScore: 84,
      waypoints: [[22.25655, 84.8755], [22.25655, 84.8752], [22.25654, 84.87401], [22.25615, 84.874], [22.25454, 84.87394], [22.25442, 84.87394], [22.25433, 84.87259], [22.25431, 84.87219], [22.25417, 84.8699], [22.25415, 84.86951], [22.25399, 84.86691], [22.25397, 84.86687], [22.25394, 84.86682], [22.25393, 84.86678], [22.25393, 84.86673], [22.25396, 84.86663], [22.25397, 84.86661], [22.25388, 84.86477], [22.25386, 84.86473], [22.25384, 84.86468], [22.25385, 84.86463], [22.25388, 84.86458], [22.25391, 84.86455], [22.25386, 84.86378], [22.25384, 84.86356], [22.25384, 84.86355], [22.25381, 84.86347], [22.25382, 84.86343], [22.25384, 84.8634], [22.25385, 84.86338], [22.25383, 84.86316], [22.2538, 84.8627], [22.25376, 84.86162], [22.25375, 84.86047], [22.25375, 84.86034], [22.25375, 84.85964], [22.25376, 84.85917], [22.25388, 84.85916], [22.25486, 84.8591], [22.25526, 84.85908], [22.25577, 84.85904], [22.25628, 84.859], [22.25678, 84.85897], [22.25682, 84.85896], [22.25689, 84.85894], [22.25688, 84.85892], [22.25687, 84.85889], [22.25688, 84.85885], [22.2569, 84.85883], [22.25692, 84.85881], [22.25694, 84.85881], [22.25698, 84.85882], [22.25701, 84.85884], [22.2572, 84.85879], [22.25825, 84.85872], [22.25825, 84.85879], [22.2583, 84.85969], [22.25831, 84.85987], [22.25835, 84.85998], [22.25838, 84.86001], [22.25937, 84.86111], [22.25968, 84.8608], [22.25998, 84.86048], [22.26004, 84.86043], [22.26049, 84.86037], [22.26132, 84.8613], [22.26163, 84.86097], [22.26204, 84.86146]],
      standTipForward: 'Internal totos cut through Sector 5 park road to Ispat Club / Sec 19.',
      standTipReverse: 'E-rickshaws wait outside Sector 19 market lane.'
    },
    {
      id: 'ambagan__igh',
      a: 'ambagan',
      b: 'igh',
      fare: 10,
      vehicle: 'E-Rickshaw',
      minutes: 4,
      frequency: 'Every 3 min',
      lastRide: '22:45',
      nightAvailable: true,
      verifications: 198,
      authorName: 'Sneha P.',
      authorTier: 'Verified Local',
      updatedAgo: '14m ago',
      trustScore: 97,
      waypoints: [[22.25568, 84.86302], [22.25554, 84.86328], [22.25534, 84.8634], [22.25513, 84.86351], [22.25519, 84.86374], [22.25525, 84.86391], [22.25543, 84.86401], [22.25556, 84.86411], [22.25561, 84.86432], [22.25571, 84.86443], [22.25605, 84.86448], [22.25688, 84.86444], [22.25702, 84.86445], [22.25702, 84.86442], [22.25704, 84.8644], [22.25707, 84.86438], [22.25709, 84.86437], [22.25712, 84.86438], [22.25715, 84.86441], [22.25716, 84.86443], [22.25717, 84.86444], [22.25739, 84.86444], [22.25758, 84.86446], [22.25906, 84.86462], [22.25928, 84.86464], [22.25972, 84.8647], [22.25986, 84.86471], [22.26008, 84.86474], [22.26029, 84.86472], [22.26054, 84.86464], [22.2619, 84.86389], [22.26189, 84.86387], [22.26188, 84.86384], [22.26189, 84.8638], [22.26191, 84.86378], [22.26194, 84.86376], [22.26196, 84.86376], [22.26199, 84.86377], [22.26202, 84.86379], [22.26203, 84.86382], [22.26203, 84.86385], [22.26203, 84.86388], [22.26201, 84.8639], [22.26198, 84.86392], [22.26196, 84.86392], [22.26197, 84.864], [22.26205, 84.86416], [22.2627, 84.86534], [22.26273, 84.8655], [22.26276, 84.86566], [22.26278, 84.86582], [22.26281, 84.86583], [22.26284, 84.86585], [22.26285, 84.86588], [22.26366, 84.86533], [22.26374, 84.86548], [22.26407, 84.86525], [22.26412, 84.86517], [22.26413, 84.8651]],
      standTipForward: 'Frequent hospital totos queue right beside Ambagan Daily Market gate.',
      standTipReverse: 'Wait outside IGH Casualty Gate for ₹10 totos back to Ambagan.'
    },
    {
      id: 'ambagan__sector-19',
      a: 'ambagan',
      b: 'sector-19',
      fare: 10,
      vehicle: 'E-Rickshaw',
      minutes: 4,
      frequency: 'Every 4 min',
      lastRide: '21:30',
      nightAvailable: true,
      verifications: 84,
      authorName: 'Priya S.',
      authorTier: 'Campus Scout',
      updatedAgo: '1h ago',
      trustScore: 89,
      waypoints: [[22.25568, 84.86302], [22.25571, 84.86296], [22.2558, 84.86253], [22.25734, 84.86242], [22.25732, 84.8623], [22.25772, 84.8622], [22.25806, 84.86207], [22.25836, 84.86188], [22.25869, 84.86162], [22.25891, 84.86167], [22.25909, 84.86142], [22.25937, 84.86111], [22.25968, 84.8608], [22.25998, 84.86048], [22.26004, 84.86043], [22.26049, 84.86037], [22.26132, 84.8613], [22.26163, 84.86097], [22.26204, 84.86146]],
      standTipForward: 'Board near Ambagan vegetable stalls; 4-minute hop to Sector 19 market.',
      standTipReverse: 'Totos loop from Sector 19 Ispat Club straight to Ambagan.'
    },
    {
      id: 'sector-19__igh',
      a: 'sector-19',
      b: 'igh',
      fare: 10,
      vehicle: 'E-Rickshaw',
      minutes: 3,
      frequency: 'Every 3 min',
      lastRide: '22:30',
      nightAvailable: true,
      verifications: 121,
      authorName: 'Sneha P.',
      authorTier: 'Verified Local',
      updatedAgo: '33m ago',
      trustScore: 94,
      waypoints: [[22.26204, 84.86146], [22.26163, 84.86097], [22.26132, 84.8613], [22.26049, 84.86037], [22.26004, 84.86043], [22.25998, 84.86048], [22.25968, 84.8608], [22.25937, 84.86111], [22.26066, 84.8625], [22.26076, 84.86262], [22.2609, 84.86277], [22.26123, 84.86314], [22.26155, 84.86348], [22.26174, 84.8637], [22.26189, 84.8638], [22.26191, 84.86378], [22.26194, 84.86376], [22.26196, 84.86376], [22.26199, 84.86377], [22.26202, 84.86379], [22.26203, 84.86382], [22.26203, 84.86385], [22.26203, 84.86388], [22.26201, 84.8639], [22.26198, 84.86392], [22.26196, 84.86392], [22.26197, 84.864], [22.26205, 84.86416], [22.2627, 84.86534], [22.26273, 84.8655], [22.26276, 84.86566], [22.26278, 84.86582], [22.26281, 84.86583], [22.26284, 84.86585], [22.26285, 84.86588], [22.26366, 84.86533], [22.26374, 84.86548], [22.26407, 84.86525], [22.26412, 84.86517], [22.26413, 84.8651]],
      standTipForward: '24x7 medical feeder totos shuttle along Ispat Club road to IGH Gate.',
      standTipReverse: 'Wait outside IGH main gate for Sector 19 market totos.'
    },
    {
      id: 'udit-nagar__hockey-stadium',
      a: 'udit-nagar',
      b: 'hockey-stadium',
      fare: 15,
      vehicle: 'Shared Auto',
      minutes: 5,
      frequency: 'Every 5 min',
      lastRide: '21:30',
      nightAvailable: true,
      verifications: 109,
      authorName: 'Bikram K.',
      authorTier: 'Campus Scout',
      updatedAgo: '39m ago',
      trustScore: 92,
      waypoints: [[22.22915, 84.84837], [22.22963, 84.8469], [22.22971, 84.84664], [22.23085, 84.84707], [22.23091, 84.84695], [22.23101, 84.84676], [22.23112, 84.84667], [22.2312, 84.84664], [22.23129, 84.84661], [22.2317, 84.8466], [22.23199, 84.8466], [22.23221, 84.84658], [22.23246, 84.84648], [22.23261, 84.8464], [22.23265, 84.8464], [22.23323, 84.84644], [22.23358, 84.84641], [22.23372, 84.84637], [22.23382, 84.84624], [22.23393, 84.84604], [22.23394, 84.84592], [22.23393, 84.84558], [22.23391, 84.84523], [22.23385, 84.84435], [22.2338, 84.84296], [22.23377, 84.84254], [22.23373, 84.84208], [22.23364, 84.84016], [22.2336, 84.83921], [22.23355, 84.83848], [22.23354, 84.83811], [22.23361, 84.83811], [22.23417, 84.83805], [22.23406, 84.83629], [22.23405, 84.83593], [22.23424, 84.83508], [22.23434, 84.83422], [22.23441, 84.83362], [22.23441, 84.83334], [22.23436, 84.83309], [22.23427, 84.83288], [22.23404, 84.83245], [22.23382, 84.8318], [22.2337, 84.83143], [22.23367, 84.83143], [22.23363, 84.83143], [22.23361, 84.83141], [22.23359, 84.8314], [22.23357, 84.83137], [22.23356, 84.83132], [22.23357, 84.83128], [22.2336, 84.83123], [22.23362, 84.83122], [22.23365, 84.8312], [22.23369, 84.8312], [22.23372, 84.83122], [22.23374, 84.83123], [22.23465, 84.83098], [22.2361, 84.83054], [22.23741, 84.83013], [22.23811, 84.82991], [22.23822, 84.82988], [22.23874, 84.82971], [22.23946, 84.82949], [22.23949, 84.82945], [22.23951, 84.82943], [22.23954, 84.82942], [22.23958, 84.82942], [22.23962, 84.82944], [22.23968, 84.82944], [22.24025, 84.82926], [22.24112, 84.82901], [22.24146, 84.8289], [22.24315, 84.82838], [22.24325, 84.82835], [22.24463, 84.82794], [22.24624, 84.82746], [22.24634, 84.82743], [22.24669, 84.82733], [22.24672, 84.82728], [22.24674, 84.82727], [22.24677, 84.82726], [22.24681, 84.82726], [22.24685, 84.82727], [22.24686, 84.82729], [22.24835, 84.82683], [22.2484, 84.82682], [22.24842, 84.82679], [22.24845, 84.82678], [22.24848, 84.82677], [22.24852, 84.82678], [22.24853, 84.82679], [22.24855, 84.8268], [22.24878, 84.82674], [22.24917, 84.82671], [22.24956, 84.82671], [22.24967, 84.82671], [22.25, 84.82674], [22.25021, 84.82676], [22.25067, 84.82687], [22.25124, 84.82707], [22.25173, 84.82731], [22.25216, 84.8276], [22.25258, 84.82795], [22.25293, 84.82831], [22.25326, 84.82874], [22.25328, 84.82877], [22.25351, 84.82913], [22.25355, 84.8292], [22.25381, 84.82971], [22.25391, 84.83001], [22.25405, 84.83039], [22.25418, 84.83113], [22.25425, 84.83181], [22.25425, 84.83219], [22.25426, 84.83261], [22.25421, 84.83353], [22.25412, 84.83423], [22.25402, 84.83492], [22.25369, 84.83639], [22.25359, 84.83709], [22.25353, 84.83753], [22.25347, 84.83841], [22.25346, 84.83925], [22.25349, 84.84], [22.25353, 84.84057], [22.25357, 84.84099], [22.25371, 84.84201], [22.25374, 84.84203], [22.25378, 84.84207], [22.25379, 84.8421], [22.25379, 84.84217], [22.25377, 84.84221], [22.25375, 84.84222], [22.25372, 84.84224], [22.25369, 84.84224], [22.25365, 84.84224], [22.25361, 84.84221], [22.25358, 84.84213], [22.25285, 84.84219], [22.25298, 84.84419]],
      standTipForward: 'Wait outside Court Chowk signal; Ring Road autos reach Stadium gate in 5 min.',
      standTipReverse: 'Board outside Hockey Stadium Gate 1 heading down to Udit Nagar.'
    },
    {
      id: 'udit-nagar__hanuman-vatika',
      a: 'udit-nagar',
      b: 'hanuman-vatika',
      fare: 10,
      vehicle: 'E-Rickshaw',
      minutes: 6,
      frequency: 'Every 4 min',
      lastRide: '20:30',
      nightAvailable: false,
      verifications: 92,
      authorName: 'Aarav M.',
      authorTier: 'Verified Local',
      updatedAgo: '58m ago',
      trustScore: 90,
      waypoints: [[22.22915, 84.84837], [22.22963, 84.8469], [22.22971, 84.84664], [22.23085, 84.84707], [22.23091, 84.84695], [22.23101, 84.84676], [22.23112, 84.84667], [22.2312, 84.84664], [22.23129, 84.84661], [22.2317, 84.8466], [22.23199, 84.8466], [22.23221, 84.84658], [22.23246, 84.84648], [22.23261, 84.8464], [22.23265, 84.8464], [22.23323, 84.84644], [22.23358, 84.84641], [22.23372, 84.84637], [22.23382, 84.84624], [22.23393, 84.84604], [22.23394, 84.84592], [22.23393, 84.84558], [22.23391, 84.84523], [22.23385, 84.84435], [22.2338, 84.84296], [22.23377, 84.84254], [22.23373, 84.84208], [22.23364, 84.84016], [22.2336, 84.83921], [22.23355, 84.83848], [22.23354, 84.83811], [22.23361, 84.83811], [22.23417, 84.83805], [22.23406, 84.83629], [22.23405, 84.83593], [22.23424, 84.83508], [22.23434, 84.83422], [22.23441, 84.83362], [22.23441, 84.83334], [22.23436, 84.83309], [22.23427, 84.83288], [22.23404, 84.83245], [22.23382, 84.8318], [22.2337, 84.83143], [22.23367, 84.83143], [22.23363, 84.83143], [22.23361, 84.83141], [22.23359, 84.8314], [22.23357, 84.83137], [22.23356, 84.83132], [22.23357, 84.83128], [22.2336, 84.83123], [22.23362, 84.83122], [22.23365, 84.8312], [22.23369, 84.8312], [22.23372, 84.83122], [22.23374, 84.83123], [22.23465, 84.83098], [22.2361, 84.83054], [22.23741, 84.83013], [22.23811, 84.82991], [22.23822, 84.82988], [22.23874, 84.82971], [22.23946, 84.82949], [22.23949, 84.82945], [22.23951, 84.82943], [22.23954, 84.82942], [22.23958, 84.82942], [22.23962, 84.82944], [22.23968, 84.82944], [22.24025, 84.82926], [22.24112, 84.82901], [22.24146, 84.8289], [22.24315, 84.82838], [22.24325, 84.82835], [22.24463, 84.82794], [22.24624, 84.82746], [22.24634, 84.82743], [22.24669, 84.82733], [22.24672, 84.82728], [22.24674, 84.82727], [22.24677, 84.82726], [22.24681, 84.82726], [22.24685, 84.82727], [22.24686, 84.82729], [22.24688, 84.82731], [22.24689, 84.82734], [22.24689, 84.82741], [22.24687, 84.82745], [22.24682, 84.82748], [22.2468, 84.82749], [22.24687, 84.82801], [22.24722, 84.83083], [22.24757, 84.83351], [22.24772, 84.83477], [22.24707, 84.8348], [22.2471, 84.83541]],
      standTipForward: 'Totos gather near Udit Nagar petrol pump heading via temple road.',
      standTipReverse: 'Wait outside Hanuman Vatika main arch for Udit Nagar totos.'
    },
    {
      id: 'udit-nagar__civil-township',
      a: 'udit-nagar',
      b: 'civil-township',
      fare: 15,
      vehicle: 'Shared Auto',
      minutes: 7,
      frequency: 'Every 4 min',
      lastRide: '22:00',
      nightAvailable: true,
      verifications: 137,
      authorName: 'Rohan D.',
      authorTier: 'Verified Local',
      updatedAgo: '29m ago',
      trustScore: 94,
      waypoints: [[22.22915, 84.84837], [22.22963, 84.8469], [22.22971, 84.84664], [22.23085, 84.84707], [22.23091, 84.84695], [22.23101, 84.84676], [22.23112, 84.84667], [22.2312, 84.84664], [22.23129, 84.84661], [22.2317, 84.8466], [22.23199, 84.8466], [22.23221, 84.84658], [22.23246, 84.84648], [22.23261, 84.8464], [22.23265, 84.8464], [22.23323, 84.84644], [22.23358, 84.84641], [22.23372, 84.84637], [22.23382, 84.84624], [22.23393, 84.84604], [22.23394, 84.84592], [22.23393, 84.84558], [22.23391, 84.84523], [22.23385, 84.84435], [22.2338, 84.84296], [22.23377, 84.84254], [22.23373, 84.84208], [22.23364, 84.84016], [22.2336, 84.83921], [22.23355, 84.83848], [22.23354, 84.83811], [22.23361, 84.83811], [22.23417, 84.83805], [22.23406, 84.83629], [22.23405, 84.83593], [22.23424, 84.83508], [22.23434, 84.83422], [22.23441, 84.83362], [22.23441, 84.83334], [22.23436, 84.83309], [22.23427, 84.83288], [22.23404, 84.83245], [22.23382, 84.8318], [22.2337, 84.83143], [22.23367, 84.83143], [22.23363, 84.83143], [22.23361, 84.83141], [22.23359, 84.8314], [22.23357, 84.83137], [22.23356, 84.83132], [22.23357, 84.83128], [22.2336, 84.83123], [22.23362, 84.83122], [22.23365, 84.8312], [22.23369, 84.8312], [22.23372, 84.83122], [22.23374, 84.83123], [22.23465, 84.83098], [22.2361, 84.83054], [22.23741, 84.83013], [22.23811, 84.82991], [22.23807, 84.82947], [22.23803, 84.82801]],
      standTipForward: 'Shared autos line up along Udit Nagar main lane toward Civil Township.',
      standTipReverse: 'Wait at Civil Township bank complex for Udit Nagar / Station autos.'
    },
    {
      id: 'hanuman-vatika__chhend',
      a: 'hanuman-vatika',
      b: 'chhend',
      fare: 10,
      vehicle: 'E-Rickshaw',
      minutes: 5,
      frequency: 'Every 4 min',
      lastRide: '20:30',
      nightAvailable: false,
      verifications: 88,
      authorName: 'Ananya R.',
      authorTier: 'New Commuter',
      updatedAgo: '1h ago',
      trustScore: 86,
      waypoints: [[22.2471, 84.83541], [22.24707, 84.8348], [22.24772, 84.83477], [22.24757, 84.83351], [22.24722, 84.83083], [22.24687, 84.82801], [22.2468, 84.82749], [22.24675, 84.82748], [22.24671, 84.82745], [22.24671, 84.82744], [22.24668, 84.82737], [22.24669, 84.82733], [22.24672, 84.82728], [22.24674, 84.82727], [22.24677, 84.82726], [22.24681, 84.82726], [22.24685, 84.82727], [22.24686, 84.82729], [22.24835, 84.82683], [22.2484, 84.82682], [22.24842, 84.82679], [22.24845, 84.82678], [22.24848, 84.82677], [22.24852, 84.82678], [22.24853, 84.82679], [22.24855, 84.8268], [22.24878, 84.82674], [22.24917, 84.82671], [22.24956, 84.82671], [22.24967, 84.82671], [22.25, 84.82674], [22.25021, 84.82676], [22.25067, 84.82687], [22.25104, 84.827]],
      standTipForward: 'Board green totos outside Hanuman Vatika gate entering Chhend Colony.',
      standTipReverse: 'Wait at Kalinga Vihar Chhend entrance for Hanuman Vatika totos.'
    },
    {
      id: 'hanuman-vatika__hockey-stadium',
      a: 'hanuman-vatika',
      b: 'hockey-stadium',
      fare: 10,
      vehicle: 'E-Rickshaw',
      minutes: 4,
      frequency: 'Every 5 min',
      lastRide: '20:30',
      nightAvailable: false,
      verifications: 61,
      authorName: 'Bikram K.',
      authorTier: 'Campus Scout',
      updatedAgo: '2h ago',
      trustScore: 85,
      waypoints: [[22.2471, 84.83541], [22.24722, 84.83782], [22.24787, 84.83778], [22.2485, 84.83775], [22.24874, 84.83773], [22.2491, 84.83771], [22.24976, 84.83767], [22.25019, 84.83765], [22.25045, 84.83764], [22.25058, 84.83763], [22.25075, 84.83762], [22.25118, 84.8376], [22.25129, 84.8376], [22.25171, 84.83757], [22.25232, 84.83752], [22.2523, 84.83689], [22.25236, 84.8369], [22.25349, 84.83708], [22.25359, 84.83709], [22.25353, 84.83753], [22.25347, 84.83841], [22.25346, 84.83925], [22.25349, 84.84], [22.25353, 84.84057], [22.25357, 84.84099], [22.25371, 84.84201], [22.25374, 84.84203], [22.25378, 84.84207], [22.25379, 84.8421], [22.25379, 84.84217], [22.25377, 84.84221], [22.25375, 84.84222], [22.25372, 84.84224], [22.25369, 84.84224], [22.25365, 84.84224], [22.25361, 84.84221], [22.25358, 84.84213], [22.25285, 84.84219], [22.25298, 84.84419]],
      standTipForward: 'Short temple-to-BPUT feeder toto; stops around 8:30 PM.',
      standTipReverse: 'Board near BPUT Stadium corner for Hanuman Vatika temple.'
    },
    {
      id: 'hockey-stadium__ambagan',
      a: 'hockey-stadium',
      b: 'ambagan',
      fare: 15,
      vehicle: 'Shared Auto',
      minutes: 7,
      frequency: 'Every 5 min',
      lastRide: '21:45',
      nightAvailable: true,
      verifications: 104,
      authorName: 'Rohan D.',
      authorTier: 'Verified Local',
      updatedAgo: '42m ago',
      trustScore: 91,
      waypoints: [[22.25298, 84.84419], [22.253, 84.8446], [22.25329, 84.84458], [22.25335, 84.84552], [22.25339, 84.84612], [22.25349, 84.84777], [22.25355, 84.8487], [22.25412, 84.84866], [22.25425, 84.84867], [22.25421, 84.84964], [22.25411, 84.85242], [22.25407, 84.85361], [22.2541, 84.85365], [22.25411, 84.85369], [22.25411, 84.85375], [22.25409, 84.85379], [22.25405, 84.85383], [22.25396, 84.8565], [22.25388, 84.85884], [22.25388, 84.85916], [22.25388, 84.86035], [22.25389, 84.86049], [22.25389, 84.86161], [22.25393, 84.8627], [22.25396, 84.86313], [22.25398, 84.86337], [22.25401, 84.86341], [22.25402, 84.86345], [22.25402, 84.86347], [22.25428, 84.86347], [22.25459, 84.86353], [22.25475, 84.86358], [22.255, 84.86356], [22.25513, 84.86351], [22.25534, 84.8634], [22.25554, 84.86328], [22.25568, 84.86302]],
      standTipForward: 'Flag Ring Road autos across from Stadium gate heading east to Ambagan.',
      standTipReverse: 'Board at Ambagan main road arch heading toward Hockey Stadium.'
    },
    {
      id: 'hockey-stadium__sector-19',
      a: 'hockey-stadium',
      b: 'sector-19',
      fare: 15,
      vehicle: 'Shared Auto',
      minutes: 7,
      frequency: 'Every 6 min',
      lastRide: '21:30',
      nightAvailable: true,
      verifications: 71,
      authorName: 'Priya S.',
      authorTier: 'Campus Scout',
      updatedAgo: '1h ago',
      trustScore: 88,
      waypoints: [[22.25298, 84.84419], [22.253, 84.8446], [22.25329, 84.84458], [22.25335, 84.84552], [22.25339, 84.84612], [22.25349, 84.84777], [22.25355, 84.8487], [22.25412, 84.84866], [22.25425, 84.84867], [22.25421, 84.84964], [22.25411, 84.85242], [22.25407, 84.85361], [22.2541, 84.85365], [22.25411, 84.85369], [22.25411, 84.85375], [22.25409, 84.85379], [22.25405, 84.85383], [22.25396, 84.8565], [22.25388, 84.85884], [22.25388, 84.85916], [22.25486, 84.8591], [22.25526, 84.85908], [22.25577, 84.85904], [22.25628, 84.859], [22.25678, 84.85897], [22.25682, 84.85896], [22.25689, 84.85894], [22.25688, 84.85892], [22.25687, 84.85889], [22.25688, 84.85885], [22.2569, 84.85883], [22.25692, 84.85881], [22.25694, 84.85881], [22.25698, 84.85882], [22.25701, 84.85884], [22.2572, 84.85879], [22.25825, 84.85872], [22.25825, 84.85879], [22.2583, 84.85969], [22.25831, 84.85987], [22.25835, 84.85998], [22.25838, 84.86001], [22.25937, 84.86111], [22.25968, 84.8608], [22.25998, 84.86048], [22.26004, 84.86043], [22.26049, 84.86037], [22.26132, 84.8613], [22.26163, 84.86097], [22.26204, 84.86146]],
      standTipForward: 'Ring Road shared auto connecting Stadium Gate directly to Sector 19.',
      standTipReverse: 'Catch Ring Road autos outside Sector 19 market toward BPUT / Stadium.'
    },
    {
      id: 'hockey-stadium__chhend',
      a: 'hockey-stadium',
      b: 'chhend',
      fare: 15,
      vehicle: 'Shared Auto',
      minutes: 4,
      frequency: 'Every 5 min',
      lastRide: '20:45',
      nightAvailable: false,
      verifications: 79,
      authorName: 'Aarav M.',
      authorTier: 'Verified Local',
      updatedAgo: '53m ago',
      trustScore: 89,
      waypoints: [[22.25298, 84.84419], [22.25285, 84.84219], [22.25358, 84.84213], [22.25359, 84.84209], [22.25361, 84.84205], [22.25346, 84.84114], [22.25338, 84.84033], [22.25334, 84.83939], [22.25335, 84.83849], [22.25339, 84.83785], [22.25349, 84.83708], [22.25352, 84.83677], [22.25361, 84.83616], [22.25389, 84.8349], [22.25398, 84.83434], [22.25407, 84.83364], [22.25412, 84.83292], [22.25413, 84.83235], [22.25413, 84.83221], [22.25411, 84.83164], [22.25404, 84.83103], [22.25396, 84.83053], [22.25383, 84.83012], [22.25381, 84.83007], [22.25359, 84.82954], [22.2533, 84.82902], [22.25317, 84.82883], [22.25301, 84.8286], [22.25267, 84.82822], [22.25225, 84.82783], [22.2518, 84.82752], [22.25132, 84.82726], [22.25083, 84.82706], [22.2503, 84.82691], [22.24993, 84.82687], [22.25, 84.82674], [22.25021, 84.82676], [22.25067, 84.82687], [22.25104, 84.827]],
      standTipForward: 'Chhend-bound autos turn left just past BPUT campus gate.',
      standTipReverse: 'Catch Ring Road autos at Chhend main chowk toward Hockey Stadium.'
    },
    {
      id: 'civil-township__chhend',
      a: 'civil-township',
      b: 'chhend',
      fare: 10,
      vehicle: 'Shared Auto',
      minutes: 6,
      frequency: 'Every 4 min',
      lastRide: '22:00',
      nightAvailable: true,
      verifications: 129,
      authorName: 'Sneha P.',
      authorTier: 'Verified Local',
      updatedAgo: '21m ago',
      trustScore: 94,
      waypoints: [[22.23803, 84.82801], [22.23807, 84.82947], [22.23811, 84.82991], [22.23822, 84.82988], [22.23874, 84.82971], [22.23946, 84.82949], [22.23949, 84.82945], [22.23951, 84.82943], [22.23954, 84.82942], [22.23958, 84.82942], [22.23962, 84.82944], [22.23968, 84.82944], [22.24025, 84.82926], [22.24112, 84.82901], [22.24146, 84.8289], [22.24315, 84.82838], [22.24325, 84.82835], [22.24463, 84.82794], [22.24624, 84.82746], [22.24634, 84.82743], [22.24669, 84.82733], [22.24672, 84.82728], [22.24674, 84.82727], [22.24677, 84.82726], [22.24681, 84.82726], [22.24685, 84.82727], [22.24686, 84.82729], [22.24835, 84.82683], [22.2484, 84.82682], [22.24842, 84.82679], [22.24845, 84.82678], [22.24848, 84.82677], [22.24852, 84.82678], [22.24853, 84.82679], [22.24855, 84.8268], [22.24878, 84.82674], [22.24917, 84.82671], [22.24956, 84.82671], [22.24967, 84.82671], [22.25, 84.82674], [22.25021, 84.82676], [22.25067, 84.82687], [22.25104, 84.827]],
      standTipForward: 'Board at Civil Township T-junction; Chhend autos run reliably till 10 PM.',
      standTipReverse: 'Shared autos leave Chhend entrance every 4 min toward Civil Township.'
    },
    {
      id: 'civil-township__panposh',
      a: 'civil-township',
      b: 'panposh',
      fare: 10,
      vehicle: 'Shared Auto',
      minutes: 6,
      frequency: 'Every 3 min',
      lastRide: '22:15',
      nightAvailable: true,
      verifications: 158,
      authorName: 'Rohan D.',
      authorTier: 'Verified Local',
      updatedAgo: '16m ago',
      trustScore: 96,
      waypoints: [[22.23803, 84.82801], [22.23803, 84.82788], [22.23806, 84.82687], [22.23905, 84.82693], [22.23962, 84.82698], [22.23967, 84.82652], [22.23968, 84.82639], [22.23973, 84.82553], [22.23981, 84.82416], [22.23981, 84.82413], [22.23983, 84.82388], [22.2399, 84.8232], [22.24003, 84.82133], [22.24006, 84.82082], [22.24009, 84.82037], [22.2401, 84.82018], [22.24012, 84.81959], [22.24015, 84.81847], [22.2402, 84.81745], [22.24021, 84.81724], [22.24021, 84.81717], [22.24022, 84.81694], [22.24022, 84.81658], [22.24023, 84.81458], [22.24024, 84.81422], [22.24024, 84.81369], [22.24024, 84.81322], [22.24025, 84.81279], [22.24023, 84.81261], [22.24023, 84.81252], [22.24033, 84.81252], [22.24078, 84.81252], [22.24111, 84.8125], [22.24137, 84.81249], [22.24235, 84.8124], [22.24302, 84.81237], [22.24319, 84.81237], [22.24344, 84.81237], [22.24392, 84.81237], [22.24411, 84.81237], [22.24495, 84.81236], [22.24517, 84.81236], [22.24561, 84.81235], [22.24611, 84.81234], [22.24675, 84.81231], [22.24753, 84.8123], [22.24781, 84.8123], [22.24837, 84.81231], [22.24829, 84.81157], [22.24823, 84.811], [22.24818, 84.81056], [22.24816, 84.81042]],
      standTipForward: 'Frequent shared autos along Panposh Main Road; ask for Gandhi Chowk.',
      standTipReverse: 'Board before Brahmani bridge approach for Civil Township.'
    },
    {
      id: 'civil-township__sti-chowk',
      a: 'civil-township',
      b: 'sti-chowk',
      fare: 10,
      vehicle: 'Shared Auto',
      minutes: 6,
      frequency: 'Every 6 min',
      lastRide: '20:15',
      nightAvailable: false,
      verifications: 54,
      authorName: 'Rohan D.',
      authorTier: 'Verified Local',
      updatedAgo: '2h ago',
      trustScore: 83,
      waypoints: [[22.23803, 84.82801], [22.23807, 84.82947], [22.23811, 84.82991], [22.23822, 84.82988], [22.23874, 84.82971], [22.23946, 84.82949], [22.23949, 84.82945], [22.23951, 84.82943], [22.23954, 84.82942], [22.23958, 84.82942], [22.23962, 84.82944], [22.23965, 84.82947], [22.23967, 84.82951], [22.23966, 84.82957], [22.23964, 84.82961], [22.2396, 84.82964], [22.23957, 84.82965], [22.23952, 84.82964], [22.23948, 84.82962], [22.23803, 84.83003], [22.23759, 84.83017], [22.23732, 84.83025], [22.23597, 84.83066], [22.2344, 84.83115], [22.23377, 84.83136], [22.23375, 84.83139], [22.2337, 84.83143], [22.23367, 84.83143], [22.23363, 84.83143], [22.23361, 84.83141], [22.23359, 84.8314], [22.23357, 84.83137], [22.23356, 84.83132], [22.23357, 84.83128], [22.2336, 84.83123], [22.23362, 84.83122], [22.23365, 84.8312], [22.23363, 84.83092], [22.23363, 84.83056], [22.23364, 84.82983], [22.23365, 84.82908], [22.23369, 84.82671], [22.23369, 84.82625], [22.23371, 84.82532], [22.23372, 84.82481], [22.23373, 84.82445], [22.23374, 84.82375], [22.23375, 84.82364], [22.23375, 84.82351], [22.23375, 84.82331], [22.23366, 84.82279], [22.23352, 84.82184], [22.23339, 84.82104], [22.23327, 84.82027]],
      standTipForward: 'Board at Civil Township south turnoff toward STI bypass; stops after 8 PM.',
      standTipReverse: 'Catch inner-city shared autos near STI Chowk service lane.'
    },
    {
      id: 'panposh__chhend',
      a: 'panposh',
      b: 'chhend',
      fare: 10,
      vehicle: 'E-Rickshaw',
      minutes: 5,
      frequency: 'Every 4 min',
      lastRide: '21:45',
      nightAvailable: true,
      verifications: 115,
      authorName: 'Ananya R.',
      authorTier: 'New Commuter',
      updatedAgo: '45m ago',
      trustScore: 88,
      waypoints: [[22.24816, 84.81042], [22.24818, 84.81056], [22.24823, 84.811], [22.24829, 84.81157], [22.24837, 84.81231], [22.24876, 84.81234], [22.24885, 84.81247], [22.24896, 84.81305], [22.249, 84.81319], [22.24904, 84.81335], [22.24918, 84.81344], [22.2493, 84.81348], [22.25088, 84.81346], [22.25169, 84.81345], [22.25254, 84.81339], [22.25268, 84.81341], [22.25267, 84.81353], [22.25268, 84.81452], [22.25273, 84.81584], [22.2528, 84.81662], [22.25281, 84.81664], [22.25282, 84.81666], [22.25282, 84.81668], [22.25282, 84.8167], [22.2528, 84.81672], [22.25284, 84.81692], [22.25286, 84.81713], [22.2529, 84.81721], [22.25295, 84.81727], [22.25302, 84.81734], [22.25331, 84.81757], [22.25349, 84.81769], [22.25349, 84.81779], [22.25349, 84.81795], [22.25349, 84.81983], [22.25353, 84.82382], [22.25354, 84.82686], [22.25355, 84.82853], [22.25326, 84.82874], [22.25317, 84.82883], [22.25301, 84.8286], [22.25267, 84.82822], [22.25225, 84.82783], [22.2518, 84.82752], [22.25132, 84.82726], [22.25083, 84.82706], [22.2503, 84.82691], [22.24993, 84.82687], [22.25, 84.82674], [22.25021, 84.82676], [22.25067, 84.82687], [22.25104, 84.827]],
      standTipForward: 'E-rickshaws queue beside Panposh market lane entering Chhend Phase 1.',
      standTipReverse: 'Board green totos near Chhend gate toward Panposh Gandhi Chowk.'
    },
    {
      id: 'panposh__sti-chowk',
      a: 'panposh',
      b: 'sti-chowk',
      fare: 10,
      vehicle: 'Shared Auto',
      minutes: 7,
      frequency: 'Every 5 min',
      lastRide: '21:30',
      nightAvailable: true,
      verifications: 83,
      authorName: 'Rohan D.',
      authorTier: 'Verified Local',
      updatedAgo: '1h ago',
      trustScore: 90,
      waypoints: [[22.24816, 84.81042], [22.24814, 84.81027], [22.24811, 84.81009], [22.24806, 84.80985], [22.24796, 84.80947], [22.24791, 84.80936], [22.24776, 84.80895], [22.24763, 84.809], [22.24722, 84.80908], [22.24686, 84.8091], [22.24661, 84.80911], [22.24646, 84.80911], [22.24605, 84.80911], [22.24605, 84.80865], [22.24579, 84.80866], [22.24557, 84.80866], [22.24501, 84.80867], [22.24482, 84.80867], [22.24479, 84.80868], [22.24461, 84.80868], [22.24405, 84.8087], [22.24392, 84.80864], [22.2439, 84.80866], [22.24387, 84.80867], [22.24384, 84.80867], [22.24381, 84.80865], [22.2438, 84.80863], [22.24365, 84.80863], [22.24338, 84.80863], [22.24312, 84.80863], [22.24258, 84.80864], [22.24192, 84.80866], [22.2417, 84.80867], [22.24036, 84.80871], [22.2402, 84.80867], [22.2402, 84.80741], [22.24017, 84.80711], [22.24013, 84.80685], [22.23937, 84.80654], [22.23884, 84.80633], [22.23859, 84.80627], [22.23853, 84.80625], [22.2384, 84.80626], [22.23822, 84.80635], [22.23794, 84.80649], [22.23683, 84.80706], [22.23667, 84.80718], [22.23635, 84.80764], [22.23599, 84.80798], [22.23501, 84.80882], [22.23474, 84.80905], [22.23416, 84.80958], [22.23315, 84.81049], [22.23311, 84.81052], [22.23187, 84.81161], [22.23213, 84.81318], [22.23223, 84.81379], [22.23256, 84.81578], [22.2326, 84.81606], [22.23294, 84.81815], [22.23309, 84.8191], [22.23316, 84.81956], [22.23327, 84.82027]],
      standTipForward: 'Wait near Panposh petrol pump for Vedvyas / STI Chowk shared autos.',
      standTipReverse: 'Flag Panposh-bound autos on STI Chowk city-side lane.'
    }
  ];

  const nowMs = Date.now();
  const minsAgo = (m) => nowMs - m * 60000;

  const SEED_HAZARDS = [
    {
      id: 'haz-bisra-sec2',
      title: 'Deep crater near Bisra–Sector 2 Ring Road curve',
      severity: 'Deep Pothole',
      lat: 22.23638,
      lng: 84.87441,
      nearestHubId: 'bisra-chowk',
      corridorId: 'bisra-chowk__sector-2',
      note: 'Wide axle-breaker pothole on the left lane before Sector 2 railway overbridge.',
      confirmations: 7,
      status: 'active',
      authorName: 'Rohan D.',
      authorTier: 'Verified Local',
      createdAt: minsAgo(18)
    },
    {
      id: 'haz-sec2-nit',
      title: 'Waterlogged drain patch on Sector 2–NIT Campus lane',
      severity: 'Waterlogging',
      lat: 22.25074,
      lng: 84.89472,
      nearestHubId: 'sector-2',
      corridorId: 'sector-2__nit-gate',
      note: 'Ankle-deep standing water near Sector 2 market gate; low-clearance totos slow sharply.',
      confirmations: 5,
      status: 'active',
      authorName: 'Priya S.',
      authorTier: 'Campus Scout',
      createdAt: minsAgo(25)
    },
    {
      id: 'haz-sec2-sec4',
      title: 'Waterlogging outside Sector 2–4 link drain',
      severity: 'Waterlogging',
      lat: 22.24936,
      lng: 84.88238,
      nearestHubId: 'sector-4',
      corridorId: 'sector-2__sector-4',
      note: 'Overflowing culvert covers half the carriage road; avoid in e-rickshaws after rain.',
      confirmations: 4,
      status: 'active',
      authorName: 'Priya S.',
      authorTier: 'Campus Scout',
      createdAt: minsAgo(42)
    },
    {
      id: 'haz-panposh-ramp',
      title: 'Deep pothole before Panposh Brahmani bridge ramp',
      severity: 'Deep Pothole',
      lat: 22.24344,
      lng: 84.81237,
      nearestHubId: 'panposh',
      corridorId: 'civil-township__panposh',
      note: 'Heavy truck rutting right before Panposh Gandhi Chowk turn.',
      confirmations: 8,
      status: 'active',
      authorName: 'Rohan D.',
      authorTier: 'Verified Local',
      createdAt: minsAgo(14)
    },
    {
      id: 'haz-nit-sec5',
      title: 'Broken tarmac pothole on NIT–Sector 5 Ring Road',
      severity: 'Deep Pothole',
      lat: 22.25159,
      lng: 84.88483,
      nearestHubId: 'sector-5',
      corridorId: 'nit-gate__sector-5',
      note: 'Two back-to-back potholes outside Sector 5 divider cut; autos swerve suddenly.',
      confirmations: 5,
      status: 'active',
      authorName: 'Aarav M.',
      authorTier: 'Verified Local',
      createdAt: minsAgo(36)
    },
    {
      id: 'haz-sec5-dark',
      title: 'Broken streetlamps at Sector 5 Post Office crossing',
      severity: 'No Streetlight',
      lat: 22.26113,
      lng: 84.87413,
      nearestHubId: 'sector-5',
      corridorId: 'sector-5__igh',
      note: 'Three Ring Road poles dark after 8 PM; low visibility at the Sector 5 stand.',
      confirmations: 6,
      status: 'active',
      authorName: 'Sneha P.',
      authorTier: 'Verified Local',
      createdAt: minsAgo(52)
    },
    {
      id: 'haz-hockey-ambagan',
      title: 'Bumpy milled stretch near Hockey Stadium–Ambagan',
      severity: 'Bumpy Stretch',
      lat: 22.25396,
      lng: 84.85650,
      nearestHubId: 'hockey-stadium',
      corridorId: 'hockey-stadium__ambagan',
      note: '300m scraped asphalt strip outside BPUT gate causing heavy suspension rattle.',
      confirmations: 4,
      status: 'active',
      authorName: 'Bikram K.',
      authorTier: 'Campus Scout',
      createdAt: minsAgo(64)
    },
    {
      id: 'haz-bisra-ambagan',
      title: 'Deep sinkhole patch at Bisra–Ispat Market bend',
      severity: 'Deep Pothole',
      lat: 22.24601,
      lng: 84.87931,
      nearestHubId: 'ambagan',
      corridorId: 'bisra-chowk__ambagan',
      note: 'Exposed manhole edge in center lane; shared autos crawl past during rush hour.',
      confirmations: 5,
      status: 'active',
      authorName: 'Sneha P.',
      authorTier: 'Verified Local',
      createdAt: minsAgo(75)
    },
    {
      id: 'haz-udit-civil',
      title: 'Waterlogged bend on Udit Nagar–Civil Township road',
      severity: 'Waterlogging',
      lat: 22.23354,
      lng: 84.83811,
      nearestHubId: 'udit-nagar',
      corridorId: 'udit-nagar__civil-township',
      note: 'Blocked side drain floods outer lane near Kacheri crossing.',
      confirmations: 3,
      status: 'active',
      authorName: 'Rohan D.',
      authorTier: 'Verified Local',
      createdAt: minsAgo(88)
    },
    {
      id: 'haz-hanuman-chhend',
      title: 'Uneven speed-breakers & gravel on Chhend temple lane',
      severity: 'Bumpy Stretch',
      lat: 22.24685,
      lng: 84.82727,
      nearestHubId: 'hanuman-vatika',
      corridorId: 'hanuman-vatika__chhend',
      note: 'Loose patchwork gravel outside Hanuman Vatika west turn.',
      confirmations: 2,
      status: 'active',
      authorName: 'Ananya R.',
      authorTier: 'New Commuter',
      createdAt: minsAgo(110)
    },
    {
      id: 'haz-sti-dark',
      title: 'Pitch-dark highway shoulder near STI underpass',
      severity: 'No Streetlight',
      lat: 22.23375,
      lng: 84.83139,
      nearestHubId: 'sti-chowk',
      corridorId: 'civil-township__sti-chowk',
      note: 'Zero overhead lights on eastbound ramp; wait inside brightly lit Panposh instead.',
      confirmations: 4,
      status: 'active',
      authorName: 'Rohan D.',
      authorTier: 'Verified Local',
      createdAt: minsAgo(95)
    }
  ];

  const SEED_POSTS = [
    {
      id: 'post-ama-bus-delay',
      category: 'Disruptions',
      title: 'Ama Bus delay on Ring Road — expect ₹5–₹10 extra wait at Sector 2',
      detail: '20-minute Ama Bus headway gap near Sector 2 & Ambagan due to Ring Road culvert repair. Shared autos and e-rickshaws are running normally.',
      hubId: 'sector-2',
      lat: 22.2485,
      lng: 84.8880,
      authorName: 'Priya S.',
      authorTier: 'Campus Scout',
      confirmations: 9,
      createdAt: minsAgo(14),
      isActiveDisruption: true
    },
    {
      id: 'post-bisra-fare-hike',
      category: 'Fare Alerts',
      title: 'Station Gate 1 drivers quoting ₹150–₹180 private to NIT tonight',
      detail: 'Walk 40m past prepaid booth to Bisra corner for ₹10 shared auto, then ₹10 to Sector 2 or ₹20 direct Ring Road auto.',
      hubId: 'station',
      lat: 22.2280,
      lng: 84.8636,
      authorName: 'Aarav M.',
      authorTier: 'Verified Local',
      confirmations: 14,
      createdAt: minsAgo(22),
      isActiveDisruption: false
    },
    {
      id: 'post-panposh-pothole',
      category: 'Potholes',
      title: 'Deep pothole right before Panposh Bridge ramp',
      detail: 'Marked on map — e-rickshaws braking hard before Gandhi Chowk approach. 8 locals confirmed.',
      hubId: 'panposh',
      hazardId: 'haz-panposh-ramp',
      lat: 22.2452,
      lng: 84.8162,
      authorName: 'Rohan D.',
      authorTier: 'Verified Local',
      confirmations: 8,
      createdAt: minsAgo(14),
      isActiveDisruption: false
    },
    {
      id: 'post-sec5-safety',
      category: 'Safety',
      title: 'Sector 5 Ring Road streetlamps flickering after 8 PM',
      detail: 'Switch at Ambagan Market instead of waiting at Sector 5 post office stand late evening.',
      hubId: 'sector-5',
      hazardId: 'haz-sec5-dark',
      lat: 22.2560,
      lng: 84.8755,
      authorName: 'Sneha P.',
      authorTier: 'Verified Local',
      confirmations: 6,
      createdAt: minsAgo(52),
      isActiveDisruption: false
    }
  ];

  const SEED_SPLITS = [
    {
      id: 'split-nitr-station',
      fromId: 'nit-gate',
      toId: 'station',
      timeLabel: 'Today 6:30 PM',
      seatPrice: 50,
      totalSeats: 3,
      spotsLeft: 2,
      note: 'Meet near NIT Main Gate SBI ATM — splitting a reserved auto for train departure.',
      authorName: 'Aarav M.',
      authorTier: 'Verified Local',
      createdAt: minsAgo(16)
    },
    {
      id: 'split-nitr-hockey',
      fromId: 'nit-gate',
      toId: 'hockey-stadium',
      timeLabel: 'Today 5:15 PM',
      seatPrice: 40,
      totalSeats: 4,
      spotsLeft: 3,
      note: 'Evening match trip from NIT Gate; sharing direct auto so no Sector 2 wait.',
      authorName: 'Priya S.',
      authorTier: 'Campus Scout',
      createdAt: minsAgo(29)
    },
    {
      id: 'split-station-chhend',
      fromId: 'station',
      toId: 'chhend',
      timeLabel: 'Today 8:00 PM',
      seatPrice: 45,
      totalSeats: 3,
      spotsLeft: 1,
      note: 'Arriving on Tapaswini Exp — 1 spot left in shared reserve auto to Kalinga Vihar.',
      authorName: 'Bikram K.',
      authorTier: 'Campus Scout',
      createdAt: minsAgo(44)
    }
  ];

  function readJson(key, fallback) {
    try {
      const raw = global.localStorage ? global.localStorage.getItem(key) : null;
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return parsed ?? fallback;
    } catch {
      return fallback;
    }
  }

  function writeJson(key, value) {
    try {
      if (global.localStorage) {
        global.localStorage.setItem(key, JSON.stringify(value));
      }
      return true;
    } catch {
      return false;
    }
  }

  function formatRelativeTime(timestampMs) {
    const diffSec = Math.max(10, Math.round((Date.now() - Number(timestampMs || Date.now())) / 1000));
    if (diffSec < 60) return 'just now';
    const mins = Math.round(diffSec / 60);
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.round(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.round(hrs / 24)}d ago`;
  }

  function getTierWeight(tier) {
    return tier === 'Verified Local' || tier === 'Campus Scout' ? 2 : 1;
  }

  function isTierVerified(tier) {
    return getTierWeight(tier) >= 2;
  }

  function getUserProfile() {
    const stored = readJson(STORAGE_KEYS.userProfile, null);
    return stored && typeof stored === 'object'
      ? Object.assign({}, DEFAULT_PROFILE, stored)
      : Object.assign({}, DEFAULT_PROFILE);
  }

  function saveUserProfile(updates) {
    const next = Object.assign({}, getUserProfile(), updates);
    writeJson(STORAGE_KEYS.userProfile, next);
    return next;
  }

  function verifyByEmailOrRoll(credentialInput) {
    const raw = String(credentialInput || '').trim();
    if (!raw) {
      return { ok: false, message: 'Enter an .ac.in / .edu email or NITR roll number (e.g. 123CS0042).' };
    }

    const isEduEmail = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.(ac\.in|edu|edu\.in)$/i.test(raw);
    const isNitrRoll = /^[0-9]{3}[a-z]{2}[0-9]{4}$/i.test(raw) || /^[a-z]{2,4}[0-9]{5,7}$/i.test(raw);

    if (!isEduEmail && !isNitrRoll) {
      return {
        ok: false,
        message: 'Use a valid .ac.in / .edu email or institute roll ID (e.g. 123CS0042).'
      };
    }

    const updated = saveUserProfile({
      tier: 'Campus Scout',
      verifiedVia: raw
    });

    return {
      ok: true,
      profile: updated,
      message: `Verified as Campus Scout (${raw}) — 2x confirmation weight active.`
    };
  }

  function recordCommunityAction() {
    const profile = getUserProfile();
    const nextActions = (profile.actionsCount || 0) + 1;
    let nextTier = profile.tier;
    let unlockedTier = null;

    if (nextTier === 'New Commuter' && nextActions >= 2) {
      nextTier = 'Verified Local';
      unlockedTier = 'Verified Local';
    }

    const updated = saveUserProfile({
      actionsCount: nextActions,
      tier: nextTier
    });

    return { profile: updated, unlockedTier };
  }

  function getLeaderboard() {
    const me = getUserProfile();
    return SEED_PROFILES.concat([
      {
        id: 'me',
        name: `${me.name} (You)`,
        tier: me.tier,
        homeChowk: me.homeChowk,
        reports: me.actionsCount,
        isMe: true
      }
    ]).sort((a, b) => b.reports - a.reports);
  }

  function expandSeedEdges() {
    const verificationsMap = readJson(STORAGE_KEYS.verifications, {});
    const edgeAuthorsMap = readJson(STORAGE_KEYS.edgeAuthors, {});
    const directed = [];

    for (const c of SEED_CORRIDORS) {
      const fwdId = `${c.id}__fwd`;
      const revId = `${c.id}__rev`;
      const fwdMeta = edgeAuthorsMap[fwdId] || {};
      const revMeta = edgeAuthorsMap[revId] || {};
      const fwdWaypoints = Array.isArray(c.waypoints) ? c.waypoints.slice() : null;
      const revWaypoints = fwdWaypoints ? fwdWaypoints.slice().reverse() : null;

      directed.push({
        id: fwdId,
        corridorId: c.id,
        from: c.a,
        to: c.b,
        fare: c.fare,
        vehicle: c.vehicle,
        minutes: c.minutes,
        frequency: c.frequency,
        lastRide: c.lastRide,
        nightAvailable: c.nightAvailable,
        verifications: verificationsMap[fwdId] ?? c.verifications,
        authorName: fwdMeta.authorName || c.authorName,
        authorTier: fwdMeta.authorTier || c.authorTier,
        updatedAgo: fwdMeta.updatedAt ? formatRelativeTime(fwdMeta.updatedAt) : c.updatedAgo,
        trustScore: c.trustScore || 90,
        waypoints: fwdWaypoints,
        standTip: c.standTipForward,
        isCustom: false
      });

      directed.push({
        id: revId,
        corridorId: c.id,
        from: c.b,
        to: c.a,
        fare: c.fare,
        vehicle: c.vehicle,
        minutes: c.minutes,
        frequency: c.frequency,
        lastRide: c.lastRide,
        nightAvailable: c.nightAvailable,
        verifications: verificationsMap[revId] ?? c.verifications,
        authorName: revMeta.authorName || c.authorName,
        authorTier: revMeta.authorTier || c.authorTier,
        updatedAgo: revMeta.updatedAt ? formatRelativeTime(revMeta.updatedAt) : c.updatedAgo,
        trustScore: c.trustScore || 90,
        waypoints: revWaypoints,
        standTip: c.standTipReverse,
        isCustom: false
      });
    }

    return directed;
  }

  function getHubs() {
    const customHubs = readJson(STORAGE_KEYS.customHubs, []);
    const auditsMap = readJson(STORAGE_KEYS.safetyAudits, {});
    const allHubs = SEED_HUBS.concat(Array.isArray(customHubs) ? customHubs : []);

    return allHubs.map((hub) => {
      const audit = auditsMap[hub.id];
      const base = hub.safetyBreakdown || {
        lighting: hub.lightingScore || 3,
        crowd: hub.lightingScore || 3,
        shops: Math.max(1, (hub.lightingScore || 3) - 1),
        autoAvail: hub.lightingScore || 3
      };

      if (!audit) {
        return Object.assign({}, hub, { safetyBreakdown: base });
      }

      const merged = {
        lighting: Number(audit.lighting) || base.lighting,
        crowd: Number(audit.crowd) || base.crowd,
        shops: Number(audit.shops) || base.shops,
        autoAvail: Number(audit.autoAvail) || base.autoAvail
      };
      const avg = Math.round((merged.lighting * 1.4 + merged.crowd + merged.shops + merged.autoAvail) / 4.4);
      const clampedLight = Math.max(1, Math.min(5, merged.lighting));
      const nightSafety =
        avg >= 4 && clampedLight >= 4 ? 'well-lit' : (avg >= 3 && clampedLight >= 3 ? 'moderate' : 'isolated');

      return Object.assign({}, hub, {
        lightingScore: clampedLight,
        nightSafety,
        safetyBreakdown: merged,
        lastAuditor: audit.authorName || hub.lastAuditor,
        lastAuditTier: audit.authorTier || hub.lastAuditTier,
        lastAuditAgo: audit.updatedAt ? formatRelativeTime(audit.updatedAt) : hub.lastAuditAgo
      });
    });
  }

  function getHubMap() {
    const map = {};
    for (const hub of getHubs()) {
      map[hub.id] = hub;
    }
    return map;
  }

  function submitSafetyAudit(hubId, scores) {
    const auditsMap = readJson(STORAGE_KEYS.safetyAudits, {});
    const profile = getUserProfile();
    auditsMap[hubId] = {
      lighting: Math.max(1, Math.min(5, Number(scores.lighting) || 3)),
      crowd: Math.max(1, Math.min(5, Number(scores.crowd) || 3)),
      shops: Math.max(1, Math.min(5, Number(scores.shops) || 3)),
      autoAvail: Math.max(1, Math.min(5, Number(scores.autoAvail) || 3)),
      authorName: profile.name,
      authorTier: profile.tier,
      updatedAt: Date.now()
    };
    writeJson(STORAGE_KEYS.safetyAudits, auditsMap);
    return { hubId, audit: auditsMap[hubId], actionRes: recordCommunityAction() };
  }

  function getEdges() {
    const seeded = expandSeedEdges();
    const customEdges = readJson(STORAGE_KEYS.customEdges, []);
    const verificationsMap = readJson(STORAGE_KEYS.verifications, {});
    const edgeAuthorsMap = readJson(STORAGE_KEYS.edgeAuthors, {});

    const normalized = (Array.isArray(customEdges) ? customEdges : []).map((e) => {
      const meta = edgeAuthorsMap[e.id] || {};
      return Object.assign({}, e, {
        verifications: verificationsMap[e.id] ?? e.verifications ?? 1,
        authorName: meta.authorName || e.authorName || 'Guest Commuter',
        authorTier: meta.authorTier || e.authorTier || 'New Commuter',
        updatedAgo: meta.updatedAt
          ? formatRelativeTime(meta.updatedAt)
          : (e.createdAt ? formatRelativeTime(e.createdAt) : 'just now'),
        trustScore: e.trustScore || (isTierVerified(e.authorTier) ? 90 : 76),
        isCustom: true
      });
    });

    return seeded.concat(normalized);
  }

  function getConfirmedEdgeIds() {
    const arr = readJson(STORAGE_KEYS.userConfirmedEdges, []);
    return Array.isArray(arr) ? arr : [];
  }

  function confirmEdgeFare(edgeId) {
    const target = getEdges().find((e) => e.id === edgeId);
    if (!target) return null;

    const confirmed = getConfirmedEdgeIds();
    if (confirmed.includes(edgeId)) {
      return { edgeId, verifications: target.verifications, alreadyConfirmed: true };
    }

    const verificationsMap = readJson(STORAGE_KEYS.verifications, {});
    const edgeAuthorsMap = readJson(STORAGE_KEYS.edgeAuthors, {});
    const profile = getUserProfile();
    const weight = getTierWeight(profile.tier);
    const updatedCount = (target.verifications || 0) + weight;

    verificationsMap[edgeId] = updatedCount;
    edgeAuthorsMap[edgeId] = {
      authorName: profile.name,
      authorTier: profile.tier,
      updatedAt: Date.now()
    };
    confirmed.push(edgeId);

    writeJson(STORAGE_KEYS.verifications, verificationsMap);
    writeJson(STORAGE_KEYS.edgeAuthors, edgeAuthorsMap);
    writeJson(STORAGE_KEYS.userConfirmedEdges, confirmed);

    const actionRes = recordCommunityAction();
    return {
      edgeId,
      verifications: updatedCount,
      weightApplied: weight,
      alreadyConfirmed: false,
      unlockedTier: actionRes.unlockedTier
    };
  }

  function addCustomHub(hubInput) {
    const customHubs = readJson(STORAGE_KEYS.customHubs, []);
    const profile = getUserProfile();
    const slug = (hubInput.name || 'custom-chowk')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
      .slice(0, 28);
    const id = `custom-${slug || 'hub'}-${Date.now().toString(36)}`;
    const score = Math.max(1, Math.min(5, Number(hubInput.lightingScore) || 3));

    const newHub = {
      id,
      name: String(hubInput.name || '').trim(),
      shortName: String(hubInput.name || '').trim().slice(0, 18),
      localName: String(hubInput.localName || hubInput.name || '').trim(),
      odiaName: String(hubInput.odiaName || hubInput.name || '').trim(),
      hindiName: String(hubInput.hindiName || hubInput.name || '').trim(),
      spokenName: String(hubInput.name || '').trim(),
      lat: Number(hubInput.lat),
      lng: Number(hubInput.lng),
      lightingScore: score,
      nightSafety: score >= 4 ? 'well-lit' : (score === 3 ? 'moderate' : 'isolated'),
      safetyBreakdown: {
        lighting: score,
        crowd: Math.min(5, score),
        shops: Math.max(1, score - 1),
        autoAvail: 3
      },
      lastAuditor: profile.name,
      lastAuditTier: profile.tier,
      lastAuditAgo: 'just now',
      standNote: String(hubInput.standNote || 'Community-added boarding stand.').trim(),
      isCustom: true
    };

    customHubs.push(newHub);
    writeJson(STORAGE_KEYS.customHubs, customHubs);
    const actionRes = recordCommunityAction();
    newHub._unlockedTier = actionRes.unlockedTier;
    return newHub;
  }

  function addCustomRoute(routeInput) {
    const customEdges = readJson(STORAGE_KEYS.customEdges, []);
    const profile = getUserProfile();
    const weight = getTierWeight(profile.tier);
    const baseId = `custom-edge-${Date.now().toString(36)}`;
    const fare = Math.max(5, Math.round(Number(routeInput.fare) || 10));
    const minutes = Math.max(2, Math.round(Number(routeInput.minutes) || 6));
    const lastRide = String(routeInput.lastRide || '21:30').trim();
    const nightAvailable = Boolean(routeInput.nightAvailable);
    const vehicle = routeInput.vehicle === 'E-Rickshaw' ? 'E-Rickshaw' : 'Shared Auto';
    const frequency = String(routeInput.frequency || 'Every 5 min').trim();
    const standTip = String(routeInput.standTip || 'Community-reported stand boarding point.').trim();

    const makeEdge = (from, to, suffix) => ({
      id: `${baseId}__${suffix}`,
      corridorId: baseId,
      from,
      to,
      fare,
      vehicle,
      minutes,
      frequency,
      lastRide,
      nightAvailable,
      verifications: weight,
      authorName: profile.name,
      authorTier: profile.tier,
      trustScore: isTierVerified(profile.tier) ? 91 : 76,
      createdAt: Date.now(),
      waypoints: Array.isArray(routeInput.waypoints) ? routeInput.waypoints : null,
      standTip,
      isCustom: true
    });

    const fwd = makeEdge(routeInput.from, routeInput.to, 'fwd');
    customEdges.push(fwd);

    if (routeInput.bidirectional !== false) {
      customEdges.push(makeEdge(routeInput.to, routeInput.from, 'rev'));
    }

    writeJson(STORAGE_KEYS.customEdges, customEdges);
    const actionRes = recordCommunityAction();
    fwd._unlockedTier = actionRes.unlockedTier;
    return fwd;
  }

  function updateCustomEdgeWaypoints(corridorId, waypoints) {
    if (!corridorId || !Array.isArray(waypoints) || waypoints.length < 2) return false;
    const customEdges = readJson(STORAGE_KEYS.customEdges, []);
    if (!Array.isArray(customEdges)) return false;
    let changed = false;
    const fwdPts = waypoints.slice();
    const revPts = fwdPts.slice().reverse();
    for (const edge of customEdges) {
      if (edge.corridorId !== corridorId) continue;
      edge.waypoints = edge.id.endsWith('__rev') ? revPts : fwdPts;
      changed = true;
    }
    if (changed) writeJson(STORAGE_KEYS.customEdges, customEdges);
    return changed;
  }

  function findNearestHub(lat, lng) {
    const hubs = getHubs();
    let best = hubs[0] || null;
    let bestDist = Infinity;
    for (const h of hubs) {
      const d = (h.lat - lat) ** 2 + (h.lng - lng) ** 2;
      if (d < bestDist) {
        bestDist = d;
        best = h;
      }
    }
    return best;
  }

  function getHazards() {
    const stored = readJson(STORAGE_KEYS.hazards, null);
    const list = Array.isArray(stored) ? stored : SEED_HAZARDS.slice();
    return list.map((h) => Object.assign({}, h, { relativeTime: formatRelativeTime(h.createdAt) }));
  }

  function getActiveHazards() {
    return getHazards().filter((h) => h.status !== 'fixed');
  }

  function getUserHazardVotes() {
    const votes = readJson(STORAGE_KEYS.hazardVotes, {});
    return votes && typeof votes === 'object' ? votes : {};
  }

  function addHazard(input) {
    const current = readJson(STORAGE_KEYS.hazards, null);
    const list = Array.isArray(current) ? current.slice() : SEED_HAZARDS.slice();
    const profile = getUserProfile();
    const weight = getTierWeight(profile.tier);
    const lat = Number(input.lat);
    const lng = Number(input.lng);
    const nearest = findNearestHub(lat, lng);

    const record = {
      id: `haz-${Date.now().toString(36)}`,
      title: String(input.title || `${input.severity} near ${nearest ? nearest.name : 'Rourkela'}`).trim(),
      severity: input.severity || 'Deep Pothole',
      lat,
      lng,
      nearestHubId: input.nearestHubId || (nearest ? nearest.id : 'bisra-chowk'),
      corridorId: input.corridorId || null,
      note: String(input.note || 'Reported by local commuter on Rourkela corridor.').trim(),
      confirmations: weight,
      status: 'active',
      authorName: profile.name,
      authorTier: profile.tier,
      createdAt: Date.now()
    };

    list.unshift(record);
    writeJson(STORAGE_KEYS.hazards, list);

    addCommunityPost({
      category: 'Potholes',
      title: record.title,
      detail: `${record.severity} — ${record.note}`,
      hubId: record.nearestHubId,
      hazardId: record.id,
      lat: record.lat,
      lng: record.lng,
      skipActionCredit: true
    });

    const actionRes = recordCommunityAction();
    return {
      hazard: Object.assign({}, record, { relativeTime: 'just now' }),
      unlockedTier: actionRes.unlockedTier
    };
  }

  function confirmHazard(hazardId) {
    const current = readJson(STORAGE_KEYS.hazards, null);
    const list = Array.isArray(current) ? current.slice() : SEED_HAZARDS.slice();
    const votes = getUserHazardVotes();
    const target = list.find((h) => h.id === hazardId);
    if (!target) return null;

    if (votes[hazardId] === 'confirmed') {
      return { hazard: target, alreadyVoted: true };
    }

    const profile = getUserProfile();
    const weight = getTierWeight(profile.tier);
    target.confirmations = (target.confirmations || 1) + weight;
    target.status = 'active';
    votes[hazardId] = 'confirmed';

    writeJson(STORAGE_KEYS.hazards, list);
    writeJson(STORAGE_KEYS.hazardVotes, votes);
    const actionRes = recordCommunityAction();

    return {
      hazard: Object.assign({}, target, { relativeTime: formatRelativeTime(target.createdAt) }),
      weightApplied: weight,
      alreadyVoted: false,
      unlockedTier: actionRes.unlockedTier
    };
  }

  function markHazardFixed(hazardId) {
    const current = readJson(STORAGE_KEYS.hazards, null);
    const list = Array.isArray(current) ? current.slice() : SEED_HAZARDS.slice();
    const target = list.find((h) => h.id === hazardId);
    if (!target) return null;

    target.status = 'fixed';
    target.fixedBy = getUserProfile().name;
    target.fixedAt = Date.now();
    writeJson(STORAGE_KEYS.hazards, list);

    const actionRes = recordCommunityAction();
    return { hazard: target, unlockedTier: actionRes.unlockedTier };
  }

  function getCommunityPosts() {
    const stored = readJson(STORAGE_KEYS.posts, null);
    const list = Array.isArray(stored) ? stored : SEED_POSTS.slice();
    return list.map((p) => Object.assign({}, p, { relativeTime: formatRelativeTime(p.createdAt) }));
  }

  function addCommunityPost(input) {
    const current = readJson(STORAGE_KEYS.posts, null);
    const list = Array.isArray(current) ? current.slice() : SEED_POSTS.slice();
    const profile = getUserProfile();
    const hub = getHubMap()[input.hubId];

    const newPost = {
      id: `post-${Date.now().toString(36)}`,
      category: input.category || 'Fare Alerts',
      title: String(input.title || '').trim(),
      detail: String(input.detail || '').trim(),
      hubId: input.hubId || (hub ? hub.id : 'bisra-chowk'),
      hazardId: input.hazardId || null,
      lat: input.lat != null ? Number(input.lat) : (hub ? hub.lat : 22.248),
      lng: input.lng != null ? Number(input.lng) : (hub ? hub.lng : 84.868),
      authorName: profile.name,
      authorTier: profile.tier,
      confirmations: getTierWeight(profile.tier),
      createdAt: Date.now(),
      isActiveDisruption: input.category === 'Disruptions'
    };

    list.unshift(newPost);
    writeJson(STORAGE_KEYS.posts, list);

    const actionRes = input.skipActionCredit ? { unlockedTier: null } : recordCommunityAction();
    return {
      post: Object.assign({}, newPost, { relativeTime: 'just now' }),
      unlockedTier: actionRes.unlockedTier
    };
  }

  function getActiveDisruptions() {
    const prefs = getPrefs();
    const dismissed = Array.isArray(prefs.dismissedDisruptionIds) ? prefs.dismissedDisruptionIds : [];
    return getCommunityPosts().filter(
      (p) => p.category === 'Disruptions' && p.isActiveDisruption !== false && !dismissed.includes(p.id)
    );
  }

  function dismissDisruption(postId) {
    const prefs = getPrefs();
    const dismissed = Array.isArray(prefs.dismissedDisruptionIds) ? prefs.dismissedDisruptionIds.slice() : [];
    if (!dismissed.includes(postId)) dismissed.push(postId);
    prefs.dismissedDisruptionIds = dismissed;
    savePrefs(prefs);
  }

  function getAutoSplits() {
    const stored = readJson(STORAGE_KEYS.splits, null);
    const list = Array.isArray(stored) ? stored : SEED_SPLITS.slice();
    const joinedIds = getJoinedSplitIds();
    return list.map((s) =>
      Object.assign({}, s, {
        joinedByMe: joinedIds.includes(s.id),
        relativeTime: formatRelativeTime(s.createdAt)
      })
    );
  }

  function getJoinedSplitIds() {
    const arr = readJson(STORAGE_KEYS.joinedSplits, []);
    return Array.isArray(arr) ? arr : [];
  }

  function toggleJoinSplit(splitId) {
    const current = readJson(STORAGE_KEYS.splits, null);
    const list = Array.isArray(current) ? current.slice() : SEED_SPLITS.slice();
    const joinedIds = getJoinedSplitIds().slice();
    const target = list.find((s) => s.id === splitId);
    if (!target) return null;

    const idx = joinedIds.indexOf(splitId);
    let joinedNow = false;
    let actionRes = { unlockedTier: null };

    if (idx === -1) {
      if (target.spotsLeft <= 0) return { split: target, full: true };
      target.spotsLeft = Math.max(0, target.spotsLeft - 1);
      joinedIds.push(splitId);
      joinedNow = true;
      actionRes = recordCommunityAction();
    } else {
      target.spotsLeft = Math.min(target.totalSeats || 4, target.spotsLeft + 1);
      joinedIds.splice(idx, 1);
    }

    writeJson(STORAGE_KEYS.splits, list);
    writeJson(STORAGE_KEYS.joinedSplits, joinedIds);

    return {
      split: Object.assign({}, target, { joinedByMe: joinedNow }),
      joinedNow,
      unlockedTier: actionRes.unlockedTier
    };
  }

  function addAutoSplit(input) {
    const current = readJson(STORAGE_KEYS.splits, null);
    const list = Array.isArray(current) ? current.slice() : SEED_SPLITS.slice();
    const profile = getUserProfile();
    const seats = Math.max(1, Math.min(4, Number(input.spotsLeft) || 2));

    const newSplit = {
      id: `split-${Date.now().toString(36)}`,
      fromId: input.fromId,
      toId: input.toId,
      timeLabel: String(input.timeLabel || 'Today 7:00 PM').trim(),
      seatPrice: Math.max(10, Math.round(Number(input.seatPrice) || 40)),
      totalSeats: seats + 1,
      spotsLeft: seats,
      note: String(input.note || 'Meet at main stand 5 min early.').trim(),
      authorName: profile.name,
      authorTier: profile.tier,
      createdAt: Date.now()
    };

    list.unshift(newSplit);
    writeJson(STORAGE_KEYS.splits, list);
    const actionRes = recordCommunityAction();

    return {
      split: Object.assign({}, newSplit, { joinedByMe: false, relativeTime: 'just now' }),
      unlockedTier: actionRes.unlockedTier
    };
  }

  function resetAllCrowdData() {
    try {
      if (global.localStorage) {
        Object.values(STORAGE_KEYS).forEach((k) => global.localStorage.removeItem(k));
      }
    } catch {
      // Ignore storage access restrictions
    }
  }

  function getPrefs() {
    const raw = readJson(STORAGE_KEYS.prefs, null);
    return Object.assign(
      {
        afterDark: false,
        avoidPotholes: false,
        showPotholes: true,
        showNetwork: false,
        dismissedDisruptionIds: []
      },
      raw && typeof raw === 'object' ? raw : {}
    );
  }

  function savePrefs(prefs) {
    writeJson(STORAGE_KEYS.prefs, Object.assign({}, getPrefs(), prefs));
  }

  global.RourkelaTransitData = {
    SEED_HUBS,
    SEED_CORRIDORS,
    SEED_PROFILES,
    SEED_HAZARDS,
    getHubs,
    getHubMap,
    submitSafetyAudit,
    getEdges,
    getConfirmedEdgeIds,
    confirmEdgeFare,
    addCustomHub,
    addCustomRoute,
    updateCustomEdgeWaypoints,
    getUserProfile,
    saveUserProfile,
    verifyByEmailOrRoll,
    recordCommunityAction,
    getLeaderboard,
    getTierWeight,
    isTierVerified,
    getHazards,
    getActiveHazards,
    getUserHazardVotes,
    addHazard,
    confirmHazard,
    markHazardFixed,
    getCommunityPosts,
    addCommunityPost,
    getActiveDisruptions,
    dismissDisruption,
    getAutoSplits,
    toggleJoinSplit,
    addAutoSplit,
    formatRelativeTime,
    resetAllCrowdData,
    getPrefs,
    savePrefs
  };
})(window);
