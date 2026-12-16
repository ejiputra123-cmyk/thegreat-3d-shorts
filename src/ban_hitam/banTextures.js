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
 * Speckled Indonesian urban asphalt road with crisp dashed white lane markers,
 * yellow shoulder line, aggregate grit, and subtle tire tracks.
 */
export function createAsphaltRoadTexture() {
  const key = 'asphalt_road_v1';
  if (textureCache.has(key)) return textureCache.get(key);
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext('2d');
  const rng = seededRand(4109);

  // Base dark asphalt
  ctx.fillStyle = '#363b44';
  ctx.fillRect(0, 0, 1024, 512);

  // Subtle tire wear bands
  ctx.fillStyle = 'rgba(20, 24, 30, 0.25)';
  ctx.fillRect(0, 110, 1024, 70);
  ctx.fillRect(0, 330, 1024, 70);

  // Aggregate mineral speckles
  for (let i = 0; i < 6500; i++) {
    const x = rng() * 1024;
    const y = rng() * 512;
    const sz = 1 + rng() * 2.5;
    const v = rng() > 0.5 ? 78 + Math.floor(rng() * 35) : 34 + Math.floor(rng() * 22);
    ctx.fillStyle = `rgba(${v}, ${v + 2}, ${v + 6}, ${0.22 + rng() * 0.22})`;
    ctx.fillRect(x, y, sz, sz);
  }

  // Fine hairline cracks
  ctx.strokeStyle = 'rgba(20, 22, 26, 0.45)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 9; i++) {
    let x = rng() * 1024;
    let y = 50 + rng() * 412;
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let s = 0; s < 5; s++) {
      x += (rng() - 0.5) * 34;
      y += (rng() - 0.5) * 26;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // Yellow shoulder lines (top & bottom edges)
  ctx.fillStyle = '#f2be35';
  ctx.fillRect(0, 26, 1024, 14);
  ctx.fillRect(0, 472, 1024, 14);

  // Crisp dashed white center divider
  ctx.fillStyle = '#f4f6f8';
  for (let x = 28; x < 1024; x += 170) {
    ctx.fillRect(x, 244, 104, 24);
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
 * Indonesian paving sidewalk concrete tiles with subtle grout & grit.
 */
export function createPavingSidewalkTexture() {
  const key = 'paving_sidewalk_v1';
  if (textureCache.has(key)) return textureCache.get(key);
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const rng = seededRand(8821);

  ctx.fillStyle = '#c9c5bc';
  ctx.fillRect(0, 0, 512, 512);

  const step = 64;
  for (let row = 0; row < 8; row++) {
    const offset = (row % 2) * 32;
    for (let col = -1; col < 9; col++) {
      const x = col * step + offset;
      const y = row * step;
      const shade = 190 + Math.floor(rng() * 24);
      ctx.fillStyle = `rgb(${shade}, ${shade - 4}, ${shade - 10})`;
      ctx.fillRect(x + 2, y + 2, step - 4, step - 4);
      ctx.strokeStyle = 'rgba(85, 80, 74, 0.45)';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(x + 1, y + 1, step - 2, step - 2);
    }
  }
  for (let i = 0; i < 1600; i++) {
    const x = rng() * 512;
    const y = rng() * 512;
    ctx.fillStyle = `rgba(90, 86, 78, ${0.12 + rng() * 0.14})`;
    ctx.fillRect(x, y, 2, 2);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 2);
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

/**
 * Iconic Indonesian yellow-and-black painted concrete curb stripes.
 */
export function createCurbStripeTexture() {
  const key = 'curb_stripe_v1';
  if (textureCache.has(key)) return textureCache.get(key);
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d');
  const rng = seededRand(2231);

  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#f0be2d' : '#262930';
    ctx.fillRect(i * 64, 0, 64, 128);
  }
  // Subtle concrete wear
  for (let i = 0; i < 900; i++) {
    ctx.fillStyle = `rgba(255,255,255,${rng() * 0.08})`;
    ctx.fillRect(rng() * 512, rng() * 128, 3, 2);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(4, 1);
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

/**
 * Warm sepia-tinted 1910 cobblestone street texture with weathered rounded stones.
 */
export function createCobblestone1910Texture() {
  const key = 'cobble_1910_v1';
  if (textureCache.has(key)) return textureCache.get(key);
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const rng = seededRand(1910);

  // Mortar dust background
  ctx.fillStyle = '#756452';
  ctx.fillRect(0, 0, 512, 512);

  const rw = 48;
  const rh = 32;
  for (let row = 0; row < 16; row++) {
    const off = (row % 2) * (rw * 0.5);
    for (let col = -1; col < 12; col++) {
      const x = col * rw + off + 3;
      const y = row * rh + 3;
      const w = rw - 6;
      const h = rh - 6;
      const r = 152 + Math.floor(rng() * 34);
      const g = 134 + Math.floor(rng() * 28);
      const b = 110 + Math.floor(rng() * 22);
      ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, 7);
      ctx.fill();
      ctx.strokeStyle = 'rgba(65, 52, 40, 0.55)';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Top highlight on stone
      ctx.fillStyle = 'rgba(255, 245, 224, 0.16)';
      ctx.fillRect(x + 4, y + 3, w - 8, 5);
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(5, 3);
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

/**
 * Vintage 1910 warm brick shopfront facade with arched upper windows.
 */
export function createVintageBrickTexture(baseHex = '#a66b52') {
  const key = `vintage_brick_${baseHex}`;
  if (textureCache.has(key)) return textureCache.get(key);
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const rng = seededRand(1914 + baseHex.charCodeAt(2));

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle brick rows
  const bh = 24;
  const bw = 56;
  for (let row = 0; row < 22; row++) {
    const off = (row % 2) * 28;
    for (let col = -1; col < 10; col++) {
      const alpha = 0.08 + rng() * 0.12;
      ctx.fillStyle = rng() > 0.5 ? `rgba(255, 232, 200, ${alpha})` : `rgba(50, 28, 18, ${alpha})`;
      ctx.fillRect(col * bw + off + 2, row * bh + 2, bw - 4, bh - 4);
    }
  }
  // Stone cornice bands
  ctx.fillStyle = '#d9c5a7';
  ctx.fillRect(0, 220, 512, 18);
  ctx.fillRect(0, 0, 512, 22);

  // Twin arched upstairs windows
  [128, 384].forEach((wx) => {
    ctx.fillStyle = '#473a32';
    ctx.beginPath();
    ctx.arc(wx, 110, 48, Math.PI, 0);
    ctx.lineTo(wx + 48, 205);
    ctx.lineTo(wx - 48, 205);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#e7cfa0';
    ctx.beginPath();
    ctx.arc(wx, 112, 38, Math.PI, 0);
    ctx.lineTo(wx + 38, 196);
    ctx.lineTo(wx - 38, 196);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#3d2d24';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(wx, 74);
    ctx.lineTo(wx, 196);
    ctx.moveTo(wx - 38, 134);
    ctx.lineTo(wx + 38, 134);
    ctx.stroke();
  });

  // Ground shop window
  ctx.fillStyle = '#3b2b22';
  ctx.fillRect(58, 276, 396, 200);
  ctx.fillStyle = '#e9d3a8';
  ctx.fillRect(74, 292, 364, 168);
  ctx.strokeStyle = '#3b2b22';
  ctx.lineWidth = 8;
  ctx.strokeRect(195, 292, 122, 168);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

/**
 * Pastel Indonesian Ruko storefront facade with upper windows & shop fascia.
 */
export function createRukoFacadeTexture(wallHex = '#f2dec2', accentHex = '#d9534f', shopName = 'TOKO') {
  const key = `ruko_${wallHex}_${accentHex}_${shopName}`;
  if (textureCache.has(key)) return textureCache.get(key);
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const rng = seededRand(505 + shopName.length * 17);

  ctx.fillStyle = wallHex;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle stucco wall texture
  for (let i = 0; i < 1200; i++) {
    ctx.fillStyle = `rgba(90, 70, 50, ${rng() * 0.06})`;
    ctx.fillRect(rng() * 512, rng() * 512, 3, 3);
  }

  // Accent cornice & trim
  ctx.fillStyle = accentHex;
  ctx.fillRect(0, 0, 512, 30);
  ctx.fillRect(0, 232, 512, 54);

  // Shop sign text on fascia
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 32px "Arial Black", "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(shopName, 256, 259);

  // Upper floor windows (2x)
  [132, 380].forEach((wx) => {
    ctx.fillStyle = '#3a4654';
    ctx.fillRect(wx - 58, 72, 116, 118);
    ctx.fillStyle = '#9dd5f3';
    ctx.fillRect(wx - 48, 82, 96, 98);
    // Specular glass streak
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath();
    ctx.moveTo(wx - 40, 165);
    ctx.lineTo(wx + 12, 82);
    ctx.lineTo(wx + 32, 82);
    ctx.lineTo(wx - 20, 165);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#3a4654';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(wx, 82);
    ctx.lineTo(wx, 180);
    ctx.stroke();
  });

  // Ground folding-gate rolling door
  ctx.fillStyle = '#cfd8e0';
  ctx.fillRect(54, 310, 404, 202);
  ctx.strokeStyle = '#7e8c99';
  ctx.lineWidth = 4;
  for (let y = 330; y < 512; y += 20) {
    ctx.beginPath();
    ctx.moveTo(54, y);
    ctx.lineTo(458, y);
    ctx.stroke();
  }
  // Glass shop door inset
  ctx.fillStyle = '#485461';
  ctx.fillRect(190, 336, 132, 176);
  ctx.fillStyle = '#b4e1f7';
  ctx.fillRect(204, 350, 104, 148);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

/**
 * Diegetic physical wood/metal sign board decal (NEVER a floating white web UI badge!).
 */
export function createDiegeticBoardTexture(line1, line2 = '', opts = {}) {
  const {
    bgTop = '#e5c690',
    bgBot = '#cca567',
    border = '#4f331c',
    text1Color = '#2b190d',
    text2Color = '#b91c1c',
    vintage = false,
  } = opts;
  const key = `board_${line1}_${line2}_${bgTop}_${vintage}`;
  if (textureCache.has(key)) return textureCache.get(key);

  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 384;
  const ctx = c.getContext('2d');
  const rng = seededRand(990 + line1.length * 13);

  const grad = ctx.createLinearGradient(0, 0, 0, 384);
  grad.addColorStop(0, bgTop);
  grad.addColorStop(1, bgBot);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 768, 384);

  // Wood plank horizontal grain
  for (let i = 0; i < 65; i++) {
    const y = rng() * 384;
    ctx.strokeStyle = `rgba(82, 48, 22, ${0.06 + rng() * 0.11})`;
    ctx.lineWidth = 2 + rng() * 4;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(256, y + (rng() - 0.5) * 14, 512, y + (rng() - 0.5) * 14, 768, y);
    ctx.stroke();
  }
  // Plank seam
  ctx.strokeStyle = 'rgba(58, 34, 15, 0.35)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 192);
  ctx.lineTo(768, 192);
  ctx.stroke();

  // Inner painted border frame
  ctx.strokeStyle = border;
  ctx.lineWidth = 18;
  ctx.strokeRect(18, 18, 732, 348);

  // Corner metal bolt heads
  [[44, 44], [724, 44], [44, 340], [724, 340]].forEach(([bx, by]) => {
    ctx.fillStyle = '#3d342d';
    ctx.beginPath();
    ctx.arc(bx, by, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8b7d70';
    ctx.beginPath();
    ctx.arc(bx - 3, by - 3, 5, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (line2) {
    ctx.fillStyle = text1Color;
    ctx.font = vintage
      ? '900 72px "Georgia", "Times New Roman", serif'
      : '900 74px "Arial Black", "Montserrat", sans-serif';
    ctx.fillText(line1, 384, 136);

    ctx.fillStyle = text2Color;
    ctx.font = vintage
      ? '900 84px "Georgia", "Times New Roman", serif'
      : '900 86px "Arial Black", "Montserrat", sans-serif';
    ctx.fillText(line2, 384, 256);
  } else {
    ctx.fillStyle = text1Color;
    ctx.font = vintage
      ? '900 154px "Georgia", "Times New Roman", serif'
      : '900 96px "Arial Black", "Montserrat", sans-serif';
    ctx.fillText(line1, 384, 196);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

/**
 * Tiny crisp license plate texture for Indonesian cars/motorbikes.
 */
export function createLicensePlateTexture(plateText = 'B 1248 WNI') {
  const key = `plate_${plateText}`;
  if (textureCache.has(key)) return textureCache.get(key);
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 96;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#181b20';
  ctx.fillRect(0, 0, 256, 96);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 6;
  ctx.strokeRect(6, 6, 244, 84);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 36px "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(plateText, 128, 48);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

/**
 * Procedural tropical rubber tree bark texture with diagonal tapping groove.
 */
export function createTreeBarkTexture(withTapGroove = false) {
  const key = `bark_${withTapGroove}`;
  if (textureCache.has(key)) return textureCache.get(key);
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const rng = seededRand(3011);

  ctx.fillStyle = '#73533a';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 140; i++) {
    const x = rng() * 512;
    ctx.strokeStyle = rng() > 0.45 ? 'rgba(42, 26, 15, 0.35)' : 'rgba(150, 120, 92, 0.28)';
    ctx.lineWidth = 3 + rng() * 6;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.bezierCurveTo(x + (rng() - 0.5) * 28, 170, x + (rng() - 0.5) * 28, 340, x + (rng() - 0.5) * 18, 512);
    ctx.stroke();
  }

  if (withTapGroove) {
    // Diagonal V-tapping incision & bright white latex trickle on front bark
    ctx.strokeStyle = '#3b2414';
    ctx.lineWidth = 18;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(145, 220);
    ctx.lineTo(295, 315);
    ctx.stroke();

    ctx.strokeStyle = '#fbfaf5';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(155, 226);
    ctx.lineTo(295, 315);
    ctx.lineTo(295, 365);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

/**
 * Rough 1910 rocky dirt road texture with scattered gravel & wagon ruts.
 */
export function createRockyDirtTexture() {
  const key = 'rocky_dirt_v1';
  if (textureCache.has(key)) return textureCache.get(key);
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const rng = seededRand(1918);

  ctx.fillStyle = '#9c7c56';
  ctx.fillRect(0, 0, 512, 512);

  // Darker wheel tracks
  ctx.fillStyle = 'rgba(85, 62, 38, 0.28)';
  ctx.fillRect(0, 120, 512, 74);
  ctx.fillRect(0, 320, 512, 74);

  for (let i = 0; i < 2400; i++) {
    const x = rng() * 512;
    const y = rng() * 512;
    const r = 1.5 + rng() * 5.5;
    const pick = rng();
    ctx.fillStyle = pick > 0.65 ? '#c4a984' : pick > 0.3 ? '#75593c' : '#574536';
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * 0.72, rng() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 2);
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

/**
 * Cracked white rubber tire texture (for Act 2B failure & Act 4B UV aging).
 */
export function createCrackedWhiteTireTexture(yellowed = false) {
  const key = `cracked_white_${yellowed}`;
  if (textureCache.has(key)) return textureCache.get(key);
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const rng = seededRand(yellowed ? 4412 : 2298);

  ctx.fillStyle = yellowed ? '#d6c8a2' : '#ebe4d3';
  ctx.fillRect(0, 0, 512, 512);

  // Dry chalky dust blotches
  for (let i = 0; i < 650; i++) {
    ctx.fillStyle = yellowed ? 'rgba(135, 112, 70, 0.14)' : 'rgba(110, 96, 80, 0.12)';
    ctx.fillRect(rng() * 512, rng() * 512, 8 + rng() * 14, 6 + rng() * 10);
  }

  // Sharp jagged dark rubber cracks!
  ctx.strokeStyle = '#241e1a';
  ctx.lineCap = 'round';
  for (let i = 0; i < 34; i++) {
    let x = rng() * 512;
    let y = rng() * 512;
    ctx.lineWidth = 3 + rng() * 5;
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let s = 0; s < 5; s++) {
      x += (rng() - 0.5) * 62;
      y += (rng() - 0.5) * 58;
      ctx.lineTo(x, y);
    }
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
 * Industrial factory weathered red-brown brick wall texture.
 */
export function createFactoryBrickTexture() {
  const key = 'factory_brick_v1';
  if (textureCache.has(key)) return textureCache.get(key);
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const rng = seededRand(7104);

  ctx.fillStyle = '#5c4b44';
  ctx.fillRect(0, 0, 512, 512);

  const bw = 64;
  const bh = 32;
  for (let r = 0; r < 16; r++) {
    const off = (r % 2) * 32;
    for (let col = -1; col < 9; col++) {
      const shade = Math.floor(rng() * 28);
      ctx.fillStyle = `rgb(${132 + shade}, ${76 + Math.floor(shade * 0.6)}, ${60 + Math.floor(shade * 0.45)})`;
      ctx.fillRect(col * bw + off + 3, r * bh + 3, bw - 6, bh - 6);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

/**
 * Clean tiled showroom / lab floor texture with subtle grid grout.
 */
export function createShowroomTileTexture(baseHex = '#d8dee6', groutHex = '#9ba6b5') {
  const key = `tile_${baseHex}_${groutHex}`;
  if (textureCache.has(key)) return textureCache.get(key);
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const rng = seededRand(6120);

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  const step = 128;
  for (let r = 0; r < 4; r++) {
    for (let col = 0; col < 4; col++) {
      ctx.fillStyle = (r + col) % 2 === 0 ? 'rgba(255,255,255,0.12)' : 'rgba(20,30,45,0.05)';
      ctx.fillRect(col * step + 3, r * step + 3, step - 6, step - 6);
      ctx.strokeStyle = groutHex;
      ctx.lineWidth = 4;
      ctx.strokeRect(col * step + 2, r * step + 2, step - 4, step - 4);
    }
  }
  for (let i = 0; i < 600; i++) {
    ctx.fillStyle = `rgba(255,255,255,${rng() * 0.08})`;
    ctx.fillRect(rng() * 512, rng() * 512, 4, 4);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(5, 4);
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

/**
 * Diegetic riveted brass/steel machine nameplate (for lab rigs: "1. TAHAN GESEKAN", "2. PENDINGIN ALAMI", "3. PELINDUNG UV").
 */
export function createBrassPlateTexture(title, opts = {}) {
  const { bg = '#d4a648', border = '#4a3210', textColor = '#1c1408', accentColor = '#b91c1c' } = opts;
  const key = `brass_${title}_${bg}`;
  if (textureCache.has(key)) return textureCache.get(key);

  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 256;
  const ctx = c.getContext('2d');
  const rng = seededRand(812 + title.length * 29);

  const grad = ctx.createLinearGradient(0, 0, 768, 256);
  grad.addColorStop(0, bg);
  grad.addColorStop(0.5, '#ebd082');
  grad.addColorStop(1, bg);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 768, 256);

  // Brushed metal horizontal streaks
  for (let i = 0; i < 80; i++) {
    ctx.strokeStyle = `rgba(255,255,255,${0.06 + rng() * 0.10})`;
    ctx.lineWidth = 2;
    const y = rng() * 256;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(768, y);
    ctx.stroke();
  }

  ctx.strokeStyle = border;
  ctx.lineWidth = 16;
  ctx.strokeRect(14, 14, 740, 228);

  // Corner steel rivets
  [[38, 38], [730, 38], [38, 218], [730, 218]].forEach(([rx, ry]) => {
    ctx.fillStyle = '#3d2c12';
    ctx.beginPath();
    ctx.arc(rx, ry, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f5e1a4';
    ctx.beginPath();
    ctx.arc(rx - 3, ry - 3, 4, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = textColor;
  ctx.font = '900 58px "Arial Black", "Montserrat", sans-serif';
  ctx.fillText(title, 384, 130);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

/**
 * Diegetic burlap sack / hanging price tag texture ("KARBON HITAM", "MAHAL!", "SINAR UV", "GETAH KARET").
 */
export function createDiegeticTagTexture(line1, line2 = '', opts = {}) {
  const { bg = '#d9bf94', border = '#5c4123', text1 = '#1f160c', text2 = '#b91c1c' } = opts;
  const key = `tag_${line1}_${line2}_${bg}`;
  if (textureCache.has(key)) return textureCache.get(key);

  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 256);
  ctx.strokeStyle = border;
  ctx.lineWidth = 14;
  ctx.strokeRect(12, 12, 488, 232);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (line2) {
    ctx.fillStyle = text1;
    ctx.font = '900 56px "Arial Black", sans-serif';
    ctx.fillText(line1, 256, 92);
    ctx.fillStyle = text2;
    ctx.font = '900 62px "Arial Black", sans-serif';
    ctx.fillText(line2, 256, 170);
  } else {
    ctx.fillStyle = text1;
    ctx.font = '900 72px "Arial Black", sans-serif';
    ctx.fillText(line1, 256, 130);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

/**
 * Analog dial face texture (green safe zone, yellow warn, red danger) for lab mechanical meters.
 */
export function createAnalogGaugeFaceTexture(label = 'DAYA TAHAN') {
  const key = `gauge_${label}`;
  if (textureCache.has(key)) return textureCache.get(key);

  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#f8f5eb';
  ctx.fillRect(0, 0, 256, 256);

  // Colored arc zones
  const cx = 128;
  const cy = 142;
  const r = 92;
  const arcs = [
    [Math.PI, Math.PI * 1.35, '#22c55e'],
    [Math.PI * 1.35, Math.PI * 1.68, '#facc15'],
    [Math.PI * 1.68, Math.PI * 2.0, '#ef4444'],
  ];
  arcs.forEach(([a0, a1, col]) => {
    ctx.strokeStyle = col;
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.arc(cx, cy, r, a0, a1);
    ctx.stroke();
  });

  // Tick marks
  ctx.strokeStyle = '#1f2937';
  ctx.lineWidth = 4;
  for (let i = 0; i <= 8; i++) {
    const a = Math.PI + (i / 8) * Math.PI;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 72, cy + Math.sin(a) * 72);
    ctx.lineTo(cx + Math.cos(a) * 104, cy + Math.sin(a) * 104);
    ctx.stroke();
  }

  ctx.fillStyle = '#1f2937';
  ctx.font = '900 22px "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, 128, 206);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}
