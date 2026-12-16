import * as THREE from 'three';

function makeTex(canvas, repeatX = 1, repeatY = 1) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.needsUpdate = true;
  return tex;
}

/**
 * Hand-painted subtle Indonesian teak/mahogany wood plank texture (zero sterile flat plastic!).
 */
export function createWoodPlankTexture(opts = {}) {
  const {
    baseHex = '#A87449',
    grainHex = '#7A4E2D',
    highlightHex = '#C48F60',
    planks = 5,
    repeatX = 1,
    repeatY = 1,
  } = opts;

  const w = 512;
  const h = 512;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, w, h);

  const plankH = h / planks;
  for (let p = 0; p < planks; p++) {
    const y0 = p * plankH;
    // Slight per-plank tonal variety
    ctx.fillStyle = p % 2 === 0 ? 'rgba(255,240,210,0.06)' : 'rgba(40,20,5,0.07)';
    ctx.fillRect(0, y0, w, plankH);

    // Subtle organic wood grain streaks
    ctx.strokeStyle = grainHex;
    for (let g = 0; g < 11; g++) {
      ctx.globalAlpha = 0.14 + ((g * 7 + p * 3) % 5) * 0.03;
      ctx.lineWidth = 2 + (g % 3);
      ctx.beginPath();
      const gy = y0 + (g + 0.5) * (plankH / 11);
      ctx.moveTo(0, gy);
      for (let x = 32; x <= w; x += 32) {
        ctx.lineTo(x, gy + Math.sin(x * 0.018 + p * 2.1 + g) * 3.5);
      }
      ctx.stroke();
    }

    // Subtle warm wood highlight streak
    ctx.strokeStyle = highlightHex;
    ctx.globalAlpha = 0.16;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, y0 + plankH * 0.32);
    ctx.lineTo(w, y0 + plankH * 0.35);
    ctx.stroke();

    // Crisp plank seam groove
    ctx.globalAlpha = 0.42;
    ctx.fillStyle = '#3B2210';
    ctx.fillRect(0, y0, w, 4);
  }
  ctx.globalAlpha = 1.0;
  return makeTex(c, repeatX, repeatY);
}

/**
 * Crispy golden fried gorengan batter procedural texture (bakwan, tahu, tempe).
 */
export function createGorenganTexture(baseHex = '#D98E32', crispHex = '#A85C18') {
  const s = 256;
  const c = document.createElement('canvas');
  c.width = s;
  c.height = s;
  const ctx = c.getContext('2d');
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, s, s);

  for (let i = 0; i < 160; i++) {
    const x = ((i * 73) % s);
    const y = ((i * 137) % s);
    const r = 4 + (i % 9);
    ctx.fillStyle = i % 3 === 0 ? '#F2B857' : crispHex;
    ctx.globalAlpha = 0.25 + (i % 4) * 0.08;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1.0;
  return makeTex(c);
}

/**
 * Classic Indonesian brown/cream kertas minyak (oil-blotter sheet) texture.
 */
export function createKertasMinyakTexture() {
  const s = 256;
  const c = document.createElement('canvas');
  c.width = s;
  c.height = s;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#D9B886';
  ctx.fillRect(0, 0, s, s);

  // Crinkle crease lines & soft oil spots
  ctx.strokeStyle = 'rgba(110, 74, 34, 0.22)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 14; i++) {
    ctx.beginPath();
    ctx.moveTo((i * 41) % s, (i * 23) % s);
    ctx.lineTo((i * 97 + 60) % s, (i * 61 + 80) % s);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(130, 86, 36, 0.14)';
  for (let i = 0; i < 10; i++) {
    ctx.beginPath();
    ctx.arc((i * 59 + 30) % s, (i * 83 + 20) % s, 14 + (i % 12), 0, Math.PI * 2);
    ctx.fill();
  }
  return makeTex(c);
}

/**
 * Detailed protagonist teal shirt texture with collar, button placket, 3 buttons, chest pocket & stitching!
 */
