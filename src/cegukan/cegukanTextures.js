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
 * Warm cafe/kitchen wood plank grain texture (tabletops, chairs, cabinets, shelves).
 */
export function createWoodTexture(baseHex = '#9c6234', grainHex = '#633818', planks = 5, repeatX = 1, repeatY = 1) {
  const key = `wood_${baseHex}_${grainHex}_${planks}_${repeatX}_${repeatY}`;
  if (_texCache.has(key)) return _texCache.get(key);

  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const rng = seededRand(14001 + planks * 97);

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  const ph = 512 / planks;
  for (let p = 0; p < planks; p++) {
    const y0 = p * ph;
    ctx.fillStyle = p % 2 === 0 ? 'rgba(255,240,210,0.06)' : 'rgba(35,16,4,0.07)';
    ctx.fillRect(0, y0, 512, ph);

    ctx.strokeStyle = grainHex;
    for (let g = 0; g < 12; g++) {
      ctx.globalAlpha = 0.14 + rng() * 0.14;
      ctx.lineWidth = 1.6 + rng() * 2.5;
      const gy = y0 + (g + 0.5) * (ph / 12);
      ctx.beginPath();
      ctx.moveTo(0, gy);
      for (let x = 32; x <= 512; x += 32) {
        ctx.lineTo(x, gy + Math.sin(x * 0.016 + p * 2.1 + g) * 3.2);
      }
      ctx.stroke();
    }

    // Subtle knot
    if (p % 2 === 1) {
      ctx.globalAlpha = 0.16;
      ctx.fillStyle = grainHex;
      ctx.beginPath();
      ctx.ellipse(120 + p * 85, y0 + ph * 0.5, 18, 7, 0.1, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.globalAlpha = 0.36;
    ctx.fillStyle = '#381e0c';
    ctx.fillRect(0, y0, 512, 3);
  }
  ctx.globalAlpha = 1.0;

  const tex = finalizeTex(c, repeatX, repeatY);
  _texCache.set(key, tex);
  return tex;
}

/**
 * Cozy warm cafe wall: upper cream-sand plaster + warm wood wainscot + subtle brick accents.
 */
export function createCafeWallTexture(warmShift = 0) {
  const key = `cafe_wall_${warmShift}`;
  if (_texCache.has(key)) return _texCache.get(key);

  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const rng = seededRand(14002);

  // Upper warm plaster
  ctx.fillStyle = warmShift > 0 ? '#f6e1c3' : '#f4e6d0';
  ctx.fillRect(0, 0, 512, 330);

  // Subtle vertical stripes + plaster speckle
  ctx.fillStyle = 'rgba(180, 120, 60, 0.055)';
  for (let x = 0; x < 512; x += 48) {
    ctx.fillRect(x, 0, 22, 330);
  }
  for (let i = 0; i < 450; i++) {
    ctx.fillStyle = rng() > 0.5 ? 'rgba(255,255,255,0.08)' : 'rgba(110,70,35,0.05)';
    ctx.fillRect(rng() * 512, rng() * 330, 5, 5);
  }

  // Chair rail molding
  ctx.fillStyle = '#6c3e1d';
  ctx.fillRect(0, 322, 512, 16);
  ctx.fillStyle = '#c48f56';
  ctx.fillRect(0, 324, 512, 5);

  // Lower warm wood wainscot paneling
  ctx.fillStyle = '#7c4824';
  ctx.fillRect(0, 338, 512, 174);
  for (let x = 0; x < 512; x += 64) {
    ctx.strokeStyle = 'rgba(42,20,6,0.34)';
    ctx.lineWidth = 3;
    ctx.strokeRect(x + 6, 350, 52, 148);
  }

  const tex = finalizeTex(c, 2, 1);
  _texCache.set(key, tex);
  return tex;
}

/**
 * Warm cafe terracotta & cream checkerboard tile floor.
 */
export function createCafeFloorTexture() {
  const key = 'cafe_floor_v1';
  if (_texCache.has(key)) return _texCache.get(key);

  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const rng = seededRand(14003);

  const n = 4;
  const step = 512 / n;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      ctx.fillStyle = (x + y) % 2 === 0 ? '#dcc6a8' : '#c7a47d';
      ctx.fillRect(x * step, y * step, step, step);
      for (let i = 0; i < 24; i++) {
        ctx.fillStyle = rng() > 0.5 ? 'rgba(255,250,240,0.07)' : 'rgba(65,38,16,0.07)';
        ctx.fillRect(x * step + rng() * step, y * step + rng() * step, 8, 8);
      }
      ctx.strokeStyle = '#8b6844';
      ctx.lineWidth = 4;
      ctx.strokeRect(x * step, y * step, step, step);
    }
  }

  const tex = finalizeTex(c, 3, 3);
  _texCache.set(key, tex);
  return tex;
}

