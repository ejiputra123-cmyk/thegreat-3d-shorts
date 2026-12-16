import * as THREE from 'three';

const textureCache = new Map();

function seededRand(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/**
 * Warm golden beach sand grain texture (no flat solid yellow).
 */
export function createBeachSandTexture() {
  const key = 'air_sand_v1';
  if (textureCache.has(key)) return textureCache.get(key);
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const rng = seededRand(9101);

  ctx.fillStyle = '#f2cf88';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle wind-swept sand ripples
  for (let y = 0; y < 512; y += 22) {
    ctx.strokeStyle = 'rgba(205, 160, 88, 0.18)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    for (let x = 0; x <= 512; x += 32) {
      const py = y + Math.sin(x * 0.03 + y * 0.1) * 4;
      if (x === 0) ctx.moveTo(x, py);
      else ctx.lineTo(x, py);
    }
    ctx.stroke();
  }

  for (let i = 0; i < 1600; i++) {
    ctx.fillStyle = rng() > 0.5 ? 'rgba(255, 248, 224, 0.28)' : 'rgba(176, 130, 62, 0.20)';
    const sz = 1.5 + rng() * 2.8;
    ctx.fillRect(rng() * 512, rng() * 512, sz, sz);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

/**
 * Casual tropical beach tee texture (rounded crew collar + sunny chest stripe — NO office buttons!).
 */
export function createBeachShirtTexture(baseHex = '#14b8a6', stripeHex = '#fde047') {
  const key = `air_beach_shirt_${baseHex}_${stripeHex}`;
  if (textureCache.has(key)) return textureCache.get(key);
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  // Casual horizontal chest stripe across mid-torso (front center u=0.5 -> x=256)
  ctx.fillStyle = stripeHex;
  ctx.fillRect(0, 210, 512, 54);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 198, 512, 12);
  ctx.fillRect(0, 264, 512, 12);

  // Small hibiscus/wave emblem on left chest
  ctx.fillStyle = '#fb7185';
  ctx.beginPath();
  ctx.arc(308, 165, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.arc(308, 165, 6, 0, Math.PI * 2);
  ctx.fill();

  // Casual crew neckline rim
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.arc(256, 72, 62, 0.25, Math.PI - 0.25);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

/**
 * Striped woven beach towel/mat texture.
 */
export function createBeachMatTexture() {
  const key = 'air_beach_mat_v1';
  if (textureCache.has(key)) return textureCache.get(key);
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#fffbeb';
  ctx.fillRect(0, 0, 512, 512);
  const colors = ['#f43f5e', '#38bdf8', '#facc15', '#fb7185'];
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = colors[i % colors.length];
    ctx.fillRect(0, i * 64 + 10, 512, 34);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

/**
 * Natural wood grain planks for bridges and signposts.
 */
export function createWoodPlankTexture(base = '#9a683a') {
  const key = `air_wood_${base}`;
  if (textureCache.has(key)) return textureCache.get(key);
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const rng = seededRand(9205);

  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 95; i++) {
    ctx.strokeStyle = `rgba(55, 30, 10, ${0.08 + rng() * 0.12})`;
    ctx.lineWidth = 2 + rng() * 4;
    const y = rng() * 512;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y + (rng() - 0.5) * 14);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

/**
 * Lush green coastal riverbank turf texture.
 */
export function createGrassBankTexture() {
  const key = 'air_grass_v1';
  if (textureCache.has(key)) return textureCache.get(key);
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const rng = seededRand(9307);

  ctx.fillStyle = '#4f9d4c';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 650; i++) {
    ctx.fillStyle = rng() > 0.45 ? '#66b85d' : '#3a7e38';
    ctx.fillRect(rng() * 512, rng() * 512, 6 + rng() * 10, 4 + rng() * 8);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

/**
 * Bright sunny coastal sky backdrop gradient.
 */
export function createCoastalSkyTexture() {
  const key = 'air_coastal_sky_v1';
  if (textureCache.has(key)) return textureCache.get(key);
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0.0, '#1e88e5');
  g.addColorStop(0.55, '#63c5f7');
  g.addColorStop(1.0, '#d8f3ff');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

/**
 * Crisp diegetic wood signboard texture (maxWidth = 680 prevents text touching borders).
 */
export function createAirSignTexture(line1, line2 = '', opts = {}) {
  const {
    bgTop = '#f6dfb2',
    bgBot = '#d7ad6b',
    border = '#5c3a1a',
    text1 = '#291708',
    text2 = '#0369a1',
  } = opts;
  const key = `airsign_${line1}_${line2}_${bgTop}_${text2}`;
  if (textureCache.has(key)) return textureCache.get(key);

  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 288;
  const ctx = c.getContext('2d');
  const rng = seededRand(9401 + line1.length * 17);

  const g = ctx.createLinearGradient(0, 0, 0, 288);
  g.addColorStop(0, bgTop);
  g.addColorStop(1, bgBot);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 768, 288);

  for (let i = 0; i < 50; i++) {
    ctx.strokeStyle = `rgba(60, 35, 12, ${0.05 + rng() * 0.08})`;
    ctx.lineWidth = 2 + rng() * 3;
    const y = rng() * 288;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(768, y + (rng() - 0.5) * 10);
    ctx.stroke();
  }

  ctx.strokeStyle = border;
  ctx.lineWidth = 18;
  ctx.strokeRect(14, 14, 740, 260);

  [[40, 40], [728, 40], [40, 248], [728, 248]].forEach(([rx, ry]) => {
    ctx.fillStyle = border;
    ctx.beginPath();
    ctx.arc(rx, ry, 11, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (line2) {
    ctx.fillStyle = text1;
    ctx.font = '900 62px "Arial Black", "Montserrat", sans-serif';
    ctx.fillText(line1, 384, 102, 680);
    ctx.fillStyle = text2;
    ctx.font = '900 64px "Arial Black", "Montserrat", sans-serif';
    ctx.fillText(line2, 384, 194, 680);
  } else {
    ctx.fillStyle = text1;
    ctx.font = '900 72px "Arial Black", "Montserrat", sans-serif';
    ctx.fillText(line1, 384, 146, 680);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

/**
 * Speckled grey-brown granite mountain cliff texture for Act 2.
 */
export function createGraniteRockTexture() {
  const key = 'air_granite_v1';
  if (textureCache.has(key)) return textureCache.get(key);
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const rng = seededRand(9501);

  ctx.fillStyle = '#6c7480';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1800; i++) {
    const shade = Math.floor(68 + rng() * 96);
    ctx.fillStyle = `rgb(${shade}, ${shade + 4}, ${shade + 8})`;
    ctx.fillRect(rng() * 512, rng() * 512, 3 + rng() * 6, 3 + rng() * 5);
  }
  for (let i = 0; i < 28; i++) {
    ctx.strokeStyle = 'rgba(35, 40, 48, 0.35)';
    ctx.lineWidth = 2 + rng() * 2;
    const x = rng() * 512;
    const y = rng() * 512;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (rng() - 0.5) * 90, y + 25 + rng() * 55);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

/**
 * Moody slate-blue stormy mountain sky gradient for Act 2.
 */
export function createMountainRainSkyTexture() {
  const key = 'air_rain_sky_v1';
  if (textureCache.has(key)) return textureCache.get(key);
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0.0, '#1e293b');
  g.addColorStop(0.55, '#475569');
  g.addColorStop(1.0, '#94a3b8');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

/**
 * Dark volcanic deep-sea basalt seabed texture for Act 5A.
 */
export function createBasaltRockTexture() {
  const key = 'air_basalt_v1';
  if (textureCache.has(key)) return textureCache.get(key);
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const rng = seededRand(9601);

  ctx.fillStyle = '#1f2733';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1400; i++) {
    const v = Math.floor(18 + rng() * 34);
    ctx.fillStyle = `rgb(${v}, ${v + 5}, ${v + 12})`;
    ctx.fillRect(rng() * 512, rng() * 512, 4 + rng() * 8, 3 + rng() * 6);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

/**
 * Crisp 40-story skyscraper window grid texture for Act 5B.
 */
export function createSkyscraperWindowTexture(baseColor = '#334155', litColor = '#bae6fd') {
  const key = `air_skyscraper_${baseColor}_${litColor}`;
  if (textureCache.has(key)) return textureCache.get(key);
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 1024;
  const ctx = c.getContext('2d');
  const rng = seededRand(9701);

  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, 512, 1024);

  const cols = 6;
  const rows = 40;
  const cw = 512 / cols;
  const rh = 1024 / rows;
  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      ctx.fillStyle = rng() > 0.25 ? litColor : '#7dd3fc';
      ctx.fillRect(col * cw + 8, r * rh + 4, cw - 16, rh - 8);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

/**
 * Coastal city concrete sidewalk paving tile texture for Act 5B.
 */
export function createSidewalkTexture() {
  const key = 'air_sidewalk_v1';
  if (textureCache.has(key)) return textureCache.get(key);
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(0, 0, 512, 512);
  const step = 128;
  for (let r = 0; r < 4; r++) {
    for (let col = 0; col < 4; col++) {
      ctx.fillStyle = (r + col) % 2 === 0 ? '#cbd5e1' : '#b8c4d4';
      ctx.fillRect(col * step + 4, r * step + 4, step - 8, step - 8);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 3);
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

/**
 * Golden-hour coastal beach sunset sky gradient for Act 6.
 */
export function createGoldenSunsetSkyTexture() {
  const key = 'air_golden_sunset_v1';
  if (textureCache.has(key)) return textureCache.get(key);
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0.0, '#1e3a5f');
  g.addColorStop(0.42, '#8b4c5e');
  g.addColorStop(0.72, '#e06d44');
  g.addColorStop(1.0, '#ffd478');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}
