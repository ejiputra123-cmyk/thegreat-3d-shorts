import * as THREE from 'three';

function makeTex(canvas) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

const _keycapCache = new Map();

/**
 * Crisp 2D CanvasTexture for 3D mechanical keycap top surface (never mirrored!).
 */
export function getKeycapTexture(letter, style = 'normal') {
  const key = `${letter}|${style}`;
  if (_keycapCache.has(key)) return _keycapCache.get(key);

  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  let bg = '#F5F0E4';
  let fg = '#1A1F28';
  let border = '#161A22';
  let rim = '#DCD3C0';

  if (style === 'gold') {
    bg = '#FFE055';
    fg = '#151820';
    border = '#14171F';
    rim = '#E5B82E';
  } else if (style === 'goldActive') {
    bg = '#FFF28A';
    fg = '#12151C';
    border = '#E67E00';
    rim = '#FFC400';
  } else if (style === 'mint') {
    bg = '#69F0AE';
    fg = '#10241A';
    border = '#12161E';
    rim = '#3BD188';
  } else if (style === 'red') {
    bg = '#FF5A52';
    fg = '#FFFFFF';
    border = '#14171F';
    rim = '#C93028';
  } else if (style === 'dark') {
    bg = '#374254';
    fg = '#E6EDF7';
    border = '#14171F';
    rim = '#262F3D';
  } else if (style === 'vintage') {
    bg = '#FFF8E7';
    fg = '#1A1714';
    border = '#2B221B';
    rim = '#D6C6A5';
  }

  // Outer bevel base
  ctx.fillStyle = rim;
  ctx.fillRect(0, 0, size, size);

  // Inner raised keycap dish
  ctx.beginPath();
  ctx.roundRect(14, 14, size - 28, size - 28, 28);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.lineWidth = 10;
  ctx.strokeStyle = border;
  ctx.stroke();

  if (letter) {
    ctx.fillStyle = fg;
    ctx.font = letter.length > 1
      ? '900 72px "Arial Black", "Segoe UI Black", sans-serif'
      : '900 132px "Arial Black", "Segoe UI Black", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(letter, size / 2, size / 2 + 6, size - 52);
  }

  const tex = makeTex(canvas);
  _keycapCache.set(key, tex);
  return tex;
}

/**
 * Crisp Smartphone Screen texture showing chat bubble + glowing mini QWERTY keyboard!
 */
export function createPhoneScreenTexture() {
  const w = 320;
  const h = 620;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  // Clean light chat UI background
  ctx.fillStyle = '#E8F2F5';
  ctx.fillRect(0, 0, w, h);

  // Header bar
  ctx.fillStyle = '#24969E';
  ctx.fillRect(0, 0, w, 74);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 26px "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('CHAT', w / 2, 46);

  // Chat bubbles
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.roundRect(22, 102, 195, 58, 16);
  ctx.fill();
  ctx.strokeStyle = '#182028';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.fillStyle = '#182028';
  ctx.font = '800 22px "Segoe UI", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Halo! Lagi apa?', 38, 138);

  ctx.fillStyle = '#C8F5E0';
  ctx.beginPath();
  ctx.roundRect(92, 182, 206, 58, 16);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#12261C';
  ctx.fillText('Lagi mikir nih...', 108, 218);

  // Bottom on-screen QWERTY keyboard panel
  ctx.fillStyle = '#2B3544';
  ctx.fillRect(0, 355, w, 265);

  const rows = [
    ['Q', 'W', 'E', 'R', 'T', 'Y'],
    ['A', 'S', 'D', 'F', 'G', 'H'],
    ['Z', 'X', 'C', 'V', 'B', 'N'],
  ];
  rows.forEach((row, rIdx) => {
    const ry = 376 + rIdx * 62;
    row.forEach((ch, cIdx) => {
      const rx = 14 + cIdx * 49;
      ctx.beginPath();
      ctx.roundRect(rx, ry, 43, 50, 8);
      ctx.fillStyle = rIdx === 0 ? '#FFE055' : '#EEF3F8';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#12151C';
      ctx.stroke();
      ctx.fillStyle = '#12151C';
      ctx.font = '900 26px "Arial Black", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(ch, rx + 21.5, ry + 26);
    });
  });

  // Spacebar
  ctx.beginPath();
  ctx.roundRect(68, 566, 184, 36, 10);
  ctx.fillStyle = '#CFD8E4';
  ctx.fill();
  ctx.stroke();

  return makeTex(canvas);
}

/**
 * Vintage 3D Wall Clock face texture (Roman / clean antique dial).
 */