/**
 * Clean medical/anatomy laboratory wall with tiled lower wainscot.
 */
export function createLabWallTexture() {
  const key = 'lab_wall_v1';
  if (_texCache.has(key)) return _texCache.get(key);

  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const rng = seededRand(14004);

  ctx.fillStyle = '#e7eff5';
  ctx.fillRect(0, 0, 512, 310);

  for (let i = 0; i < 320; i++) {
    ctx.fillStyle = rng() > 0.5 ? 'rgba(255,255,255,0.14)' : 'rgba(100,130,160,0.05)';
    ctx.fillRect(rng() * 512, rng() * 310, 6, 6);
  }

  // Teal medical stripe trim
  ctx.fillStyle = '#0d9488';
  ctx.fillRect(0, 304, 512, 14);

  // Clean ceramic tiles lower wall
  ctx.fillStyle = '#d3e3ec';
  ctx.fillRect(0, 318, 512, 194);
  ctx.strokeStyle = 'rgba(71, 85, 105, 0.22)';
  ctx.lineWidth = 2;
  for (let y = 318; y <= 512; y += 32) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(512, y); ctx.stroke();
  }
  for (let x = 0; x <= 512; x += 48) {
    ctx.beginPath(); ctx.moveTo(x, 318); ctx.lineTo(x, 512); ctx.stroke();
  }

  const tex = finalizeTex(c, 2, 1);
  _texCache.set(key, tex);
  return tex;
}

/**
 * Dark brushed metallic sci-biotech panel for Act 3 cutaway exhibit & Act 4 Brain HQ.
 */
export function createBrushedMetalTexture(baseHex = '#1e293b', gridHex = 'rgba(56,189,248,0.14)') {
  const key = `metal_${baseHex}_${gridHex}`;
  if (_texCache.has(key)) return _texCache.get(key);

  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const rng = seededRand(14005);

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  // Brushed horizontal streaks
  for (let i = 0; i < 240; i++) {
    ctx.fillStyle = rng() > 0.5 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.08)';
    ctx.fillRect(0, rng() * 512, 512, 2);
  }

  // Subtle architectural panel grid
  ctx.strokeStyle = gridHex;
  ctx.lineWidth = 2;
  for (let i = 0; i <= 512; i += 64) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 512); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(512, i); ctx.stroke();
  }

  // Rivets at intersections
  ctx.fillStyle = 'rgba(148,163,184,0.35)';
  for (let x = 32; x < 512; x += 128) {
    for (let y = 32; y < 512; y += 128) {
      ctx.beginPath();
      ctx.arc(x, y, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = finalizeTex(c, 2, 2);
  _texCache.set(key, tex);
  return tex;
}

/**
 * Bright kitchen subway tile + warm cream plaster wall (Act 5).
 */
export function createKitchenWallTexture() {
  const key = 'kitchen_wall_v1';
  if (_texCache.has(key)) return _texCache.get(key);

  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#fbf4e4';
  ctx.fillRect(0, 0, 512, 270);

  // Subway backsplash tiles
  ctx.fillStyle = '#eef5f2';
  ctx.fillRect(0, 270, 512, 242);
  ctx.strokeStyle = 'rgba(100,125,115,0.22)';
  ctx.lineWidth = 2.5;
  const th = 30;
  const tw = 64;
  for (let r = 0; r < 9; r++) {
    const y = 270 + r * th;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(512, y); ctx.stroke();
    const off = (r % 2) * (tw / 2);
    for (let x = off; x < 512; x += tw) {
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + th); ctx.stroke();
    }
  }
  ctx.fillStyle = '#8b5a2b';
  ctx.fillRect(0, 264, 512, 10);

  const tex = finalizeTex(c, 2, 1);
  _texCache.set(key, tex);
  return tex;
}

/**
 * Crinkled kraft brown paper bag fiber texture (Act 5).
 */
export function createPaperBagTexture() {
  const key = 'paper_bag_v1';
  if (_texCache.has(key)) return _texCache.get(key);

  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  const rng = seededRand(14006);

  ctx.fillStyle = '#c49562';
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 380; i++) {
    ctx.fillStyle = rng() > 0.5 ? 'rgba(255,236,205,0.12)' : 'rgba(90,54,22,0.12)';
    ctx.fillRect(rng() * 256, rng() * 256, 4 + rng() * 6, 2);
  }
  ctx.strokeStyle = 'rgba(85, 50, 18, 0.24)';
  ctx.lineWidth = 2.5;
  for (let i = 0; i < 12; i++) {
    ctx.beginPath();
    ctx.moveTo(rng() * 256, rng() * 256);
    ctx.lineTo(rng() * 256, rng() * 256);
    ctx.stroke();
  }

  const tex = finalizeTex(c);
  _texCache.set(key, tex);
  return tex;
}

