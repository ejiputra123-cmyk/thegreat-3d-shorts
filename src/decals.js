import * as THREE from 'three';

/**
 * Offscreen 2D CanvasTexture generators for @MimpibasahWNI style:
 * - Sharp cartoon 2D facial expressions (no lip-sync)
 * - Clean high-contrast Indonesian signage & mechanical callout labels
 */

function makeCanvasTexture(canvas, { isColor = true } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.anisotropy = 8;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

const _faceCache = new Map();

/**
 * Generates crisp 2D cartoon face decal textures matching @MimpibasahWNI:
 * Large black-outlined white circular eyes, dot pupils, expressive eyebrows,
 * clean mouths, anime sweat drops, cheek blush.
 */
export function getFaceTexture(expression = 'neutral') {
  if (_faceCache.has(expression)) {
    return _faceCache.get(expression);
  }

  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, size, size);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const leftEyeX = 166;
  const rightEyeX = 346;
  const eyeY = 222;
  const eyeR = 58;

  const drawRoundEye = (cx, cy, r, pupilDX = 0, pupilDY = 0, pupilR = 14) => {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.lineWidth = 13;
    ctx.strokeStyle = '#141418';
    ctx.stroke();

    // Pupil
    ctx.beginPath();
    ctx.arc(cx + pupilDX, cy + pupilDY, pupilR, 0, Math.PI * 2);
    ctx.fillStyle = '#141418';
    ctx.fill();

    // Tiny crisp highlight dot
    ctx.beginPath();
    ctx.arc(cx + pupilDX - 5, cy + pupilDY - 5, Math.max(3, pupilR * 0.28), 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
  };

  if (expression === 'neutral') {
    drawRoundEye(leftEyeX, eyeY, eyeR, 0, 2, 14);
    drawRoundEye(rightEyeX, eyeY, eyeR, 0, 2, 14);

    // Subtle relaxed eyebrows
    ctx.lineWidth = 11;
    ctx.strokeStyle = '#141418';
    ctx.beginPath();
    ctx.moveTo(leftEyeX - 30, eyeY - 78);
    ctx.quadraticCurveTo(leftEyeX, eyeY - 88, leftEyeX + 30, eyeY - 78);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(rightEyeX - 30, eyeY - 78);
    ctx.quadraticCurveTo(rightEyeX, eyeY - 88, rightEyeX + 30, eyeY - 78);
    ctx.stroke();

    // Gentle friendly smile
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(216, 336);
    ctx.quadraticCurveTo(256, 362, 296, 336);
    ctx.stroke();
  } else if (expression === 'curious') {
    // Eyes glancing upward-right with curiosity
    drawRoundEye(leftEyeX, eyeY, eyeR, 8, -15, 14);
    drawRoundEye(rightEyeX, eyeY, eyeR + 4, 8, -15, 14);

    // Asymmetric eyebrows: left flat, right raised high!
    ctx.lineWidth = 12;
    ctx.strokeStyle = '#141418';
    ctx.beginPath();
    ctx.moveTo(leftEyeX - 34, eyeY - 76);
    ctx.lineTo(leftEyeX + 30, eyeY - 68);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(rightEyeX - 32, eyeY - 94);
    ctx.quadraticCurveTo(rightEyeX + 4, eyeY - 120, rightEyeX + 40, eyeY - 88);
    ctx.stroke();

    // Small puzzled 'o' curious mouth
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.ellipse(258, 344, 19, 24, 0.08, 0, Math.PI * 2);
    ctx.fillStyle = '#522626';
    ctx.fill();
    ctx.stroke();
  } else if (expression === 'happy') {
    // Classic ^_^ curved happy eyes
    ctx.lineWidth = 16;
    ctx.strokeStyle = '#141418';
    ctx.beginPath();
    ctx.arc(leftEyeX, eyeY + 18, 44, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(rightEyeX, eyeY + 18, 44, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();

    // Soft pink cheek blush ovals
    ctx.fillStyle = 'rgba(255, 118, 138, 0.58)';
    ctx.beginPath();
    ctx.ellipse(leftEyeX - 36, eyeY + 56, 28, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(rightEyeX + 36, eyeY + 56, 28, 15, 0, 0, Math.PI * 2);
    ctx.fill();

    // Big joyful D-smile
    ctx.beginPath();
    ctx.moveTo(200, 310);
    ctx.lineTo(312, 310);
    ctx.quadraticCurveTo(312, 378, 256, 378);
    ctx.quadraticCurveTo(200, 378, 200, 310);
    ctx.closePath();
    ctx.fillStyle = '#D94B5A';
    ctx.fill();
    ctx.lineWidth = 12;
    ctx.strokeStyle = '#141418';
    ctx.stroke();
  } else if (expression === 'panicked') {
    // Huge wide eyes + tiny pinprick pupils
    drawRoundEye(leftEyeX, eyeY, eyeR + 9, 0, 0, 7);
    drawRoundEye(rightEyeX, eyeY, eyeR + 9, 0, 0, 7);

    // High stressed eyebrows
    ctx.lineWidth = 10;
    ctx.strokeStyle = '#141418';
    ctx.beginPath();
    ctx.moveTo(leftEyeX - 32, eyeY - 64);
    ctx.lineTo(leftEyeX + 20, eyeY - 82);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(rightEyeX - 20, eyeY - 82);
    ctx.lineTo(rightEyeX + 32, eyeY - 64);
    ctx.stroke();

    // Anime blue sweat drop on upper right temple
    ctx.beginPath();
    ctx.moveTo(404, 134);
    ctx.quadraticCurveTo(432, 178, 424, 196);
    ctx.arc(404, 196, 20, 0, Math.PI, false);
    ctx.quadraticCurveTo(376, 178, 404, 134);
    ctx.closePath();
    ctx.fillStyle = '#6AD2FF';
    ctx.fill();
    ctx.lineWidth = 7;
    ctx.strokeStyle = '#141418';
    ctx.stroke();

    // Clenched teeth grid mouth
    const mx = 196;
    const my = 310;
    const mw = 120;
    const mh = 46;
    ctx.beginPath();
    ctx.roundRect(mx, my, mw, mh, 14);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.lineWidth = 10;
    ctx.strokeStyle = '#141418';
    ctx.stroke();

    // Teeth grid lines
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(mx + 4, my + mh / 2);
    ctx.lineTo(mx + mw - 4, my + mh / 2);
    for (let x = mx + 24; x < mx + mw; x += 24) {
      ctx.moveTo(x, my + 4);
      ctx.lineTo(x, my + mh - 4);
    }
    ctx.stroke();
  } else if (expression === 'relieved') {
    // Relaxed closed happy/relief eyes + small sweat drop + gentle sigh smile
    ctx.lineWidth = 12;
    ctx.strokeStyle = '#141418';
    ctx.beginPath();
    ctx.arc(leftEyeX, eyeY + 10, 30, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(rightEyeX, eyeY + 10, 30, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();

    // Soft relieved eyebrows
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(leftEyeX - 24, eyeY - 46);
    ctx.lineTo(leftEyeX + 18, eyeY - 56);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(rightEyeX - 18, eyeY - 56);
    ctx.lineTo(rightEyeX + 24, eyeY - 46);
    ctx.stroke();

    // Tiny relief sweat drop
    ctx.beginPath();
    ctx.moveTo(394, 162);
    ctx.quadraticCurveTo(414, 192, 408, 204);
    ctx.arc(394, 204, 14, 0, Math.PI, false);
    ctx.quadraticCurveTo(374, 192, 394, 162);
    ctx.closePath();
    ctx.fillStyle = '#6AD2FF';
    ctx.fill();
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#141418';
    ctx.stroke();

    // Gentle relieved smile
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(222, 320);
    ctx.quadraticCurveTo(256, 352, 290, 320);
    ctx.stroke();
  } else if (expression === 'aha') {
    // Sparkling Eureka eyes + huge bright smile!
    drawRoundEye(leftEyeX, eyeY, eyeR + 4, 0, -4, 16);
    drawRoundEye(rightEyeX, eyeY, eyeR + 4, 0, -4, 16);

    // Extra bright star sparkles inside eyes
    ctx.fillStyle = '#FFE055';
    [leftEyeX + 14, rightEyeX + 14].forEach((sx) => {
      ctx.beginPath();
      ctx.arc(sx, eyeY - 14, 10, 0, Math.PI * 2);
      ctx.fill();
    });

    // High delighted arched eyebrows
    ctx.lineWidth = 11;
    ctx.strokeStyle = '#141418';
    ctx.beginPath();
    ctx.moveTo(leftEyeX - 30, eyeY - 82);
    ctx.quadraticCurveTo(leftEyeX, eyeY - 104, leftEyeX + 30, eyeY - 82);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(rightEyeX - 30, eyeY - 82);
    ctx.quadraticCurveTo(rightEyeX, eyeY - 104, rightEyeX + 30, eyeY - 82);
    ctx.stroke();

    // Big cheerful open smile
    ctx.beginPath();
    ctx.moveTo(206, 314);
    ctx.lineTo(306, 314);
    ctx.quadraticCurveTo(306, 374, 256, 374);
    ctx.quadraticCurveTo(206, 374, 206, 314);
    ctx.closePath();
    ctx.fillStyle = '#D94B5A';
    ctx.fill();
    ctx.lineWidth = 11;
    ctx.strokeStyle = '#141418';
    ctx.stroke();
  } else if (expression === 'bored') {
    // Deadpan half-lidded eyes + flat unimpressed mouth (perfect for rejecting Dvorak!)
    [leftEyeX, rightEyeX].forEach((cx) => {
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, eyeY, eyeR, 0, Math.PI * 2);
      ctx.clip();
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(cx - eyeR, eyeY - 8, eyeR * 2, eyeR + 12);
      ctx.fillStyle = '#D8AE89';
      ctx.fillRect(cx - eyeR, eyeY - eyeR, eyeR * 2, eyeR - 6);
      // Side-glancing pupil
      ctx.beginPath();
      ctx.arc(cx + 14, eyeY + 12, 13, 0, Math.PI * 2);
      ctx.fillStyle = '#141418';
      ctx.fill();
      ctx.restore();

      ctx.beginPath();
      ctx.arc(cx, eyeY, eyeR, 0, Math.PI * 2);
      ctx.lineWidth = 12;
      ctx.strokeStyle = '#141418';
      ctx.stroke();

      // Flat heavy eyelid line
      ctx.beginPath();
      ctx.moveTo(cx - eyeR + 2, eyeY - 6);
      ctx.lineTo(cx + eyeR - 2, eyeY - 6);
      ctx.lineWidth = 11;
      ctx.stroke();
    });

    // Flat unimpressed mouth
    ctx.lineWidth = 12;
    ctx.strokeStyle = '#141418';
    ctx.beginPath();
    ctx.moveTo(220, 344);
    ctx.lineTo(294, 336);
    ctx.stroke();
  } else if (expression === 'skeptical') {
    // One narrowed unimpressed half-lidded eye + one raised suspicious eye + slanted "nope" mouth!
    // Left eye: half-lidded skeptical
    ctx.save();
    ctx.beginPath();
    ctx.arc(leftEyeX, eyeY, eyeR, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(leftEyeX - eyeR, eyeY - 12, eyeR * 2, eyeR + 14);
    ctx.fillStyle = '#D8AE89';
    ctx.fillRect(leftEyeX - eyeR, eyeY - eyeR, eyeR * 2, eyeR - 10);
    ctx.beginPath();
    ctx.arc(leftEyeX + 14, eyeY + 8, 13, 0, Math.PI * 2);
    ctx.fillStyle = '#141418';
    ctx.fill();
    ctx.restore();
    ctx.beginPath();
    ctx.arc(leftEyeX, eyeY, eyeR, 0, Math.PI * 2);
    ctx.lineWidth = 12;
    ctx.strokeStyle = '#141418';
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(leftEyeX - eyeR + 2, eyeY - 10);
    ctx.lineTo(leftEyeX + eyeR - 2, eyeY - 10);
    ctx.lineWidth = 11;
    ctx.stroke();

    // Right eye: open with side glance + raised eyebrow
    drawRoundEye(rightEyeX, eyeY, eyeR, 14, 0, 13);

    // Asymmetric skeptical eyebrows (left low flat, right high arched)
    ctx.lineWidth = 11;
    ctx.strokeStyle = '#141418';
    ctx.beginPath();
    ctx.moveTo(leftEyeX - 30, eyeY - 56);
    ctx.lineTo(leftEyeX + 30, eyeY - 52);
    ctx.moveTo(rightEyeX - 28, eyeY - 78);
    ctx.quadraticCurveTo(rightEyeX, eyeY - 98, rightEyeX + 32, eyeY - 72);
    ctx.stroke();

    // Slanted skeptical "nope" mouth
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(214, 344);
    ctx.quadraticCurveTo(256, 326, 298, 336);
    ctx.stroke();
  }

  const tex = makeCanvasTexture(canvas, { isColor: true });
  _faceCache.set(expression, tex);
  return tex;
}

/**
 * Dynamic LED Elevator Floor Header Canvas (e.g., "LT. 30", "LT. 01", with directional arrow).
 */
export function createFloorDisplayController() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 176;
  const ctx = canvas.getContext('2d');
  const texture = makeCanvasTexture(canvas, { isColor: true });

  let lastKey = '';

  function update(label = 'LT. 30', arrow = '', accentColor = '#FFD43B') {
    const key = `${label}|${arrow}|${accentColor}`;
    if (key === lastKey) return;
    lastKey = key;

    // Dark brushed LED bezel
    ctx.fillStyle = '#151922';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle border frame
    ctx.lineWidth = 14;
    ctx.strokeStyle = '#0B0D12';
    ctx.strokeRect(7, 7, canvas.width - 14, canvas.height - 14);

    // Inner glow plate
    ctx.fillStyle = '#1D2433';
    ctx.fillRect(20, 20, canvas.width - 40, canvas.height - 40);

    // Subtle LED scanlines
    ctx.fillStyle = 'rgba(255,255,255,0.03)';
    for (let y = 24; y < canvas.height - 24; y += 8) {
      ctx.fillRect(20, y, canvas.width - 40, 3);
    }

    // Text with warm glow
    ctx.save();
    ctx.shadowColor = accentColor;
    ctx.shadowBlur = 18;
    ctx.fillStyle = accentColor;
    ctx.font = '900 84px "Arial Black", "Segoe UI Black", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const textStr = arrow ? `${label} ${arrow}` : label;
    ctx.fillText(textStr, canvas.width / 2, canvas.height / 2 + 4);
    ctx.restore();

    texture.needsUpdate = true;
  }

  update('LT. 30', '', '#FFD43B');
  return { texture, update };
}

/**
 * Crisp 2D Indonesian Callout Decal Sign (e.g., "KABEL BAJA", "KATROL UTAMA", "DARURAT!").
 */
export function createLabelSignTexture(text, options = {}) {
  const {
    bgColor = '#FFE055',
    textColor = '#12151C',
    borderColor = '#12151C',
    subtext = '',
    width = 640,
    height = 180,
  } = options;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  // Rounded badge with bold black comic outline
  ctx.clearRect(0, 0, width, height);
  ctx.beginPath();
  ctx.roundRect(12, 12, width - 24, height - 24, 28);
  ctx.fillStyle = bgColor;
  ctx.fill();
  ctx.lineWidth = 14;
  ctx.strokeStyle = borderColor;
  ctx.stroke();

  ctx.fillStyle = textColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (subtext) {
    ctx.font = '900 54px "Arial Black", "Segoe UI Black", sans-serif';
    ctx.fillText(text, width / 2, height * 0.41, width - 84);
    ctx.font = '800 30px "Segoe UI", "Arial", sans-serif';
    ctx.fillText(subtext, width / 2, height * 0.74, width - 84);
  } else {
    ctx.font = '900 62px "Arial Black", "Segoe UI Black", sans-serif';
    ctx.fillText(text, width / 2, height / 2 + 4, width - 84);
  }

  return makeCanvasTexture(canvas, { isColor: true });
}

/**
 * Lobby floor checkerboard tile texture (warm cream & soft sand).
 */
export function createLobbyTileTexture() {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const n = 4;
  const step = size / n;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      ctx.fillStyle = (x + y) % 2 === 0 ? '#EAE1D2' : '#DFD3C0';
      ctx.fillRect(x * step, y * step, step, step);
      ctx.strokeStyle = '#C5B69F';
      ctx.lineWidth = 4;
      ctx.strokeRect(x * step, y * step, step, step);
    }
  }

  const tex = makeCanvasTexture(canvas, { isColor: true });
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

/**
 * Minimal Indonesian lobby wall poster ("LANTAI 30 — AREA LIFT").
 */
export function createLobbyPosterTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 384;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#FFF9EE';
  ctx.fillRect(0, 0, 384, 512);

  // Accent header band
  ctx.fillStyle = '#28969E';
  ctx.fillRect(24, 24, 336, 110);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 44px "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('LANTAI 30', 192, 95);

  // Stylized graphic building silhouette
  ctx.fillStyle = '#F2C94C';
  ctx.beginPath();
  ctx.arc(192, 270, 88, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 8;
  ctx.strokeStyle = '#1B2028';
  ctx.stroke();

  ctx.fillStyle = '#2C3A4E';
  ctx.fillRect(148, 224, 88, 126);
  ctx.strokeRect(148, 224, 88, 126);

  // Windows on building icon
  ctx.fillStyle = '#FFE88A';
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 3; c++) {
      ctx.fillRect(160 + c * 24, 238 + r * 24, 14, 14);
    }
  }

  ctx.fillStyle = '#1E242E';
  ctx.font = '800 30px "Segoe UI", sans-serif';
  ctx.fillText('MENARA UTAMA', 192, 434);
  ctx.font = '700 24px "Segoe UI", sans-serif';
  ctx.fillStyle = '#556070';
  ctx.fillText('ZONA LIFT EKSPRES', 192, 470);

  return makeCanvasTexture(canvas, { isColor: true });
}

/**
 * Yellow-and-black industrial hazard stripe texture (for hydraulic buffers & safety guards).
 */
export function createHazardStripeTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#FFC928';
  ctx.fillRect(0, 0, size, size);

  ctx.fillStyle = '#1A1E26';
  const stripeW = 36;
  for (let i = -size; i < size * 2; i += stripeW * 2) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + stripeW, 0);
    ctx.lineTo(i + stripeW - size, size);
    ctx.lineTo(i - size, size);
    ctx.closePath();
    ctx.fill();
  }

  const tex = makeCanvasTexture(canvas, { isColor: true });
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