export function createDetailedShirtTexture(shirtHex = '#24949B', accentHex = '#196C72') {
  const w = 512;
  const h = 512;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');

  // Note: Three.js CapsuleGeometry UV maps u=0.25 to +Z front center (or let's verify: u=0.5/0.25).
  // Actually CapsuleGeometry matches LatheGeometry/CylinderGeometry: u=0.25 is +X, u=0.5 is -Z, u=0.75 is -X, u=0/1 is +Z?
  // WAIT: In Three.js CylinderGeometry/CapsuleGeometry:
  // x = r * sin(theta), z = r * cos(theta), theta = u * 2*PI!
  // So u = 0 (and u = 1) is +Z (FRONT)! Let's draw placket cleanly at BOTH u = 0 & u = 1 edge, OR rotate torso mesh Y by -Math.PI so u = 0.5 is straight FRONT (+Z)!
  // Rotating the torso mesh by Y = Math.PI puts u = 0.5 dead center at +Z FRONT — zero seam splitting!
  ctx.fillStyle = shirtHex;
  ctx.fillRect(0, 0, w, h);

  // Subtle fabric weave noise
  ctx.fillStyle = 'rgba(255,255,255,0.04)';
  for (let y = 0; y < h; y += 8) {
    ctx.fillRect(0, y, w, 2);
  }

  const cx = w * 0.5; // Front center when torso.rotation.y = Math.PI!

  // Collar V-neck & folded shirt collar flaps at top
  ctx.fillStyle = '#F5C8A2';
  ctx.beginPath();
  ctx.moveTo(cx - 34, 82);
  ctx.lineTo(cx, 134);
  ctx.lineTo(cx + 34, 82);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#2FB2BA';
  ctx.strokeStyle = '#12383D';
  ctx.lineWidth = 6;
  // Left & right collar points
  ctx.beginPath();
  ctx.moveTo(cx - 64, 96);
  ctx.lineTo(cx - 12, 138);
  ctx.lineTo(cx - 46, 152);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(cx + 64, 96);
  ctx.lineTo(cx + 12, 138);
  ctx.lineTo(cx + 46, 152);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Front vertical button placket
  ctx.fillStyle = accentHex;
  ctx.fillRect(cx - 14, 132, 28, 240);
  ctx.strokeStyle = '#12383D';
  ctx.lineWidth = 4;
  ctx.strokeRect(cx - 14, 132, 28, 240);

  // 3 Crisp white-rimmed shirt buttons
  [178, 242, 306].forEach((by) => {
    ctx.beginPath();
    ctx.arc(cx, by, 9, 0, Math.PI * 2);
    ctx.fillStyle = '#F7EFE2';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#12383D';
    ctx.stroke();
  });

  // Chest pocket on viewer's right (+X when facing front)
  ctx.fillStyle = '#1F8087';
  ctx.strokeStyle = '#12383D';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(cx + 34, 186, 56, 62, [4, 4, 16, 16]);
  ctx.fill();
  ctx.stroke();

  // Dark leather belt + gold buckle near bottom of torso
  ctx.fillStyle = '#222630';
  ctx.fillRect(0, 368, w, 40);
  ctx.fillStyle = '#EAB308';
  ctx.strokeStyle = '#14161C';
  ctx.lineWidth = 5;
  ctx.fillRect(cx - 22, 366, 44, 44);
  ctx.strokeRect(cx - 22, 366, 44, 44);

  return makeTex(c);
}

/**
 * Diegetic hanging Indonesian Warung signboard ("WARUNG GORENGAN") painted on weathered wood!
 */
