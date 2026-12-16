import * as THREE from 'three';

const texCache = new Map();

function seededRand(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function finalizeTex(canvas, { repeatX = 1, repeatY = 1 } = {}) {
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
 * Stylized urban asphalt road texture with fine aggregate speckles and hairline cracks.
 */
export function createAsphaltTexture(repeatX = 2, repeatY = 6) {
  const key = `setir_asphalt_${repeatX}_${repeatY}`;
  if (texCache.has(key)) return texCache.get(key);
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const rng = seededRand(13001);

  ctx.fillStyle = '#363c46';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle asphalt grain
  for (let i = 0; i < 3200; i++) {
    const v = 42 + Math.floor(rng() * 34);
    ctx.fillStyle = `rgba(${v},${v + 2},${v + 6},0.35)`;
    ctx.fillRect(rng() * 512, rng() * 512, 2 + rng() * 2, 2 + rng() * 2);
  }

  // Hairline tar cracks
  ctx.strokeStyle = 'rgba(20, 22, 28, 0.42)';
  ctx.lineWidth = 2;
  for (let k = 0; k < 6; k++) {
    let x = rng() * 512;
    let y = rng() * 512;
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let s = 0; s < 5; s++) {
      x += (rng() - 0.5) * 70;
      y += (rng() - 0.5) * 70;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // Subtle tire wear tracks
  ctx.fillStyle = 'rgba(22, 25, 32, 0.14)';
  ctx.fillRect(92, 0, 44, 512);
  ctx.fillRect(190, 0, 44, 512);
  ctx.fillRect(280, 0, 44, 512);
  ctx.fillRect(378, 0, 44, 512);

  const tex = finalizeTex(c, { repeatX, repeatY });
  texCache.set(key, tex);
  return tex;
}

/**
 * Concrete sidewalk slabs with mortar joints and tactile grain.
 */
export function createSidewalkTexture(repeatX = 2, repeatY = 5) {
  const key = `setir_sidewalk_${repeatX}_${repeatY}`;
  if (texCache.has(key)) return texCache.get(key);
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const rng = seededRand(13002);

  ctx.fillStyle = '#c8c2b6';
  ctx.fillRect(0, 0, 512, 512);

  const step = 128;
  for (let y = 0; y < 4; y++) {
    for (let x = 0; x < 4; x++) {
      const shade = 200 + Math.floor((rng() - 0.5) * 14);
      ctx.fillStyle = `rgb(${shade},${shade - 5},${shade - 13})`;
      ctx.fillRect(x * step + 3, y * step + 3, step - 6, step - 6);
    }
  }
  ctx.strokeStyle = 'rgba(92, 86, 76, 0.45)';
  ctx.lineWidth = 4;
  for (let i = 0; i <= 512; i += step) {
    ctx.beginPath();
    ctx.moveTo(i, 0); ctx.lineTo(i, 512);
    ctx.moveTo(0, i); ctx.lineTo(512, i);
    ctx.stroke();
  }
  for (let i = 0; i < 900; i++) {
    ctx.fillStyle = rng() > 0.5 ? 'rgba(255,255,255,0.12)' : 'rgba(65,60,52,0.10)';
    ctx.fillRect(rng() * 512, rng() * 512, 3, 3);
  }

  const tex = finalizeTex(c, { repeatX, repeatY });
  texCache.set(key, tex);
  return tex;
}

/**
 * Ancient medieval cobblestone road texture (Babak 2).
 */
export function createCobblestoneTexture(repeatX = 2, repeatY = 5) {
  const key = `setir_cobble_${repeatX}_${repeatY}`;
  if (texCache.has(key)) return texCache.get(key);
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const rng = seededRand(13003);

  ctx.fillStyle = '#6c5f4c';
  ctx.fillRect(0, 0, 512, 512);

  const rows = 8;
  const cols = 6;
  const rh = 512 / rows;
  const cw = 512 / cols;
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (cw * 0.5);
    for (let col = -1; col <= cols; col++) {
      const x = col * cw + off + 4;
      const y = r * rh + 4;
      const w = cw - 8;
      const h = rh - 8;
      const tone = 135 + Math.floor((rng() - 0.5) * 32);
      ctx.fillStyle = `rgb(${tone},${tone - 7},${tone - 18})`;
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, 14);
      ctx.fill();
      ctx.strokeStyle = 'rgba(48, 40, 30, 0.55)';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,248,232,0.14)';
      ctx.beginPath();
      ctx.roundRect(x + 6, y + 5, w - 16, h * 0.34, 8);
      ctx.fill();
    }
  }
  for (let i = 0; i < 600; i++) {
    ctx.fillStyle = 'rgba(72, 62, 46, 0.12)';
    ctx.fillRect(rng() * 512, rng() * 512, 3, 3);
  }

  const tex = finalizeTex(c, { repeatX, repeatY });
  texCache.set(key, tex);
  return tex;
}

