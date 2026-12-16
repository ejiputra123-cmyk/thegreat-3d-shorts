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
 * Stylized warm orange tabby fur texture with subtle tiger stripes & belly highlight.
 */
export function createTabbyFurTexture(baseHex = '#f59e0b', stripeHex = '#b45309') {
  const key = `kucing_fur_${baseHex}_${stripeHex}`;
  if (textureCache.has(key)) return textureCache.get(key);
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const rng = seededRand(61001);

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  // Cream belly / chest stripe along center band
  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(0, 320, 512, 192);

  // Soft curved tabby stripes
  ctx.fillStyle = stripeHex;
  for (let x = 24; x < 512; x += 68) {
    ctx.beginPath();
    ctx.ellipse(x, 145, 16, 118, 0.08, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let i = 0; i < 90; i++) {
    ctx.fillStyle = `rgba(255, 255, 255, ${0.04 + rng() * 0.05})`;
    ctx.fillRect(rng() * 512, rng() * 320, 10, 4);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

/**
 * Cozy living room pastel sage/cream wallpaper + lower wood wainscoting texture.
 */
export function createLivingRoomWallpaperTexture() {
  const key = 'kucing_lr_wall_v1';
  if (textureCache.has(key)) return textureCache.get(key);
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#fef6e4';
  ctx.fillRect(0, 0, 512, 320);

  // Subtle vertical botanical stripes
  ctx.fillStyle = 'rgba(217, 119, 6, 0.06)';
  for (let x = 0; x < 512; x += 48) {
    ctx.fillRect(x, 0, 20, 320);
  }

  // Warm wainscot molding & wood paneling lower third
  ctx.fillStyle = '#8b5a2b';
  ctx.fillRect(0, 320, 512, 192);
  ctx.fillStyle = '#d4a359';
  ctx.fillRect(0, 314, 512, 12);

  for (let x = 0; x <= 512; x += 64) {
    ctx.strokeStyle = 'rgba(54, 28, 10, 0.30)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, 326);
    ctx.lineTo(x, 512);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

/**
 * Warm oak plank floor or cabinet wood grain texture.
 */
export function createOakFloorTexture(baseHex = '#8d5b34') {
  const key = `kucing_oak_${baseHex}`;
  if (textureCache.has(key)) return textureCache.get(key);
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const rng = seededRand(62002);

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  for (let y = 0; y < 512; y += 64) {
    ctx.strokeStyle = 'rgba(38, 18, 6, 0.35)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }
  for (let i = 0; i < 65; i++) {
    ctx.strokeStyle = rng() > 0.5 ? 'rgba(255,230,190,0.08)' : 'rgba(40,18,6,0.14)';
    ctx.lineWidth = 2 + rng() * 3;
    const py = rng() * 512;
    ctx.beginPath();
    ctx.moveTo(0, py);
    ctx.bezierCurveTo(170, py + (rng() - 0.5) * 14, 340, py + (rng() - 0.5) * 14, 512, py);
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
 * Cozy woven teal-cream living room area rug texture.
 */
export function createRugTexture() {
  const key = 'kucing_rug_v1';
  if (textureCache.has(key)) return textureCache.get(key);
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const rng = seededRand(63003);

  ctx.fillStyle = '#0f766e';
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = '#fde68a';
  ctx.lineWidth = 18;
  ctx.strokeRect(24, 24, 464, 464);

  ctx.strokeStyle = '#5eead4';
  ctx.lineWidth = 6;
  ctx.strokeRect(52, 52, 408, 408);

  for (let i = 0; i < 320; i++) {
    ctx.fillStyle = rng() > 0.5 ? 'rgba(255,255,255,0.08)' : 'rgba(10,40,36,0.10)';
    ctx.fillRect(rng() * 512, rng() * 512, 6, 3);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

/**
 * High-speed physics measurement studio backdrop grid wall texture (Babak 3 & 4A).
 */
export function createScienceGridWallTexture() {
  const key = 'kucing_science_grid_v1';
  if (textureCache.has(key)) return textureCache.get(key);
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#0f172a');
  grad.addColorStop(1, '#1e293b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = 'rgba(56, 189, 248, 0.16)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i <= 512; i += 32) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.34)';
  ctx.lineWidth = 2.5;
  for (let i = 0; i <= 512; i += 128) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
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
 * Glossy etched skating rink surface texture with subtle skate arc lines & red/blue rink rings.
 */
export function createIceRinkSurfaceTexture() {
  const key = 'kucing_ice_rink_v1';
  if (textureCache.has(key)) return textureCache.get(key);
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const rng = seededRand(64004);

  const grad = ctx.createRadialGradient(256, 256, 20, 256, 256, 360);
  grad.addColorStop(0, '#f0f9ff');
  grad.addColorStop(0.6, '#bae6fd');
  grad.addColorStop(1, '#7dd3fc');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = 'rgba(37, 99, 235, 0.40)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(256, 256, 168, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(239, 68, 68, 0.45)';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(0, 256);
  ctx.lineTo(512, 256);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255,255,255,0.65)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 24; i++) {
    ctx.beginPath();
    ctx.arc(256 + (rng() - 0.5) * 40, 256 + (rng() - 0.5) * 40, 45 + rng() * 140, rng() * Math.PI, rng() * Math.PI + 1.2);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

/**
 * Diegetic Slate Chalkboard / Lab Wall Display Texture (with optional arrows / physics diagrams).
 */
export function createChalkboardTexture(line1, line2 = '', opts = {}) {
  const {
    bgHex = '#14332b',
    text1 = '#fef08a',
    text2 = '#ffffff',
    mode = 'text', // 'text' | 'updown' | 'safety' | 'scholar'
  } = opts;
  const key = `kucing_chalk_${line1}_${line2}_${bgHex}_${mode}`;
  if (textureCache.has(key)) return textureCache.get(key);

  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 384;
  const ctx = c.getContext('2d');

  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 768, 384);

  // Subtle chalk smudge vignette
  ctx.fillStyle = 'rgba(255,255,255,0.04)';
  ctx.fillRect(28, 28, 712, 328);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (mode === 'updown') {
    ctx.fillStyle = '#38bdf8';
    ctx.font = '900 74px "Arial Black", sans-serif';
    ctx.fillText('▲ ATAS', 384, 124, 680);
    ctx.fillStyle = '#f97316';
    ctx.fillText('▼ BAWAH', 384, 260, 680);
  } else if (mode === 'safety') {
    // Cute cat silhouette + big red prohibited X/cross + JANGAN DICOBA!
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(170, 198, 64, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(116, 154); ctx.lineTo(132, 92); ctx.lineTo(166, 140);
    ctx.moveTo(224, 154); ctx.lineTo(208, 92); ctx.lineTo(174, 140);
    ctx.fill();

    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.arc(170, 192, 86, 0, Math.PI * 2);
    ctx.moveTo(108, 130); ctx.lineTo(232, 254);
    ctx.stroke();

    ctx.fillStyle = '#fecaca';
    ctx.font = '900 66px "Arial Black", sans-serif';
    ctx.fillText(line1 || 'JANGAN', 490, 142, 430);
    ctx.fillStyle = '#ef4444';
    ctx.fillText(line2 || 'DICOBA!', 490, 240, 430);
  } else if (mode === 'scholar') {
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.arc(165, 195, 58, 0.4, Math.PI * 1.65);
    ctx.stroke();
    ctx.strokeStyle = '#f97316';
    ctx.beginPath();
    ctx.arc(603, 195, 58, 0.4 + Math.PI, Math.PI * 1.65 + Math.PI);
    ctx.stroke();

    ctx.fillStyle = '#fef08a';
    ctx.font = '900 56px "Arial Black", sans-serif';
    ctx.fillText('FISIKAWAN', 384, 150, 380);
    ctx.fillStyle = '#ffffff';
    ctx.fillText('MUNGIL!', 384, 232, 380);
  } else if (line2) {
    ctx.fillStyle = text1;
    ctx.font = '900 64px "Arial Black", sans-serif';
    ctx.fillText(line1, 384, 142, 680);
    ctx.fillStyle = text2;
    ctx.font = '900 64px "Arial Black", sans-serif';
    ctx.fillText(line2, 384, 246, 680);
  } else {
    ctx.fillStyle = text1;
    ctx.font = '900 72px "Arial Black", sans-serif';
    ctx.fillText(line1, 384, 192, 680);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

/**
 * Crisp high-contrast diegetic brass/enamel sign plaque texture.
 */
export function createDiegeticPlaqueTexture(line1, line2 = '', opts = {}) {
  const {
    bgTop = '#fefce8',
    bgBot = '#fde68a',
    border = '#854d0e',
    text1 = '#713f12',
    text2 = '#dc2626',
  } = opts;
  const key = `kucing_plaque_${line1}_${line2}_${bgTop}_${border}_${text1}_${text2}`;
  if (textureCache.has(key)) return textureCache.get(key);

  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 288;
  const ctx = c.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 0, 288);
  grad.addColorStop(0, bgTop);
  grad.addColorStop(1, bgBot);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 768, 288);

  ctx.strokeStyle = border;
  ctx.lineWidth = 14;
  ctx.strokeRect(16, 16, 736, 256);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (line2) {
    ctx.fillStyle = text1;
    ctx.font = '900 54px "Arial Black", "Montserrat", sans-serif';
    ctx.fillText(line1, 384, 102, 670);
    ctx.fillStyle = text2;
    ctx.font = '900 54px "Arial Black", "Montserrat", sans-serif';
    ctx.fillText(line2, 384, 192, 670);
  } else {
    ctx.fillStyle = text1;
    ctx.font = '900 66px "Arial Black", "Montserrat", sans-serif';
    ctx.fillText(line1, 384, 146, 670);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}