/**
 * Detailed procedural fabric clothing texture for CapsuleGeometry torso (rotated -PI/2 so u=0.5 is front +Z).
 */
export function createClothingTexture(opts = {}) {
  const {
    baseHex = '#1e8a8f',
    accentHex = '#146266',
    style = 'polo', // 'polo' | 'sweater' | 'labcoat' | 'operator'
  } = opts;
  const key = `cloth_${baseHex}_${accentHex}_${style}`;
  if (_texCache.has(key)) return _texCache.get(key);

  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const rng = seededRand(14007);

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle woven fabric texture
  for (let i = 0; i < 420; i++) {
    ctx.fillStyle = rng() > 0.5 ? 'rgba(255,255,255,0.045)' : 'rgba(0,0,0,0.045)';
    ctx.fillRect(rng() * 512, rng() * 512, 6, 3);
  }

  const cx = 256; // front center (+Z when torso.rotation.y = -Math.PI/2)

  if (style === 'polo') {
    // Collar + button placket + chest pocket + belt
    ctx.fillStyle = accentHex;
    ctx.fillRect(0, 62, 512, 46);
    ctx.fillRect(cx - 18, 92, 36, 152);
    ctx.strokeStyle = 'rgba(0,0,0,0.28)';
    ctx.lineWidth = 4;
    ctx.strokeRect(cx - 18, 92, 36, 152);

    [125, 165, 205].forEach((by) => {
      ctx.beginPath();
      ctx.arc(cx, by, 7, 0, Math.PI * 2);
      ctx.fillStyle = '#f8fafc';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#1e293b';
      ctx.stroke();
    });

    // Pocket
    ctx.fillStyle = accentHex;
    ctx.fillRect(cx + 42, 168, 54, 58);
    ctx.strokeStyle = 'rgba(0,0,0,0.25)';
    ctx.lineWidth = 3;
    ctx.strokeRect(cx + 42, 168, 54, 58);
  } else if (style === 'sweater') {
    // Horizontal cozy cafe stripes + crew neck
    ctx.fillStyle = accentHex;
    [136, 206, 276].forEach((sy) => {
      ctx.fillRect(0, sy, 512, 26);
    });
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(0, 74, 512, 28);
  } else if (style === 'labcoat') {
    // White lab coat over teal inner shirt + navy tie + name badge
    ctx.fillStyle = '#1d8a90';
    ctx.fillRect(cx - 48, 80, 96, 320);

    // Tie
    ctx.fillStyle = '#1e3a5f';
    ctx.beginPath();
    ctx.moveTo(cx - 14, 100);
    ctx.lineTo(cx + 14, 100);
    ctx.lineTo(cx + 20, 290);
    ctx.lineTo(cx, 320);
    ctx.lineTo(cx - 20, 290);
    ctx.closePath();
    ctx.fill();

    // Coat lapels
    ctx.fillStyle = '#f1f5f9';
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx - 48, 90);
    ctx.lineTo(cx - 86, 170);
    ctx.lineTo(cx - 48, 300);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(cx + 48, 90);
    ctx.lineTo(cx + 86, 170);
    ctx.lineTo(cx + 48, 300);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // ID badge
    ctx.fillStyle = '#0ea5e9';
    ctx.fillRect(cx + 62, 198, 42, 28);
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 3;
    ctx.strokeRect(cx + 62, 198, 42, 28);
  } else if (style === 'operator') {
    // High-vis Brain HQ tech vest stripes + badge
    ctx.fillStyle = accentHex;
    ctx.fillRect(0, 180, 512, 34);
    ctx.fillRect(0, 260, 512, 34);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(cx - 10, 90, 20, 310);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(cx + 42, 126, 48, 32);
  }

  // Dark belt band near bottom of torso
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(0, 382, 512, 42);
  ctx.fillStyle = '#d4a359';
  ctx.fillRect(cx - 22, 386, 44, 34);

  const tex = finalizeTex(c);
  _texCache.set(key, tex);
  return tex;
}