export function createWarungBannerTexture() {
  const w = 860;
  const h = 230;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');

  // Painted warm cream-yellow wooden signboard with deep green warung border!
  ctx.fillStyle = '#FFF3CE';
  ctx.fillRect(0, 0, w, h);

  // Subtle wood-grain horizontal lines
  ctx.fillStyle = 'rgba(130, 82, 34, 0.08)';
  for (let y = 14; y < h; y += 22) {
    ctx.fillRect(0, y, w, 5);
  }

  // Double classic Indonesian warung border (forest green + warm red-orange)
  ctx.strokeStyle = '#1F6A4A';
  ctx.lineWidth = 22;
  ctx.strokeRect(11, 11, w - 22, h - 22);
  ctx.strokeStyle = '#D94426';
  ctx.lineWidth = 6;
  ctx.strokeRect(28, 28, w - 56, h - 56);

  // Cute stylized red chili icons flanking left & right
  [82, w - 82].forEach((ix) => {
    ctx.save();
    ctx.translate(ix, h / 2);
    ctx.fillStyle = '#E02424';
    ctx.strokeStyle = '#1A1412';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(0, 8, 16, 36, 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#2E8B57';
    ctx.beginPath();
    ctx.arc(8, -26, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  });

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#B91C1C';
  ctx.font = '900 66px "Arial Black", "Segoe UI Black", sans-serif';
  ctx.fillText('WARUNG GORENGAN', w / 2, 98, w - 210);

  ctx.fillStyle = '#1F6A4A';
  ctx.font = '800 32px "Segoe UI", sans-serif';
  ctx.fillText('HANGAT • RENYAH • CABAI RAWIT', w / 2, 162, w - 210);

  return makeTex(c);
}

/**
 * Diegetic physical miniature wooden tabletop easel sign ("RASA PEDAS")!
 */
export function createRasaPedasWoodSignTexture(stamped = false) {
  const w = 640;
  const h = 320;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');

  // Warm painted wooden board with subtle grain
  ctx.fillStyle = '#F3DFBA';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = 'rgba(110, 68, 28, 0.09)';
  for (let y = 18; y < h; y += 26) {
    ctx.fillRect(0, y, w, 6);
  }

  // Dark carved wood border + 4 brass corner nails
  ctx.strokeStyle = '#4A2C14';
  ctx.lineWidth = 18;
  ctx.strokeRect(9, 9, w - 18, h - 18);

  ctx.fillStyle = '#38200D';
  [[38, 38], [w - 38, 38], [38, h - 38], [w - 38, h - 38]].forEach(([nx, ny]) => {
    ctx.beginPath();
    ctx.arc(nx, ny, 10, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#7C2D12';
  ctx.font = '900 72px "Arial Black", sans-serif';
  ctx.fillText('"RASA', w / 2, 118, w - 90);
  ctx.fillText('PEDAS"', w / 2, 206, w - 90);

  if (stamped) {
    // Diagonal bold stamped red ink impression: "BUKAN RASA!"
    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.rotate(-0.14);
    ctx.fillStyle = 'rgba(217, 38, 38, 0.94)';
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.roundRect(-270, -76, 540, 152, 20);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#7F1D1D';
    ctx.lineWidth = 6;
    ctx.strokeRect(-254, -60, 508, 120);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 66px "Arial Black", sans-serif';
    ctx.fillText('BUKAN RASA!', 0, 4, 480);
    ctx.restore();
  }

  return makeTex(c);
}

/**
 * Procedural ceramic kitchen tile texture (ready for Act 5 Kitchen!).
 */
export function createCeramicTileTexture(tileHex = '#F6F4EE', groutHex = '#CBD5E1', repeatX = 4, repeatY = 3) {
  const s = 256;
  const c = document.createElement('canvas');
  c.width = s;
  c.height = s;
  const ctx = c.getContext('2d');
  ctx.fillStyle = tileHex;
  ctx.fillRect(0, 0, s, s);
  ctx.strokeStyle = groutHex;
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, s - 8, s - 8);
  // Subtle ceramic sheen corner
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.fillRect(14, 14, 42, 10);
  return makeTex(c, repeatX, repeatY);
}

/**
 * Procedural speckled stone texture for Cobek Batu (Act 7!).
 */
export function createStoneSpeckleTexture(baseHex = '#5B6068') {
  const s = 256;
  const c = document.createElement('canvas');
  c.width = s;
  c.height = s;
  const ctx = c.getContext('2d');
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, s, s);
  for (let i = 0; i < 240; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#3E434A' : '#858B94';
    ctx.globalAlpha = 0.35;
    ctx.beginPath();
    ctx.arc((i * 67) % s, (i * 113) % s, 2 + (i % 4), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1.0;
  return makeTex(c);
}