/**
 * 18th-century dirt/gravel country road with wagon wheel ruts (Babak 3).
 */
export function createDirtRoadTexture(repeatX = 2, repeatY = 4) {
  const key = `setir_dirt_${repeatX}_${repeatY}`;
  if (texCache.has(key)) return texCache.get(key);
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const rng = seededRand(13004);

  ctx.fillStyle = '#a4835b';
  ctx.fillRect(0, 0, 512, 512);

  // Darker wheel tracks
  ctx.fillStyle = 'rgba(110, 82, 52, 0.36)';
  ctx.fillRect(88, 0, 48, 512);
  ctx.fillRect(216, 0, 48, 512);
  ctx.fillRect(310, 0, 48, 512);
  ctx.fillRect(424, 0, 48, 512);

  // Pebbles & earth speckles
  for (let i = 0; i < 1600; i++) {
    const shade = rng() > 0.5 ? 'rgba(78, 58, 36, 0.25)' : 'rgba(218, 194, 156, 0.24)';
    ctx.fillStyle = shade;
    const s = 2 + rng() * 5;
    ctx.beginPath();
    ctx.arc(rng() * 512, rng() * 512, s * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = finalizeTex(c, { repeatX, repeatY });
  texCache.set(key, tex);
  return tex;
}

/**
 * Lush stylized grass ground texture with subtle blades and color patches.
 */
export function createGrassTexture(baseHex = '#5f9a45', repeatX = 4, repeatY = 4) {
  const key = `setir_grass_${baseHex}_${repeatX}_${repeatY}`;
  if (texCache.has(key)) return texCache.get(key);
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const rng = seededRand(13005);

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 40; i++) {
    ctx.fillStyle = rng() > 0.5 ? 'rgba(130, 186, 78, 0.18)' : 'rgba(46, 86, 36, 0.16)';
    ctx.beginPath();
    ctx.arc(rng() * 512, rng() * 512, 24 + rng() * 56, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.lineWidth = 2.5;
  for (let i = 0; i < 420; i++) {
    const x = rng() * 512;
    const y = rng() * 512;
    ctx.strokeStyle = rng() > 0.5 ? 'rgba(155, 212, 92, 0.35)' : 'rgba(38, 72, 28, 0.28)';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (rng() - 0.5) * 8, y - 8 - rng() * 10);
    ctx.stroke();
  }

  const tex = finalizeTex(c, { repeatX, repeatY });
  texCache.set(key, tex);
  return tex;
}

/**
 * Warm red-brown brick facade texture for US/European buildings.
 */
export function createBrickFacadeTexture(baseHex = '#b45a46', repeatX = 2, repeatY = 3) {
  const key = `setir_brick_${baseHex}_${repeatX}_${repeatY}`;
  if (texCache.has(key)) return texCache.get(key);
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const rng = seededRand(13006);

  ctx.fillStyle = '#d6cab8';
  ctx.fillRect(0, 0, 512, 512);

  const rows = 12;
  const cols = 6;
  const rh = 512 / rows;
  const cw = 512 / cols;
  const baseCol = new THREE.Color(baseHex);
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (cw * 0.5);
    for (let col = -1; col <= cols; col++) {
      const jitter = (rng() - 0.5) * 0.08;
      const cr = Math.min(255, Math.max(0, Math.round((baseCol.r + jitter) * 255)));
      const cg = Math.min(255, Math.max(0, Math.round((baseCol.g + jitter * 0.7) * 255)));
      const cb = Math.min(255, Math.max(0, Math.round((baseCol.b + jitter * 0.5) * 255)));
      ctx.fillStyle = `rgb(${cr},${cg},${cb})`;
      ctx.fillRect(col * cw + off + 3, r * rh + 3, cw - 6, rh - 6);
    }
  }

  const tex = finalizeTex(c, { repeatX, repeatY });
  texCache.set(key, tex);
  return tex;
}

/**
 * Subtle warm stucco / plaster facade texture (Indonesian ruko, colonial architecture, rooms).
 */
export function createPlasterTexture(baseHex = '#efe6d5', repeatX = 2, repeatY = 2) {
  const key = `setir_plaster_${baseHex}_${repeatX}_${repeatY}`;
  if (texCache.has(key)) return texCache.get(key);
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const rng = seededRand(13007);

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 900; i++) {
    ctx.fillStyle = rng() > 0.5 ? 'rgba(255,255,255,0.08)' : 'rgba(90, 74, 56, 0.07)';
    ctx.fillRect(rng() * 512, rng() * 512, 4 + rng() * 8, 4 + rng() * 8);
  }
  for (let i = 0; i < 35; i++) {
    ctx.fillStyle = 'rgba(110, 90, 68, 0.05)';
    ctx.beginPath();
    ctx.arc(rng() * 512, rng() * 512, 18 + rng() * 44, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = finalizeTex(c, { repeatX, repeatY });
  texCache.set(key, tex);
  return tex;
}

/**
 * Hand-crafted wood plank grain texture (Conestoga wagon, Napoleon map table, signposts).
 */
export function createWoodPlankTexture(baseHex = '#8d5b34', repeatX = 1, repeatY = 1) {
  const key = `setir_wood_${baseHex}_${repeatX}_${repeatY}`;
  if (texCache.has(key)) return texCache.get(key);
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const rng = seededRand(13008);

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = 'rgba(38, 18, 6, 0.34)';
  ctx.lineWidth = 4;
  for (let y = 0; y < 512; y += 85) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }
  for (let i = 0; i < 80; i++) {
    ctx.strokeStyle = rng() > 0.45 ? 'rgba(46, 22, 8, 0.16)' : 'rgba(255, 234, 198, 0.10)';
    ctx.lineWidth = 1.5 + rng() * 3;
    const py = rng() * 512;
    ctx.beginPath();
    ctx.moveTo(0, py);
    ctx.bezierCurveTo(170, py + (rng() - 0.5) * 18, 340, py + (rng() - 0.5) * 18, 512, py + (rng() - 0.5) * 8);
    ctx.stroke();
  }

  const tex = finalizeTex(c, { repeatX, repeatY });
  texCache.set(key, tex);
  return tex;
}

/**
 * Stylized Diegetic 3D Signboard Face Texture (high-res crisp text on weathered metal/wood plate).
 */
export function createDiegeticSignTexture(title, options = {}) {
  const {
    subtitle = '',
    bgColor = '#1e5aa8',
    borderColor = '#ffffff',
    textColor = '#ffffff',
    subColor = '#fde047',
    woodStyle = false,
    width = 640,
    height = 256,
  } = options;

  const key = `setir_sign_${title}_${subtitle}_${bgColor}_${woodStyle}`;
  if (texCache.has(key)) return texCache.get(key);

  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  const ctx = c.getContext('2d');
  const rng = seededRand(title.length * 913 + 77);

  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, width, height);

  if (woodStyle) {
    for (let i = 0; i < 42; i++) {
      ctx.strokeStyle = rng() > 0.5 ? 'rgba(45, 22, 6, 0.14)' : 'rgba(255, 232, 190, 0.10)';
      ctx.lineWidth = 2 + rng() * 3;
      const y = rng() * height;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y + (rng() - 0.5) * 8);
      ctx.stroke();
    }
  } else {
    // Subtle brushed enamel sheen
    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, 'rgba(255,255,255,0.12)');
    grad.addColorStop(0.5, 'rgba(255,255,255,0.0)');
    grad.addColorStop(1, 'rgba(0,0,0,0.12)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
  }

  // Crisp inset border
  ctx.lineWidth = 14;
  ctx.strokeStyle = borderColor;
  ctx.strokeRect(16, 16, width - 32, height - 32);

  // Corner rivets
  ctx.fillStyle = borderColor;
  [[38, 38], [width - 38, 38], [38, height - 38], [width - 38, height - 38]].forEach(([rx, ry]) => {
    ctx.beginPath();
    ctx.arc(rx, ry, 7, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = textColor;

  if (subtitle) {
    ctx.font = '900 72px "Arial Black", "Segoe UI Black", sans-serif';
    ctx.fillText(title, width / 2, height * 0.40, width - 96);
    ctx.fillStyle = subColor;
    ctx.font = '900 44px "Arial Black", "Segoe UI Black", sans-serif';
    ctx.fillText(subtitle, width / 2, height * 0.74, width - 96);
  } else {
    ctx.font = '900 78px "Arial Black", "Segoe UI Black", sans-serif';
    ctx.fillText(title, width / 2, height * 0.52, width - 88);
  }

  const tex = finalizeTex(c);
  texCache.set(key, tex);
  return tex;
}

/**
 * Character Clothing CanvasTextures (NO plain solid-color torsos! Style Bible §2 & §8).
 */
export function createClothingTexture(archetype = 'traveler', accentHex = '#2a9d8f') {
  const key = `setir_cloth_${archetype}_${accentHex}`;
  if (texCache.has(key)) return texCache.get(key);
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  if (archetype === 'knight') {
    // Burnished steel breastplate + leather belt + royal blue tabard cross
    ctx.fillStyle = '#9aa7b8';
    ctx.fillRect(0, 0, 512, 512);
    // Steel plate seams
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 6;
    ctx.strokeRect(18, 80, 476, 300);
    // Center royal tabard stripe
    ctx.fillStyle = accentHex;
    ctx.fillRect(212, 70, 88, 390);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(212, 70, 10, 390);
    ctx.fillRect(290, 70, 10, 390);
    // Leather sword belt + brass buckle
    ctx.fillStyle = '#5c381f';
    ctx.fillRect(0, 336, 512, 52);
    ctx.fillStyle = '#e5b84b';
    ctx.fillRect(226, 332, 60, 60);
    ctx.fillStyle = '#5c381f';
    ctx.fillRect(240, 346, 32, 32);
    // Rivets
    ctx.fillStyle = '#cbd5e1';
    for (let x = 44; x < 480; x += 64) {
      ctx.beginPath(); ctx.arc(x, 110, 7, 0, Math.PI * 2); ctx.fill();
    }
  } else if (archetype === 'coachman') {
    // 18th-century cream linen shirt + rugged brown leather vest + brass buttons
    ctx.fillStyle = '#ede3cf';
    ctx.fillRect(0, 0, 512, 512);
    // Brown vest body
    ctx.fillStyle = '#6f472b';
    ctx.fillRect(0, 118, 512, 260);
    // Shirt collar V-opening at front (u ~ 0.5)
    ctx.fillStyle = '#f6efe0';
    ctx.beginPath();
    ctx.moveTo(212, 100);
    ctx.lineTo(300, 100);
    ctx.lineTo(256, 205);
    ctx.closePath();
    ctx.fill();
    // Red neck kerchief
    ctx.fillStyle = '#b91c1c';
    ctx.beginPath();
    ctx.moveTo(222, 108);
    ctx.lineTo(290, 108);
    ctx.lineTo(256, 178);
    ctx.closePath();
    ctx.fill();
    // Brass buttons
    ctx.fillStyle = '#eab308';
    [220, 268, 316].forEach((by) => {
      ctx.beginPath(); ctx.arc(256, by, 10, 0, Math.PI * 2); ctx.fill();
    });
    // Heavy belt
    ctx.fillStyle = '#3b2414';
    ctx.fillRect(0, 355, 512, 48);
  } else if (archetype === 'napoleon') {
    // Iconic dark navy military coat + crisp white waistcoat front + gold buttons + red sash!
    ctx.fillStyle = '#1b2c4e';
    ctx.fillRect(0, 0, 512, 512);
    // White front plastron
    ctx.fillStyle = '#f8f5ec';
    ctx.fillRect(204, 110, 104, 280);
    // Gold lapels & crimson trim
    ctx.fillStyle = '#b91c1c';
    ctx.fillRect(184, 110, 22, 260);
    ctx.fillRect(306, 110, 22, 260);
    // Diagonal red Grand Eagle sash
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 28;
    ctx.beginPath();
    ctx.moveTo(190, 130);
    ctx.lineTo(322, 340);
    ctx.stroke();
    // Gold buttons double row
    ctx.fillStyle = '#facc15';
    [155, 205, 255, 305].forEach((by) => {
      ctx.beginPath(); ctx.arc(195, by, 9, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(317, by, 9, 0, Math.PI * 2); ctx.fill();
    });
    // Gold collar band & sash belt
    ctx.fillStyle = '#eab308';
    ctx.fillRect(0, 86, 512, 28);
    ctx.fillRect(0, 368, 512, 34);
  } else {
    // Casual traveler jacket (open over crisp cream inner tee + zipper + pocket + backpack straps!)
    ctx.fillStyle = accentHex;
    ctx.fillRect(0, 0, 512, 512);
    // Inner cream t-shirt center strip
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(216, 100, 80, 290);
    // Jacket zipper edges
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(210, 100, 8, 290);
    ctx.fillRect(294, 100, 8, 290);
    // Backpack straps on shoulders
    if (archetype === 'traveler') {
      ctx.fillStyle = '#b45309';
      ctx.fillRect(154, 92, 26, 265);
      ctx.fillRect(332, 92, 26, 265);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(156, 220, 22, 16);
      ctx.fillRect(334, 220, 22, 16);
    }
    // Pocket & belt
    ctx.strokeStyle = 'rgba(15,23,42,0.45)';
    ctx.lineWidth = 5;
    ctx.strokeRect(328, 250, 56, 52);
    ctx.fillStyle = '#1f2937';
    ctx.fillRect(0, 370, 512, 42);
  }

  const tex = finalizeTex(c);
  texCache.set(key, tex);
  return tex;
}

/**
 * Globe split-world texture highlighting left-hand (green/gold) vs right-hand (blue/coral) regions!
 */
export function createWorldGlobeTexture() {
  const key = 'setir_globe_v1';
  if (texCache.has(key)) return texCache.get(key);
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');

  // Deep ocean blue
  ctx.fillStyle = '#2563eb';
  ctx.fillRect(0, 0, 512, 256);

  // Subtle lat/lon grid
  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.lineWidth = 2;
  for (let x = 0; x < 512; x += 64) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 256); ctx.stroke();
  }
  for (let y = 0; y < 256; y += 42) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(512, y); ctx.stroke();
  }

  // Right-hand driving continents (warm coral-orange: Americas, Mainland Europe, Russia)
  ctx.fillStyle = '#f97316';
  // North/South America
  ctx.beginPath(); ctx.ellipse(115, 92, 42, 34, -0.3, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(148, 168, 26, 40, 0.2, 0, Math.PI * 2); ctx.fill();
  // Continental Europe + Asia
  ctx.beginPath(); ctx.ellipse(295, 86, 56, 28, -0.1, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(278, 152, 32, 38, 0.1, 0, Math.PI * 2); ctx.fill();

  // Left-hand driving nations (bright emerald-gold: UK, India, Indonesia, Japan, Australia)
  ctx.fillStyle = '#22c55e';
  ctx.strokeStyle = '#fde047';
  ctx.lineWidth = 3;
  // UK
  ctx.beginPath(); ctx.ellipse(244, 72, 10, 14, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  // Indonesia archipelago
  ctx.beginPath(); ctx.ellipse(386, 152, 30, 10, 0.15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  // Japan
  ctx.beginPath(); ctx.ellipse(428, 96, 10, 18, 0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  // Australia
  ctx.beginPath(); ctx.ellipse(404, 194, 28, 20, -0.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  const tex = finalizeTex(c);
  texCache.set(key, tex);
  return tex;
}

/**
 * Vintage 19th-Century European Strategic Map Base Texture for Napoleon's 3D Relief Table (Babak 4).
 */
export function createEuropeMapTexture() {
  const key = 'setir_europe_map_v1';
  if (texCache.has(key)) return texCache.get(key);
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 768;
  const ctx = c.getContext('2d');

  // Sea parchment teal-blue
  ctx.fillStyle = '#3b6e8c';
  ctx.fillRect(0, 0, 1024, 768);

  // Subtle compass rose lines
  ctx.strokeStyle = 'rgba(255, 240, 200, 0.16)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(150, 590);
    ctx.lineTo(150 + Math.cos(a) * 900, 590 + Math.sin(a) * 900);
    ctx.stroke();
  }

  // Mainland Europe landmass
  ctx.fillStyle = '#e7d5ad';
  ctx.strokeStyle = '#5c4327';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(190, 620); // Iberia
  ctx.lineTo(220, 470); // West France
  ctx.lineTo(310, 390); // Normandy
  ctx.lineTo(445, 315); // Belgium / Netherlands coast!
  ctx.lineTo(545, 255); // North Germany
  ctx.lineTo(740, 210); // Poland / East Europe
  ctx.lineTo(900, 290);
  ctx.lineTo(860, 620);
  ctx.lineTo(640, 650);
  ctx.lineTo(520, 575); // Italy
  ctx.lineTo(430, 585); // South France
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Great Britain island (top-left, staying green/left!)
  ctx.fillStyle = '#b9d4a6';
  ctx.beginPath();
  ctx.ellipse(275, 245, 48, 76, -0.18, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Country regions tint: France (royal blue tint), Netherlands (orange highlight!)
  ctx.fillStyle = 'rgba(59, 130, 246, 0.24)';
  ctx.beginPath();
  ctx.ellipse(365, 475, 115, 86, -0.15, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(249, 115, 22, 0.42)';
  ctx.beginPath();
  ctx.ellipse(472, 338, 56, 42, -0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c2410c';
  ctx.lineWidth = 5;
  ctx.stroke();

  // Crisp map region labels
  ctx.fillStyle = '#291d11';
  ctx.textAlign = 'center';
  ctx.font = '900 36px "Georgia", serif';
  ctx.fillText('PRANCIS', 355, 495);
  ctx.fillStyle = '#9a3412';
  ctx.font = '900 34px "Arial Black", sans-serif';
  ctx.fillText('BELANDA', 480, 344);
  ctx.fillStyle = '#3f2e1d';
  ctx.font = '800 30px "Georgia", serif';
  ctx.fillText('EROPA TENGAH', 690, 415);

  // Decorative brass-ink border
  ctx.strokeStyle = '#3d2a16';
  ctx.lineWidth = 14;
  ctx.strokeRect(18, 18, 988, 732);

  const tex = finalizeTex(c);
  texCache.set(key, tex);
  return tex;
}
