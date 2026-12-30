// East Sea Volcanic Twin-Island 3D Terrain Generator: Ulleungdo & Dokdo (울릉도 · 독도)
// Covers Ulleungdo (real coordinates: Seonginbong 984m, Nari Basin caldera, Albong, Dodong & Jeodong Ports,
// Chotdaebawi, Taeha Daepunggam, Gwaneumdo, Jukdo, Samseonam, Ulleung Circular Road 44.2km) and
// Dokdo (sculpted ESE volcanic inset — true bearing 87.4km ESE: Dongdo 98.6m & Seodo 168.5m, sea stacks).
(() => {
  'use strict';

  const BOUNDS = {
    west: 130.765,
    south: 37.425,
    east: 131.065,
    north: 37.575
  };

  // Authentic pentagonal volcanic coastline of Ulleungdo (lng, lat, CCW)
  const ULLEUNG_OUTLINE = [
    [130.916, 37.482], // Dodong Port headland (도동항)
    [130.922, 37.489], // Haengnam coastal walk (행남해안산책로)
    [130.924, 37.498], // Jeodong Port & Chotdaebawi (저동항·촛대바위)
    [130.922, 37.508], // Naesujeon sunrise point (내수전)
    [130.918, 37.519], // Seommok headland (섬목)
    [130.913, 37.529], // Gwaneumdo strait cape (관음도 맞은편)
    [130.903, 37.539], // Cheonbu coast (천부항)
    [130.891, 37.543], // Samseonam cape (삼선암)
    [130.875, 37.545], // Northern basalt cliff coast (추산·송곳산)
    [130.858, 37.542], // Hyeonpo Port (현포항)
    [130.838, 37.535], // Cheonbyeong/Daepunggam cape (태하 대풍감)
    [130.818, 37.524], // Taeha headland (태하항)
    [130.805, 37.510], // Namseo / Gugam (구암)
    [130.799, 37.496], // Namyang / Turtle Rock (남양·거북바위)
    [130.805, 37.482], // Tonggumi cape (통구미)
    [130.822, 37.470], // Sadong / Airport site (사동항)
    [130.848, 37.463], // Gajeobong south cliff
    [130.876, 37.464], // Dodong south bluff
    [130.899, 37.471], // Dodong approach
    [130.916, 37.482]
  ];

  // Scenic ESE magnified inset outlines for Dokdo (Dongdo & Seodo)
  // Real coordinates: Dongdo (37.240, 131.869), Seodo (37.242, 131.865) — 87.4 km ESE of Ulleungdo
  const DOKDO_CENTER = { lng: 131.008, lat: 37.462 };

  const DOKDO_SEODO_OUTLINE = [
    [130.992, 37.461],
    [130.994, 37.470],
    [131.000, 37.476],
    [131.005, 37.474],
    [131.007, 37.466],
    [131.006, 37.456],
    [131.001, 37.451],
    [130.995, 37.454],
    [130.992, 37.461]
  ];

  const DOKDO_DONGDO_OUTLINE = [
    [131.013, 37.459],
    [131.014, 37.467],
    [131.021, 37.471],
    [131.028, 37.466],
    [131.029, 37.456],
    [131.024, 37.449],
    [131.016, 37.449],
    [131.012, 37.453],
    [131.013, 37.459]
  ];

  // Satellite islets around Ulleungdo & volcanic rocks around Dokdo
  const ULLEUNG_ISLETS = [
    // Jukdo (죽도) — flat-topped emerald plateau island east of Jeodong/Naesujeon
    { lng: 130.941, lat: 37.515, rxKm: 0.42, ryKm: 0.68, peakM: 116, kind: 'jukdo' },
    // Gwaneumdo (관음도) — basalt arch islet connected by pedestrian bridge to Seommok
    { lng: 130.922, lat: 37.534, rxKm: 0.28, ryKm: 0.22, peakM: 106, kind: 'gwaneumdo' },
    // Samseonam (삼선암) — iconic three sea stacks off northern coast
    { lng: 130.891, lat: 37.551, rxKm: 0.16, ryKm: 0.14, peakM: 105, kind: 'stack' },
    // Elephant Rock / Gongam (공암 · 코끼리바위) near Cheonbu
    { lng: 130.869, lat: 37.549, rxKm: 0.15, ryKm: 0.13, peakM: 64, kind: 'stack' },
    // Turtle Rock (거북바위) off Tonggumi
    { lng: 130.799, lat: 37.484, rxKm: 0.14, ryKm: 0.13, peakM: 48, kind: 'stack' },
    // Dokdo Independence Gate Rock / 삼형제굴바위 tiny sea stacks
    { lng: 131.033, lat: 37.455, rxKm: 0.14, ryKm: 0.12, peakM: 68, kind: 'dokdo-stack' },
    { lng: 131.007, lat: 37.479, rxKm: 0.13, ryKm: 0.12, peakM: 62, kind: 'dokdo-stack' },
    { lng: 131.010, lat: 37.448, rxKm: 0.11, ryKm: 0.10, peakM: 44, kind: 'dokdo-stack' }
  ];

  // Ulleung Circular Coastal Road (울릉순환로 44.2km) + Nari Basin Mountain Road
  const ULLEUNG_ROADS = [
    {
      name: '울릉순환로 (일주도로 · 44.2km)',
      type: 'trunk',
      points: [
        [37.4832, 130.9095], // Dodong Port
        [37.4982, 130.9168], // Jeodong Port
        [37.5090, 130.9160], // Naesujeon
        [37.5210, 130.9125], // Seommok tunnel
        [37.5305, 130.9080], // Gwaneumdo bridge entry
        [37.5378, 130.8995], // Cheonbu
        [37.5415, 130.8840], // Chusan / Songgotsan
        [37.5390, 130.8615], // Hyeonpo
        [37.5270, 130.8255], // Taeha
        [37.5090, 130.8115], // Gugam
        [37.4955, 130.8065], // Namyang
        [37.4828, 130.8125], // Tonggumi
        [37.4725, 130.8275], // Sadong
        [37.4695, 130.8580], // South coastal road
        [37.4742, 130.8920],
        [37.4832, 130.9095]  // Back to Dodong
      ]
    },
    {
      name: '천부 ~ 나리분지 ~ 알봉 산악도로',
      type: 'primary',
      points: [
        [37.5375, 130.8975], // Cheonbu
        [37.5300, 130.8845],
        [37.5220, 130.8760],
        [37.5165, 130.8695], // Nari Basin village
        [37.5110, 130.8640]  // Albong trailhead
      ]
    },
    {
      name: '도동 ~ 봉래폭포 탐방로',
      type: 'secondary',
      points: [
        [37.4840, 130.9080],
        [37.4920, 130.8975],
        [37.4982, 130.8895] // Bongnae Falls
      ]
    }
  ];

  // Top 3 presets appear on map load: Seonginbong & Nari Basin, Dodong & Jeodong Ports, Dokdo (Dongdo & Seodo)
  const ULLEUNG_PRESETS = [
    { id: 'seonginbong_nari', name: '성인봉 · 나리분지', category: '최고봉(984m)·칼데라', icon: '🌋', lat: 37.5145, lng: 130.8695 },
    { id: 'dodong_jeodong', name: '도동항 · 저동항 (촛대바위)', category: '관문항구·해안산책로', icon: '⚓', lat: 37.4912, lng: 130.9165 },
    { id: 'dokdo', name: '독도 (동도 · 서도)', category: '천연기념물 제336호', icon: '🇰🇷', lat: 37.4620, lng: 131.0105 },
    { id: 'dokdo_dongdo', name: '독도 동도 (등대·선착장)', category: '동도 우산봉(98.6m)', icon: '🚨', lat: 37.4595, lng: 131.0205 },
    { id: 'dokdo_seodo', name: '독도 서도 (대한봉)', category: '서도 최고봉(168.5m)', icon: '⛰️', lat: 37.4640, lng: 130.9995 },
    { id: 'gwaneumdo', name: '관음도 · 삼선암', category: '해상보도교·기암', icon: '🌉', lat: 37.5340, lng: 130.9220 },
    { id: 'jukdo', name: '죽도 (울릉도 부속섬)', category: '대나무섬·해안절벽', icon: '🎋', lat: 37.5150, lng: 130.9410 },
    { id: 'daepunggam', name: '태하 대풍감 · 향목령', category: '서쪽 해식절벽·등대', icon: '🌅', lat: 37.5235, lng: 130.8180 },
    { id: 'bongnae_falls', name: '봉래폭포 (3단 폭포)', category: '울릉 원시림·폭포', icon: '💧', lat: 37.4982, lng: 130.8895 },
    { id: 'sadong_port', name: '사동항 · 울릉공항 예정지', category: '남부 해안관문', icon: '🛳️', lat: 37.4725, lng: 130.8275 }
  ];

  // Real-world Dokdo GPS metadata for display & search matching
  const DOKDO_REAL_COORDS = {
    lat: 37.2422,
    lng: 131.8669,
    distanceKmFromUlleung: 87.4,
    dongdoHeightM: 98.6,
    seodoHeightM: 168.5
  };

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

  function inUlleungLand(lng, lat) {
    if (inPolygon(lng, lat, ULLEUNG_OUTLINE)) return true;
    if (inPolygon(lng, lat, DOKDO_SEODO_OUTLINE)) return true;
    if (inPolygon(lng, lat, DOKDO_DONGDO_OUTLINE)) return true;
    const KM_LNG = 88.3;
    const KM_LAT = 111.0;
    for (let i = 0; i < ULLEUNG_ISLETS.length; i++) {
      const isl = ULLEUNG_ISLETS[i];
      const dx = ((lng - isl.lng) * KM_LNG) / isl.rxKm;
      const dy = ((lat - isl.lat) * KM_LAT) / isl.ryKm;
      if (dx * dx + dy * dy <= 1.0) return true;
    }
    return false;
  }

  function distToSegment(px, py, ax, ay, bx, by) {
    const dx = bx - ax;
    const dy = by - ay;
    const l2 = dx * dx + dy * dy;
    if (l2 === 0) return Math.hypot(px - ax, py - ay);
    const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l2));
    return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
  }

  function distToPolyEdgeKm(lng, lat, poly, kmLng, kmLat) {
    let minD = Infinity;
    for (let i = 0; i < poly.length - 1; i++) {
      const [ax, ay] = poly[i];
      const [bx, by] = poly[i + 1];
      const d = distToSegment(lng * kmLng, lat * kmLat, ax * kmLng, ay * kmLat, bx * kmLng, by * kmLat);
      if (d < minD) minD = d;
    }
    return minD;
  }

  // Deterministic procedural noise
  function pseudoNoise(x, y) {
    const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
    return s - Math.floor(s);
  }

  function smoothNoise(x, y) {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const fx = x - ix;
    const fy = y - iy;
    const ux = fx * fx * (3 - 2 * fx);
    const uy = fy * fy * (3 - 2 * fy);
    const a = pseudoNoise(ix, iy);
    const b = pseudoNoise(ix + 1, iy);
    const c = pseudoNoise(ix, iy + 1);
    const d = pseudoNoise(ix + 1, iy + 1);
    return a * (1 - ux) * (1 - uy) + b * ux * (1 - uy) + c * (1 - ux) * uy + d * ux * uy;
  }

  function fbm(x, y, octaves) {
    let v = 0;
    let amp = 0.5;
    let freq = 1;
    for (let i = 0; i < octaves; i++) {
      v += amp * smoothNoise(x * freq, y * freq);
      freq *= 2.02;
      amp *= 0.5;
    }
    return v;
  }

  function ridgedFbm(x, y, octaves) {
    let v = 0;
    let amp = 0.5;
    let freq = 1;
    for (let i = 0; i < octaves; i++) {
      const n = smoothNoise(x * freq, y * freq);
      const r = 1.0 - Math.abs(n * 2.0 - 1.0);
      v += amp * r * r;
      freq *= 2.08;
      amp *= 0.48;
    }
    return v;
  }

  function clamp01(v) {
    return v < 0 ? 0 : (v > 1 ? 1 : v);
  }

  function smoothstep(e0, e1, x) {
    const t = clamp01((x - e0) / (e1 - e0));
    return t * t * (3 - 2 * t);
  }

  function createUlleungAssets() {
    const HW = 512, HH = 512;
    const W = 2048, H = 1280;
    const KM_LNG = 88.3;
    const KM_LAT = 111.0;
    const MAX_M = 1040;

    // Key Ulleungdo volcanic peaks & rim spurs [lng, lat, peakM, rxKm, ryKm, angleRad]
    const ULLEUNG_PEAKS = [
      [130.8690, 37.5005, 984, 2.8, 2.4, 0.15],  // Seonginbong (성인봉 984m)
      [130.8510, 37.5085, 865, 2.3, 1.9, -0.35], // Maljandeung (말잔등 968m shoulder)
      [130.8380, 37.5050, 770, 1.9, 1.7, 0.42],  // Mireuksan (미륵산 901m ridge)
      [130.8885, 37.5080, 710, 2.0, 1.6, -0.22], // Hyeongjebong (형제봉 713m)
      [130.8485, 37.5305, 620, 1.7, 1.3, 0.25],  // Songgotsan (송곳산 430m sharp peak)
      [130.8960, 37.5290, 495, 1.8, 1.5, 0.12],  // Cheonbu NE caldera rim
      [130.8755, 37.5315, 515, 1.7, 1.2, 0.05],  // Northern caldera rim
      [130.8295, 37.4845, 580, 2.1, 1.6, -0.40], // Namyang / Gajeobong
      [130.8675, 37.4795, 610, 2.3, 1.7, 0.18],  // Dodong south massif
      [130.9035, 37.4930, 480, 1.7, 1.4, 0.30],  // Jeodong / Naesujeon back ridge
      [130.8225, 37.5205, 360, 1.3, 1.1, -0.25], // Taeha Daepunggam bluff
      [130.8580, 37.5205, 420, 1.4, 1.2, 0.0]    // West Nari shoulder
    ];

    function computeField(lng, lat) {
      const inMain = inPolygon(lng, lat, ULLEUNG_OUTLINE);
      const inSeodo = inPolygon(lng, lat, DOKDO_SEODO_OUTLINE);
      const inDongdo = inPolygon(lng, lat, DOKDO_DONGDO_OUTLINE);

      // 1. Check satellite islets (Jukdo, Gwaneumdo, Samseonam, Dokdo stacks)
      if (!inMain && !inSeodo && !inDongdo) {
        for (let i = 0; i < ULLEUNG_ISLETS.length; i++) {
          const isl = ULLEUNG_ISLETS[i];
          const dx = ((lng - isl.lng) * KM_LNG) / isl.rxKm;
          const dy = ((lat - isl.lat) * KM_LAT) / isl.ryKm;
          const r2 = dx * dx + dy * dy;
          if (r2 <= 1.0) {
            const r = Math.sqrt(r2);
            const micro = ridgedFbm(lng * 95 + i, lat * 95 - i, 3);
            let elev;
            if (isl.kind === 'jukdo') {
              // Flat plateau island bordered by steep basalt cliffs
              elev = isl.peakM * (1.0 - smoothstep(0.62, 1.0, r)) * (0.90 + micro * 0.18);
            } else if (isl.kind === 'gwaneumdo') {
              elev = isl.peakM * (1.0 - smoothstep(0.45, 1.0, r)) * (0.85 + micro * 0.28);
            } else {
              // Dramatic sea stacks (Samseonam, Elephant Rock, Dokdo stacks)
              elev = isl.peakM * Math.pow(Math.max(0, 1.0 - r * r), 0.72) * (0.78 + micro * 0.44);
            }
            return {
              elev: Math.max(2, elev),
              islandType: isl.kind === 'dokdo-stack' ? 'dokdo' : isl.kind,
              cliffMix: isl.kind === 'jukdo' ? smoothstep(0.55, 0.92, r) : (isl.kind === 'gwaneumdo' ? smoothstep(0.48, 0.92, r) : 0.92),
              meadowMix: isl.kind === 'jukdo' ? (1.0 - smoothstep(0.0, 0.62, r)) : 0,
              townMix: 0,
              dEdgeKm: (1.0 - r) * Math.min(isl.rxKm, isl.ryKm)
            };
          }
        }
        return { elev: 0, islandType: 'sea', cliffMix: 0, meadowMix: 0, townMix: 0, dEdgeKm: 0 };
      }

      // 2. Dokdo — Seodo (서도, heroic volcanic pyramid peak, display height ~295m for clear sea-stack drama; real 168.5m)
      if (inSeodo) {
        const dEdgeKm = distToPolyEdgeKm(lng, lat, DOKDO_SEODO_OUTLINE, KM_LNG, KM_LAT);
        const dx = ((lng - 130.9995) * KM_LNG) / 0.85;
        const dy = ((lat - 37.4638) * KM_LAT) / 1.15;
        const r = Math.hypot(dx, dy);
        const crag = ridgedFbm((lng - 130.99) * 140, (lat - 37.45) * 140, 4);
        const cliffRise = smoothstep(0.0, 0.24, dEdgeKm);
        const peakCone = 285.0 * Math.exp(-r * r * 1.15) * (0.82 + 0.34 * crag);
        const elev = Math.max(12.0, (92.0 + peakCone * 0.72) * cliffRise);
        return {
          elev: Math.min(340, elev),
          islandType: 'dokdo',
          cliffMix: clamp01(0.76 + (1.0 - cliffRise) * 0.24 - smoothstep(140, 260, elev) * 0.28),
          meadowMix: smoothstep(160, 250, elev) * 0.32,
          townMix: 0,
          dEdgeKm
        };
      }

      // 3. Dokdo — Dongdo (동도, twin crater terrace + cliff face, display height ~195m; real 98.6m)
      if (inDongdo) {
        const dEdgeKm = distToPolyEdgeKm(lng, lat, DOKDO_DONGDO_OUTLINE, KM_LNG, KM_LAT);
        const dx = ((lng - 131.0205) * KM_LNG) / 0.90;
        const dy = ((lat - 37.4600) * KM_LAT) / 1.05;
        const r = Math.hypot(dx, dy);
        const crag = ridgedFbm((lng - 131.01) * 135, (lat - 37.45) * 135, 3);
        const cliffRise = smoothstep(0.0, 0.22, dEdgeKm);
        const flatTop = 1.0 - smoothstep(0.32, 0.95, r);
        let elev = (118.0 + 78.0 * flatTop * (0.86 + crag * 0.24)) * cliffRise;
        // Gentle terraced shelf on SW side for Dongdo dock / helipad
        const dDock = Math.hypot((lng - 131.0145) * KM_LNG, (lat - 37.4565) * KM_LAT);
        if (dDock < 0.38) {
          const dt = 1.0 - smoothstep(0.08, 0.38, dDock);
          elev = elev * (1.0 - dt * 0.55) + 26.0 * (dt * 0.55);
        }
        return {
          elev: Math.min(240, Math.max(8, elev)),
          islandType: 'dokdo',
          cliffMix: clamp01(0.80 - flatTop * 0.34),
          meadowMix: flatTop * 0.38,
          townMix: 0,
          dEdgeKm
        };
      }

      // 4. Ulleungdo Main Volcanic Island
      const dEdgeKm = distToPolyEdgeKm(lng, lat, ULLEUNG_OUTLINE, KM_LNG, KM_LAT);
      const nx = (lng - 130.865) * 28.0;
      const ny = (lat - 37.505) * 32.0;
      const coastRise = smoothstep(0.0, 0.68, dEdgeKm);
      const edgeNoise = (fbm(nx * 1.4 + 2.2, ny * 1.4 + 5.7, 3) - 0.5) * 0.22;

      // Steep volcanic shield skirt
      let elev = 128.0 * coastRise + 35.0 * fbm(nx * 0.9, ny * 0.9, 3) * coastRise;

      // Accumulate Seonginbong & caldera rim volcanic ridges (take smooth max + partial sum for dramatic sharp ridges)
      let maxRidge = 0;
      let sumRidge = 0;
      for (let i = 0; i < ULLEUNG_PEAKS.length; i++) {
        const [plng, plat, pPeak, rx, ry, ang] = ULLEUNG_PEAKS[i];
        const dxKm = (lng - plng) * KM_LNG;
        const dyKm = (lat - plat) * KM_LAT;
        const ca = Math.cos(ang), sa = Math.sin(ang);
        const ux = (dxKm * ca + dyKm * sa) / rx;
        const uy = (-dxKm * sa + dyKm * ca) / ry;
        const d2 = ux * ux + uy * uy;
        if (d2 < 6.5) {
          const ridgeMod = 0.78 + 0.36 * ridgedFbm(nx * 1.25 + i * 1.7, ny * 1.25 - i * 1.1, 3);
          const contrib = pPeak * Math.exp(-d2 * 1.38) * ridgeMod;
          if (contrib > maxRidge) maxRidge = contrib;
          sumRidge += contrib * 0.24;
        }
      }
      elev = Math.max(elev, (maxRidge * 0.88 + sumRidge) * Math.pow(coastRise, 0.52));

      // Carve the iconic Nari Basin (나리분지) volcanic caldera depression (~375m)
      const dNariX = (lng - 130.8695) * KM_LNG / 1.42;
      const dNariY = (lat - 37.5180) * KM_LAT / 1.12;
      const dNari = Math.hypot(dNariX, dNariY) + edgeNoise * 0.14;
      let meadowMix = 0;
      if (dNari < 1.35) {
        const bowlT = 1.0 - smoothstep(0.45, 1.35, dNari);
        elev = elev * (1.0 - bowlT * 0.84) + 372.0 * (bowlT * 0.84);
        meadowMix = (1.0 - smoothstep(0.28, 0.92, dNari)) * 0.90;
      }

      // Raise Albong (알봉, 538m) central volcanic cinder cone inside Nari Basin!
      const dAlbong = Math.hypot((lng - 130.8625) * KM_LNG / 0.58, (lat - 37.5130) * KM_LAT / 0.52);
      if (dAlbong < 2.2) {
        elev += 178.0 * Math.exp(-dAlbong * dAlbong * 1.65);
        meadowMix *= smoothstep(0.32, 0.95, dAlbong);
      }

      // Flatten small coastal harbor pockets tightly near sea level (Dodong, Jeodong, Sadong, Cheonbu)
      const dDodong = Math.hypot((lng - 130.910) * KM_LNG, (lat - 37.484) * KM_LAT);
      const dJeodong = Math.hypot((lng - 130.917) * KM_LNG, (lat - 37.498) * KM_LAT);
      const dSadong = Math.hypot((lng - 130.828) * KM_LNG, (lat - 37.472) * KM_LAT);
      const dCheonbu = Math.hypot((lng - 130.900) * KM_LNG, (lat - 37.537) * KM_LAT);
      const townDistMix = Math.max(
        1.0 - smoothstep(0.18, 0.48, dDodong),
        1.0 - smoothstep(0.20, 0.52, dJeodong),
        1.0 - smoothstep(0.18, 0.46, dSadong),
        1.0 - smoothstep(0.16, 0.44, dCheonbu)
      );
      const townMix = townDistMix * (1.0 - smoothstep(0.18, 0.46, dEdgeKm)) * (1.0 - smoothstep(55, 130, elev));

      if (townDistMix > 0.05 && dEdgeKm < 0.55) {
        const flatW = townDistMix * (1.0 - smoothstep(0.22, 0.55, dEdgeKm)) * 0.65;
        elev = elev * (1.0 - flatW) + 26.0 * flatW;
      }

      // Steep dramatic sea cliffs around perimeter (especially Taeha Daepunggam & Songgotsan)
      const dDaepung = Math.hypot((lng - 130.818) * KM_LNG, (lat - 37.5235) * KM_LAT);
      const cliffBoost = (1.0 - smoothstep(0.45, 1.35, dDaepung)) * 0.45;
      const cliffMix = clamp01((1.0 - smoothstep(0.05, 0.58, dEdgeKm)) * 0.85 + cliffBoost * (1.0 - smoothstep(0.08, 0.72, dEdgeKm)));

      elev = Math.max(6, Math.min(1020, elev));
      return {
        elev,
        islandType: 'ulleung',
        cliffMix,
        meadowMix,
        townMix,
        dEdgeKm
      };
    }

    // 1. 512x512 16-bit RG Heightmap (R = high byte, G = low byte, maxMeters = 1040m)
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

    // 2. Natural, Hypsometric Elevation, and Roughness Maps (2048x1280 matches 1.60 aspect ratio!)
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

        const du = 1.0 / (W * 0.45);
        const dv = 1.0 / (H * 0.45);
        const eL = sampleDemBilinear(u - du, v);
        const eR = sampleDemBilinear(u + du, v);
        const eU = sampleDemBilinear(u, v - dv);
        const eD = sampleDemBilinear(u, v + dv);
        const slope = Math.hypot((eR - eL) * 0.022, (eD - eU) * 0.022);
        const sunShade = clamp01(0.84 + ((eL - eR) * 0.014 + (eU - eD) * 0.012));

        const texN1 = fbm(u * 42.0 + 1.2, v * 28.0 + 3.4, 3);
        const texN2 = smoothNoise(u * 150.0, v * 98.0);

        let nr = 16, ng = 66, nb = 112;
        let roughVal = 205;

        if (f.elev <= 0.1) {
          // Deep clear East Sea water undertone
          nr = 18; ng = 76; nb = 128;
          roughVal = 52;
        } else if (f.islandType === 'dokdo' || f.islandType === 'stack') {
          // Rugged dark volcanic basalt & trachyte sea stacks with subtle weathering & emerald lichen on crowns
          const strata = Math.sin(f.elev * 0.14 + texN1 * 5.2) * 0.5 + 0.5;
          const rockDetail = (texN1 - 0.5) * 28 + (texN2 - 0.5) * 18;
          nr = 74 + strata * 16 + rockDetail;
          ng = 68 + strata * 14 + rockDetail * 0.9;
          nb = 60 + strata * 12 + rockDetail * 0.8;
          // Warm weathered tuff bands near lower sea cliffs
          const lowerT = 1.0 - smoothstep(10, 90, f.elev);
          nr = nr * (1 - lowerT * 0.28) + 96 * (lowerT * 0.28);
          ng = ng * (1 - lowerT * 0.28) + 80 * (lowerT * 0.28);
          nb = nb * (1 - lowerT * 0.28) + 66 * (lowerT * 0.28);
          if (f.meadowMix > 0.02) {
            const mm = f.meadowMix;
            nr = nr * (1 - mm) + 68 * mm;
            ng = ng * (1 - mm) + 104 * mm;
            nb = nb * (1 - mm) + 52 * mm;
          }
          roughVal = 196;
        } else {
          // Lush deep emerald primeval Ulleungdo forests (camellia, beech, pine, juniper)
          const altT = smoothstep(120, 900, f.elev);
          nr = 38 + texN1 * 24 - altT * 6;
          ng = 82 + texN1 * 34 + (texN2 - 0.5) * 12;
          nb = 42 + texN1 * 18 + (texN2 - 0.5) * 10;

          // Subtle autumn maple & golden foliage along Seonginbong / Albong mid-slopes
          const autumnBand = smoothstep(260, 420, f.elev) * (1.0 - smoothstep(760, 940, f.elev));
          const autumnPatch = smoothstep(0.56, 0.80, fbm(u * 48.0 + 4.1, v * 32.0 + 6.3, 3)) * autumnBand;
          if (autumnPatch > 0.02) {
            const isRed = texN2 > 0.50;
            nr = nr * (1 - autumnPatch * 0.62) + (isRed ? 148 : 176) * (autumnPatch * 0.62);
            ng = ng * (1 - autumnPatch * 0.62) + (isRed ? 68 : 118) * (autumnPatch * 0.62);
            nb = nb * (1 - autumnPatch * 0.62) + (isRed ? 42 : 44) * (autumnPatch * 0.62);
          }

          // Nari Basin (나리분지) alpine wildflower & agricultural caldera meadow
          if (f.meadowMix > 0.02) {
            const mr = 94 + texN1 * 34;
            const mg = 134 + texN1 * 26;
            const mb = 64 + texN1 * 18;
            const mm = f.meadowMix;
            nr = nr * (1 - mm) + mr * mm;
            ng = ng * (1 - mm) + mg * mm;
            nb = nb * (1 - mm) + mb * mm;
            roughVal = 212;
          }

          // Steep dark volcanic basalt sea cliffs (Daepunggam, Songgotsan, coastal rim)
          const rockMix = clamp01(Math.max(f.cliffMix * 0.72, smoothstep(0.58, 1.45, slope) * 0.76));
          if (rockMix > 0.04) {
            const strata = Math.sin(f.elev * 0.11 + texN1 * 5.6) * 0.5 + 0.5;
            const rr = 66 + strata * 22 + (texN2 - 0.5) * 16;
            const rg = 64 + strata * 20 + (texN2 - 0.5) * 14;
            const rb = 58 + strata * 18 + (texN2 - 0.5) * 12;
            nr = nr * (1 - rockMix) + rr * rockMix;
            ng = ng * (1 - rockMix) + rg * rockMix;
            nb = nb * (1 - rockMix) + rb * rockMix;
            roughVal = 194;
          }

          // Subtle coastal harbor village clusters at Dodong, Jeodong, Sadong, Cheonbu
          if (f.townMix > 0.08) {
            const gridHit = (Math.floor(u * 480) + Math.floor(v * 300)) % 3 === 0;
            const tr = gridHit ? 148 : 112;
            const tg = gridHit ? 144 : 114;
            const tb = gridHit ? 138 : 116;
            const tm = Math.min(0.68, f.townMix * 0.72);
            nr = nr * (1 - tm) + tr * tm;
            ng = ng * (1 - tm) + tg * tm;
            nb = nb * (1 - tm) + tb * tm;
            roughVal = 176;
          }
        }

        natData[idx] = Math.max(0, Math.min(255, Math.round(nr * sunShade)));
        natData[idx + 1] = Math.max(0, Math.min(255, Math.round(ng * sunShade)));
        natData[idx + 2] = Math.max(0, Math.min(255, Math.round(nb * sunShade)));
        natData[idx + 3] = f.elev > 0.1 ? 255 : 0;

        // Hypsometric elevation tint map with 100m contours
        let er = 48, eg = 118, eb = 152;
        if (f.elev > 0.1) {
          const t = clamp01(f.elev / MAX_M);
          if (t < 0.25) {
            const k = t / 0.25;
            er = 62 + k * 42; eg = 148 + k * 34; eb = 98 - k * 24;
          } else if (t < 0.55) {
            const k = (t - 0.25) / 0.30;
            er = 104 + k * 108; eg = 182 + k * 12; eb = 74 - k * 18;
          } else if (t < 0.80) {
            const k = (t - 0.55) / 0.25;
            er = 212 - k * 18; eg = 194 - k * 78; eb = 56 + k * 12;
          } else {
            const k = (t - 0.80) / 0.20;
            er = 194 + k * 38; eg = 116 + k * 96; eb = 68 + k * 142;
          }
          const contourRem = Math.abs((f.elev % 100) - 50);
          if (contourRem > 46.8) {
            er *= 0.72; eg *= 0.72; eb *= 0.72;
          }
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

    // 3. Tangent-Space Normal Map (1024x640) for crisp volcanic basalt ridges & cliffs
    const NW = 1024, NH = 640;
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

        const microX = (smoothNoise(u * 280 + 0.5, v * 175) - smoothNoise(u * 280 - 0.5, v * 175)) * 0.28;
        const microY = (smoothNoise(u * 280, v * 175 + 0.5) - smoothNoise(u * 280, v * 175 - 0.5)) * 0.28;

        let nx = -(hR - hL) * 0.040 - microX;
        let ny = (hD - hU) * 0.055 - microY;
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

  window.ULLEUNG_BOUNDS = BOUNDS;
  window.ULLEUNG_OUTLINE = ULLEUNG_OUTLINE;
  window.DOKDO_SEODO_OUTLINE = DOKDO_SEODO_OUTLINE;
  window.DOKDO_DONGDO_OUTLINE = DOKDO_DONGDO_OUTLINE;
  window.DOKDO_CENTER = DOKDO_CENTER;
  window.DOKDO_REAL_COORDS = DOKDO_REAL_COORDS;
  window.ULLEUNG_ISLETS = ULLEUNG_ISLETS;
  window.ULLEUNG_ROADS = ULLEUNG_ROADS;
  window.ULLEUNG_PRESETS = ULLEUNG_PRESETS;
  window.inUlleungLand = inUlleungLand;
  window.createUlleungAssets = createUlleungAssets;
})();
