import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { createToonMaterial, createFlatMaterial } from '../toonMaterials.js';

function makeTex(canvas) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Clean, cute, non-gross stylized matte toy-dice Wombat Cube!
 * Soft beveled edges + warm cocoa/wood-block matte brown + crisp uniform black outline.
 */
export function createWombatCubeMesh(size = 0.36, colorHex = 0x7b5338, outlineThickness = 0.0032) {
  const radius = size * 0.14;
  const geo = new RoundedBoxGeometry(size, size, size, 3, radius);
  const mat = createToonMaterial(colorHex, { outlineThickness });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

/**
 * Clean bold pill/badge 2D decal texture (guaranteed sharp, zero UV mirroring).
 */
export function createWombatBadgeTexture(text, opts = {}) {
  const {
    bg = '#FFF8E7',
    fg = '#1E1A16',
    border = '#181412',
    subtext = '',
    subColor = '#D96B27',
    width = 640,
    height = 180,
    fontSize = 62,
  } = opts;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  ctx.beginPath();
  ctx.roundRect(10, 10, width - 20, height - 20, 32);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.lineWidth = 12;
  ctx.strokeStyle = border;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = fg;
  ctx.font = `900 ${fontSize}px "Arial Black", "Segoe UI Black", sans-serif`;
  if (subtext) {
    ctx.fillText(text, width / 2, height * 0.40, width - 64);
    ctx.fillStyle = subColor;
    ctx.font = '800 32px "Segoe UI", sans-serif';
    ctx.fillText(subtext, width / 2, height * 0.74, width - 64);
  } else {
    ctx.fillText(text, width / 2, height / 2 + 2, width - 64);
  }

  return makeTex(canvas);
}

/**
 * "AUSTRALIA" warm outback badge with stylized mini continent icon!
 */
export function createAustraliaBadgeTexture() {
  const w = 560;
  const h = 156;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  ctx.beginPath();
  ctx.roundRect(10, 10, w - 20, h - 20, 34);
  ctx.fillStyle = '#FFF5DF';
  ctx.fill();
  ctx.lineWidth = 11;
  ctx.strokeStyle = '#1C1814';
  ctx.stroke();

  // Mini stylized Australia continent silhouette on left
  ctx.save();
  ctx.translate(48, 34);
  ctx.fillStyle = '#D96B27';
  ctx.strokeStyle = '#1C1814';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(14, 46);
  ctx.lineTo(24, 22);
  ctx.lineTo(50, 14);
  ctx.lineTo(66, 22);
  ctx.lineTo(80, 10);
  ctx.lineTo(100, 34);
  ctx.lineTo(96, 62);
  ctx.lineTo(76, 76);
  ctx.lineTo(56, 66);
  ctx.lineTo(26, 68);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(82, 86, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = '#1E1915';
  ctx.font = '900 56px "Arial Black", "Segoe UI Black", sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('AUSTRALIA', 176, h / 2 + 3, 340);

  return makeTex(canvas);
}

/**
 * Animated Counter Board ("100 KUBUS / SETIAP MALAM") controller for Shot 1B!
 */
export function createCubeCounterController() {
  const w = 540;
  const h = 190;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  const texture = makeTex(canvas);
  let lastVal = -1;

  function update(count = 0) {
    const v = Math.max(0, Math.min(100, Math.round(count)));
    if (v === lastVal) return;
    lastVal = v;

    ctx.clearRect(0, 0, w, h);
    ctx.beginPath();
    ctx.roundRect(10, 10, w - 20, h - 20, 30);
    ctx.fillStyle = '#1C2A44';
    ctx.fill();
    ctx.lineWidth = 11;
    ctx.strokeStyle = '#FFE055';
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#FFE055';
    ctx.font = '900 74px "Arial Black", sans-serif';
    ctx.fillText(`${v} KUBUS`, w / 2, 74, w - 56);

    ctx.fillStyle = '#E6F0FF';
    ctx.font = '800 32px "Segoe UI", sans-serif';
    ctx.fillText('SETIAP MALAM', w / 2, 142, w - 56);

    texture.needsUpdate = true;
  }

  update(1);
  return { texture, update };
}

/**
 * Crisp 4-point golden sparkle star texture for Shot 1A dice gleam & Act 3/5 shine.
 */
export function createSparkleStarTexture(color = '#FFF08A') {
  const s = 128;
  const canvas = document.createElement('canvas');
  canvas.width = s;
  canvas.height = s;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, s, s);

  ctx.fillStyle = color;
  ctx.strokeStyle = '#1A1612';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(64, 8);
  ctx.quadraticCurveTo(64, 64, 120, 64);
  ctx.quadraticCurveTo(64, 64, 64, 120);
  ctx.quadraticCurveTo(64, 64, 8, 64);
  ctx.quadraticCurveTo(64, 64, 64, 8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  return makeTex(canvas);
}

/**
 * Shot 2A Comedy Myth Card: clean square frame "?" OR clean circle "BULAT BIASA"!
 */
export function createShapeMythCardTexture(mode = 'square') {
  const w = 440;
  const h = 440;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  ctx.beginPath();
  ctx.roundRect(12, 12, w - 24, h - 24, 38);
  ctx.fillStyle = mode === 'square' ? '#FFF8E8' : '#E8FBF4';
  ctx.fill();
  ctx.lineWidth = 14;
  ctx.strokeStyle = mode === 'square' ? '#1E1A16' : '#1E7E66';
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (mode === 'square') {
    // Dashed square icon + "?"
    ctx.strokeStyle = '#8B5A3C';
    ctx.fillStyle = '#F6DFC4';
    ctx.lineWidth = 16;
    ctx.beginPath();
    ctx.roundRect(110, 74, 220, 220, 18);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#8B5A3C';
    ctx.font = '900 130px "Arial Black", sans-serif';
    ctx.fillText('?', 220, 192);

    ctx.fillStyle = '#241E18';
    ctx.font = '900 44px "Arial Black", sans-serif';
    ctx.fillText('PERSEGI?', 220, 366);
  } else {
    // Clean round circle icon + check mark
    ctx.strokeStyle = '#1E7E66';
    ctx.fillStyle = '#B8F0DB';
    ctx.lineWidth = 16;
    ctx.beginPath();
    ctx.arc(220, 184, 108, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#14604C';
    ctx.lineWidth = 22;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(172, 188);
    ctx.lineTo(206, 222);
    ctx.lineTo(274, 150);
    ctx.stroke();

    ctx.fillStyle = '#14604C';
    ctx.font = '900 42px "Arial Black", sans-serif';
    ctx.fillText('BULAT BIASA', 220, 366);
  }

  return makeTex(canvas);
}

/**
 * Big Bold Red "X / SALAH BESAR!" Stamp Overlay (transparent background)!
 */
export function createRedWrongStampTexture() {
  const w = 540;
  const h = 380;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, w, h);

  // Giant bold red X
  ctx.strokeStyle = '#D92626';
  ctx.lineWidth = 34;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(165, 42);
  ctx.lineTo(375, 212);
  ctx.moveTo(375, 42);
  ctx.lineTo(165, 212);
  ctx.stroke();

  // Red stamp pill banner at bottom
  ctx.beginPath();
  ctx.roundRect(22, 232, w - 44, 122, 26);
  ctx.fillStyle = '#D92626';
  ctx.fill();
  ctx.lineWidth = 12;
  ctx.strokeStyle = '#FFFFFF';
  ctx.stroke();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 56px "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('SALAH BESAR!', w / 2, 294, w - 76);

  return makeTex(canvas);
}

/**
 * Yellow 3D Tape Measure Strip Texture ("~10 METER!") for Shot 2B!
 */
export function createTapeMeasureTexture() {
  const w = 768;
  const h = 140;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#FFD538';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#181410';
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, w - 10, h - 10);

  // Ruler tick marks along top edge
  ctx.fillStyle = '#181410';
  for (let i = 0; i < 32; i++) {
    const x = 18 + i * 23.5;
    const th = i % 4 === 0 ? 34 : 18;
    ctx.fillRect(x, 8, 4, th);
  }

  ctx.fillStyle = '#181410';
  ctx.font = '900 66px "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('~10 METER!', w / 2, 92, w - 40);

  return makeTex(canvas);
}

/**
 * Dynamic Flipping Calendar Controller ("HARI 1" .. "HARI 14") for Shot 2C!
 */
export function createCalendarController() {
  const w = 320;
  const h = 340;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  const texture = makeTex(canvas);
  let lastDay = -1;

  function update(day = 1) {
    const d = Math.max(1, Math.min(14, Math.round(day)));
    if (d === lastDay) return;
    lastDay = d;

    ctx.clearRect(0, 0, w, h);
    ctx.beginPath();
    ctx.roundRect(12, 14, w - 24, h - 26, 26);
    ctx.fillStyle = '#FFFDF7';
    ctx.fill();
    ctx.lineWidth = 12;
    ctx.strokeStyle = '#1C1814';
    ctx.stroke();

    // Red top calendar header
    ctx.beginPath();
    ctx.roundRect(18, 20, w - 36, 90, [20, 20, 0, 0]);
    ctx.fillStyle = '#D93838';
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 44px "Arial Black", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('HARI KE', w / 2, 68);

    ctx.fillStyle = '#1A1612';
    ctx.font = '900 132px "Arial Black", sans-serif';
    ctx.fillText(String(d), w / 2, 222);

    texture.needsUpdate = true;
  }

  update(1);
  return { texture, update };
}

/**
 * Wooden Stake Territory Sign Texture ("INI WILAYAHKU!") for Shot 4C!
 */
export function createWoodenSignTexture() {
  const w = 640;
  const h = 240;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  ctx.beginPath();
  ctx.roundRect(10, 10, w - 20, h - 20, 26);
  ctx.fillStyle = '#D89E5A';
  ctx.fill();
  ctx.lineWidth = 14;
  ctx.strokeStyle = '#3D2614';
  ctx.stroke();

  // Subtle wood grain stripes
  ctx.fillStyle = 'rgba(92, 54, 24, 0.14)';
  ctx.fillRect(24, 48, w - 48, 12);
  ctx.fillRect(24, 178, w - 48, 14);

  // Corner nail dots
  ctx.fillStyle = '#3D2614';
  [[44, 44], [w - 44, 44], [44, h - 44], [w - 44, h - 44]].forEach(([nx, ny]) => {
    ctx.beginPath();
    ctx.arc(nx, ny, 9, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.fillStyle = '#241409';
  ctx.font = '900 62px "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('INI', w / 2, 86, w - 80);
  ctx.fillText('WILAYAHKU!', w / 2, 162, w - 80);

  return makeTex(canvas);
}

/**
 * Crisp Cyan Engineering Blueprint Mat ("BLUEPRINT KUBUS") for Shot 5A!
 */
export function createBlueprintMatTexture() {
  const w = 1024;
  const h = 680;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  // Deep classic engineering blueprint blue
  ctx.fillStyle = '#144B82';
  ctx.fillRect(0, 0, w, h);

  // Subtle technical grid
  ctx.strokeStyle = 'rgba(160, 224, 255, 0.22)';
  ctx.lineWidth = 2;
  for (let x = 32; x < w; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = 32; y < h; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  // Crisp double technical border
  ctx.strokeStyle = '#D8F3FF';
  ctx.lineWidth = 8;
  ctx.strokeRect(22, 22, w - 44, h - 44);
  ctx.lineWidth = 3;
  ctx.strokeRect(36, 36, w - 72, h - 72);

  // Center isometric cube technical sketch + 90° callouts
  ctx.strokeStyle = '#9BE5FF';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(w / 2, 310, 170, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([14, 10]);
  ctx.beginPath();
  ctx.arc(w / 2, 310, 215, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Side dimension annotations
  ctx.fillStyle = '#E8F9FF';
  ctx.font = '800 34px "Courier New", monospace';
  ctx.textAlign = 'left';
  ctx.fillText('SUDUT: 90°', 70, 104);
  ctx.fillText('SIMETRI: 4-SISI', 70, 152);
  ctx.textAlign = 'right';
  ctx.fillText('BIO-ENG 100%', w - 70, 104);
  ctx.fillText('ANTI GULING', w - 70, 152);

  // Bold bottom title bar: "BLUEPRINT KUBUS"
  ctx.fillStyle = '#0D355E';
  ctx.fillRect(190, 520, w - 380, 96);
  ctx.strokeStyle = '#FFE055';
  ctx.lineWidth = 6;
  ctx.strokeRect(190, 520, w - 380, 96);

  ctx.fillStyle = '#FFE055';
  ctx.font = '900 54px "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('BLUEPRINT KUBUS', w / 2, 570, w - 410);

  return makeTex(canvas);
}

/**
 * Helper to create a clean flat decal plane mesh with sharp 2D CanvasTexture.
 */
export function createBadgePlane(texture, width, height) {
  const mat = createFlatMaterial(0xffffff, {
    map: texture,
    transparent: true,
    side: THREE.DoubleSide,
  });
  return new THREE.Mesh(new THREE.PlaneGeometry(width, height), mat);
}