export function createVintageClockFaceTexture() {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  // Warm parchment dial
  const cx = size / 2;
  const cy = size / 2;
  ctx.beginPath();
  ctx.arc(cx, cy, 246, 0, Math.PI * 2);
  ctx.fillStyle = '#F7EBD2';
  ctx.fill();
  ctx.lineWidth = 14;
  ctx.strokeStyle = '#2A1F16';
  ctx.stroke();

  // Inner antique ring
  ctx.beginPath();
  ctx.arc(cx, cy, 212, 0, Math.PI * 2);
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#8C6E4A';
  ctx.stroke();

  // Hour tick marks & bold numerals
  const nums = ['12', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11'];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    const tx1 = cx + Math.cos(a) * 195;
    const ty1 = cy + Math.sin(a) * 195;
    const tx2 = cx + Math.cos(a) * 218;
    const ty2 = cy + Math.sin(a) * 218;
    ctx.beginPath();
    ctx.moveTo(tx1, ty1);
    ctx.lineTo(tx2, ty2);
    ctx.lineWidth = i % 3 === 0 ? 10 : 5;
    ctx.strokeStyle = '#261C14';
    ctx.stroke();

    const nx = cx + Math.cos(a) * 162;
    const ny = cy + Math.sin(a) * 162;
    ctx.fillStyle = '#261C14';
    ctx.font = i % 3 === 0 ? '900 44px "Georgia", serif' : '700 32px "Georgia", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(nums[i], nx, ny);
  }

  return makeTex(canvas);
}

/**
 * Dynamic Split-Flap Vintage Year Counter ("2026" -> "1870") controller!
 */
export function createYearFlipBoardController() {
  const canvas = document.createElement('canvas');
  canvas.width = 560;
  canvas.height = 220;
  const ctx = canvas.getContext('2d');
  const texture = makeTex(canvas);
  let lastKey = '';

  function update(yearNum = 2026, subtitle = 'MASA KINI') {
    const key = `${yearNum}|${subtitle}`;
    if (key === lastKey) return;
    lastKey = key;

    // Dark vintage brass-trimmed board
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.beginPath();
    ctx.roundRect(10, 10, canvas.width - 20, canvas.height - 20, 26);
    ctx.fillStyle = '#231C16';
    ctx.fill();
    ctx.lineWidth = 12;
    ctx.strokeStyle = '#D9A74A';
    ctx.stroke();

    // 4 Split-Flap Digit Cards
    const str = String(yearNum).padStart(4, '0');
    const cardW = 108;
    const cardH = 122;
    const startX = 44;
    const startY = 30;
    for (let i = 0; i < 4; i++) {
      const cx = startX + i * (cardW + 14);
      ctx.beginPath();
      ctx.roundRect(cx, startY, cardW, cardH, 14);
      ctx.fillStyle = '#FFF7E2';
      ctx.fill();
      ctx.lineWidth = 6;
      ctx.strokeStyle = '#12100E';
      ctx.stroke();

      // Digit
      ctx.fillStyle = '#181410';
      ctx.font = '900 88px "Arial Black", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(str[i], cx + cardW / 2, startY + cardH / 2 + 4);

      // Horizontal split-flap hinge line
      ctx.fillStyle = 'rgba(20, 16, 12, 0.35)';
      ctx.fillRect(cx + 4, startY + cardH / 2 - 2, cardW - 8, 4);
    }

    // Bottom caption pill
    ctx.fillStyle = '#FFE055';
    ctx.font = '900 30px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(subtitle, canvas.width / 2, 182, canvas.width - 60);

    texture.needsUpdate = true;
  }

  update(2026, 'MASA KINI');
  return { texture, update };
}

/**
 * Modern desk laptop screen texture (minimalist clean editor UI).
 */
export function createLaptopScreenTexture() {
  const w = 512;
  const h = 320;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#1E293B';
  ctx.fillRect(0, 0, w, h);

  // Window bar
  ctx.fillStyle = '#334155';
  ctx.fillRect(0, 0, w, 36);
  ['#FF5F56', '#FFBD2E', '#27C93F'].forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(24 + i * 24, 18, 7, 0, Math.PI * 2);
    ctx.fill();
  });

  // Document card inside screen
  ctx.fillStyle = '#F8FAFC';
  ctx.beginPath();
  ctx.roundRect(42, 58, 428, 224, 14);
  ctx.fill();

  ctx.fillStyle = '#24969E';
  ctx.fillRect(72, 86, 175, 18);
  ctx.fillStyle = '#94A3B8';
  [124, 152, 180, 208, 236].forEach((y, i) => {
    ctx.fillRect(72, y, i === 4 ? 210 : 340, 12);
  });

  return makeTex(canvas);
}

/**
 * Vintage typewriter rolled paper sheet showing crisp typed monospace text.
 */