/**
 * High-res diegetic 3D sign / plaque texture (chalkboard, brass plate, cafe menu, anatomy label).
 */
export function createDiegeticSignTexture(line1, line2 = '', opts = {}) {
  const {
    bgTop = '#17382f',
    bgBot = '#112a23',
    border = '#d4a359',
    text1 = '#fef08a',
    text2 = '#ffffff',
    width = 768,
    height = 320,
    badge = '',
  } = opts;
  const key = `sign_${line1}_${line2}_${bgTop}_${border}_${text1}_${text2}_${badge}`;
  if (_texCache.has(key)) return _texCache.get(key);

  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  const ctx = c.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 0, height);
  grad.addColorStop(0, bgTop);
  grad.addColorStop(1, bgBot);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = border;
  ctx.lineWidth = 14;
  ctx.strokeRect(14, 14, width - 28, height - 28);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (line2) {
    ctx.fillStyle = text1;
    ctx.font = '900 66px "Arial Black", "Montserrat", sans-serif';
    ctx.fillText(line1, width / 2, height * 0.36, width - 84);
    ctx.fillStyle = text2;
    ctx.font = '900 54px "Arial Black", "Montserrat", sans-serif';
    ctx.fillText(line2, width / 2, height * 0.70, width - 84);
  } else {
    ctx.fillStyle = text1;
    ctx.font = '900 84px "Arial Black", "Montserrat", sans-serif';
    ctx.fillText(line1, width / 2, height * 0.52, width - 84);
  }

  const tex = finalizeTex(c);
  _texCache.set(key, tex);
  return tex;
}

/**
 * Cafe wall menu chalkboard texture (background storytelling prop, non-distracting).
 */
export function createCafeMenuTexture() {
  const key = 'cafe_menu_v1';
  if (_texCache.has(key)) return _texCache.get(key);

  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 640;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#1b2e26';
  ctx.fillRect(0, 0, 512, 640);
  ctx.strokeStyle = '#d4a359';
  ctx.lineWidth = 14;
  ctx.strokeRect(14, 14, 484, 612);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#fde68a';
  ctx.font = '900 56px "Arial Black", sans-serif';
  ctx.fillText('KAFE SANTAI', 256, 98);

  ctx.strokeStyle = 'rgba(253,230,138,0.45)';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(64, 134); ctx.lineTo(448, 134); ctx.stroke();

  const items = [
    ['NASI GORENG', '25K'],
    ['MIE AYAM', '20K'],
    ['SODA GEMBIRA', '15K'],
    ['AIR ES SEGAR', '5K'],
    ['KOPI SUSU', '18K'],
  ];
  ctx.font = '800 32px "Segoe UI", sans-serif';
  items.forEach(([name, price], i) => {
    const y = 212 + i * 74;
    ctx.textAlign = 'left';
    ctx.fillStyle = '#f8fafc';
    ctx.fillText(name, 56, y);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#fbbf24';
    ctx.fillText(price, 456, y);
  });

  const tex = finalizeTex(c);
  _texCache.set(key, tex);
  return tex;
}