/**
 * Crisp 2D comic icon badge decals:
 * - 'no_piston': Red crossed-out hydraulic piston icon ("BUKAN DIDORONG")
 * - 'eco_bolt': Glowing emerald lightning bolt ("HEMAT LISTRIK")
 * - 'no_electric': Red crossed-out lightning bolt ("TANPA LISTRIK")
 * - 'darurat': High-contrast flashing red alarm banner ("DARURAT!")
 * - 'balance': Simple visual balance badge ("LIFT + 1/2 MUATAN")
 */
export function createIconBadgeTexture(kind) {
  const width = 560;
  const height = 220;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, width, height);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const drawPanel = (bg, border = '#12151C') => {
    ctx.beginPath();
    ctx.roundRect(12, 12, width - 24, height - 24, 30);
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.lineWidth = 14;
    ctx.strokeStyle = border;
    ctx.stroke();
  };

  if (kind === 'no_piston') {
    drawPanel('#FFF5F5', '#161922');
    // Draw small piston icon on left
    ctx.fillStyle = '#7A889B';
    ctx.strokeStyle = '#161922';
    ctx.lineWidth = 8;
    ctx.fillRect(68, 124, 60, 50);
    ctx.strokeRect(68, 124, 60, 50);
    ctx.fillStyle = '#B8C4D4';
    ctx.fillRect(86, 56, 24, 68);
    ctx.strokeRect(86, 56, 24, 68);
    // Red prohibition circle + slash
    ctx.beginPath();
    ctx.arc(98, 110, 62, 0, Math.PI * 2);
    ctx.strokeStyle = '#E53935';
    ctx.lineWidth = 14;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(56, 68);
    ctx.lineTo(140, 152);
    ctx.stroke();

    ctx.fillStyle = '#C62828';
    ctx.font = '900 40px "Arial Black", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('TIDAK DIDORONG', 178, 86, width - 216);
    ctx.fillStyle = '#1E242E';
    ctx.font = '800 34px "Segoe UI", sans-serif';
    ctx.fillText('DARI BAWAH!', 178, 142, width - 216);
  } else if (kind === 'eco_bolt') {
    drawPanel('#143326', '#4FF09E');
    // Bright green lightning bolt on left
    ctx.beginPath();
    ctx.moveTo(106, 42);
    ctx.lineTo(62, 118);
    ctx.lineTo(98, 118);
    ctx.lineTo(84, 178);
    ctx.lineTo(138, 96);
    ctx.lineTo(102, 96);
    ctx.closePath();
    ctx.fillStyle = '#5BF5A4';
    ctx.fill();
    ctx.lineWidth = 8;
    ctx.strokeStyle = '#0D1F17';
    ctx.stroke();

    ctx.fillStyle = '#5BF5A4';
    ctx.font = '900 42px "Arial Black", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('HEMAT LISTRIK', 166, 86, width - 204);
    ctx.fillStyle = '#E3FFF0';
    ctx.font = '800 30px "Segoe UI", sans-serif';
    ctx.fillText('KERJA RINGAN & MULUS', 166, 142, width - 204);
  } else if (kind === 'no_electric') {
    drawPanel('#1E2634', '#FF5252');
    // Yellow lightning bolt on left
    ctx.beginPath();
    ctx.moveTo(104, 48);
    ctx.lineTo(68, 116);
    ctx.lineTo(98, 116);
    ctx.lineTo(86, 170);
    ctx.lineTo(132, 98);
    ctx.lineTo(102, 98);
    ctx.closePath();
    ctx.fillStyle = '#FFD43B';
    ctx.fill();
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#12151C';
    ctx.stroke();
    // Red circle & slash over bolt
    ctx.beginPath();
    ctx.arc(98, 110, 62, 0, Math.PI * 2);
    ctx.strokeStyle = '#FF4D4D';
    ctx.lineWidth = 14;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(56, 68);
    ctx.lineTo(140, 152);
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 40px "Arial Black", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('TANPA LISTRIK!', 176, 86, width - 214);
    ctx.fillStyle = '#FF9A9A';
    ctx.font = '800 30px "Segoe UI", sans-serif';
    ctx.fillText('100% REM MEKANIS', 176, 142, width - 214);
  } else if (kind === 'darurat') {
    drawPanel('#D32F2F', '#FFE055');
    // Warning triangle icon
    ctx.beginPath();
    ctx.moveTo(96, 52);
    ctx.lineTo(148, 160);
    ctx.lineTo(44, 160);
    ctx.closePath();
    ctx.fillStyle = '#FFE055';
    ctx.fill();
    ctx.lineWidth = 9;
    ctx.strokeStyle = '#161922';
    ctx.stroke();
    ctx.fillStyle = '#161922';
    ctx.font = '900 64px "Arial Black", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('!', 96, 122);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 60px "Arial Black", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('DARURAT!', 178, 114, width - 216);
  } else if (kind === 'balance') {
    drawPanel('#FFE055', '#12151C');
    ctx.fillStyle = '#12151C';
    ctx.font = '900 38px "Arial Black", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('BOBOT = LIFT + ½ MUATAN', width / 2, 82, width - 76);
    ctx.fillStyle = '#24523A';
    ctx.font = '900 30px "Segoe UI", sans-serif';
    ctx.fillText('SEIMBANG SEPERTI JUNGKAT-JUNGKIT', width / 2, 146, width - 76);
  }

  return makeCanvasTexture(canvas, { isColor: true });
}

