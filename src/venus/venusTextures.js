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
 * Warm dark walnut wooden observatory paneling + upper cream plaster trim texture.
 */
export function createObservatoryWoodWallTexture() {
  const key = 'venus_obs_wall_v1';
  if (textureCache.has(key)) return textureCache.get(key);
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const rng = seededRand(10101);

  ctx.fillStyle = '#332436';
  ctx.fillRect(0, 0, 512, 280);
  ctx.fillStyle = '#573620';
  ctx.fillRect(0, 280, 512, 232);
  ctx.fillStyle = '#d4a359';
  ctx.fillRect(0, 274, 512, 12);

  for (let x = 0; x <= 512; x += 64) {
    ctx.strokeStyle = 'rgba(20, 10, 4, 0.35)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, 280);
    ctx.lineTo(x, 512);
    ctx.stroke();
  }
  for (let i = 0; i < 120; i++) {
    ctx.fillStyle = `rgba(255, 224, 160, ${0.04 + rng() * 0.06})`;
    ctx.fillRect(rng() * 512, rng() * 270, 6, 6);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(3, 1);
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

/**
 * Warm natural walnut wood grain texture for observatory/office desks & shelves.
 */
export function createWoodDeskTexture(base = '#7a4b2a') {
  const key = `venus_wood_${base}`;
  if (textureCache.has(key)) return textureCache.get(key);
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const rng = seededRand(10205);

  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 95; i++) {
    ctx.strokeStyle = `rgba(40, 20, 6, ${0.08 + rng() * 0.14})`;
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
 * Crisp high-contrast observatory wall clock dial face.
 */
export function createClockDialTexture() {
  const key = 'venus_clock_dial_v1';
  if (textureCache.has(key)) return textureCache.get(key);
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#fff9ed';
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.arc(256, 256, 236, 0, Math.PI * 2);
  ctx.stroke();

  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    const r0 = i % 3 === 0 ? 182 : 196;
    const r1 = 216;
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = i % 3 === 0 ? 12 : 7;
    ctx.beginPath();
    ctx.moveTo(256 + Math.cos(a) * r0, 256 + Math.sin(a) * r0);
    ctx.lineTo(256 + Math.cos(a) * r1, 256 + Math.sin(a) * r1);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

/**
 * Swirling golden-ochre sulfuric cloud bands texture for Planet Venus!
 */
export function createVenusSurfaceTexture() {
  const key = 'venus_cloud_surf_v1';
  if (textureCache.has(key)) return textureCache.get(key);
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');
  const rng = seededRand(10309);

  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0.0, '#d98a2b');
  g.addColorStop(0.28, '#f5c35c');
  g.addColorStop(0.50, '#fde08d');
  g.addColorStop(0.74, '#e8a23c');
  g.addColorStop(1.0, '#c27123');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 256);

  for (let i = 0; i < 38; i++) {
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(255, 245, 200, 0.34)' : 'rgba(166, 82, 16, 0.28)';
    ctx.lineWidth = 4 + rng() * 10;
    const y = rng() * 256;
    ctx.beginPath();
    for (let x = 0; x <= 512; x += 24) {
      const yy = y + Math.sin((x / 512) * Math.PI * 2 + i) * (5 + rng() * 8);
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

/**
 * Deep starry night sky window backdrop texture.
 */
export function createStarryNightSkyTexture() {
  const key = 'venus_night_sky_v1';
  if (textureCache.has(key)) return textureCache.get(key);
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const rng = seededRand(10402);

  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, '#090d1f');
  g.addColorStop(1, '#1e2b4f');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 110; i++) {
    ctx.fillStyle = rng() > 0.25 ? '#ffffff' : '#fde047';
    ctx.beginPath();
    ctx.arc(rng() * 512, rng() * 512, 1.4 + rng() * 2.4, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

/**
 * Framed observatory star-chart poster texture.
 */
export function createStarMapTexture() {
  const key = 'venus_star_map_v1';
  if (textureCache.has(key)) return textureCache.get(key);
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 384;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#0f1c38';
  ctx.fillRect(0, 0, 512, 384);
  ctx.strokeStyle = '#d4a359';
  ctx.lineWidth = 10;
  ctx.strokeRect(12, 12, 488, 360);

  // Orbit rings
  ctx.strokeStyle = 'rgba(253, 224, 71, 0.35)';
  ctx.lineWidth = 3;
  [75, 130].forEach((r) => {
    ctx.beginPath();
    ctx.arc(256, 192, r, 0, Math.PI * 2);
    ctx.stroke();
  });
  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.arc(256, 192, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.arc(331, 192, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.arc(126, 192, 13, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

/**
 * Festive striped birthday party cone hat texture.
 */
export function createPartyHatTexture() {
  const key = 'venus_party_hat_v1';
  if (textureCache.has(key)) return textureCache.get(key);
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(0, 0, 256, 256);
  const stripes = ['#f43f5e', '#facc15', '#34d399'];
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = stripes[i % stripes.length];
    ctx.fillRect(0, i * 44 + 8, 256, 18);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

/**
 * Diegetic Brass / Wood Observatory Plaque texture (maxWidth = 680 prevents border touch).
 */
export function createBrassPlaqueTexture(line1, line2 = '', opts = {}) {
  const {
    bgTop = '#fef3c7',
    bgBot = '#f5d078',
    border = '#78350f',
    text1 = '#291708',
    text2 = '#b91c1c',
  } = opts;
  const key = `venus_sign_${line1}_${line2}_${bgTop}_${text2}`;
  if (textureCache.has(key)) return textureCache.get(key);

  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 288;
  const ctx = c.getContext('2d');
  const rng = seededRand(10501 + line1.length * 13);

  const g = ctx.createLinearGradient(0, 0, 0, 288);
  g.addColorStop(0, bgTop);
  g.addColorStop(1, bgBot);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 768, 288);

  for (let i = 0; i < 35; i++) {
    ctx.strokeStyle = `rgba(90, 55, 10, ${0.04 + rng() * 0.06})`;
    ctx.lineWidth = 2;
    const y = rng() * 288;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(768, y);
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
    ctx.font = '900 58px "Arial Black", "Montserrat", sans-serif';
    ctx.fillText(line1, 384, 102, 680);
    ctx.fillStyle = text2;
    ctx.font = '900 58px "Arial Black", "Montserrat", sans-serif';
    ctx.fillText(line2, 384, 194, 680);
  } else {
    ctx.fillStyle = text1;
    ctx.font = '900 66px "Arial Black", "Montserrat", sans-serif';
    ctx.fillText(line1, 384, 146, 680);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

/**
 * Stylized Earth ocean & emerald continent procedural CanvasTexture for Orrery & Office globe.
 */
export function createEarthSurfaceTexture() {
  const key = 'venus_earth_surface_v1';
  if (textureCache.has(key)) return textureCache.get(key);
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');
  const rng = seededRand(20202);

  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#e0f2fe');
  grad.addColorStop(0.14, '#0284c7');
  grad.addColorStop(0.5, '#0369a1');
  grad.addColorStop(0.86, '#0284c7');
  grad.addColorStop(1, '#e0f2fe');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  const continents = [
    { x: 110, y: 100, rx: 46, ry: 34, c: '#22c55e' },
    { x: 145, y: 158, rx: 28, ry: 40, c: '#16a34a' },
    { x: 278, y: 92, rx: 44, ry: 26, c: '#22c55e' },
    { x: 285, y: 142, rx: 32, ry: 36, c: '#4ade80' },
    { x: 375, y: 105, rx: 56, ry: 34, c: '#22c55e' },
    { x: 418, y: 168, rx: 26, ry: 20, c: '#16a34a' },
  ];
  for (const l of continents) {
    ctx.fillStyle = l.c;
    ctx.beginPath();
    ctx.ellipse(l.x, l.y, l.rx, l.ry, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#15803d';
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  for (let i = 0; i < 14; i++) {
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.beginPath();
    ctx.ellipse(rng() * 512, 30 + rng() * 196, 26 + rng() * 34, 6 + rng() * 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

/**
 * Dense golden-amber sulfuric cloud sky dome texture for Venus surface (Babak 3B).
 */
export function createVenusAmberSkyTexture() {
  const key = 'venus_amber_sky_v1';
  if (textureCache.has(key)) return textureCache.get(key);
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const rng = seededRand(30303);

  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#78350f');
  grad.addColorStop(0.35, '#b45309');
  grad.addColorStop(0.7, '#d97706');
  grad.addColorStop(1, '#fbbf24');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 18; i++) {
    ctx.fillStyle = `rgba(254, 243, 199, ${0.08 + rng() * 0.14})`;
    ctx.beginPath();
    ctx.ellipse(rng() * 512, 40 + rng() * 360, 70 + rng() * 110, 14 + rng() * 18, -0.06, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

/**
 * Cracked basaltic ochre-amber rock texture for Venus surface terrain (Babak 3B).
 */
export function createVenusRockTexture(baseHex = '#9a5b25') {
  const key = `venus_rock_${baseHex}`;
  if (textureCache.has(key)) return textureCache.get(key);
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const rng = seededRand(40404);

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 240; i++) {
    ctx.fillStyle = rng() > 0.5 ? 'rgba(60, 28, 10, 0.16)' : 'rgba(251, 191, 36, 0.12)';
    ctx.beginPath();
    ctx.arc(rng() * 512, rng() * 512, 3 + rng() * 14, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(42, 18, 6, 0.28)';
  ctx.lineWidth = 2.5;
  for (let i = 0; i < 28; i++) {
    let px = rng() * 512;
    let py = rng() * 512;
    ctx.beginPath();
    ctx.moveTo(px, py);
    for (let s = 0; s < 4; s++) {
      px += (rng() - 0.5) * 65;
      py += (rng() - 0.5) * 65;
      ctx.lineTo(px, py);
    }
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

/**
 * Warm cream plaster + lower oak wainscoting wall texture for Golden-Hour Office (Babak 5).
 */
export function createOfficeWallTexture() {
  const key = 'venus_office_wall_v1';
  if (textureCache.has(key)) return textureCache.get(key);
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const rng = seededRand(50505);

  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(0, 0, 512, 310);
  ctx.fillStyle = '#92400e';
  ctx.fillRect(0, 310, 512, 202);
  ctx.fillStyle = '#d97706';
  ctx.fillRect(0, 304, 512, 12);

  for (let x = 0; x <= 512; x += 64) {
    ctx.strokeStyle = 'rgba(69, 26, 3, 0.30)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, 310);
    ctx.lineTo(x, 512);
    ctx.stroke();
  }
  for (let i = 0; i < 160; i++) {
    ctx.fillStyle = `rgba(180, 120, 60, ${0.03 + rng() * 0.04})`;
    ctx.fillRect(rng() * 512, rng() * 300, 5, 5);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

/**
 * Golden-hour twilight sky window texture with bright Evening Star (Venus) dot (Babak 5).
 */
export function createGoldenSunsetWindowTexture() {
  const key = 'venus_golden_window_v1';
  if (textureCache.has(key)) return textureCache.get(key);
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#1e1b4b');
  grad.addColorStop(0.35, '#4338ca');
  grad.addColorStop(0.66, '#ea580c');
  grad.addColorStop(0.88, '#fbbf24');
  grad.addColorStop(1, '#1e293b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // City / hill silhouette at bottom
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.moveTo(0, 512);
  ctx.lineTo(0, 420);
  ctx.lineTo(120, 395);
  ctx.lineTo(260, 415);
  ctx.lineTo(400, 388);
  ctx.lineTo(512, 412);
  ctx.lineTo(512, 512);
  ctx.closePath();
  ctx.fill();

  // Bright Evening Star (Venus) in upper-right twilight sky
  const starX = 355;
  const starY = 175;
  const halo = ctx.createRadialGradient(starX, starY, 2, starX, starY, 34);
  halo.addColorStop(0, 'rgba(255,255,255,1)');
  halo.addColorStop(0.35, 'rgba(254, 240, 138, 0.75)');
  halo.addColorStop(1, 'rgba(254, 240, 138, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(starX, starY, 34, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(starX - 18, starY);
  ctx.lineTo(starX + 18, starY);
  ctx.moveTo(starX, starY - 18);
  ctx.lineTo(starX, starY + 18);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}
