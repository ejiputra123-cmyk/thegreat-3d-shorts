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
 * Warm cream ceramic subway wall tiles with subtle grout & glaze variation (Babak 1 Laundry).
 */
export function createLaundryWallTileTexture() {
  const key = 'uang_laundry_wall_v1';
  if (textureCache.has(key)) return textureCache.get(key);
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const rng = seededRand(81001);

  ctx.fillStyle = '#d4c8b8';
  ctx.fillRect(0, 0, 512, 512);

  const cols = 4;
  const rows = 8;
  const tw = 512 / cols;
  const th = 512 / rows;

  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (tw * 0.5);
    for (let col = -1; col <= cols; col++) {
      const x = col * tw + offset;
      const y = r * th;
      const shade = 242 + Math.floor((rng() - 0.5) * 10);
      const warm = 235 + Math.floor((rng() - 0.5) * 10);
      const blue = 220 + Math.floor((rng() - 0.5) * 10);
      ctx.fillStyle = `rgb(${shade},${warm},${blue})`;
      ctx.fillRect(x + 3, y + 3, tw - 6, th - 6);
      // Soft top sheen highlight on glazed tile
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.fillRect(x + 6, y + 5, tw - 12, 8);
    }
  }

  // Subtle decorative sage-teal accent tile band along middle height
  ctx.fillStyle = '#3d8b8c';
  ctx.fillRect(0, 254, 512, 16);
  ctx.fillStyle = '#296566';
  ctx.fillRect(0, 268, 512, 4);

  const tex = finalizeTex(c, { repeatX: 2.5, repeatY: 1.6 });
  textureCache.set(key, tex);
  return tex;
}

/**
 * Warm speckled ceramic laundry floor tile texture (Babak 1).
 */
export function createLaundryFloorTileTexture() {
  const key = 'uang_laundry_floor_v1';
  if (textureCache.has(key)) return textureCache.get(key);
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const rng = seededRand(81002);

  ctx.fillStyle = '#b9a894';
  ctx.fillRect(0, 0, 512, 512);

  const step = 128;
  for (let y = 0; y < 4; y++) {
    for (let x = 0; x < 4; x++) {
      const alt = (x + y) % 2 === 0;
      ctx.fillStyle = alt ? '#e8dfd1' : '#dcd0be';
      ctx.fillRect(x * step + 3, y * step + 3, step - 6, step - 6);
    }
  }

  // Subtle stoneware speckles
  for (let i = 0; i < 420; i++) {
    ctx.fillStyle = rng() > 0.5 ? 'rgba(92,72,54,0.08)' : 'rgba(255,255,255,0.12)';
    ctx.fillRect(rng() * 512, rng() * 512, 3, 3);
  }

  const tex = finalizeTex(c, { repeatX: 3.5, repeatY: 3.5 });
  textureCache.set(key, tex);
  return tex;
}

/**
 * Woven bath/laundry mat texture (Babak 1).
 */
export function createBathMatTexture() {
  const key = 'uang_bath_mat_v1';
  if (textureCache.has(key)) return textureCache.get(key);
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 320;
  const ctx = c.getContext('2d');
  const rng = seededRand(81003);

  ctx.fillStyle = '#2d7a7f';
  ctx.fillRect(0, 0, 512, 320);

  ctx.strokeStyle = '#f4e3c1';
  ctx.lineWidth = 14;
  ctx.strokeRect(20, 20, 472, 280);

  for (let y = 38; y < 282; y += 16) {
    ctx.fillStyle = y % 32 === 0 ? 'rgba(255,255,255,0.09)' : 'rgba(10,35,38,0.12)';
    ctx.fillRect(34, y, 444, 6);
  }
  for (let i = 0; i < 240; i++) {
    ctx.fillStyle = rng() > 0.5 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)';
    ctx.fillRect(rng() * 512, rng() * 320, 4, 4);
  }

  const tex = finalizeTex(c);
  textureCache.set(key, tex);
  return tex;
}

/**
 * Rich procedural wood grain texture (tables, shelves, cafe, studio).
 */