/**
 * Crisp high-contrast comic starburst text texture (e.g. "HIK!", "SLAM!").
 */
export function createComicCalloutTexture(label = 'HIK!', fillHex = '#FFE055', textHex = '#DC2626') {
  const key = `callout_${label}_${fillHex}_${textHex}`;
  if (_texCache.has(key)) return _texCache.get(key);

  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 512, 512);

  // 12-point comic burst polygon
  const cx = 256;
  const cy = 256;
  const spikes = 12;
  ctx.beginPath();
  for (let i = 0; i < spikes * 2; i++) {
    const r = i % 2 === 0 ? 228 : 148;
    const a = (i / (spikes * 2)) * Math.PI * 2 - Math.PI / 2;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = fillHex;
  ctx.fill();
  ctx.lineWidth = 18;
  ctx.strokeStyle = '#111318';
  ctx.lineJoin = 'round';
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 132px "Arial Black", "Impact", sans-serif';
  ctx.lineWidth = 20;
  ctx.strokeStyle = '#111318';
  ctx.strokeText(label, cx, cy + 8, 340);
  ctx.fillStyle = textHex;
  ctx.fillText(label, cx, cy + 8, 340);

  const tex = finalizeTex(c);
  _texCache.set(key, tex);
  return tex;
}

/**
 * Physical CO2 Dial Gauge face texture (Act 4 Brain HQ).
 */
export function createCO2GaugeFaceTexture() {
  const key = 'co2_gauge_v1';
  if (_texCache.has(key)) return _texCache.get(key);

  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 512, 512);

  const cx = 256;
  const cy = 270;
  const r = 196;

  // Gauge face circle
  ctx.beginPath();
  ctx.arc(cx, cy, r + 14, 0, Math.PI * 2);
  ctx.fillStyle = '#f8fafc';
  ctx.fill();
  ctx.lineWidth = 14;
  ctx.strokeStyle = '#1e293b';
  ctx.stroke();

  // Red / Yellow / Green arc zones (left to right upper semicircle)
  const arcs = [
    [Math.PI * 0.85, Math.PI * 1.25, '#ef4444'],
    [Math.PI * 1.25, Math.PI * 1.62, '#f59e0b'],
    [Math.PI * 1.62, Math.PI * 2.15, '#22c55e'],
  ];
  arcs.forEach(([a0, a1, col]) => {
    ctx.beginPath();
    ctx.arc(cx, cy, r - 22, a0, a1);
    ctx.lineWidth = 34;
    ctx.strokeStyle = col;
    ctx.stroke();
  });

  // Tick marks
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 5;
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI * 0.85 + (i / 10) * Math.PI * 1.30;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * (r - 48), cy + Math.sin(a) * (r - 48));
    ctx.lineTo(cx + Math.cos(a) * (r - 6), cy + Math.sin(a) * (r - 6));
    ctx.stroke();
  }

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#0f172a';
  ctx.font = '900 76px "Arial Black", sans-serif';
  ctx.fillText('CO₂', cx, cy + 78);
  ctx.font = '800 30px "Segoe UI", sans-serif';
  ctx.fillStyle = '#15803d';
  ctx.fillText('FOKUS NAPAS', cx, cy + 132);

  const tex = finalizeTex(c);
  _texCache.set(key, tex);
  return tex;
}

/**
 * Physical Brass Stopwatch face texture (Act 5: 10-20s timer).
 */
