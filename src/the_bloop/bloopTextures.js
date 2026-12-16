import * as THREE from 'three';

const _texCache = new Map();

function seededRand(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function finalizeTex(canvas, repeatX = 1, repeatY = 1) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.needsUpdate = true;
  return tex;
}

/**
 * Retro 1997 NOAA ship bulkhead steel panel texture (painted slate-blue-gray + seams + rivets).
 */
export function createShipBulkheadTexture(baseHex = '#2a3c52', accentHex = '#1d2b3c', repeatX = 2, repeatY = 1) {
  const key = `ship_bulkhead_${baseHex}_${accentHex}_${repeatX}_${repeatY}`;
  if (_texCache.has(key)) return _texCache.get(key);

  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const rng = seededRand(15001);

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle brushed metal horizontal grain & wear speckles
  for (let i = 0; i < 600; i++) {
    ctx.fillStyle = rng() > 0.5 ? 'rgba(255,255,255,0.04)' : 'rgba(8,14,24,0.06)';
    ctx.fillRect(rng() * 512, rng() * 512, 16 + rng() * 38, 2);
  }

  // Lower industrial wainscot band (darker steel)
  ctx.fillStyle = accentHex;
  ctx.fillRect(0, 320, 512, 192);
  ctx.fillStyle = '#d99b38'; // thin retro NOAA hazard/trim stripe
  ctx.fillRect(0, 314, 512, 8);
  ctx.fillStyle = '#111822';
  ctx.fillRect(0, 322, 512, 4);

  // Vertical riveted panel seams
  ctx.strokeStyle = 'rgba(10,16,26,0.55)';
  ctx.lineWidth = 4;
  for (let x = 0; x <= 512; x += 128) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 512);
    ctx.stroke();

    // Rivets along seam edges
    for (let y = 24; y < 500; y += 44) {
      for (const dx of [-10, 10]) {
        const rx = (x + dx + 512) % 512;
        ctx.fillStyle = 'rgba(12,18,28,0.65)';
        ctx.beginPath();
        ctx.arc(rx, y + 1, 3.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(180,210,240,0.22)';
        ctx.beginPath();
        ctx.arc(rx - 1, y - 1, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  const tex = finalizeTex(c, repeatX, repeatY);
  _texCache.set(key, tex);
  return tex;
}

/**
 * Anti-slip steel ship deck floor texture (diamond tread + subtle panel grid).
 */
export function createShipDeckFloorTexture(repeatX = 3, repeatY = 3) {
  const key = `ship_deck_${repeatX}_${repeatY}`;
  if (_texCache.has(key)) return _texCache.get(key);

  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const rng = seededRand(15002);

  ctx.fillStyle = '#24303e';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 450; i++) {
    ctx.fillStyle = rng() > 0.5 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.05)';
    ctx.fillRect(rng() * 512, rng() * 512, 12, 12);
  }

  // Steel tile seams
  ctx.strokeStyle = '#141c26';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 252, 252);
  ctx.strokeRect(258, 2, 252, 252);
  ctx.strokeRect(2, 258, 252, 252);
  ctx.strokeRect(258, 258, 252, 252);

  // Subtle tread ticks
  ctx.strokeStyle = 'rgba(180, 208, 235, 0.14)';
  ctx.lineWidth = 3;
  for (let y = 22; y < 512; y += 32) {
    for (let x = 22; x < 512; x += 32) {
      const diag = ((x + y) / 32) % 2 === 0;
      ctx.beginPath();
      if (diag) {
        ctx.moveTo(x - 6, y - 6);
        ctx.lineTo(x + 6, y + 6);
      } else {
        ctx.moveTo(x + 6, y - 6);
        ctx.lineTo(x - 6, y + 6);
      }
      ctx.stroke();
    }
  }

  const tex = finalizeTex(c, repeatX, repeatY);
  _texCache.set(key, tex);
  return tex;
}