export function createWoodGrainTexture(baseHex = '#9c6638', darkHex = '#6e421f', repeatX = 1, repeatY = 1) {
  const key = `uang_wood_${baseHex}_${darkHex}_${repeatX}_${repeatY}`;
  if (textureCache.has(key)) return textureCache.get(key);
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const rng = seededRand(82001);

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle plank seams
  ctx.strokeStyle = 'rgba(42, 20, 8, 0.28)';
  ctx.lineWidth = 3;
  for (let y = 0; y < 512; y += 85) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }

  // Organic wood grain waves
  for (let i = 0; i < 75; i++) {
    ctx.strokeStyle = rng() > 0.45 ? 'rgba(54, 24, 8, 0.14)' : 'rgba(255, 234, 198, 0.09)';
    ctx.lineWidth = 1.5 + rng() * 3;
    const py = rng() * 512;
    ctx.beginPath();
    ctx.moveTo(0, py);
    ctx.bezierCurveTo(
      170,
      py + (rng() - 0.5) * 18,
      340,
      py + (rng() - 0.5) * 18,
      512,
      py + (rng() - 0.5) * 8
    );
    ctx.stroke();
  }

  // Subtle dark border tint
  ctx.fillStyle = darkHex;
  ctx.globalAlpha = 0.06;
  ctx.fillRect(0, 0, 512, 512);
  ctx.globalAlpha = 1;

  const tex = finalizeTex(c, { repeatX, repeatY });
  textureCache.set(key, tex);
  return tex;
}

/**
 * Woven rattan basket texture (Babak 1 Laundry basket).
 */
export function createWickerTexture() {
  const key = 'uang_wicker_v1';
  if (textureCache.has(key)) return textureCache.get(key);
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#c49052';
  ctx.fillRect(0, 0, 256, 256);

  const cell = 16;
  for (let y = 0; y < 256; y += cell) {
    for (let x = 0; x < 256; x += cell) {
      const horiz = ((x / cell) + (y / cell)) % 2 === 0;
      ctx.fillStyle = horiz ? '#d9a86c' : '#a8763e';
      ctx.fillRect(x + 1, y + 1, cell - 2, cell - 2);
      ctx.strokeStyle = '#6f4a20';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x + 1, y + 1, cell - 2, cell - 2);
    }
  }

  const tex = finalizeTex(c, { repeatX: 2, repeatY: 1.5 });
  textureCache.set(key, tex);
  return tex;
}

/**
 * Stylized Indonesian Rupiah Banknote CanvasTexture (high-res crisp stylized cartoon banknote).
 * Vibrant crimson-coral palette with stylized watermark zone, security thread line,
 * guilloche curves, and clean stylized "Rp 100" emblem (no real counterfeit detail).
 */
