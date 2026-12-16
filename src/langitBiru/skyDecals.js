import * as THREE from 'three';
import { createFlatMaterial } from '../toonMaterials.js';

function makeTex(canvas) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Clean bold pill/badge 2D decal texture (sharp, readable on mobile Shorts, zero UV mirroring).
 */
export function createSkyBadgeTexture(text, opts = {}) {
  const {
    bg = '#FFFDF5',
    fg = '#181C24',
    border = '#14161C',
    subtext = '',
    subColor = '#2563EB',
    width = 640,
    height = 176,
    fontSize = 58,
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
 * Bold Red "X / BUKAN PANTULAN LAUT!" Stamp Overlay (transparent background)!
 */
export function createNoOceanStampTexture() {
  const w = 640;
  const h = 420;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, w, h);

  // Giant bold red X with crisp white outer outline so it pops over blue ocean!
  const drawX = (color, lw) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = lw;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(205, 38);
    ctx.lineTo(435, 212);
    ctx.moveTo(435, 38);
    ctx.lineTo(205, 212);
    ctx.stroke();
  };
  drawX('#FFFFFF', 50);
  drawX('#DC2626', 34);

  // Crisp red pill banner at bottom
  ctx.beginPath();
  ctx.roundRect(16, 232, w - 32, 166, 28);
  ctx.fillStyle = '#DC2626';
  ctx.fill();
  ctx.lineWidth = 12;
  ctx.strokeStyle = '#FFFFFF';
  ctx.stroke();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 52px "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('BUKAN', w / 2, 286, w - 72);
  ctx.fillText('PANTULAN LAUT!', w / 2, 348, w - 72);

  return makeTex(canvas);
}

/**
 * Crisp 4-point star/sparkle texture for space & optical prism shimmer.
 */
export function createStarSparkleTexture(color = '#FFF8C5', strokeColor = '#14161C') {
  const s = 128;
  const canvas = document.createElement('canvas');
  canvas.width = s;
  canvas.height = s;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, s, s);

  ctx.fillStyle = color;
  ctx.strokeStyle = strokeColor;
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
 * Glossy 2D Molecule Label Texture ("N₂" or "O₂") for atmosphere & pinball bumpers!
 */
export function createMoleculeLabelTexture(symbol = 'N₂', bg = '#93C5FD', fg = '#0F172A') {
  const s = 256;
  const canvas = document.createElement('canvas');
  canvas.width = s;
  canvas.height = s;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, s, s);

  ctx.beginPath();
  ctx.arc(128, 128, 108, 0, Math.PI * 2);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.lineWidth = 14;
  ctx.strokeStyle = '#0F172A';
  ctx.stroke();

  // Subtle cartoon highlight arc
  ctx.beginPath();
  ctx.arc(92, 86, 22, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.fill();

  ctx.fillStyle = fg;
  ctx.font = '900 104px "Arial Black", "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(symbol, 128, 134);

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
