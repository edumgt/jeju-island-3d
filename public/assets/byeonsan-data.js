// Jeollabuk-do Buan Byeonsanbando National Park (변산반도 국립공원) 3D Terrain Generator
// Covers Outer Byeonsan (외변산: Chaeseokgang, Jeokbyeokgang, Gyeokpo Port, Byeonsan & Gosapo Beaches, Solseom,
// Saemangeum Seawall South Gate, Gomso Salt Pans) and Inner Byeonsan (내변산: Uisangbong 508m, Gwanebong 424m,
// Ssangseonbong 459m, Jikso Falls & Jiksobo Lake, Buanho Reservoir, Naesosa Temple & Fir Tree Avenue).
(() => {
  'use strict';

  const BOUNDS = {
    west: 126.405,
    south: 35.565,
    east: 126.765,
    north: 35.805
  };

  // Byeonsan Peninsula & Buan coastal outline (lng, lat)
  // Indices 0..19: West Sea coastline from Gomso Bay south -> Mohang -> Solseom -> Chaeseokgang ->
  //                 Jeokbyeokgang -> Gosapo -> Byeonsan Beach -> Daehangri (Saemangeum South Headland)
  // Indices 20..23: Northern Buan coast (east of Saemangeum) & Eastern inland plain boundary
  const BYEONSAN_OUTLINE = [
    // Southern Gomso Bay (곰소만) shoreline (east -> west)
    [126.752, 35.588],
    [126.705, 35.586],
    [126.660, 35.584],
    [126.620, 35.586], // Gomso Port / Salt Pans (곰소항·염전)
    [126.582, 35.582], // Yuseong / Jinseo coast
    [126.548, 35.576], // Gung-hang headland
    [126.518, 35.580], // Sangnok Beach cove
    [126.494, 35.592], // Mohang Beach (모항해수욕장)
    [126.476, 35.605], // Solseom mainland promontory
    [126.469, 35.616],
    [126.464, 35.626], // Gyeokpo Port & Chaeseokgang headland (채석강·격포항)
    [126.462, 35.637], // Jeokbyeokgang & Suseongdang red cliffs (적벽강)
    [126.472, 35.647],
    [126.490, 35.656], // Gosapo Beach crescent (고사포해수욕장)
    [126.508, 35.667],
    [126.520, 35.678], // Byeonsan Beach (변산해수욕장)
    [126.533, 35.692], // Daehangri / Saemangeum South Cape (대항리·새만금 시점)
    // Northeastern coast wrapping toward Buan plains (east of Saemangeum dike)
    [126.565, 35.716],
    [126.605, 35.744],
    [126.652, 35.774],
    [126.705, 35.792],
    // Eastern inland Buan plain / Julpo cut-edge (north -> south)
    [126.752, 35.792],
    [126.754, 35.720],
    [126.754, 35.650],
    [126.752, 35.588]
  ];

  // Small iconic coastal islets rendered in terrain + crowned with landmark geometry
  const BYEONSAN_ISLETS = [
    // Solseom (솔섬) off Mohang/Yudong coast
    { lng: 126.4675, lat: 35.6032, rxKm: 0.42, ryKm: 0.34, peakM: 38 },
    // Haseom (하섬) tidal islet off Gosapo Beach
    { lng: 126.4765, lat: 35.6625, rxKm: 0.36, ryKm: 0.28, peakM: 28 },
    // Siksaem-do tiny rocky stack north of Chaeseokgang
    { lng: 126.4535, lat: 35.6335, rxKm: 0.22, ryKm: 0.19, peakM: 22 },
    // Garyeokdo (가력도) anchor island on Saemangeum seawall
    { lng: 126.4940, lat: 35.7705, rxKm: 0.58, ryKm: 0.42, peakM: 34 }
  ];

  // Inner Byeonsan mountain lake: Buanho Reservoir (부안호) & Jiksobo (직소보)
  const BUANHO_SPINE = [
    [126.6120, 35.6540, 0.24, 92.0], // Southern upper arm
    [126.6250, 35.6600, 0.46, 92.0], // Main reservoir basin
    [126.6380, 35.6685, 0.42, 92.0], // East bay near Buan Dam
    [126.6470, 35.6765, 0.26, 92.0]  // Dam forebay
  ];

  const BUANHO_NORTH_ARM = [
    [126.6250, 35.6600, 0.34, 92.0],
    [126.6190, 35.6730, 0.24, 92.0],
    [126.6105, 35.6835, 0.14, 92.5]
  ];

  // Jikso Canyon stream & Jiksobo pond (직소폭포 -> 직소보 -> 부안호)
  const JIKSO_STREAM = [
    [126.5785, 35.6475, 0.16, 214.0], // Above Jikso Falls cliff rim
    [126.5735, 35.6462, 0.22, 162.0], // Jikso Falls plunge pool (직소폭포 소)
    [126.5668, 35.6438, 0.30, 146.0], // Jiksobo emerald lake (직소보)
    [126.5570, 35.6395, 0.22, 132.0],
    [126.5440, 35.6320, 0.18, 86.0],
    [126.5335, 35.6225, 0.16, 32.0]
  ];

  // Byeonsanbando major coastal & mountain roads
  const BYEONSAN_ROADS = [
    {
      name: '변산해안로 · 30번 국도 (새만금~격포~모항~곰소)',
      type: 'trunk',
      points: [
        [35.7980, 126.4840], // Saemangeum Seawall north entry
        [35.7705, 126.4940], // Garyeokdo Sluice Gate
        [35.7310, 126.5135],
        [35.6925, 126.5335], // Daehangri / Saemangeum south end
        [35.6780, 126.5220], // Byeonsan Beach
        [35.6565, 126.4985], // Gosapo Beach (inland of sandbar)
        [35.6375, 126.4810], // Behind Jeokbyeokgang headland
        [35.6285, 126.4820], // Behind Gyeokpo Port / Chaeseokgang
        [35.6095, 126.4885], // Solseom outlook ridge
        [35.5955, 126.5020], // Mohang Beach
        [35.5845, 126.5440], // Gung-hang / Sangnok
        [35.5965, 126.6150], // Inland of Gomso Salt Pans & Port
        [35.5945, 126.6850],
        [35.5940, 126.7420]
      ]
    },
    {
      name: '내변산로 · 부안호반도로 (부안~부안댐~내소사)',
      type: 'primary',
      points: [
        [35.7320, 126.7340], // Buan town
        [35.7060, 126.6900],
        [35.6820, 126.6520], // Buan Dam overlook
        [35.6610, 126.6520],
        [35.6280, 126.6250],
        [35.6095, 126.5960], // Naesosa entrance
        [35.5965, 126.6120]  // Joins Gomso Bay
      ]
    },
    {
      name: '격포~내변산~직소폭포 탐방연결도로',
      type: 'secondary',
      points: [
        [35.6285, 126.4825],
        [35.6310, 126.5105],
        [35.6350, 126.5430], // Naebyeonsan visitor center
        [35.6435, 126.5665], // Jiksobo trailhead
        [35.6620, 126.6050]
      ]
    }
  ];

  // Top 3 presets appear by default on map load: West coast (Chaeseokgang), South temple (Naesosa), Center canyon (Jikso Falls)
  const BYEONSAN_PRESETS = [
    { id: 'chaeseokgang', name: '채석강 · 격포항 · 적벽강', category: '외변산 해식절벽', icon: '🪨', lat: 35.6292, lng: 126.4668 },
    { id: 'naesosa', name: '내소사 · 전나무 숲길', category: '천년고찰·숲길', icon: '🌲', lat: 35.6195, lng: 126.5865 },
    { id: 'jikso_falls', name: '직소폭포 · 직소보 (내변산)', category: '협곡·명승 폭포', icon: '💧', lat: 35.6462, lng: 126.5735 },
    { id: 'saemangeum_south', name: '새만금 방조제 · 가력도 배수갑문', category: '해안방조제·서해', icon: '🌉', lat: 35.7365, lng: 126.5110 },
    { id: 'solseom', name: '솔섬 · 모항 해넘이 해변', category: '서해 낙조 명소', icon: '🌅', lat: 35.6032, lng: 126.4675 },
    { id: 'gosapo_beach', name: '고사포 · 변산해수욕장', category: '외변산 백사장', icon: '🏖️', lat: 35.6565, lng: 126.4910 },
    { id: 'buanho_dam', name: '부안호 · 부안댐 전망대', category: '내변산 산악호수', icon: '🌊', lat: 35.6685, lng: 126.6380 },
    { id: 'gomso_salt', name: '곰소 염전 · 곰소항', category: '곰소만·전통염전', icon: '🧂', lat: 35.5880, lng: 126.6150 },
    { id: 'uisangbong', name: '의상봉 (508m 최고봉)', category: '내변산 주봉', icon: '⛰️', lat: 35.6475, lng: 126.5960 },
    { id: 'gwanebong', name: '관음봉 (424m) 암릉', category: '국립공원 전망능선', icon: '🥾', lat: 35.6265, lng: 126.5785 }
  ];

  function inPolygon(lng, lat, poly) {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [xi, yi] = poly[i];
      const [xj, yj] = poly[j];
      if ((yi > lat) !== (yj > lat) && lng < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) {
        inside = !inside;
      }
    }
    return inside;
  }

  function inByeonsanLand(lng, lat) {
    if (inPolygon(lng, lat, BYEONSAN_OUTLINE)) return true;
    const KM_LNG = 90.35;
    const KM_LAT = 111.0;
    for (let i = 0; i < BYEONSAN_ISLETS.length; i++) {
      const isl = BYEONSAN_ISLETS[i];
      const dx = ((lng - isl.lng) * KM_LNG) / isl.rxKm;
      const dy = ((lat - isl.lat) * KM_LAT) / isl.ryKm;
      if (dx * dx + dy * dy <= 1.0) return true;
    }
    return false;
  }

  function createByeonsanAssets() {
    const W = 2048;
    const H = 2048;
    const HW = 512;
    const HH = 512;

    const KM_PER_DEG_LNG = 90.35;
    const KM_PER_DEG_LAT = 111.0;

    function pseudoNoise(ix, iy) {
      let n = (Math.imul(ix | 0, 374761393) + Math.imul(iy | 0, 668265263)) | 0;
      n = Math.imul(n ^ (n >>> 13), 1274126177);
      return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
    }

    function smoothNoise(x, y) {
      const ix = Math.floor(x), iy = Math.floor(y);
      const fx = x - ix, fy = y - iy;
      const sx = fx * fx * (3 - 2 * fx);
      const sy = fy * fy * (3 - 2 * fy);
      const a = pseudoNoise(ix, iy), b = pseudoNoise(ix + 1, iy);
      const c = pseudoNoise(ix, iy + 1), d = pseudoNoise(ix + 1, iy + 1);
      return (a * (1 - sx) + b * sx) * (1 - sy) + (c * (1 - sx) + d * sx) * sy;
    }

    function fbm(x, y, octaves) {
      let val = 0, amp = 0.5, freq = 1;
      for (let i = 0; i < (octaves || 4); i++) {
        val += smoothNoise(x * freq, y * freq) * amp;
        amp *= 0.5;
        freq *= 2.03;
      }
      return val;
    }

    function ridgedFbm(x, y, octaves) {
      let sum = 0, amp = 0.5, freq = 1, weight = 1;
      for (let i = 0; i < (octaves || 4); i++) {
        let n = 1.0 - Math.abs(smoothNoise(x * freq, y * freq) * 2.0 - 1.0);
        n = n * n * weight;
        weight = Math.min(1.0, Math.max(0.25, n * 1.65));
        sum += n * amp;
        amp *= 0.5;
        freq *= 2.07;
      }
      return sum;
    }

    function smoothstep(e0, e1, x) {
      const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0 || 1e-6)));
      return t * t * (3 - 2 * t);
    }

    function distToOutlineKm(lng, lat) {
      let minDist = Infinity;
      for (let i = 0; i < BYEONSAN_OUTLINE.length - 1; i++) {
        const [x1, y1] = BYEONSAN_OUTLINE[i];
        const [x2, y2] = BYEONSAN_OUTLINE[i + 1];
        const dx = (x2 - x1) * KM_PER_DEG_LNG;
        const dy = (y2 - y1) * KM_PER_DEG_LAT;
        const px = (lng - x1) * KM_PER_DEG_LNG;
        const py = (lat - y1) * KM_PER_DEG_LAT;
        const lenSq = dx * dx + dy * dy;
        let t = lenSq > 0 ? (px * dx + py * dy) / lenSq : 0;
        t = Math.max(0, Math.min(1, t));
        const d = Math.hypot(px - t * dx, py - t * dy);
        if (d < minDist) minDist = d;
      }
      return minDist;
    }

    function sampleChannel(lng, lat, poly) {
      let bestDistKm = Infinity;
      let bestWidthKm = 0.25;
      let bestElevM = 92.0;

      for (let i = 0; i < poly.length - 1; i++) {
        const p1 = poly[i];
        const p2 = poly[i + 1];
        const dx = (p2[0] - p1[0]) * KM_PER_DEG_LNG;
        const dy = (p2[1] - p1[1]) * KM_PER_DEG_LAT;
        const px = (lng - p1[0]) * KM_PER_DEG_LNG;
        const py = (lat - p1[1]) * KM_PER_DEG_LAT;
        const lenSq = dx * dx + dy * dy;
        let t = lenSq > 0 ? (px * dx + py * dy) / lenSq : 0;
        t = Math.max(0, Math.min(1, t));
        const d = Math.hypot(px - t * dx, py - t * dy);
        if (d < bestDistKm) {
          bestDistKm = d;
          bestWidthKm = p1[2] + (p2[2] - p1[2]) * t;
          bestElevM = p1[3] + (p2[3] - p1[3]) * t;
        }
      }
      return { distKm: bestDistKm, widthKm: bestWidthKm, elevM: bestElevM };
    }

    // Major Inner Byeonsan ridges & coastal bluffs [lng, lat, peakAddM, rxKm, ryKm, angleRad]
    const MASSIFS = [
      // Uisangbong (508m, highest peak in Byeonsanbando)
      [126.5960, 35.6475, 430, 3.2, 2.8, 0.22],
      // Ssangseonbong (459m) & northern inner crag
      [126.5985, 35.6625, 380, 2.6, 2.3, -0.18],
      // Sebong / Sinseonbong ridge (486m) east of Jikso Falls
      [126.5820, 35.6420, 395, 2.3, 2.1, 0.35],
      // Gwanebong (424m) rising dramatically right behind Naesosa Temple
      [126.5785, 35.6265, 345, 2.5, 2.1, -0.25],
      // Oknyeobong / Baegcheonsan east inner massif
      [126.6420, 35.6360, 315, 3.5, 2.6, 0.14],
      [126.6640, 35.6540, 255, 3.1, 2.7, -0.32],
      // Jangguri / Seoninsan west-central hills flanking Jiksobo
      [126.5440, 35.6565, 240, 2.9, 2.5, 0.42],
      [126.5260, 35.6215, 190, 2.8, 2.2, -0.15],
      // Goemosan & Mohang southern headland bluffs
      [126.5120, 35.5965, 175, 2.4, 1.9, 0.28],
      // Byeonsan / Chaeseokgang headland bluff (Dakibong ~85m dropping sharply to sea cliffs)
      [126.4730, 35.6310, 82, 1.15, 1.35, 0.08],
      // Suseongdang / Jeokbyeokgang volcanic headland
      [126.4710, 35.6400, 68, 0.95, 0.95, -0.15],
      // Buan Seorim / Seonam eastern hills
      [126.7050, 35.6180, 145, 2.8, 2.4, 0.10]
    ];

    function computeField(lng, lat) {
      // Check tiny coastal islets first (Solseom, Haseom, Siksaem-do, Garyeokdo)
      for (let i = 0; i < BYEONSAN_ISLETS.length; i++) {
        const isl = BYEONSAN_ISLETS[i];
        const dx = ((lng - isl.lng) * KM_PER_DEG_LNG) / isl.rxKm;
        const dy = ((lat - isl.lat) * KM_PER_DEG_LAT) / isl.ryKm;
        const d2 = dx * dx + dy * dy;
        if (d2 <= 1.0) {
          const t = 1.0 - Math.sqrt(d2);
          const elev = Math.max(4.0, isl.peakM * smoothstep(0.0, 0.85, t));
          return {
            elev,
            isLake: false,
            isStream: false,
            beachMix: 0,
            cliffMix: d2 > 0.35 && d2 < 0.96 ? 0.65 : 0,
            saltPanMix: 0,
            isIslet: true,
            dEdgeKm: t * 0.4,
            edgeFade: smoothstep(0.0, 0.22, t)
          };
        }
      }

      if (!inPolygon(lng, lat, BYEONSAN_OUTLINE)) {
        return {
          elev: 0,
          isLake: false,
          isStream: false,
          beachMix: 0,
          cliffMix: 0,
          saltPanMix: 0,
          isIslet: false,
          dEdgeKm: 0,
          edgeFade: 0
        };
      }

      const dEdgeKm = distToOutlineKm(lng, lat);
      const isEastEdge = lng > 126.736;
      const isWestCoast = lng < 126.555 || lat < 35.605;
      const edgeFade = smoothstep(0.0, isEastEdge ? 0.45 : 0.65, dEdgeKm);

      const nx = (lng - BOUNDS.west) * 44.0;
      const ny = (lat - BOUNDS.south) * 54.0;
      const ridge = ridgedFbm(nx * 0.72 + 2.7, ny * 0.72 + 5.9, 4);
      const detail = fbm(nx * 2.1 + 9.4, ny * 2.1 + 3.2, 4);

      // Gentle coastal plain rising into forested Inner Byeonsan mountains
      let landElev = 18 + ridge * 46 + (detail - 0.5) * 16;

      // Flatten eastern Buan / northern Dongjin agricultural plains (east of 126.67, north of 35.69)
      const plainMask = smoothstep(126.66, 126.72, lng) * smoothstep(35.67, 35.72, lat);
      landElev = landElev * (1.0 - plainMask * 0.72) + (10 + detail * 8) * (plainMask * 0.72);

      // Gomso Bay low-lying tidal flat / salt pan terrace
      const dGomso = Math.hypot((lng - 126.615) * KM_PER_DEG_LNG, (lat - 35.592) * KM_PER_DEG_LAT);
      if (dGomso < 3.0 && lat < 35.606) {
        const flatT = 1.0 - smoothstep(1.2, 3.0, dGomso);
        landElev = landElev * (1.0 - flatT * 0.85) + 7.5 * (flatT * 0.85);
      }

      // Accumulate Inner Byeonsan granite/rhyolite mountain peaks
      for (let i = 0; i < MASSIFS.length; i++) {
        const [mlng, mlat, mPeak, rx, ry, ang] = MASSIFS[i];
        const dxKm = (lng - mlng) * KM_PER_DEG_LNG;
        const dyKm = (lat - mlat) * KM_PER_DEG_LAT;
        const ca = Math.cos(ang), sa = Math.sin(ang);
        const ux = (dxKm * ca + dyKm * sa) / rx;
        const uy = (-dxKm * sa + dyKm * ca) / ry;
        const d2 = ux * ux + uy * uy;
        if (d2 < 7.0) {
          const ridgeMod = 0.80 + 0.36 * ridgedFbm(nx * 1.35 + i * 2.3, ny * 1.35 - i * 1.4, 3);
          landElev += mPeak * Math.exp(-d2 * 1.32) * ridgeMod;
        }
      }

      // Keep Naesosa Temple sheltered valley naturally sloped into Gwanebong (no sheer notch)
      const dNaeso = Math.hypot((lng - 126.5865) * KM_PER_DEG_LNG, (lat - 35.6195) * KM_PER_DEG_LAT);
      if (dNaeso < 2.25) {
        const vT = 1.0 - smoothstep(0.45, 2.25, dNaeso);
        landElev = landElev * (1.0 - vT * 0.56) + 52.0 * (vT * 0.56);
      }

      // Smooth blended weights (0..1) so ecological zones transition organically without hard box edges
      const edgeNoise = (fbm(nx * 2.6 + 3.1, ny * 2.6 + 7.4, 3) - 0.5) * 0.45;
      const panDx = Math.abs((lng - 126.618) * KM_PER_DEG_LNG) / 1.55;
      const panDy = Math.abs((lat - 35.5925) * KM_PER_DEG_LAT) / 0.56;
      const dGomsoPan = Math.max(panDx, panDy) * 0.72 + Math.hypot(panDx, panDy) * 0.28;
      const saltPanMix = (1.0 - smoothstep(0.62, 1.08, dGomsoPan + edgeNoise * 0.18)) * smoothstep(0.02, 0.18, dEdgeKm);

      // Coastal cliff blend at Chaeseokgang & Jeokbyeokgang (layered sedimentary cliff shelf)
      const dChaeseok = Math.hypot((lng - 126.4668) * KM_PER_DEG_LNG, (lat - 35.6292) * KM_PER_DEG_LAT);
      const dJeokbyeok = Math.hypot((lng - 126.4660) * KM_PER_DEG_LNG, (lat - 35.6378) * KM_PER_DEG_LAT);
      const cliffZoneMix = Math.max(
        1.0 - smoothstep(0.65, 1.45, dChaeseok + edgeNoise * 0.35),
        1.0 - smoothstep(0.55, 1.25, dJeokbyeok + edgeNoise * 0.35)
      ) * (1.0 - smoothstep(0.32, 0.78, dEdgeKm));
      let cliffMix = cliffZoneMix;

      // Golden sandy beaches blended gently at Byeonsan, Gosapo, Mohang
      const dByeonsanBeach = Math.hypot((lng - 126.521) * KM_PER_DEG_LNG, (lat - 35.678) * KM_PER_DEG_LAT);
      const dGosapoBeach = Math.hypot((lng - 126.491) * KM_PER_DEG_LNG, (lat - 35.656) * KM_PER_DEG_LAT);
      const dMohangBeach = Math.hypot((lng - 126.495) * KM_PER_DEG_LNG, (lat - 35.593) * KM_PER_DEG_LAT);
      const beachDistMix = Math.max(
        1.0 - smoothstep(0.65, 1.65, dByeonsanBeach + edgeNoise * 0.4),
        1.0 - smoothstep(0.55, 1.45, dGosapoBeach + edgeNoise * 0.4),
        1.0 - smoothstep(0.45, 1.15, dMohangBeach + edgeNoise * 0.35)
      );
      const beachMix = beachDistMix * (1.0 - smoothstep(0.20, 0.56, dEdgeKm));

      let elev = landElev;
      let isLake = false;
      let isStream = false;

      // Carve Buanho Reservoir (부안호)
      const bMain = sampleChannel(lng, lat, BUANHO_SPINE);
      const bNorth = sampleChannel(lng, lat, BUANHO_NORTH_ARM);
      const shoreWiggle = (fbm(nx * 2.5, ny * 2.5, 3) - 0.5) * 0.28;
      let bNorm = bMain.distKm / Math.max(0.14, bMain.widthKm * (1.0 + shoreWiggle));
      const nNorm = bNorth.distKm / Math.max(0.11, bNorth.widthKm * (1.0 + shoreWiggle));
      if (nNorm < bNorm) bNorm = nNorm;
      if (bNorm < 2.8) {
        const blend = smoothstep(1.0, 2.8, bNorm);
        elev = 92.0 + (elev - 92.0) * blend;
        if (bNorm < 1.0) {
          isLake = true;
          elev = 92.0;
        }
      }

      // Carve wide natural Jikso Canyon & Jiksobo Lake (직소폭포·직소보) with gentle mountain gorge slopes
      const jikso = sampleChannel(lng, lat, JIKSO_STREAM);
      const jNorm = jikso.distKm / Math.max(0.16, jikso.widthKm * (1.0 + shoreWiggle * 0.65));
      if (jNorm < 5.6 && !isLake) {
        const rawT = smoothstep(0.95, 5.6, jNorm);
        const blend = rawT * (0.65 + 0.35 * rawT);
        elev = jikso.elevM + (elev - jikso.elevM) * blend;
        if (jNorm < 0.95) {
          isStream = true;
          elev = jikso.elevM;
        } else if (jNorm < 1.85) {
          cliffMix = Math.max(cliffMix, (1.0 - smoothstep(0.95, 1.85, jNorm)) * 0.38);
        }
      }

      // Coastal shaping: crisp cliffs at Chaeseokgang/Jeokbyeokgang vs smooth slopes at sandy beaches
      if (cliffZoneMix > 0.2) {
        const cliffShelf = smoothstep(0.0, 0.28, dEdgeKm);
        elev = elev * (1.0 - cliffZoneMix * 0.35) + Math.max(elev, 34.0) * cliffShelf * (cliffZoneMix * 0.35);
      }
      if (beachMix > 0.05) {
        const beachSlope = smoothstep(0.0, 0.62, dEdgeKm);
        elev = elev * (1.0 - beachMix * 0.72) + Math.max(5.5, elev * beachSlope) * (beachMix * 0.72);
      }
      if (isWestCoast) {
        elev = Math.max(4.5, elev * smoothstep(0.0, 0.56, dEdgeKm));
      } else if (isEastEdge) {
        elev = Math.max(4.0, elev * smoothstep(0.0, 0.14, dEdgeKm));
      }

      // Cap near 545m so 16-bit RG DEM encodes accurately into maxMeters = 560m
      elev = Math.max(0, Math.min(545, elev));

      return {
        elev,
        isLake,
        isStream,
        beachMix,
        cliffMix,
        saltPanMix,
        isIslet: false,
        dEdgeKm,
        edgeFade
      };
    }

    // 1. Generate 512x512 16-bit RG Heightmap (R = high byte, G = low byte, maxMeters = 560m)
    const MAX_M = 560;
    const heightCanvas = document.createElement('canvas');
    heightCanvas.width = HW;
    heightCanvas.height = HH;
    const hCtx = heightCanvas.getContext('2d');
    const hImg = hCtx.createImageData(HW, HH);
    const hData = hImg.data;
    const demGrid = new Float32Array(HW * HH);

    for (let y = 0; y < HH; y++) {
      const v = y / (HH - 1);
      const lat = BOUNDS.north - v * (BOUNDS.north - BOUNDS.south);
      for (let x = 0; x < HW; x++) {
        const u = x / (HW - 1);
        const lng = BOUNDS.west + u * (BOUNDS.east - BOUNDS.west);
        const f = computeField(lng, lat);
        demGrid[y * HW + x] = f.elev;

        const norm = Math.max(0, Math.min(1, f.elev / MAX_M));
        const val255 = norm * 255;
        const rByte = Math.floor(val255);
        const gByte = Math.round((val255 - rByte) * 255);
        const idx = (y * HW + x) * 4;
        hData[idx] = rByte;
        hData[idx + 1] = gByte;
        hData[idx + 2] = 0;
        hData[idx + 3] = 255;
      }
    }
    hCtx.putImageData(hImg, 0, 0);

    function sampleDemBilinear(u, v) {
      const x = Math.max(0, Math.min(HW - 1.001, u * (HW - 1)));
      const y = Math.max(0, Math.min(HH - 1.001, v * (HH - 1)));
      const x0 = Math.floor(x), y0 = Math.floor(y);
      const dx = x - x0, dy = y - y0;
      const h00 = demGrid[y0 * HW + x0];
      const h10 = demGrid[y0 * HW + x0 + 1];
      const h01 = demGrid[(y0 + 1) * HW + x0];
      const h11 = demGrid[(y0 + 1) * HW + x0 + 1];
      return (h00 * (1 - dx) + h10 * dx) * (1 - dy) + (h01 * (1 - dx) + h11 * dx) * dy;
    }

    // 2. Generate 2048x2048 Natural Satellite, Hypsometric Elevation, and Roughness Textures
    const naturalCanvas = document.createElement('canvas');
    naturalCanvas.width = W;
    naturalCanvas.height = H;
    const natCtx = naturalCanvas.getContext('2d');
    const natImg = natCtx.createImageData(W, H);
    const natData = natImg.data;

    const elevationCanvas = document.createElement('canvas');
    elevationCanvas.width = W;
    elevationCanvas.height = H;
    const elvCtx = elevationCanvas.getContext('2d');
    const elvImg = elvCtx.createImageData(W, H);
    const elvData = elvImg.data;

    const roughnessCanvas = document.createElement('canvas');
    roughnessCanvas.width = W;
    roughnessCanvas.height = H;
    const rghCtx = roughnessCanvas.getContext('2d');
    const rghImg = rghCtx.createImageData(W, H);
    const rghData = rghImg.data;

    for (let y = 0; y < H; y++) {
      const v = y / (H - 1);
      const lat = BOUNDS.north - v * (BOUNDS.north - BOUNDS.south);
      for (let x = 0; x < W; x++) {
        const u = x / (W - 1);
        const lng = BOUNDS.west + u * (BOUNDS.east - BOUNDS.west);
        const f = computeField(lng, lat);
        const idx = (y * W + x) * 4;

        const du = 1.0 / (W * 0.5);
        const dv = 1.0 / (H * 0.5);
        const eL = sampleDemBilinear(u - du, v);
        const eR = sampleDemBilinear(u + du, v);
        const eU = sampleDemBilinear(u, v - dv);
        const eD = sampleDemBilinear(u, v + dv);
        const slope = Math.hypot((eR - eL) * 0.032, (eD - eU) * 0.032);

        const texN1 = fbm(u * 38.0 + 1.5, v * 38.0 + 4.2, 3);
        const texN2 = smoothNoise(u * 130.0, v * 130.0);

        let nr = 62, ng = 104, nb = 58;
        let roughVal = 205;

        if (f.elev <= 0.1) {
          // Transparent outside land polygon so 3D West Sea shows underneath cleanly
          nr = 24; ng = 98; nb = 148;
          roughVal = 55;
        } else if (f.isLake || f.isStream) {
          // Deep emerald Buanho Lake & turquoise Jiksobo canyon pool
          const shimmer = (texN2 - 0.5) * 14;
          nr = (f.isStream ? 34 : 26) + shimmer;
          ng = (f.isStream ? 128 : 108) + shimmer;
          nb = (f.isStream ? 148 : 138) + shimmer;
          roughVal = 42;
        } else {
          // Lush Inner Byeonsan fir, pine, and coastal camellia forests
          const forestShade = smoothstep(30, 380, f.elev);
          nr = 44 + texN1 * 24 - forestShade * 8;
          ng = 88 + texN1 * 34 + (texN2 - 0.5) * 12;
          nb = 44 + texN1 * 16 + (texN2 - 0.5) * 10;

          // Subtle autumn maple & golden foliage pockets around Naesosa & Jikso valley (70m-320m)
          const autumnBand = smoothstep(55, 110, f.elev) * (1.0 - smoothstep(260, 380, f.elev));
          const autumnPatch = smoothstep(0.55, 0.80, fbm(u * 44.0 + 7.2, v * 44.0 + 2.1, 3)) * autumnBand;
          if (autumnPatch > 0.02) {
            const isCrimson = texN2 > 0.52;
            const ar = isCrimson ? 156 : 186;
            const ag = isCrimson ? 70 : 122;
            const ab = isCrimson ? 42 : 46;
            nr = nr * (1 - autumnPatch * 0.65) + ar * (autumnPatch * 0.65);
            ng = ng * (1 - autumnPatch * 0.65) + ag * (autumnPatch * 0.65);
            nb = nb * (1 - autumnPatch * 0.65) + ab * (autumnPatch * 0.65);
          }

          // Eastern Buan & Dongjin agricultural paddy patchwork
          const paddyMask = smoothstep(126.66, 126.71, lng) * smoothstep(35.67, 35.72, lat) * (1.0 - smoothstep(35, 75, f.elev));
          if (paddyMask > 0.05) {
            const gx = Math.floor(u * 260);
            const gy = Math.floor(v * 200);
            const patchVar = pseudoNoise(gx, gy);
            const pr = patchVar > 0.55 ? 128 : 96;
            const pg = patchVar > 0.55 ? 148 : 132;
            const pb = patchVar > 0.55 ? 74 : 70;
            nr = nr * (1 - paddyMask * 0.72) + pr * (paddyMask * 0.72);
            ng = ng * (1 - paddyMask * 0.72) + pg * (paddyMask * 0.72);
            nb = nb * (1 - paddyMask * 0.72) + pb * (paddyMask * 0.72);
          }

          // Softly blend Gomso Bay traditional salt evaporation pans checkerboard (natural tidal dikes + wet brine ponds)
          if (f.saltPanMix > 0.02) {
            const px = Math.floor(u * 340);
            const py = Math.floor(v * 260);
            const isDike = (u * 340 - px < 0.16) || (v * 260 - py < 0.16);
            let sr, sg, sb, sRough;
            if (isDike) {
              sr = 114; sg = 99; sb = 80; sRough = 212;
            } else {
              const tileSalt = ((px * 13 + py * 7) % 5) / 4;
              sr = 88 + tileSalt * 48;
              sg = 122 + tileSalt * 42;
              sb = 142 + tileSalt * 38;
              sRough = 54;
            }
            const sm = Math.min(0.88, f.saltPanMix);
            nr = nr * (1 - sm) + sr * sm;
            ng = ng * (1 - sm) + sg * sm;
            nb = nb * (1 - sm) + sb * sm;
            roughVal = Math.round(roughVal * (1 - sm) + sRough * sm);
          }

          // Softly blend golden West Sea crescent sands (Byeonsan / Gosapo / Mohang)
          if (f.beachMix > 0.02) {
            const br = 194 + (texN2 - 0.5) * 16;
            const bg = 176 + (texN2 - 0.5) * 14;
            const bb = 132 + (texN2 - 0.5) * 14;
            const bm = Math.min(0.92, f.beachMix);
            nr = nr * (1 - bm) + br * bm;
            ng = ng * (1 - bm) + bg * bm;
            nb = nb * (1 - bm) + bb * bm;
            roughVal = Math.round(roughVal * (1 - bm) + 194 * bm);
          }

          // Stratified coastal cliffs (Chaeseokgang ochre/slate strata vs Jeokbyeokgang terracotta-red!)
          const dJeok = Math.hypot((lng - 126.4660) * KM_PER_DEG_LNG, (lat - 35.6378) * KM_PER_DEG_LAT);
          const strataBand = Math.sin(f.elev * 1.45 + texN1 * 4.5) * 0.5 + 0.5;
          const rockMix = Math.min(1.0, Math.max(f.cliffMix * 0.85, smoothstep(0.68, 1.45, slope) * 0.68));
          if (rockMix > 0.03) {
            if (dJeok < 1.25 && lng < 126.482) {
              nr = nr * (1 - rockMix) + (128 + strataBand * 34) * rockMix;
              ng = ng * (1 - rockMix) + (72 + strataBand * 22) * rockMix;
              nb = nb * (1 - rockMix) + (56 + strataBand * 16) * rockMix;
            } else {
              const tone = 92 + strataBand * 44 + (texN2 - 0.5) * 16;
              nr = nr * (1 - rockMix) + (tone + 8) * rockMix;
              ng = ng * (1 - rockMix) + (tone + 2) * rockMix;
              nb = nb * (1 - rockMix) + (tone - 10) * rockMix;
            }
            roughVal = 182;
          }

          // Clean museum cut-edge tint along eastern inland plinth border
          if (lng > 126.742) {
            const plinthT = smoothstep(126.742, 126.752, lng) * 0.82;
            nr = nr * (1 - plinthT) + 52 * plinthT;
            ng = ng * (1 - plinthT) + 60 * plinthT;
            nb = nb * (1 - plinthT) + 62 * plinthT;
            roughVal = 215;
          }
        }

        const sunShade = 1.0 + Math.max(-0.20, Math.min(0.20, ((eL - eR) * 0.009 + (eU - eD) * 0.009)));
        natData[idx] = Math.max(0, Math.min(255, Math.round(nr * sunShade)));
        natData[idx + 1] = Math.max(0, Math.min(255, Math.round(ng * sunShade)));
        natData[idx + 2] = Math.max(0, Math.min(255, Math.round(nb * sunShade)));
        natData[idx + 3] = Math.round(255 * smoothstep(0.0, 0.14, f.edgeFade));

        // Hypsometric Elevation Map + 50m Contour Lines
        let er = 66, eg = 148, eb = 88;
        if (f.isLake || f.isStream) {
          er = 26; eg = 118; eb = 156;
        } else if (f.elev < 80) {
          const t = f.elev / 80;
          er = 86 + t * 50; eg = 166 + t * 24; eb = 98 - t * 14;
        } else if (f.elev < 220) {
          const t = (f.elev - 80) / 140;
          er = 136 + t * 76; eg = 190 - t * 24; eb = 84 - t * 18;
        } else if (f.elev < 380) {
          const t = (f.elev - 220) / 160;
          er = 212 - t * 18; eg = 166 - t * 54; eb = 66 - t * 12;
        } else {
          const t = Math.min(1, (f.elev - 380) / 160);
          er = 194 + t * 42; eg = 112 + t * 88; eb = 54 + t * 128;
        }
        const contourRem = Math.abs((f.elev % 50) - 25);
        if (!f.isLake && f.elev > 2 && contourRem > 23.2) {
          er *= 0.72; eg *= 0.72; eb *= 0.72;
        }
        elvData[idx] = Math.max(0, Math.min(255, Math.round(er * sunShade)));
        elvData[idx + 1] = Math.max(0, Math.min(255, Math.round(eg * sunShade)));
        elvData[idx + 2] = Math.max(0, Math.min(255, Math.round(eb * sunShade)));
        elvData[idx + 3] = natData[idx + 3];

        rghData[idx] = roughVal;
        rghData[idx + 1] = roughVal;
        rghData[idx + 2] = roughVal;
        rghData[idx + 3] = 255;
      }
    }

    natCtx.putImageData(natImg, 0, 0);
    elvCtx.putImageData(elvImg, 0, 0);
    rghCtx.putImageData(rghImg, 0, 0);

    // 3. Generate 1024x1024 Tangent-Space Normal Map from DEM + coastal strata micro-detail
    const NW = 1024, NH = 1024;
    const normalCanvas = document.createElement('canvas');
    normalCanvas.width = NW;
    normalCanvas.height = NH;
    const nrmCtx = normalCanvas.getContext('2d');
    const nrmImg = nrmCtx.createImageData(NW, NH);
    const nrmData = nrmImg.data;

    for (let y = 0; y < NH; y++) {
      const v = y / (NH - 1);
      for (let x = 0; x < NW; x++) {
        const u = x / (NW - 1);
        const du = 1.0 / NW;
        const dv = 1.0 / NH;
        const hL = sampleDemBilinear(u - du, v);
        const hR = sampleDemBilinear(u + du, v);
        const hU = sampleDemBilinear(u, v - dv);
        const hD = sampleDemBilinear(u, v + dv);

        const microX = (smoothNoise(u * 260 + 0.5, v * 260) - smoothNoise(u * 260 - 0.5, v * 260)) * 0.24;
        const microY = (smoothNoise(u * 260, v * 260 + 0.5) - smoothNoise(u * 260, v * 260 - 0.5)) * 0.24;

        let nx = -(hR - hL) * 0.055 - microX;
        let ny = (hD - hU) * 0.085 - microY;
        let nz = 1.0;
        const len = Math.hypot(nx, ny, nz) || 1.0;
        nx /= len; ny /= len; nz /= len;

        const idx = (y * NW + x) * 4;
        nrmData[idx] = Math.round((nx * 0.5 + 0.5) * 255);
        nrmData[idx + 1] = Math.round((ny * 0.5 + 0.5) * 255);
        nrmData[idx + 2] = Math.round((nz * 0.5 + 0.5) * 255);
        nrmData[idx + 3] = 255;
      }
    }
    nrmCtx.putImageData(nrmImg, 0, 0);

    return {
      heightCanvas,
      naturalCanvas,
      elevationCanvas,
      normalCanvas,
      roughnessCanvas
    };
  }

  window.BYEONSAN_BOUNDS = BOUNDS;
  window.BYEONSAN_OUTLINE = BYEONSAN_OUTLINE;
  window.BYEONSAN_ROADS = BYEONSAN_ROADS;
  window.BYEONSAN_PRESETS = BYEONSAN_PRESETS;
  window.inByeonsanLand = inByeonsanLand;
  window.createByeonsanAssets = createByeonsanAssets;
})();