export function createRupiahNoteTexture({ showWatermarkGlow = false } = {}) {
  const key = `uang_rupiah_${showWatermarkGlow ? 'wm' : 'std'}`;
  if (textureCache.has(key)) return textureCache.get(key);
  const w = 768;
  const h = 384;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  const rng = seededRand(83001);

  // Soft cotton-paper warm base with coral-red stylized banknote gradient
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, '#f9d7d4');
  grad.addColorStop(0.45, '#e87874');
  grad.addColorStop(1, '#d9535c');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Cotton fiber micro-texture flecks
  for (let i = 0; i < 420; i++) {
    ctx.fillStyle = rng() > 0.5 ? 'rgba(255,255,255,0.12)' : 'rgba(130,30,40,0.08)';
    ctx.fillRect(rng() * w, rng() * h, 6, 2);
  }

  // Ornate border frame
  ctx.strokeStyle = '#8b1e2d';
  ctx.lineWidth = 12;
  ctx.strokeRect(18, 18, w - 36, h - 36);
  ctx.strokeStyle = '#fff3ed';
  ctx.lineWidth = 4;
  ctx.strokeRect(30, 30, w - 60, h - 60);

  // Stylized guilloche sine waves in center
  ctx.strokeStyle = 'rgba(255, 240, 235, 0.35)';
  ctx.lineWidth = 3;
  for (let k = 0; k < 5; k++) {
    ctx.beginPath();
    for (let x = 40; x <= w - 40; x += 12) {
      const y = h * 0.52 + Math.sin(x * 0.032 + k * 0.65) * (36 + k * 8);
      if (x === 40) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // Watermark oval window (left side)
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(178, h * 0.52, 92, 118, 0, 0, Math.PI * 2);
  ctx.fillStyle = showWatermarkGlow ? '#fef3c7' : '#fce8e4';
  ctx.fill();
  ctx.lineWidth = showWatermarkGlow ? 7 : 4;
  ctx.strokeStyle = showWatermarkGlow ? '#d97706' : 'rgba(139,30,45,0.28)';
  ctx.stroke();

  // Stylized watermark silhouette (classic portrait crest clearly visible when backlit!)
  ctx.fillStyle = showWatermarkGlow ? 'rgba(120, 62, 14, 0.82)' : 'rgba(185, 110, 110, 0.24)';
  ctx.beginPath();
  ctx.arc(178, h * 0.42, 36, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(178, h * 0.67, 54, 34, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  if (showWatermarkGlow) {
    // Inner fiber-density watermark halo rings
    ctx.strokeStyle = 'rgba(146, 78, 18, 0.55)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(178, h * 0.52, 74, 98, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  // Embedded metallic security thread vertical woven strip
  for (let y = 32; y < h - 32; y += 34) {
    ctx.fillStyle = '#d4af37';
    ctx.fillRect(360, y, 16, 22);
    ctx.fillStyle = '#fff5b8';
    ctx.fillRect(363, y + 3, 5, 16);
  }

  // Stylized Right Crest / Medallion
  ctx.beginPath();
  ctx.arc(582, h * 0.52, 86, 0, Math.PI * 2);
  ctx.fillStyle = '#c43140';
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#fde68a';
  ctx.stroke();

  ctx.fillStyle = '#fff8eb';
  ctx.font = '900 54px "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Rp', 582, h * 0.45);
  ctx.font = '900 42px "Arial Black", sans-serif';
  ctx.fillText('100', 582, h * 0.62);

  // Corner denomination markers
  ctx.fillStyle = '#7a1524';
  ctx.font = '900 42px "Arial Black", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('100', 48, 72);
  ctx.textAlign = 'right';
  ctx.fillText('100', w - 48, h - 56);

  // Subtle decorative horizontal intaglio lines
  ctx.strokeStyle = '#7a1524';
  ctx.lineWidth = 4;
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.moveTo(410, 76 + i * 11);
    ctx.lineTo(500, 76 + i * 11);
    ctx.stroke();
  }

  const tex = finalizeTex(c);
  textureCache.set(key, tex);
  return tex;
}

/**
 * UV Fluorescent Secret Pattern CanvasTexture (Babak 5 Beat 4).
 * Transparent except neon cyan/lime/orange security emblems & serial fibers!
 */
export function createRupiahUVGlowTexture() {
  const key = 'uang_rupiah_uv_v1';
  if (textureCache.has(key)) return textureCache.get(key);
  const w = 768;
  const h = 384;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  const rng = seededRand(83009);

  ctx.clearRect(0, 0, w, h);

  // Glowing cyan geometric emblem shield
  ctx.save();
  ctx.shadowColor = '#22d3ee';
  ctx.shadowBlur = 18;
  ctx.strokeStyle = '#22d3ee';
  ctx.lineWidth = 10;
  ctx.strokeRect(36, 36, w - 72, h - 72);

  // Neon green center wave & crest
  ctx.strokeStyle = '#4ade80';
  ctx.shadowColor = '#4ade80';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(582, h * 0.52, 92, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#4ade80';
  ctx.font = '900 68px "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('100K', 582, h * 0.52);

  // Glowing orange serial block + security thread glow
  ctx.fillStyle = '#fb923c';
  ctx.shadowColor = '#fb923c';
  ctx.font = '900 40px "Consolas", "Arial Black", monospace';
  ctx.fillText('UV-2026-ID', 240, 108);

  // Glowing cyan security strip
  ctx.fillStyle = '#38bdf8';
  ctx.shadowColor = '#38bdf8';
  ctx.fillRect(360, 36, 16, h - 72);

  // Fluorescent invisible micro-fibers scattered across cotton sheet!
  const colors = ['#22d3ee', '#4ade80', '#fb923c', '#e879f9'];
  for (let i = 0; i < 65; i++) {
    ctx.strokeStyle = colors[i % colors.length];
    ctx.lineWidth = 4;
    const x = 50 + rng() * (w - 100);
    const y = 50 + rng() * (h - 100);
    const a = rng() * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(a) * 26, y + Math.sin(a) * 26);
    ctx.stroke();
  }
  ctx.restore();

  const tex = finalizeTex(c);
  textureCache.set(key, tex);
  return tex;
}

/**
 * Stylized Green Dollar Banknote Texture (Babak 3 comparison: Rupiah & Dolar).
 */
export function createDollarNoteTexture() {
  const key = 'uang_dollar_v1';
  if (textureCache.has(key)) return textureCache.get(key);
  const w = 768;
  const h = 384;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, '#d8e7cf');
  grad.addColorStop(0.5, '#89b47f');
  grad.addColorStop(1, '#5d8e5c');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = '#244b2b';
  ctx.lineWidth = 12;
  ctx.strokeRect(18, 18, w - 36, h - 36);
  ctx.strokeStyle = '#ecf7e4';
  ctx.lineWidth = 4;
  ctx.strokeRect(30, 30, w - 60, h - 60);

  // Center portrait medallion
  ctx.beginPath();
  ctx.ellipse(w * 0.5, h * 0.52, 84, 108, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#e7f2df';
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#244b2b';
  ctx.stroke();

  ctx.fillStyle = '#244b2b';
  ctx.font = '900 108px "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('$', w * 0.5, h * 0.53);

  ctx.font = '900 44px "Arial Black", sans-serif';
  ctx.fillText('100', 88, 76);
  ctx.fillText('100', w - 88, h - 62);

  const tex = finalizeTex(c);
  textureCache.set(key, tex);
  return tex;
}

/**
 * Paper Shopping Receipt Texture (Babak 2).
 */
export function createReceiptTexture() {
  const key = 'uang_receipt_v1';
  if (textureCache.has(key)) return textureCache.get(key);
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 512;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#f8f6f0';
  ctx.fillRect(0, 0, 256, 512);

  ctx.fillStyle = '#334155';
  ctx.font = '900 28px "Consolas", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('STRUK BELANJA', 128, 52);

  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(24, 72, 208, 3);
  for (let y = 104; y < 400; y += 34) {
    ctx.fillStyle = '#475569';
    ctx.fillRect(26, y, 108, 8);
    ctx.fillRect(164, y, 66, 8);
  }
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(24, 424, 208, 5);
  ctx.font = '900 26px "Consolas", monospace';
  ctx.fillText('TOTAL Rp 48K', 128, 468);

  const tex = finalizeTex(c);
  textureCache.set(key, tex);
  return tex;
}

/**
 * Casual Home Cotton T-Shirt Texture (Babak 1, 3, 6) — crewneck + knit grain + simple pocket,
 * NO formal work buttons/tie (strictly contextual §8!).
 */
export function createCasualTeeTexture(baseHex = '#2a9d8f', trimHex = '#1d6f66') {
  const key = `uang_casual_tee_${baseHex}_${trimHex}`;
  if (textureCache.has(key)) return textureCache.get(key);
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const rng = seededRand(84001);

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle cotton jersey knit weave
  for (let i = 0; i < 420; i++) {
    ctx.fillStyle = rng() > 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)';
    ctx.fillRect(rng() * 512, rng() * 512, 8, 3);
  }

  // Crew-neck ribbed collar centered at u = 0.5 (x = 256)
  ctx.strokeStyle = trimHex;
  ctx.lineWidth = 18;
  ctx.beginPath();
  ctx.arc(256, 78, 56, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();

  // Horizontal casual chest stripe accent (home t-shirt vibe)
  ctx.fillStyle = '#f4e8c1';
  ctx.fillRect(0, 212, 512, 22);
  ctx.fillStyle = trimHex;
  ctx.fillRect(0, 234, 512, 10);

  // Small casual chest pocket on wearer's left (viewer's right of center)
  ctx.fillStyle = trimHex;
  ctx.beginPath();
  ctx.roundRect(292, 146, 52, 54, [4, 4, 14, 14]);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 3;
  ctx.strokeRect(298, 152, 40, 10);

  // Bottom hem stitching
  ctx.fillStyle = trimHex;
  ctx.fillRect(0, 424, 512, 88);

  const tex = finalizeTex(c);
  textureCache.set(key, tex);
  return tex;
}

/**
 * Crisp White Scientist Lab Coat Texture (Babak 2 & 4).
 */
export function createLabCoatTexture() {
  const key = 'uang_lab_coat_v1';
  if (textureCache.has(key)) return textureCache.get(key);
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#f1f5f9';
  ctx.fillRect(0, 0, 512, 512);

  // Inner shirt V-neck & neat tie at u=0.5 (x=256)
  ctx.fillStyle = '#2563eb';
  ctx.beginPath();
  ctx.moveTo(212, 60);
  ctx.lineTo(300, 60);
  ctx.lineTo(256, 250);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#1e293b';
  ctx.fillRect(247, 92, 18, 138);

  // Coat center seam & buttons
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(256, 245);
  ctx.lineTo(256, 480);
  ctx.stroke();

  ctx.fillStyle = '#475569';
  [274, 336, 398].forEach((by) => {
    ctx.beginPath();
    ctx.arc(240, by, 7, 0, Math.PI * 2);
    ctx.fill();
  });

  // Chest pocket with pen
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 4;
  ctx.strokeRect(298, 198, 54, 62);
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(308, 174, 8, 30);
  ctx.fillStyle = '#0ea5e9';
  ctx.fillRect(322, 178, 8, 26);

  const tex = finalizeTex(c);
  textureCache.set(key, tex);
  return tex;
}

/**
 * Diegetic 3D Wall Chalkboard / Wood Sign / Brass Plaque Texture.
 */
export function createDiegeticPlaqueTexture(line1, line2 = '', options = {}) {
  const {
    bgHex = '#1b3a32',
    borderHex = '#c59b52',
    text1Hex = '#fef08a',
    text2Hex = '#ffffff',
    width = 768,
    height = 280,
  } = options;

  const key = `uang_plaque_${line1}_${line2}_${bgHex}_${text1Hex}`;
  if (textureCache.has(key)) return textureCache.get(key);
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  const ctx = c.getContext('2d');
  const rng = seededRand(85001);

  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, width, height);

  // Subtle surface patina grain
  for (let i = 0; i < 240; i++) {
    ctx.fillStyle = rng() > 0.5 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.06)';
    ctx.fillRect(rng() * width, rng() * height, 10, 3);
  }

  ctx.strokeStyle = borderHex;
  ctx.lineWidth = 14;
  ctx.strokeRect(12, 12, width - 24, height - 24);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (line2) {
    ctx.fillStyle = text1Hex;
    ctx.font = '900 76px "Arial Black", "Segoe UI Black", sans-serif';
    ctx.fillText(line1, width / 2, height * 0.36, width - 80);
    ctx.fillStyle = text2Hex;
    ctx.font = '900 62px "Arial Black", "Segoe UI Black", sans-serif';
    ctx.fillText(line2, width / 2, height * 0.72, width - 80);
  } else {
    ctx.fillStyle = text1Hex;
    ctx.font = '900 84px "Arial Black", "Segoe UI Black", sans-serif';
    ctx.fillText(line1, width / 2, height * 0.52, width - 80);
  }

  const tex = finalizeTex(c);
  textureCache.set(key, tex);
  return tex;
}