/**
 * Brushed retro console metal texture (control desk panels & rack housings).
 */
export function createBrushedMetalTexture(baseHex = '#485869', repeatX = 1, repeatY = 1) {
  const key = `brushed_metal_${baseHex}_${repeatX}_${repeatY}`;
  if (_texCache.has(key)) return _texCache.get(key);

  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const rng = seededRand(15003);

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  for (let y = 0; y < 512; y += 2) {
    ctx.fillStyle = rng() > 0.5 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.045)';
    ctx.fillRect(0, y, 512, 1.5);
  }
  ctx.strokeStyle = 'rgba(12,18,26,0.45)';
  ctx.lineWidth = 6;
  ctx.strokeRect(10, 10, 492, 492);

  const tex = finalizeTex(c, repeatX, repeatY);
  _texCache.set(key, tex);
  return tex;
}

/**
 * Warm cabin / research table wood plank texture (Antarctica research station).
 */
export function createWoodTexture(baseHex = '#9b673c', grainHex = '#5d3719', planks = 5, repeatX = 1, repeatY = 1) {
  const key = `bloop_wood_${baseHex}_${grainHex}_${planks}_${repeatX}_${repeatY}`;
  if (_texCache.has(key)) return _texCache.get(key);

  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const rng = seededRand(15004 + planks * 31);

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  const ph = 512 / planks;
  for (let p = 0; p < planks; p++) {
    const y0 = p * ph;
    ctx.fillStyle = p % 2 === 0 ? 'rgba(255,244,222,0.06)' : 'rgba(25,12,4,0.07)';
    ctx.fillRect(0, y0, 512, ph);

    ctx.strokeStyle = grainHex;
    for (let g = 0; g < 11; g++) {
      ctx.globalAlpha = 0.14 + rng() * 0.14;
      ctx.lineWidth = 1.6 + rng() * 2.2;
      const gy = y0 + (g + 0.5) * (ph / 11);
      ctx.beginPath();
      ctx.moveTo(0, gy);
      for (let x = 32; x <= 512; x += 32) {
        ctx.lineTo(x, gy + Math.sin(x * 0.015 + p * 2.3 + g) * 3.0);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 0.34;
    ctx.fillStyle = '#331c0b';
    ctx.fillRect(0, y0, 512, 3);
  }
  ctx.globalAlpha = 1.0;

  const tex = finalizeTex(c, repeatX, repeatY);
  _texCache.set(key, tex);
  return tex;
}

/**
 * Rocky deep-sea floor & geological cutaway strata texture.
 */
export function createSeabedRockTexture(baseHex = '#2a3d4f', speckleHex = '#172330', repeatX = 2, repeatY = 2) {
  const key = `seabed_rock_${baseHex}_${speckleHex}_${repeatX}_${repeatY}`;
  if (_texCache.has(key)) return _texCache.get(key);

  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const rng = seededRand(15005);

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  // Layered sediment bands
  for (let y = 0; y < 512; y += 36) {
    ctx.fillStyle = rng() > 0.5 ? 'rgba(255,255,255,0.045)' : 'rgba(8,14,22,0.09)';
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let x = 0; x <= 512; x += 64) {
      ctx.lineTo(x, y + Math.sin(x * 0.02 + y * 0.05) * 9);
    }
    ctx.lineTo(512, y + 36);
    ctx.lineTo(0, y + 36);
    ctx.closePath();
    ctx.fill();
  }

  // Rock pebbles & mineral speckles
  for (let i = 0; i < 420; i++) {
    ctx.fillStyle = rng() > 0.35 ? speckleHex : 'rgba(130, 178, 210, 0.16)';
    ctx.globalAlpha = 0.25 + rng() * 0.4;
    ctx.beginPath();
    ctx.ellipse(rng() * 512, rng() * 512, 2 + rng() * 7, 1.5 + rng() * 5, rng() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1.0;

  const tex = finalizeTex(c, repeatX, repeatY);
  _texCache.set(key, tex);
  return tex;
}

/**
 * Geological cross-section cutaway strata wall texture (for tactile aquarium slab edges).
 */
export function createCutawayStrataTexture() {
  const key = 'cutaway_strata';
  if (_texCache.has(key)) return _texCache.get(key);

  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');
  const rng = seededRand(15006);

  const bands = [
    { y: 0, h: 48, col: '#4a6275' },
    { y: 48, h: 64, col: '#354859' },
    { y: 112, h: 72, col: '#273545' },
    { y: 184, h: 72, col: '#1c2633' },
  ];
  bands.forEach((b) => {
    ctx.fillStyle = b.col;
    ctx.fillRect(0, b.y, 512, b.h);
    ctx.strokeStyle = 'rgba(12, 18, 26, 0.45)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, b.y);
    for (let x = 0; x <= 512; x += 32) {
      ctx.lineTo(x, b.y + Math.sin(x * 0.03 + b.y) * 5);
    }
    ctx.stroke();
  });

  for (let i = 0; i < 240; i++) {
    ctx.fillStyle = rng() > 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.14)';
    ctx.beginPath();
    ctx.ellipse(rng() * 512, rng() * 256, 3 + rng() * 9, 2 + rng() * 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = finalizeTex(c, 1, 1);
  _texCache.set(key, tex);
  return tex;
}

/**
 * Faceted Antarctic glacier ice texture with icy blue veins & fine frost fractures.
 */
export function createGlacierIceTexture(baseHex = '#c5e8fa', veinHex = '#5eb6e6', repeatX = 1, repeatY = 1) {
  const key = `glacier_ice_${baseHex}_${veinHex}_${repeatX}_${repeatY}`;
  if (_texCache.has(key)) return _texCache.get(key);

  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const rng = seededRand(15007);

  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#eef9ff');
  grad.addColorStop(0.35, baseHex);
  grad.addColorStop(1, '#7bc5eb');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Crystalline facet polygons
  for (let i = 0; i < 28; i++) {
    const cx = rng() * 512;
    const cy = rng() * 512;
    const r = 34 + rng() * 72;
    ctx.fillStyle = rng() > 0.5 ? 'rgba(255,255,255,0.14)' : 'rgba(40,125,180,0.12)';
    ctx.beginPath();
    ctx.moveTo(cx, cy - r);
    ctx.lineTo(cx + r * 0.85, cy + r * 0.2);
    ctx.lineTo(cx - r * 0.65, cy + r * 0.85);
    ctx.closePath();
    ctx.fill();
  }

  // Crisp frost fracture hairlines
  ctx.strokeStyle = veinHex;
  for (let i = 0; i < 24; i++) {
    ctx.globalAlpha = 0.25 + rng() * 0.35;
    ctx.lineWidth = 1.5 + rng() * 2.2;
    let x = rng() * 512;
    let y = rng() * 512;
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let s = 0; s < 5; s++) {
      x += (rng() - 0.5) * 75;
      y += 18 + rng() * 45;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 1.0;

  const tex = finalizeTex(c, repeatX, repeatY);
  _texCache.set(key, tex);
  return tex;
}

/**
 * Character clothing texture (NOAA knitted field sweater vs Antarctic quilted parka).
 */
export function createBloopClothingTexture({ style = 'noaa' } = {}) {
  const key = `bloop_clothing_${style}`;
  if (_texCache.has(key)) return _texCache.get(key);

  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const rng = seededRand(style === 'noaa' ? 15011 : 15012);

  if (style === 'noaa') {
    // Deep NOAA navy-teal knitted field sweater with chest pocket, collar V, and embroidered patch
    ctx.fillStyle = '#1e5f74';
    ctx.fillRect(0, 0, 512, 512);

    // Subtle horizontal knit rib weave
    for (let y = 0; y < 512; y += 8) {
      ctx.fillStyle = y % 16 === 0 ? 'rgba(255,255,255,0.045)' : 'rgba(8,22,32,0.08)';
      ctx.fillRect(0, y, 512, 4);
    }
    for (let i = 0; i < 360; i++) {
      ctx.fillStyle = rng() > 0.5 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.05)';
      ctx.fillRect(rng() * 512, rng() * 512, 6, 3);
    }

    // Center front is at u = 0.5 (x = 256)
    // Cream inner undershirt collar V + quarter-zip placket
    ctx.fillStyle = '#e8edf2';
    ctx.beginPath();
    ctx.moveTo(222, 0);
    ctx.lineTo(290, 0);
    ctx.lineTo(256, 108);
    ctx.closePath();
    ctx.fill();

    // Ribbed sweater collar edge
    ctx.strokeStyle = '#133d4d';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(218, 0);
    ctx.lineTo(256, 114);
    ctx.lineTo(294, 0);
    ctx.stroke();

    // Quarter-zip brass zipper line
    ctx.strokeStyle = '#d4a64a';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(256, 114);
    ctx.lineTo(256, 224);
    ctx.stroke();

    // Left-chest NOAA circular emblem patch (x = 304)
    ctx.beginPath();
    ctx.arc(304, 186, 28, 0, Math.PI * 2);
    ctx.fillStyle = '#0f2d47';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#f2c94c';
    ctx.stroke();
    ctx.fillStyle = '#7dd3fc';
    ctx.font = '900 16px "Arial Black", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('NOAA', 304, 187);

    // Right-chest field pocket with flap & pen
    ctx.fillStyle = '#174d5f';
    ctx.fillRect(178, 174, 48, 56);
    ctx.strokeStyle = '#0e3240';
    ctx.lineWidth = 4;
    ctx.strokeRect(178, 174, 48, 56);
    ctx.fillStyle = '#f2c94c';
    ctx.fillRect(188, 158, 7, 22);

    // Dark ribbed hem waist
    ctx.fillStyle = '#123947';
    ctx.fillRect(0, 412, 512, 100);
  } else {
    // Antarctic expedition quilted polar parka (vibrant rescue orange-red + dark storm flap + reflective tape)
    ctx.fillStyle = '#d94826';
    ctx.fillRect(0, 0, 512, 512);

    // Horizontal baffled down-jacket quilt seams
    for (let y = 76; y < 440; y += 76) {
      ctx.fillStyle = 'rgba(80, 18, 6, 0.36)';
      ctx.fillRect(0, y, 512, 6);
      ctx.fillStyle = 'rgba(255, 200, 160, 0.16)';
      ctx.fillRect(0, y + 6, 512, 4);
    }

    // Center dark charcoal storm zipper placket (x = 256)
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(240, 0, 32, 450);
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 4;
    ctx.strokeRect(240, 0, 32, 450);
    // Silver snaps on storm flap
    ctx.fillStyle = '#cbd5e1';
    for (let y = 96; y <= 380; y += 72) {
      ctx.beginPath();
      ctx.arc(256, y, 6, 0, Math.PI * 2);
      ctx.fill();
    }

    // High-vis silver-yellow polar reflective stripe across chest
    ctx.fillStyle = '#fde047';
    ctx.fillRect(0, 286, 238, 16);
    ctx.fillRect(274, 286, 238, 16);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(0, 290, 238, 8);
    ctx.fillRect(274, 290, 238, 8);

    // Antarctic research circular expedition patch on chest
    ctx.beginPath();
    ctx.arc(312, 184, 30, 0, Math.PI * 2);
    ctx.fillStyle = '#0c2340';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#e0f2fe';
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 14px "Arial Black", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('POLE', 312, 185);

    // Dark reinforced shoulder & lower hem trim
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 420, 512, 92);
  }

  const tex = finalizeTex(c, 1, 1);
  _texCache.set(key, tex);
  return tex;
}

/**
 * Diegetic physical 3D wall/diorama plaque texture (brass/slate/wood with screw heads).
 */
export function createDiegeticPlaqueTexture(title, subtitle = '', options = {}) {
  const {
    bgHex = '#172536',
    borderHex = '#d9a441',
    titleHex = '#ffe066',
    subHex = '#d8eefc',
    width = 768,
    height = 240,
  } = options;
  const key = `plaque_${title}_${subtitle}_${bgHex}_${borderHex}`;
  if (_texCache.has(key)) return _texCache.get(key);

  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  const ctx = c.getContext('2d');
  const rng = seededRand(15020 + title.length * 19);

  // Metal / enamel background
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, width, height);

  // Subtle brushed grain
  for (let i = 0; i < 220; i++) {
    ctx.fillStyle = rng() > 0.5 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.06)';
    ctx.fillRect(rng() * width, rng() * height, 28 + rng() * 44, 2);
  }

  // Outer frame + inner pinstripe
  ctx.lineWidth = 14;
  ctx.strokeStyle = borderHex;
  ctx.strokeRect(10, 10, width - 20, height - 20);
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.strokeRect(24, 24, width - 48, height - 48);

  // 4 Corner brass screw heads
  [[36, 36], [width - 36, 36], [36, height - 36], [width - 36, height - 36]].forEach(([sx, sy]) => {
    ctx.beginPath();
    ctx.arc(sx, sy, 10, 0, Math.PI * 2);
    ctx.fillStyle = borderHex;
    ctx.fill();
    ctx.strokeStyle = '#11161f';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(sx - 6, sy - 3);
    ctx.lineTo(sx + 6, sy + 3);
    ctx.stroke();
  });

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (subtitle) {
    ctx.fillStyle = titleHex;
    ctx.font = '900 62px "Arial Black", "Segoe UI Black", sans-serif';
    ctx.fillText(title, width / 2, height * 0.40, width - 108);

    ctx.fillStyle = subHex;
    ctx.font = '800 38px "Segoe UI", "Arial", sans-serif';
    ctx.fillText(subtitle, width / 2, height * 0.74, width - 108);
  } else {
    ctx.fillStyle = titleHex;
    ctx.font = '900 72px "Arial Black", "Segoe UI Black", sans-serif';
    ctx.fillText(title, width / 2, height / 2 + 4, width - 108);
  }

  const tex = finalizeTex(c, 1, 1);
  _texCache.set(key, tex);
  return tex;
}

/**
 * Dynamic retro 1997 NOAA phosphor CRT oscilloscope controller (Act 1 hero screen).
 * Call update(t, spikeIntensity, alertMode) each frame.
 */
export function createOscilloscopeController() {
  const w = 512;
  const h = 320;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  const texture = finalizeTex(canvas, 1, 1);

  let lastFrameBucket = -1;

  function update(t, spikeIntensity = 0.0, alertLabel = 'LISTENING...') {
    const bucket = Math.round(t * 30);
    if (bucket === lastFrameBucket) return;
    lastFrameBucket = bucket;

    // Deep CRT phosphor dark green-black background
    const bgGrad = ctx.createRadialGradient(w / 2, h / 2, 20, w / 2, h / 2, 300);
    bgGrad.addColorStop(0, spikeIntensity > 0.45 ? '#0b2e26' : '#072219');
    bgGrad.addColorStop(1, '#020b09');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // Reticle grid lines
    ctx.strokeStyle = 'rgba(56, 240, 168, 0.16)';
    ctx.lineWidth = 1.5;
    for (let x = 32; x < w; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 18);
      ctx.lineTo(x, h - 18);
      ctx.stroke();
    }
    for (let y = 32; y < h; y += 44) {
      ctx.beginPath();
      ctx.moveTo(18, y);
      ctx.lineTo(w - 18, y);
      ctx.stroke();
    }

    // Center zero axis
    ctx.strokeStyle = 'rgba(74, 248, 180, 0.34)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(18, h * 0.54);
    ctx.lineTo(w - 18, h * 0.54);
    ctx.stroke();

    // Header telemetry bar (clean non-overlapping left/right spacing!)
    ctx.fillStyle = spikeIntensity > 0.55 ? '#ff7b72' : '#3bf7a8';
    ctx.font = '800 18px "Consolas", "Courier New", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('NOAA • 50°S 100°W', 22, 34);

    ctx.textAlign = 'right';
    const badgeColor = spikeIntensity > 0.55 ? '#ffe055' : '#4af8b4';
    ctx.fillStyle = badgeColor;
    ctx.font = '900 20px "Consolas", "Courier New", monospace';
    ctx.fillText(alertLabel, w - 22, 34);

    // Animated waveform trace (calm noise -> giant surging low-frequency Bloop spike!)
    const midY = h * 0.55;
    const drawWave = (lineWidth, strokeStyle, glowBlur) => {
      ctx.save();
      ctx.strokeStyle = strokeStyle;
      ctx.lineWidth = lineWidth;
      ctx.shadowColor = strokeStyle;
      ctx.shadowBlur = glowBlur;
      ctx.beginPath();
      for (let x = 22; x <= w - 22; x += 4) {
        const nx = (x - 22) / (w - 44);
        const envelope = Math.exp(-Math.pow((nx - 0.52) * 3.1, 2));
        const calm = Math.sin(nx * 22 - t * 6.5) * 9 + Math.sin(nx * 47 + t * 11) * 4;
        const bloopPulse =
          spikeIntensity *
          envelope *
          (Math.sin(nx * 36 - t * 15.0) * 86 + Math.cos(nx * 19 - t * 9.0) * 32);
        const y = midY + calm + bloopPulse;
        if (x === 22) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
    };

    const waveColor = spikeIntensity > 0.72 ? '#5efca8' : '#32f59e';
    drawWave(11, spikeIntensity > 0.65 ? 'rgba(50, 245, 158, 0.32)' : 'rgba(50, 245, 158, 0.20)', 18);
    drawWave(4.5, waveColor, 8);

    // Secondary red danger peak highlight during peak Bloop!
    if (spikeIntensity > 0.55) {
      ctx.save();
      ctx.strokeStyle = '#ff6b57';
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.moveTo(22, midY - 72);
      ctx.lineTo(w - 22, midY - 72);
      ctx.moveTo(22, midY + 72);
      ctx.lineTo(w - 22, midY + 72);
      ctx.stroke();
      ctx.restore();
    }

    // Subtle CRT scanlines + glass vignette border
    ctx.fillStyle = 'rgba(0,0,0,0.16)';
    for (let y = 0; y < h; y += 6) {
      ctx.fillRect(0, y, w, 2);
    }
    ctx.strokeStyle = '#091114';
    ctx.lineWidth = 14;
    ctx.strokeRect(7, 7, w - 14, h - 14);

    texture.needsUpdate = true;
  }

  update(0, 0.08, '1997 • STANDBY');
  return { texture, update };
}

/**
 * Dynamic Antarctic Dual-Signal Comparison Monitor (Act 4 hero screen).
 * Shows THE BLOOP (1997) and ICEQUAKE (ANTARTIKA) aligning into an identical MATCH!
 */
export function createDualWaveMonitorController() {
  const w = 512;
  const h = 340;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  const texture = finalizeTex(canvas, 1, 1);

  let lastBucket = -1;

  function update(t, matchProgress = 0.0) {
    const bucket = Math.round(t * 30);
    if (bucket === lastBucket) return;
    lastBucket = bucket;

    ctx.fillStyle = '#081526';
    ctx.fillRect(0, 0, w, h);

    // Subtle grid
    ctx.strokeStyle = 'rgba(100, 190, 255, 0.14)';
    ctx.lineWidth = 1.5;
    for (let x = 28; x < w; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 16);
      ctx.lineTo(x, h - 16);
      ctx.stroke();
    }
    for (let y = 32; y < h; y += 44) {
      ctx.beginPath();
      ctx.moveTo(16, y);
      ctx.lineTo(w - 16, y);
      ctx.stroke();
    }

    // Labels
    ctx.font = '800 20px "Consolas", monospace';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#38bdf8';
    ctx.fillText('A: THE BLOOP (1997)', 24, 38);
    ctx.fillStyle = matchProgress > 0.78 ? '#4ade80' : '#fbbf24';
    ctx.fillText('B: GEMPA ES ANTARTIKA', 24, 68);

    // Top & bottom waves converge vertically onto center line as matchProgress -> 1
    const sep = (1.0 - matchProgress) * 58;
    const centerY = h * 0.62;
    const phaseOff = (1.0 - matchProgress) * 1.45;

    const plotCurve = (cy, phase, color, lw) => {
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = lw;
      ctx.shadowColor = color;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      for (let x = 24; x <= w - 24; x += 4) {
        const nx = (x - 24) / (w - 48);
        const env = Math.exp(-Math.pow((nx - 0.5) * 3.0, 2));
        const val =
          env * (Math.sin(nx * 26 + phase - t * 3.2) * 44 + Math.cos(nx * 14 + phase) * 18) +
          Math.sin(nx * 18 - t * 2.5) * 5;
        const y = cy + val;
        if (x === 24) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
    };

    plotCurve(centerY - sep, 0, '#38bdf8', 5);
    plotCurve(centerY + sep, phaseOff, matchProgress > 0.78 ? '#4ade80' : '#fbbf24', 5);

    // Glowing MATCH badge when locked!
    if (matchProgress > 0.78) {
      ctx.fillStyle = '#16a34a';
      ctx.beginPath();
      ctx.roundRect(w - 190, 20, 166, 48, 10);
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#bbf7d0';
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = '900 28px "Arial Black", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('MATCH!', w - 107, 45);
    }

    ctx.strokeStyle = '#0d1b2a';
    ctx.lineWidth = 12;
    ctx.strokeRect(6, 6, w - 12, h - 12);

    texture.needsUpdate = true;
  }

  update(0, 0.0);
  return { texture, update };
}

/**
 * Antarctic research station topographic wall map texture.
 */
export function createAntarcticaMapTexture() {
  const key = 'antarctica_wall_map';
  if (_texCache.has(key)) return _texCache.get(key);

  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 384;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#12314d';
  ctx.fillRect(0, 0, 512, 384);

  // Lat/lon sonar circles
  ctx.strokeStyle = 'rgba(125, 211, 252, 0.24)';
  ctx.lineWidth = 2;
  [68, 126, 184].forEach((r) => {
    ctx.beginPath();
    ctx.arc(256, 200, r, 0, Math.PI * 2);
    ctx.stroke();
  });

  // Stylized Antarctica continent silhouette
  ctx.fillStyle = '#e6f4ff';
  ctx.strokeStyle = '#182433';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(190, 145);
  ctx.lineTo(255, 118);
  ctx.lineTo(328, 142);
  ctx.lineTo(352, 208);
  ctx.lineTo(306, 268);
  ctx.lineTo(222, 274);
  ctx.lineTo(164, 232);
  ctx.lineTo(148, 178);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Red signal target ping marker on coast
  ctx.strokeStyle = '#f43f5e';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(178, 170, 22, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#f43f5e';
  ctx.beginPath();
  ctx.arc(178, 170, 7, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#e0f2fe';
  ctx.font = '900 26px "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('ANTARTIKA • SONAR LOG', 256, 40);

  const tex = finalizeTex(c, 1, 1);
  _texCache.set(key, tex);
  return tex;
}
