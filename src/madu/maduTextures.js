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
 * Egyptian sandstone tomb wall texture with recessed stone blocks,
 * decorative golden/lapis frieze band, and crisp carved hieroglyphs!
 */
export function createHieroglyphWallTexture() {
  const key = 'hieroglyph_wall_v1';
  if (textureCache.has(key)) return textureCache.get(key);
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 1024;
  const ctx = c.getContext('2d');
  const rng = seededRand(3000);

  // Warm golden-ochre sandstone base
  ctx.fillStyle = '#c49b66';
  ctx.fillRect(0, 0, 1024, 1024);

  // Sandstone block courses
  const rowH = 128;
  const colW = 256;
  for (let r = 0; r < 8; r++) {
    const off = (r % 2) * 128;
    for (let col = -1; col < 5; col++) {
      const shade = Math.floor((rng() - 0.5) * 26);
      ctx.fillStyle = `rgb(${194 + shade}, ${152 + Math.floor(shade * 0.8)}, ${98 + Math.floor(shade * 0.6)})`;
      ctx.fillRect(col * colW + off + 4, r * rowH + 4, colW - 8, rowH - 8);
      ctx.strokeStyle = 'rgba(84, 56, 28, 0.55)';
      ctx.lineWidth = 5;
      ctx.strokeRect(col * colW + off + 2, r * rowH + 2, colW - 4, rowH - 4);
    }
  }

  // Sandstone mineral grain
  for (let i = 0; i < 4500; i++) {
    const v = rng() > 0.5 ? 'rgba(255,240,210,0.12)' : 'rgba(72,46,20,0.14)';
    ctx.fillStyle = v;
    ctx.fillRect(rng() * 1024, rng() * 1024, 3, 3);
  }

  // Painted royal Egyptian geometric frieze band near upper third
  ctx.fillStyle = '#1e3a5f';
  ctx.fillRect(0, 148, 1024, 54);
  for (let x = 0; x < 1024; x += 64) {
    ctx.fillStyle = x % 128 === 0 ? '#eab308' : '#b91c1c';
    ctx.fillRect(x + 8, 158, 48, 34);
  }
  ctx.fillStyle = '#eab308';
  ctx.fillRect(0, 142, 1024, 8);
  ctx.fillRect(0, 200, 1024, 8);

  // Carved stylized hieroglyph symbols (Ankh, Eye, Sun Disk, Waves, Honey Bee silhouette, Scarab!)
  ctx.strokeStyle = '#634321';
  ctx.fillStyle = '#755029';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const drawAnkh = (x, y) => {
    ctx.beginPath();
    ctx.ellipse(x, y - 24, 15, 20, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y - 4); ctx.lineTo(x, y + 36);
    ctx.moveTo(x - 22, y + 6); ctx.lineTo(x + 22, y + 6);
    ctx.stroke();
  };
  const drawEye = (x, y) => {
    ctx.beginPath();
    ctx.moveTo(x - 32, y);
    ctx.quadraticCurveTo(x, y - 24, x + 32, y);
    ctx.quadraticCurveTo(x, y + 20, x - 32, y);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + 12, y + 12); ctx.lineTo(x + 28, y + 30);
    ctx.stroke();
  };
  const drawWaves = (x, y) => {
    for (let k = -1; k <= 1; k++) {
      ctx.beginPath();
      for (let i = -28; i <= 28; i += 14) {
        const wy = y + k * 18 + (Math.abs(i) % 28 === 0 ? -5 : 5);
        if (i === -28) ctx.moveTo(x + i, wy);
        else ctx.lineTo(x + i, wy);
      }
      ctx.stroke();
    }
  };
  const drawSunJar = (x, y) => {
    ctx.beginPath();
    ctx.arc(x, y - 16, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x, y + 18, 22, 16, 0, 0, Math.PI * 2);
    ctx.stroke();
  };

  const drawers = [drawAnkh, drawEye, drawWaves, drawSunJar];
  for (let r = 2; r < 7; r++) {
    const cy = r * 128 + 64;
    for (let col = 0; col < 7; col++) {
      const cx = 80 + col * 144;
      drawers[(r * 3 + col) % drawers.length](cx, cy);
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

/**
 * Cracked sandstone tomb floor flagstones with desert sand dust.
 */
export function createSandstoneFloorTexture() {
  const key = 'sandstone_floor_v1';
  if (textureCache.has(key)) return textureCache.get(key);
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const rng = seededRand(3019);

  ctx.fillStyle = '#9e7c50';
  ctx.fillRect(0, 0, 512, 512);

  const step = 128;
  for (let r = 0; r < 4; r++) {
    const off = (r % 2) * 64;
    for (let col = -1; col < 5; col++) {
      const sh = Math.floor((rng() - 0.5) * 24);
      ctx.fillStyle = `rgb(${168 + sh}, ${134 + Math.floor(sh * 0.8)}, ${90 + Math.floor(sh * 0.6)})`;
      ctx.fillRect(col * step + off + 3, r * step + 3, step - 6, step - 6);
      ctx.strokeStyle = 'rgba(66, 44, 22, 0.55)';
      ctx.lineWidth = 4;
      ctx.strokeRect(col * step + off + 2, r * step + 2, step - 4, step - 4);
    }
  }
  for (let i = 0; i < 2200; i++) {
    ctx.fillStyle = rng() > 0.5 ? 'rgba(245,222,179,0.16)' : 'rgba(68,45,22,0.14)';
    ctx.fillRect(rng() * 512, rng() * 512, 2 + rng() * 2, 2 + rng() * 2);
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
 * Ancient Egyptian hand-thrown terracotta clay texture with fine cracks & painted shoulder band.
 */
export function createTerracottaJarTexture() {
  const key = 'terracotta_jar_v1';
  if (textureCache.has(key)) return textureCache.get(key);
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const rng = seededRand(3055);

  ctx.fillStyle = '#c46f43';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle horizontal wheel throwing rings
  for (let y = 0; y < 512; y += 8) {
    ctx.fillStyle = y % 16 === 0 ? 'rgba(255,220,185,0.08)' : 'rgba(62,28,12,0.08)';
    ctx.fillRect(0, y, 512, 4);
  }
  // Decorative painted Egyptian shoulder zig-zag band
  ctx.fillStyle = '#4a2511';
  ctx.fillRect(0, 128, 512, 14);
  ctx.fillRect(0, 188, 512, 14);
  ctx.strokeStyle = '#f5d07a';
  ctx.lineWidth = 8;
  ctx.beginPath();
  for (let x = 0; x <= 512; x += 32) {
    const y = x % 64 === 0 ? 150 : 178;
    if (x === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  // Hairline antiquity cracks
  ctx.strokeStyle = 'rgba(58, 28, 14, 0.45)';
  ctx.lineWidth = 2.5;
  for (let i = 0; i < 8; i++) {
    let x = rng() * 512;
    let y = 210 + rng() * 240;
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let s = 0; s < 4; s++) {
      x += (rng() - 0.5) * 32;
      y += 16 + rng() * 20;
      ctx.lineTo(x, y);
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
 * Chiseled ancient Egyptian sandstone stele plaque ("3.000 TAHUN").
 */
export function createStoneTabletTexture(line1 = '3.000', line2 = 'TAHUN') {
  const key = `stele_${line1}_${line2}`;
  if (textureCache.has(key)) return textureCache.get(key);
  const c = document.createElement('canvas');
  c.width = 640;
  c.height = 384;
  const ctx = c.getContext('2d');
  const rng = seededRand(3099);

  const g = ctx.createLinearGradient(0, 0, 0, 384);
  g.addColorStop(0, '#dfc08d');
  g.addColorStop(1, '#ba935a');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 640, 384);

  for (let i = 0; i < 1600; i++) {
    ctx.fillStyle = rng() > 0.5 ? 'rgba(255,245,220,0.16)' : 'rgba(82,54,24,0.14)';
    ctx.fillRect(rng() * 640, rng() * 384, 3, 3);
  }

  // Carved outer border + golden inner trim
  ctx.strokeStyle = '#5c3c1b';
  ctx.lineWidth = 20;
  ctx.strokeRect(18, 18, 604, 348);
  ctx.strokeStyle = '#eab308';
  ctx.lineWidth = 6;
  ctx.strokeRect(36, 36, 568, 312);

  // Chiseled text with dark bevel shadow + golden highlight
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 124px "Arial Black", "Georgia", sans-serif';
  ctx.fillStyle = '#3b240c';
  ctx.fillText(line1, 324, 148);
  ctx.fillStyle = '#ffe17d';
  ctx.fillText(line1, 320, 142);

  ctx.font = '900 76px "Arial Black", "Georgia", sans-serif';
  ctx.fillStyle = '#3b240c';
  ctx.fillText(line2, 323, 272);
  ctx.fillStyle = '#fff3c4';
  ctx.fillText(line2, 320, 268);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

/**
 * Warm oak kitchen wood countertop grain texture.
 */
export function createWoodCounterTexture() {
  const key = 'kitchen_wood_counter_v1';
  if (textureCache.has(key)) return textureCache.get(key);
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const rng = seededRand(4112);

  ctx.fillStyle = '#c89563';
  ctx.fillRect(0, 0, 512, 512);

  // Butcher-block planks
  for (let r = 0; r < 8; r++) {
    const sh = Math.floor((rng() - 0.5) * 20);
    ctx.fillStyle = `rgb(${198 + sh}, ${146 + Math.floor(sh * 0.8)}, ${96 + Math.floor(sh * 0.6)})`;
    ctx.fillRect(0, r * 64 + 1, 512, 62);
    ctx.strokeStyle = 'rgba(92, 56, 26, 0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, r * 64);
    ctx.lineTo(512, r * 64);
    ctx.stroke();
  }
  for (let i = 0; i < 95; i++) {
    const y = rng() * 512;
    ctx.strokeStyle = `rgba(105, 62, 26, ${0.07 + rng() * 0.12})`;
    ctx.lineWidth = 1.5 + rng() * 3;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(170, y + (rng() - 0.5) * 14, 340, y + (rng() - 0.5) * 14, 512, y);
    ctx.stroke();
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
 * Clean cream-ivory glazed kitchen ceramic subway tile wall texture.
 */
export function createKitchenTileTexture() {
  const key = 'kitchen_tile_wall_v1';
  if (textureCache.has(key)) return textureCache.get(key);
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const rng = seededRand(4188);

  ctx.fillStyle = '#c4bbb0';
  ctx.fillRect(0, 0, 512, 512);

  const tw = 128;
  const th = 64;
  for (let r = 0; r < 8; r++) {
    const off = (r % 2) * 64;
    for (let col = -1; col < 5; col++) {
      const sh = Math.floor(rng() * 10);
      ctx.fillStyle = `rgb(${245 - sh}, ${239 - sh}, ${228 - sh})`;
      ctx.fillRect(col * tw + off + 3, r * th + 3, tw - 6, th - 6);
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
 * Tabletop flip calendar page texture ("HARI 1" .. "HARI 5").
 */
export function createDeskCalendarTexture(dayNum = 1) {
  const key = `cal_day_${dayNum}`;
  if (textureCache.has(key)) return textureCache.get(key);
  const c = document.createElement('canvas');
  c.width = 384;
  c.height = 384;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#fffdf7';
  ctx.fillRect(0, 0, 384, 384);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(0, 0, 384, 118);

  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 12;
  ctx.strokeRect(6, 6, 372, 372);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 58px "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('HARI', 192, 64);

  ctx.fillStyle = dayNum >= 4 ? '#b91c1c' : '#1e293b';
  ctx.font = '900 185px "Arial Black", sans-serif';
  ctx.fillText(String(dayNum), 192, 258);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

/**
 * Rustic parchment paper label for glass honey jars ("MADU MURNI", "EXP: 2028").
 */
export function createHoneyLabelTexture(line1 = 'MADU', line2 = 'MURNI') {
  const key = `honey_lbl_${line1}_${line2}`;
  if (textureCache.has(key)) return textureCache.get(key);
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(0, 0, 512, 256);
  ctx.strokeStyle = '#b45309';
  ctx.lineWidth = 14;
  ctx.strokeRect(12, 12, 488, 232);
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 5;
  ctx.strokeRect(26, 26, 460, 204);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#78350f';
  ctx.font = '900 70px "Arial Black", sans-serif';
  ctx.fillText(line1, 256, line2 ? 96 : 130);
  if (line2) {
    ctx.fillStyle = '#b45309';
    ctx.font = '900 66px "Arial Black", sans-serif';
    ctx.fillText(line2, 256, 174);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

/**
 * Dairy milk carton front decal ("SUSU").
 */
export function createMilkCartonTexture() {
  const key = 'milk_carton_v1';
  if (textureCache.has(key)) return textureCache.get(key);
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 384;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 256, 384);
  ctx.fillStyle = '#2563eb';
  ctx.fillRect(0, 0, 256, 98);
  ctx.fillRect(0, 315, 256, 69);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 54px "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('SUSU', 128, 52);

  // Cute droplet emblem
  ctx.fillStyle = '#60a5fa';
  ctx.beginPath();
  ctx.arc(128, 224, 38, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(92, 210);
  ctx.lineTo(128, 146);
  ctx.lineTo(164, 210);
  ctx.closePath();
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

/**
 * Procedural golden honeycomb wax cell texture for deep layered hive walls.
 */
export function createHoneycombWallTexture() {
  const key = 'honeycomb_wall_v1';
  if (textureCache.has(key)) return textureCache.get(key);
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#d98a16';
  ctx.fillRect(0, 0, 512, 512);

  const r = 42;
  const dx = r * 1.732;
  const dy = r * 1.5;
  for (let row = -1; row < 10; row++) {
    for (let col = -1; col < 10; col++) {
      const cx = col * dx + (row % 2 === 0 ? 0 : dx * 0.5);
      const cy = row * dy;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
        const px = cx + Math.cos(a) * (r - 5);
        const py = cy + Math.sin(a) * (r - 5);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = (row + col) % 3 === 0 ? '#a85d08' : '#bf6e0e';
      ctx.fill();
      ctx.strokeStyle = '#f6b93b';
      ctx.lineWidth = 6;
      ctx.stroke();
    }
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
 * Granular pale-golden crystallized honey texture (for Act 4B melting reveal!).
 */
export function createCrystallizedHoneyTexture() {
  const key = 'crystal_honey_v1';
  if (textureCache.has(key)) return textureCache.get(key);
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  const rng = seededRand(4488);

  ctx.fillStyle = '#f2cc72';
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 1800; i++) {
    const x = rng() * 256;
    const y = rng() * 256;
    const sz = 2 + rng() * 5;
    ctx.fillStyle = rng() > 0.45 ? 'rgba(255, 250, 224, 0.65)' : 'rgba(217, 140, 24, 0.45)';
    ctx.fillRect(x, y, sz, sz);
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
 * Diegetic wood/brass board texture for beehive & kitchen signs!
 */
export function createMaduSignTexture(line1, line2 = '', opts = {}) {
  const {
    bgTop = '#f4d38c',
    bgBot = '#d9a74a',
    border = '#63380d',
    text1 = '#2b1605',
    text2 = '#9a3412',
  } = opts;
  const key = `msign_${line1}_${line2}_${bgTop}`;
  if (textureCache.has(key)) return textureCache.get(key);

  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 288;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 288);
  g.addColorStop(0, bgTop);
  g.addColorStop(1, bgBot);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 768, 288);

  ctx.strokeStyle = border;
  ctx.lineWidth = 18;
  ctx.strokeRect(14, 14, 740, 260);

  // Corner brass rivets
  [[42, 42], [726, 42], [42, 246], [726, 246]].forEach(([rx, ry]) => {
    ctx.fillStyle = '#4a2909';
    ctx.beginPath();
    ctx.arc(rx, ry, 11, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (line2) {
    ctx.fillStyle = text1;
    ctx.font = '900 58px "Arial Black", "Montserrat", sans-serif';
    ctx.fillText(line1, 384, 102);
    ctx.fillStyle = text2;
    ctx.font = '900 60px "Arial Black", "Montserrat", sans-serif';
    ctx.fillText(line2, 384, 194);
  } else {
    ctx.fillStyle = text1;
    ctx.font = '900 66px "Arial Black", "Montserrat", sans-serif';
    ctx.fillText(line1, 384, 146);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}