/**
 * Dynamic Mechanical Counter Panel Controller (Babak 4: 0 -> 4.000x folding counter).
 */
export function createFoldCounterController() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 220;
  const ctx = c.getContext('2d');
  const texture = finalizeTex(c);
  let lastText = '';

  function update(countInt) {
    const clamped = Math.max(0, Math.min(4000, Math.round(countInt)));
    const formatted = clamped.toLocaleString('id-ID') + 'x';
    if (formatted === lastText) return;
    lastText = formatted;

    // Dark anodized steel bezel
    ctx.fillStyle = '#18202c';
    ctx.fillRect(0, 0, 512, 220);

    ctx.strokeStyle = '#d4a346';
    ctx.lineWidth = 12;
    ctx.strokeRect(8, 8, 496, 204);

    // Header label
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '800 28px "Segoe UI", "Arial", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('UJI LIPAT MEKANIK', 256, 46);

    // Recessed flip-digit window
    ctx.fillStyle = '#0b1018';
    ctx.fillRect(36, 74, 440, 114);
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 4;
    ctx.strokeRect(36, 74, 440, 114);

    // Crisp amber-gold mechanical numerals
    ctx.fillStyle = clamped >= 4000 ? '#4ade80' : '#facc15';
    ctx.font = '900 86px "Arial Black", "Consolas", monospace';
    ctx.fillText(formatted, 256, 134);

    texture.needsUpdate = true;
  }

  update(0);
  return { texture, update };
}