export function createTypewriterPaperTexture(mode = 'jammed') {
  const w = 512;
  const h = 420;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#FDF6E3';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#D5C7A3';
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, w - 6, h - 6);

  ctx.fillStyle = '#241E18';
  ctx.font = '700 34px "Courier New", monospace';
  ctx.textAlign = 'left';

  if (mode === 'abcde') {
    ctx.fillText('MESIN TIK 1870', 44, 72);
    ctx.fillText('A B C D E F G H', 44, 132);
    ctx.fillText('SUSUNAN ABJAD', 44, 192);
    ctx.fillText('MULAI MENGETIK...', 44, 252);
  } else if (mode === 'jammed') {
    ctx.fillText('MESIN TIK 1870', 44, 72);
    ctx.fillText('ABCDEFGHIJK...', 44, 130);
    ctx.fillText('THE QUICK B##', 44, 188);
    // Ink blotch smear where jammed bars collided!
    ctx.fillStyle = 'rgba(20, 16, 14, 0.85)';
    ctx.beginPath();
    ctx.arc(312, 180, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#C62828';
    ctx.font = '900 36px "Arial Black", sans-serif';
    ctx.fillText('MACET!', 344, 192);
  } else {
    ctx.fillText('MESIN TIK QWERTY', 44, 72);
    ctx.fillText('CEPAT & LANCAR!', 44, 132);
    ctx.fillText('TANPA TABRAKAN', 44, 192);
    ctx.fillText('BATANG BESI OK!', 44, 252);
    ctx.fillStyle = '#2E7D32';
    ctx.font = '900 40px "Arial Black", sans-serif';
    ctx.fillText('✓ MULUS!', 44, 330);
  }

  return makeTex(canvas);
}

/**
 * Classroom Chalkboard decal ("SEKOLAH MENGETIK — QWERTY").
 */
export function createChalkboardTexture() {
  const w = 720;
  const h = 320;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  // Classic dark green school chalkboard
  ctx.fillStyle = '#1E4635';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#8C5E35';
  ctx.lineWidth = 22;
  ctx.strokeRect(11, 11, w - 22, h - 22);

  // Subtle chalk dust texture
  ctx.fillStyle = 'rgba(255,255,255,0.05)';
  ctx.fillRect(36, 36, w - 72, h - 72);

  ctx.fillStyle = '#FFF9E8';
  ctx.font = '900 56px "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('SEKOLAH MENGETIK', w / 2, 110, w - 80);

  ctx.fillStyle = '#FFE055';
  ctx.font = '900 50px "Arial Black", sans-serif';
  ctx.fillText('Q - W - E - R - T - Y', w / 2, 200, w - 80);

  ctx.fillStyle = '#B8E8D0';
  ctx.font = '800 28px "Segoe UI", sans-serif';
  ctx.fillText('GENERASI DEMI GENERASI • HAFAL DI LUAR KEPALA', w / 2, 262, w - 90);

  return makeTex(canvas);
}

/**
 * Glossy futuristic DVORAK keyboard badge decal (with speed lightning bolt!).
 */
export function createDvorakBadgeTexture() {
  const w = 520;
  const h = 160;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, w, h);
  ctx.beginPath();
  ctx.roundRect(10, 10, w - 20, h - 20, 26);
  ctx.fillStyle = '#0F2B3C';
  ctx.fill();
  ctx.lineWidth = 12;
  ctx.strokeStyle = '#38E8FF';
  ctx.stroke();

  // Bright cyan lightning bolt
  ctx.beginPath();
  ctx.moveTo(86, 34);
  ctx.lineTo(54, 86);
  ctx.lineTo(80, 86);
  ctx.lineTo(68, 128);
  ctx.lineTo(108, 72);
  ctx.lineTo(82, 72);
  ctx.closePath();
  ctx.fillStyle = '#FFE055';
  ctx.fill();

  ctx.fillStyle = '#38E8FF';
  ctx.font = '900 54px "Arial Black", sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('DVORAK', 132, 68, w - 164);

  ctx.fillStyle = '#E0FAFF';
  ctx.font = '800 26px "Segoe UI", sans-serif';
  ctx.fillText('LEBIH CEPAT? TAPI...', 132, 118, w - 164);

  return makeTex(canvas);
}

/**
 * Clean Silicon Microchip decal for transparent modern laptop/phone cutaway (Shot 4A!).
 */
export function createChipTexture() {
  const s = 256;
  const canvas = document.createElement('canvas');
  canvas.width = s;
  canvas.height = s;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#1B5E3A';
  ctx.fillRect(0, 0, s, s);
  // Gold PCB trace lines
  ctx.strokeStyle = '#5BF5A4';
  ctx.lineWidth = 6;
  for (let i = 28; i < s; i += 36) {
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(s, i);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, s);
    ctx.stroke();
  }
  // Center black silicon IC chip
  ctx.fillStyle = '#1B222C';
  ctx.fillRect(68, 68, 120, 120);
  ctx.strokeStyle = '#FFE055';
  ctx.lineWidth = 8;
  ctx.strokeRect(68, 68, 120, 120);

  ctx.fillStyle = '#FFE055';
  ctx.font = '900 34px "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('CHIP', s / 2, s / 2 + 2);

  return makeTex(canvas);
}