export function createStopwatchFaceTexture() {
  const key = 'stopwatch_face_v1';
  if (_texCache.has(key)) return _texCache.get(key);

  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#fffbeb';
  ctx.fillRect(0, 0, 512, 512);

  const cx = 256;
  const cy = 256;
  const r = 216;

  // Highlighted 10-20s arc sector (120deg segment from 60deg to 120deg)
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.arc(cx, cy, r - 18, -Math.PI / 2 + (10 / 60) * Math.PI * 2, -Math.PI / 2 + (20 / 60) * Math.PI * 2);
  ctx.closePath();
  ctx.fillStyle = 'rgba(34, 197, 94, 0.35)';
  ctx.fill();

  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();

  for (let i = 0; i < 60; i++) {
    const a = -Math.PI / 2 + (i / 60) * Math.PI * 2;
    const major = i % 5 === 0;
    ctx.lineWidth = major ? 6 : 2.5;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * (r - (major ? 30 : 16)), cy + Math.sin(a) * (r - (major ? 30 : 16)));
    ctx.lineTo(cx + Math.cos(a) * (r - 4), cy + Math.sin(a) * (r - 4));
    ctx.stroke();
  }

  ctx.fillStyle = '#0f172a';
  ctx.font = '900 42px "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('60', cx, cy - 152);
  ctx.fillText('15', cx + 150, cy);
  ctx.fillText('30', cx, cy + 152);
  ctx.fillText('45', cx - 150, cy);

  ctx.fillStyle = '#15803d';
  ctx.font = '900 48px "Arial Black", sans-serif';
  ctx.fillText('10-20s', cx, cy + 72);

  const tex = finalizeTex(c);
  _texCache.set(key, tex);
  return tex;
}

/**
 * Extra 512x512 2D cartoon face expressions tailored for Episode 14:
 * - 'embarrassed': pink /// cheek blush, wide flustered eyes, wavy awkward mouth
 * - 'holdingBreath': tight determined eyes, puffed cheeks, sealed mouth
 * - 'sipping': relaxed curved happy eyes, small 'o' sipping mouth
 * - 'proud': confident smug half-lidded smile
 * - 'hiccupShock': huge startled eyes, open 'O' hiccup gasp, comic blush
 */