/**
 * Clean lab plaster wall with subtle blueprint paneling (Babak 2 & 4).
 */
export function createLabWallTexture(topHex = '#e6eef5', lowerHex = '#b8cadb') {
  const key = `uang_lab_wall_${topHex}_${lowerHex}`;
  if (textureCache.has(key)) return textureCache.get(key);
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const rng = seededRand(86001);

  ctx.fillStyle = topHex;
  ctx.fillRect(0, 0, 512, 330);
  ctx.fillStyle = lowerHex;
  ctx.fillRect(0, 330, 512, 182);
  ctx.fillStyle = '#7b93ab';
  ctx.fillRect(0, 324, 512, 10);

  for (let i = 0; i < 240; i++) {
    ctx.fillStyle = rng() > 0.5 ? 'rgba(255,255,255,0.08)' : 'rgba(30,50,70,0.04)';
    ctx.fillRect(rng() * 512, rng() * 512, 8, 4);
  }

  const tex = finalizeTex(c, { repeatX: 2, repeatY: 1 });
  textureCache.set(key, tex);
  return tex;
}

/**
 * Warm textile studio plaster + woven fabric wainscot wall (Babak 3).
 */
export function createTextileWallTexture() {
  const key = 'uang_textile_wall_v1';
  if (textureCache.has(key)) return textureCache.get(key);
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#f5ead6';
  ctx.fillRect(0, 0, 512, 320);

  // Soft vertical warm stripes
  ctx.fillStyle = 'rgba(180, 120, 60, 0.06)';
  for (let x = 0; x < 512; x += 48) {
    ctx.fillRect(x, 0, 22, 320);
  }

  // Warm timber paneling bottom third
  ctx.fillStyle = '#8a5a32';
  ctx.fillRect(0, 320, 512, 192);
  ctx.fillStyle = '#c89b62';
  ctx.fillRect(0, 314, 512, 12);

  const tex = finalizeTex(c, { repeatX: 2, repeatY: 1 });
  textureCache.set(key, tex);
  return tex;
}

/**
 * Dark Forensic Bank Vault / Inspection Room Wall Texture (Babak 5).
 */
export function createForensicWallTexture() {
  const key = 'uang_forensic_wall_v1';
  if (textureCache.has(key)) return textureCache.get(key);
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#182234');
  grad.addColorStop(1, '#0f172a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = 'rgba(99, 102, 241, 0.14)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 512; i += 64) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }

  const tex = finalizeTex(c, { repeatX: 2, repeatY: 1 });
  textureCache.set(key, tex);
  return tex;
}