/**
 * Heavy riveted iron stencil decal specifically for the Counterweight block.
 */
export function createCounterweightStencilTexture() {
  const width = 420;
  const height = 840;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#3A4352';
  ctx.fillRect(0, 0, width, height);

  // Stacked cast-iron plates
  for (let i = 0; i < 8; i++) {
    const y = 24 + i * 98;
    ctx.fillStyle = i % 2 === 0 ? '#475264' : '#3E4859';
    ctx.fillRect(20, y, width - 40, 82);
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#181C24';
    ctx.strokeRect(20, y, width - 40, 82);

    // Corner rivets
    ctx.fillStyle = '#232934';
    [[38, y + 41], [width - 38, y + 41]].forEach(([rx, ry]) => {
      ctx.beginPath();
      ctx.arc(rx, ry, 9, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  // Bold yellow-black label plate in center
  ctx.beginPath();
  ctx.roundRect(26, 300, width - 52, 236, 20);
  ctx.fillStyle = '#FFE055';
  ctx.fill();
  ctx.lineWidth = 12;
  ctx.strokeStyle = '#12151C';
  ctx.stroke();

  ctx.fillStyle = '#12151C';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 62px "Arial Black", sans-serif';
  ctx.fillText('BEBAN', width / 2, 376);
  ctx.font = '900 44px "Arial Black", sans-serif';
  ctx.fillText('PENYEIMBANG', width / 2, 456);

  return makeCanvasTexture(canvas, { isColor: true });
}