export function getCegukanFaceTexture(expression = 'neutral') {
  const key = `cegukan_face_${expression}`;
  if (_texCache.has(key)) return _texCache.get(key);

  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, size, size);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const lx = 166;
  const rx = 346;
  const ey = 222;
  const eyeR = 56;

  const drawEye = (cx, cy, r, dx = 0, dy = 0, pr = 14) => {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.lineWidth = 13;
    ctx.strokeStyle = '#141418';
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx + dx, cy + dy, pr, 0, Math.PI * 2);
    ctx.fillStyle = '#141418';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(cx + dx - 5, cy + dy - 5, Math.max(3, pr * 0.3), 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
  };

  if (expression === 'embarrassed') {
    // Pink oval cheek blush + /// stripes!
    ctx.fillStyle = 'rgba(244, 114, 152, 0.58)';
    ctx.beginPath(); ctx.ellipse(118, 294, 48, 24, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(394, 294, 48, 24, 0, 0, Math.PI * 2); ctx.fill();

    ctx.strokeStyle = '#db2777';
    ctx.lineWidth = 8;
    [94, 114, 134, 370, 390, 410].forEach((bx) => {
      ctx.beginPath();
      ctx.moveTo(bx - 6, 308);
      ctx.lineTo(bx + 8, 280);
      ctx.stroke();
    });

    // Flustered wide eyes glancing aside
    drawEye(lx, ey, eyeR, 14, 4, 12);
    drawEye(rx, ey, eyeR, 14, 4, 12);

    // Worried tilted eyebrows
    ctx.strokeStyle = '#141418';
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(lx - 32, ey - 66); ctx.lineTo(lx + 24, ey - 84);
    ctx.moveTo(rx - 24, ey - 84); ctx.lineTo(rx + 32, ey - 66);
    ctx.stroke();

    // Small sweat drop
    ctx.beginPath();
    ctx.moveTo(416, 138);
    ctx.quadraticCurveTo(438, 174, 432, 188);
    ctx.arc(416, 188, 16, 0, Math.PI, false);
    ctx.quadraticCurveTo(394, 174, 416, 138);
    ctx.closePath();
    ctx.fillStyle = '#60d5ff';
    ctx.fill();
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#141418';
    ctx.stroke();

    // Awkward wavy embarrassed mouth
    ctx.strokeStyle = '#141418';
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(206, 344);
    ctx.quadraticCurveTo(226, 326, 246, 344);
    ctx.quadraticCurveTo(266, 362, 286, 344);
    ctx.quadraticCurveTo(302, 330, 314, 342);
    ctx.stroke();
  } else if (expression === 'hiccupShock') {
    // Huge startled eyes + tiny pinprick pupils + open startled 'O' mouth + blush
    drawEye(lx, ey, eyeR + 10, 0, -4, 8);
    drawEye(rx, ey, eyeR + 10, 0, -4, 8);

    ctx.strokeStyle = '#141418';
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(lx - 30, ey - 88); ctx.quadraticCurveTo(lx, ey - 114, lx + 30, ey - 88);
    ctx.moveTo(rx - 30, ey - 88); ctx.quadraticCurveTo(rx, ey - 114, rx + 30, ey - 88);
    ctx.stroke();

    ctx.fillStyle = 'rgba(244, 114, 152, 0.45)';
    ctx.beginPath(); ctx.ellipse(116, 294, 40, 20, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(396, 294, 40, 20, 0, 0, Math.PI * 2); ctx.fill();

    // Startled O gasp mouth
    ctx.beginPath();
    ctx.ellipse(256, 344, 34, 42, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#5c1824';
    ctx.fill();
    ctx.lineWidth = 12;
    ctx.strokeStyle = '#141418';
    ctx.stroke();
  } else if (expression === 'holdingBreath') {
    // Tight focused eyes + puffed cheeks + sealed mouth with dimples!
    drawEye(lx, ey, eyeR - 4, 0, 0, 14);
    drawEye(rx, ey, eyeR - 4, 0, 0, 14);

    // Focused angled eyebrows
    ctx.strokeStyle = '#141418';
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(lx - 32, ey - 78); ctx.lineTo(lx + 30, ey - 62);
    ctx.moveTo(rx + 32, ey - 78); ctx.lineTo(rx - 30, ey - 62);
    ctx.stroke();

    // Puffed rosy cheeks
    ctx.fillStyle = 'rgba(244, 114, 152, 0.48)';
    ctx.beginPath(); ctx.arc(134, 316, 44, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(378, 316, 44, 0, Math.PI * 2); ctx.fill();

    // Sealed puffed-cheek mouth line: ( --- )
    ctx.strokeStyle = '#141418';
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(208, 340); ctx.lineTo(304, 340);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(198, 340, 22, -Math.PI * 0.42, Math.PI * 0.42, true);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(314, 340, 22, Math.PI * 0.58, Math.PI * 1.42, true);
    ctx.stroke();
  } else if (expression === 'sipping') {
    // Relaxed calm closed arcs + small 'o' sipping mouth
    ctx.strokeStyle = '#141418';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(lx, ey + 14, 40, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(rx, ey + 14, 40, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(256, 344, 18, 16, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#5c2626';
    ctx.fill();
    ctx.lineWidth = 10;
    ctx.stroke();
  } else if (expression === 'proud') {
    // Confident relaxed eyes + tilted proud grin
    drawEye(lx, ey, eyeR - 2, 4, 2, 14);
    drawEye(rx, ey, eyeR - 2, 4, 2, 14);

    ctx.strokeStyle = '#141418';
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(lx - 28, ey - 80); ctx.quadraticCurveTo(lx, ey - 96, lx + 28, ey - 76);
    ctx.moveTo(rx - 28, ey - 76); ctx.quadraticCurveTo(rx, ey - 98, rx + 28, ey - 82);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(206, 344);
    ctx.quadraticCurveTo(260, 376, 314, 326);
    ctx.stroke();
  }

  const tex = finalizeTex(c);
  _texCache.set(key, tex);
  return tex;
}
