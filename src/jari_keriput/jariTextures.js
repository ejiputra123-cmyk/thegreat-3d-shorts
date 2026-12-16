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
 * Pastel spa-teal & warm cream glazed ceramic bathroom wall tile texture with decorative trim band!
 */
export function createBathroomTileTexture() {
  const key = 'bath_tile_v1';
  if (textureCache.has(key)) return textureCache.get(key);
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const rng = seededRand(7101);

  ctx.fillStyle = '#92aab4';
  ctx.fillRect(0, 0, 512, 512);

  const step = 64;
  for (let r = 0; r < 8; r++) {
    for (let col = 0; col < 8; col++) {
      const sh = Math.floor((rng() - 0.5) * 14);
      if (r === 3) {
        ctx.fillStyle = `rgb(${64 + sh}, ${146 + sh}, ${160 + sh})`;
      } else if (r < 3) {
        ctx.fillStyle = `rgb(${232 + sh}, ${225 + sh}, ${210 + sh})`;
      } else {
        ctx.fillStyle = `rgb(${178 + sh}, ${214 + sh}, ${218 + sh})`;
      }
      ctx.fillRect(col * step + 3, r * step + 3, step - 6, step - 6);
      ctx.fillStyle = 'rgba(255,255,255,0.16)';
      ctx.fillRect(col * step + 5, r * step + 5, step - 10, 6);
    }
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
 * Bathroom checkered warm stone floor tiles.
 */
export function createBathroomFloorTexture() {
  const key = 'bath_floor_v1';
  if (textureCache.has(key)) return textureCache.get(key);
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#8fa3ad';
  ctx.fillRect(0, 0, 512, 512);
  const step = 128;
  for (let r = 0; r < 4; r++) {
    for (let col = 0; col < 4; col++) {
      ctx.fillStyle = (r + col) % 2 === 0 ? '#d8e3e8' : '#b7cad4';
      ctx.fillRect(col * step + 4, r * step + 4, step - 8, step - 8);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

/**
 * Porous yellow bath sponge texture with 160+ organic recessed dark-amber cellular cavities!
 */
export function createPorousSpongeTexture() {
  const key = 'porous_sponge_v1';
  if (textureCache.has(key)) return textureCache.get(key);
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const rng = seededRand(7220);

  ctx.fillStyle = '#f5ca3b';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 400; i++) {
    ctx.fillStyle = rng() > 0.5 ? 'rgba(255, 240, 160, 0.22)' : 'rgba(195, 130, 18, 0.16)';
    ctx.beginPath();
    ctx.arc(rng() * 512, rng() * 512, 8 + rng() * 18, 0, Math.PI * 2);
    ctx.fill();
  }

  for (let i = 0; i < 170; i++) {
    const x = rng() * 512;
    const y = rng() * 512;
    const rx = 5 + rng() * 13;
    const ry = rx * (0.65 + rng() * 0.55);
    const rot = rng() * Math.PI;
    ctx.fillStyle = '#b57b10';
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#855507';
    ctx.beginPath();
    ctx.ellipse(x + 1.5, y + 1.5, rx * 0.65, ry * 0.65, rot, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

/**
 * Diegetic wood/ceramic sign board texture (NO floating white web badges!).
 */
export function createJariSignTexture(line1, line2 = '', opts = {}) {
  const {
    bgTop = '#f3d9a4',
    bgBot = '#d6ae6c',
    border = '#5c3a1a',
    text1 = '#291708',
    text2 = '#b91c1c',
  } = opts;
  const key = `jsign_${line1}_${line2}_${bgTop}`;
  if (textureCache.has(key)) return textureCache.get(key);

  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 288;
  const ctx = c.getContext('2d');
  const rng = seededRand(777 + line1.length * 19);

  const g = ctx.createLinearGradient(0, 0, 0, 288);
  g.addColorStop(0, bgTop);
  g.addColorStop(1, bgBot);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 768, 288);

  for (let i = 0; i < 55; i++) {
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
    ctx.font = '900 66px "Arial Black", "Montserrat", sans-serif';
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
 * Bold red wooden stamp face decal ("SALAH BESAR!") with subtle wood grain.
 */
export function createStampFaceTexture(line1 = 'SALAH', line2 = 'BESAR!') {
  const key = `stamp_${line1}_${line2}`;
  if (textureCache.has(key)) return textureCache.get(key);
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(0, 0, 512, 256);

  ctx.strokeStyle = '#fef2f2';
  ctx.lineWidth = 14;
  ctx.strokeRect(14, 14, 484, 228);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 72px "Arial Black", "Montserrat", sans-serif';
  ctx.fillText(line1, 256, 86);
  ctx.fillStyle = '#ffe055';
  ctx.fillText(line2, 256, 174);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

/**
 * Bathroom bottle sticker texture ("SHAMPOO", "SABUN").
 */
export function createBottleLabelTexture(label = 'SHAMPOO', accent = '#0ea5e9') {
  const key = `btl_${label}_${accent}`;
  if (textureCache.has(key)) return textureCache.get(key);
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 192;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#fffdf9';
  ctx.fillRect(0, 0, 256, 192);
  ctx.fillStyle = accent;
  ctx.fillRect(0, 0, 256, 42);
  ctx.fillRect(0, 158, 256, 34);
  ctx.fillStyle = '#1e293b';
  ctx.font = '900 34px "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 128, 102);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

/**
 * Clean laboratory wall panel + subtle wainscot grid texture (Acts 2A, 3, 5).
 */
export function createLabWallTexture() {
  const key = 'lab_wall_v1';
  if (textureCache.has(key)) return textureCache.get(key);
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const rng = seededRand(8101);

  ctx.fillStyle = '#dde6ee';
  ctx.fillRect(0, 0, 512, 320);
  ctx.fillStyle = '#b9cbd9';
  ctx.fillRect(0, 320, 512, 192);

  // Subtle horizontal chair-rail trim band
  ctx.fillStyle = '#7b97ad';
  ctx.fillRect(0, 314, 512, 14);

  // Panel seam lines
  ctx.strokeStyle = 'rgba(71, 96, 118, 0.25)';
  ctx.lineWidth = 4;
  for (let x = 0; x <= 512; x += 128) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 512);
    ctx.stroke();
  }
  for (let y = 328; y <= 512; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }
  for (let i = 0; i < 120; i++) {
    ctx.fillStyle = `rgba(255,255,255,${0.04 + rng() * 0.06})`;
    ctx.fillRect(rng() * 512, rng() * 310, 12, 6);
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
 * Dark riveted metallic Brain Control Room wall texture (Act 2B).
 */
export function createBrainControlWallTexture() {
  const key = 'brain_wall_v1';
  if (textureCache.has(key)) return textureCache.get(key);
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#182438';
  ctx.fillRect(0, 0, 512, 512);

  const pw = 128;
  const ph = 128;
  for (let r = 0; r < 4; r++) {
    for (let col = 0; col < 4; col++) {
      const x = col * pw;
      const y = r * ph;
      ctx.fillStyle = (r + col) % 2 === 0 ? '#1f2e47' : '#1b283f';
      ctx.fillRect(x + 4, y + 4, pw - 8, ph - 8);
      ctx.strokeStyle = '#0e1726';
      ctx.lineWidth = 4;
      ctx.strokeRect(x + 4, y + 4, pw - 8, ph - 8);
      // Rivets at panel corners
      ctx.fillStyle = '#475e80';
      [[x + 14, y + 14], [x + pw - 14, y + 14], [x + 14, y + ph - 14], [x + pw - 14, y + ph - 14]].forEach(([rx, ry]) => {
        ctx.beginPath();
        ctx.arc(rx, ry, 4.5, 0, Math.PI * 2);
        ctx.fill();
      });
    }
  }
  // Glowing cyan/amber accent trim bands
  ctx.fillStyle = '#0ea5e9';
  ctx.fillRect(0, 248, 512, 8);
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(0, 260, 512, 4);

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
 * Glowing dark-navy CRT monitor screen: "PERINTAH OTAK:" / "AKTIF!" + nerve waveform (Act 2B).
 */
export function createBrainMonitorTexture() {
  const key = 'brain_crt_v1';
  if (textureCache.has(key)) return textureCache.get(key);
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 448;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#061529';
  ctx.fillRect(0, 0, 768, 448);

  // Grid lines
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.16)';
  ctx.lineWidth = 2;
  for (let x = 0; x < 768; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 448);
    ctx.stroke();
  }
  for (let y = 0; y < 448; y += 48) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(768, y);
    ctx.stroke();
  }

  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 10;
  ctx.strokeRect(10, 10, 748, 428);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#bae6fd';
  ctx.font = '900 54px "Arial Black", "Montserrat", sans-serif';
  ctx.fillText('PERINTAH OTAK:', 384, 88);

  ctx.fillStyle = '#fde047';
  ctx.font = '900 76px "Arial Black", "Montserrat", sans-serif';
  ctx.fillText('AKTIF!', 384, 178);

  // Cyan-yellow nerve pulse waveform
  ctx.strokeStyle = '#22d3ee';
  ctx.lineWidth = 8;
  ctx.beginPath();
  for (let x = 44; x <= 724; x += 6) {
    const nx = (x - 44) / 680;
    const spike = Math.exp(-Math.pow((nx - 0.5) * 9, 2)) * Math.sin(nx * 46) * 85;
    const wave = Math.sin(nx * 24) * 14 + spike;
    const y = 324 + wave;
    if (x === 44) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

/**
 * Warm dark-terracotta industrial brick wall for Act 4 workshop.
 */
export function createWorkshopBrickTexture() {
  const key = 'workshop_brick_v1';
  if (textureCache.has(key)) return textureCache.get(key);
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const rng = seededRand(8402);

  ctx.fillStyle = '#5c463d';
  ctx.fillRect(0, 0, 512, 512);

  const bh = 32;
  const bw = 64;
  for (let r = 0; r < 16; r++) {
    const off = (r % 2) * (bw / 2);
    for (let col = -1; col < 9; col++) {
      const shade = Math.floor((rng() - 0.5) * 26);
      ctx.fillStyle = `rgb(${152 + shade}, ${88 + Math.floor(shade * 0.6)}, ${64 + Math.floor(shade * 0.5)})`;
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
 * Dark wet asphalt grain with subtle gloss speckles for Act 4 tire comparison.
 */
export function createWetAsphaltTexture() {
  const key = 'wet_asphalt_v1';
  if (textureCache.has(key)) return textureCache.get(key);
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const rng = seededRand(8499);

  ctx.fillStyle = '#1f2937';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 2400; i++) {
    const v = Math.floor(24 + rng() * 42);
    ctx.fillStyle = `rgb(${v}, ${v + 6}, ${v + 12})`;
    ctx.fillRect(rng() * 512, rng() * 512, 3, 3);
  }
  for (let i = 0; i < 180; i++) {
    ctx.fillStyle = 'rgba(186, 230, 253, 0.22)';
    ctx.beginPath();
    ctx.ellipse(rng() * 512, rng() * 512, 6 + rng() * 18, 2 + rng() * 5, rng() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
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
 * Green lab chalkboard with "UJI LAB" header and tall KERIPUT vs short MULUS comparison bars (Act 5).
 */
export function createChalkboardTexture() {
  const key = 'uji_lab_chalk_v1';
  if (textureCache.has(key)) return textureCache.get(key);
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 448;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#1b4332';
  ctx.fillRect(0, 0, 768, 448);

  // Chalk dust speckles
  const rng = seededRand(8511);
  for (let i = 0; i < 320; i++) {
    ctx.fillStyle = `rgba(255,255,255,${0.03 + rng() * 0.05})`;
    ctx.fillRect(rng() * 768, rng() * 448, 8, 4);
  }

  ctx.strokeStyle = '#92400e';
  ctx.lineWidth = 22;
  ctx.strokeRect(11, 11, 746, 426);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fef9c3';
  ctx.font = '900 58px "Arial Black", "Montserrat", sans-serif';
  ctx.fillText('UJI LAB', 384, 72);

  ctx.strokeStyle = 'rgba(254, 249, 195, 0.45)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(150, 112);
  ctx.lineTo(618, 112);
  ctx.stroke();

  // Left bar: KERIPUT (tall)
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(210, 148, 110, 200);
  ctx.strokeStyle = '#f8fafc';
  ctx.lineWidth = 5;
  ctx.strokeRect(210, 148, 110, 200);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 32px "Arial Black", sans-serif';
  ctx.fillText('KERIPUT', 265, 384);

  // Right bar: MULUS (short)
  ctx.fillStyle = '#fb7185';
  ctx.fillRect(448, 268, 110, 80);
  ctx.strokeStyle = '#f8fafc';
  ctx.strokeRect(448, 268, 110, 80);
  ctx.fillStyle = '#ffffff';
  ctx.fillText('MULUS', 503, 384);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

/**
 * Warm travertine stone pool-deck tile pattern for Act 6.
 */
export function createPoolDeckTexture() {
  const key = 'pool_deck_v1';
  if (textureCache.has(key)) return textureCache.get(key);
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const rng = seededRand(8601);

  ctx.fillStyle = '#b99c7b';
  ctx.fillRect(0, 0, 512, 512);
  const step = 128;
  for (let r = 0; r < 4; r++) {
    for (let col = 0; col < 4; col++) {
      const sh = Math.floor((rng() - 0.5) * 16);
      ctx.fillStyle = `rgb(${232 + sh}, ${212 + sh}, ${182 + sh})`;
      ctx.fillRect(col * step + 5, r * step + 5, step - 10, step - 10);
      for (let k = 0; k < 25; k++) {
        ctx.fillStyle = 'rgba(150, 120, 85, 0.14)';
        ctx.fillRect(col * step + 8 + rng() * 105, r * step + 8 + rng() * 105, 8 + rng() * 16, 3);
      }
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
 * Textured cream craft paper sheet with subtle fiber lines for Act 5B touch test.
 */
export function createCraftPaperTexture() {
  const key = 'craft_paper_v1';
  if (textureCache.has(key)) return textureCache.get(key);
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const rng = seededRand(8588);

  ctx.fillStyle = '#f5ebd4';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 240; i++) {
    ctx.strokeStyle = `rgba(160, 130, 90, ${0.08 + rng() * 0.10})`;
    ctx.lineWidth = 1.5;
    const x = rng() * 512;
    const y = rng() * 512;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 24 + rng() * 40, y + (rng() - 0.5) * 8);
    ctx.stroke();
  }
  ctx.strokeStyle = '#93c5fd';
  ctx.lineWidth = 3;
  for (let y = 72; y < 480; y += 44) {
    ctx.beginPath();
    ctx.moveTo(28, y);
    ctx.lineTo(484, y);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

/**
 * Golden-hour sunset sky gradient texture (#1e3a5f -> #e06d44 -> #ffd17a) for Act 6.
 */
export function createSunsetSkyTexture() {
  const key = 'sunset_sky_v1';
  if (textureCache.has(key)) return textureCache.get(key);
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0.0, '#1e3a5f');
  g.addColorStop(0.42, '#8b4c5e');
  g.addColorStop(0.72, '#e06d44');
  g.addColorStop(1.0, '#ffd17a');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}
