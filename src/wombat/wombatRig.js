import * as THREE from 'three';
import { createToonMaterial, createFlatMaterial } from '../toonMaterials.js';

const wombatFaceCache = new Map();

/**
 * Crisp 2D CanvasTexture facial expressions for the 3D Toon Wombat (NO lip-sync).
 * Expressions: 'happy' | 'proud' | 'squinting' | 'curious' | 'neutral'
 */
export function getWombatFaceTexture(expression = 'happy') {
  if (wombatFaceCache.has(expression)) return wombatFaceCache.get(expression);

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 512, 512);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const lx = 166;
  const rx = 346;
  const ey = 212;

  // Soft rosy anime/toon cheeks below eyes
  const drawCheeks = (alpha = 0.45) => {
    ctx.fillStyle = `rgba(240, 128, 128, ${alpha})`;
    ctx.beginPath();
    ctx.ellipse(122, 266, 36, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(390, 266, 36, 22, 0, 0, Math.PI * 2);
    ctx.fill();
  };

  if (expression === 'happy') {
    drawCheeks(0.55);
    // Cheerful ^_^ arched eyes
    ctx.strokeStyle = '#181412';
    ctx.lineWidth = 18;
    [lx, rx].forEach((cx) => {
      ctx.beginPath();
      ctx.arc(cx, ey + 18, 42, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
    });
    // Cute curved W-smile below nose space
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.arc(236, 326, 20, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(276, 326, 20, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.stroke();
  } else if (expression === 'proud') {
    drawCheeks(0.58);
    // Joyful proud ^_^ eyes + high cheerful curved brows (never grumpy!)
    ctx.strokeStyle = '#181412';
    ctx.lineWidth = 17;
    [lx, rx].forEach((cx) => {
      ctx.beginPath();
      ctx.arc(cx, ey + 18, 40, Math.PI * 1.14, Math.PI * 1.86);
      ctx.stroke();
    });
    // High cheerful arched eyebrows
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.arc(lx, ey - 28, 30, Math.PI * 1.22, Math.PI * 1.78);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(rx, ey - 28, 30, Math.PI * 1.22, Math.PI * 1.78);
    ctx.stroke();
    // Wide proud smile
    ctx.lineWidth = 13;
    ctx.beginPath();
    ctx.arc(256, 316, 42, 0.14 * Math.PI, 0.86 * Math.PI);
    ctx.stroke();
  } else if (expression === 'squinting') {
    drawCheeks(0.32);
    // Nearsighted squinting > < eyes
    ctx.strokeStyle = '#181412';
    ctx.lineWidth = 16;
    // Left >
    ctx.beginPath();
    ctx.moveTo(lx - 34, ey - 26);
    ctx.lineTo(lx + 26, ey);
    ctx.lineTo(lx - 34, ey + 26);
    ctx.stroke();
    // Right <
    ctx.beginPath();
    ctx.moveTo(rx + 34, ey - 26);
    ctx.lineTo(rx - 26, ey);
    ctx.lineTo(rx + 34, ey + 26);
    ctx.stroke();
    // Slightly puzzled small wavy mouth
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(224, 336);
    ctx.quadraticCurveTo(256, 324, 288, 338);
    ctx.stroke();
  } else if (expression === 'curious') {
    drawCheeks(0.38);
    // Big round toon eyes + one raised brow
    [lx, rx].forEach((cx) => {
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#181412';
      ctx.lineWidth = 13;
      ctx.beginPath();
      ctx.arc(cx, ey, 40, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#181412';
      ctx.beginPath();
      ctx.arc(cx + 8, ey - 2, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(cx + 15, ey - 10, 6.5, 0, Math.PI * 2);
      ctx.fill();
    });
    // Left flat brow, right raised brow
    ctx.strokeStyle = '#181412';
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(lx - 34, ey - 58);
    ctx.lineTo(lx + 34, ey - 54);
    ctx.moveTo(rx - 32, ey - 76);
    ctx.quadraticCurveTo(rx, ey - 94, rx + 36, ey - 68);
    ctx.stroke();
    // Cute 'o' mouth
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.arc(256, 334, 14, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    // 'neutral' — adorable shiny round eyes
    drawCheeks(0.42);
    [lx, rx].forEach((cx) => {
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#181412';
      ctx.lineWidth = 13;
      ctx.beginPath();
      ctx.arc(cx, ey, 38, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#181412';
      ctx.beginPath();
      ctx.arc(cx, ey + 2, 19, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(cx + 8, ey - 8, 7, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.strokeStyle = '#181412';
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.arc(238, 328, 17, 0.1 * Math.PI, 0.88 * Math.PI);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(274, 328, 17, 0.12 * Math.PI, 0.9 * Math.PI);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  wombatFaceCache.set(expression, tex);
  return tex;
}

function createBlurryLensTexture() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = 'rgba(210, 240, 255, 0.78)';
  ctx.fillRect(0, 0, 128, 128);
  // Comical thick-bottle spiral rings!
  ctx.strokeStyle = 'rgba(70, 130, 180, 0.65)';
  ctx.lineWidth = 7;
  [22, 40, 56].forEach((r) => {
    ctx.beginPath();
    ctx.arc(64, 64, r, 0, Math.PI * 2);
    ctx.stroke();
  });
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Stylized 3D Toon Wombat matching the @MimpibasahWNI miniature diorama art style:
 * - Chubby rounded matte taupe-brown capsule body + cream belly
 * - Cute chunky head merged snugly (no neck) + dark button nose + rounded ears
 * - Crisp swappable 2D facial expression CanvasTexture (happy/proud/squinting/curious/neutral)
 * - 4 short stubby animated legs with paws touching y = 0 cleanly (zero floor clipping!)
 * - Optional comical blurry glasses for Act 4
 */
export function createWombatRig(options = {}) {
  const {
    furColor = 0x91755e,
    bellyColor = 0xcbb59d,
    earInnerColor = 0xdba39a,
    noseColor = 0x261f1c,
    pawColor = 0x5c4738,
    scale = 1.0,
  } = options;

  const root = new THREE.Group();
  root.name = 'wombat_rig';
  root.scale.setScalar(scale);

  const furMat = createToonMaterial(furColor, { outlineThickness: 0.0034 });
  const bellyMat = createToonMaterial(bellyColor, { outline: false });
  const earInnerMat = createToonMaterial(earInnerColor, { outline: false });
  const noseMat = createToonMaterial(noseColor, { outlineThickness: 0.0022 });
  const pawMat = createToonMaterial(pawColor, { outlineThickness: 0.0026 });

  const bodyPivot = new THREE.Group();
  bodyPivot.position.set(0, 0.45, 0);
  root.add(bodyPivot);

  // 1. Chubby horizontal capsule torso
  const torsoGeo = new THREE.CapsuleGeometry(0.34, 0.42, 10, 22);
  torsoGeo.rotateX(Math.PI / 2);
  const torso = new THREE.Mesh(torsoGeo, furMat);
  torso.position.set(0, 0.02, -0.06);
  torso.scale.set(1.06, 0.94, 1.02);
  torso.castShadow = true;
  torso.receiveShadow = true;
  bodyPivot.add(torso);

  // Soft cream belly patch
  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.28, 18, 14), bellyMat);
  belly.position.set(0, -0.10, -0.02);
  belly.scale.set(0.95, 0.72, 1.32);
  bodyPivot.add(belly);

  // Cute tiny nub tail at the rear
  const tail = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 10), furMat);
  tail.position.set(0, 0.01, -0.47);
  tail.scale.set(1.0, 0.9, 0.85);
  bodyPivot.add(tail);

  // 2. Chunky Head Group (merged smoothly at front +Z, no neck!)
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.12, 0.34);
  bodyPivot.add(headGroup);

  const headR = 0.305;
  const headMesh = new THREE.Mesh(new THREE.SphereGeometry(headR, 24, 18), furMat);
  headMesh.scale.set(1.08, 0.96, 0.98);
  headMesh.castShadow = true;
  headGroup.add(headMesh);

  // Soft rounded snout bump + adorable dark button nose
  const snout = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 12), bellyMat);
  snout.position.set(0, -0.055, 0.255);
  snout.scale.set(1.22, 0.82, 0.65);
  headGroup.add(snout);

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.074, 14, 10), noseMat);
  nose.position.set(0, -0.022, 0.325);
  nose.scale.set(1.25, 0.82, 0.62);
  headGroup.add(nose);

  // Curved 2D Expression Decal Patch centered cleanly on front +Z of head
  const faceGeo = new THREE.SphereGeometry(
    headR + 0.008,
    22,
    18,
    Math.PI * 0.5 - 0.76,
    1.52,
    Math.PI * 0.5 - 0.64,
    1.28
  );
  faceGeo.scale(1.08, 0.96, 0.98);
  const faceMat = createFlatMaterial(0xffffff, {
    map: getWombatFaceTexture('happy'),
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  const faceMesh = new THREE.Mesh(faceGeo, faceMat);
  faceMesh.renderOrder = 6;
  headGroup.add(faceMesh);

  // Two cute rounded wombat ears
  [-1, 1].forEach((sx) => {
    const earGroup = new THREE.Group();
    earGroup.position.set(sx * 0.22, 0.245, -0.02);
    earGroup.rotation.z = -sx * 0.36;
    earGroup.rotation.x = 0.12;
    const outerEar = new THREE.Mesh(new THREE.SphereGeometry(0.105, 14, 12), furMat);
    outerEar.scale.set(0.88, 1.12, 0.52);
    earGroup.add(outerEar);

    const innerEar = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 10), earInnerMat);
    innerEar.position.set(0, 0, 0.036);
    innerEar.scale.set(0.82, 1.05, 0.35);
    earGroup.add(innerEar);
    headGroup.add(earGroup);
  });

  // Optional Comical Thick Blurry Glasses (hidden by default; shown in Act 4!)
  const glassesGroup = new THREE.Group();
  glassesGroup.visible = false;
  const gFrameMat = createToonMaterial(0x1b2028, { outlineThickness: 0.0018 });
  const gLensMat = createFlatMaterial(0xffffff, {
    map: createBlurryLensTexture(),
    transparent: true,
    opacity: 0.92,
  });
  [-0.105, 0.105].forEach((gx) => {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.092, 0.018, 8, 20), gFrameMat);
    rim.position.set(gx, 0.055, 0.315);
    glassesGroup.add(rim);
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.086, 18), gLensMat);
    lens.position.set(gx, 0.055, 0.312);
    glassesGroup.add(lens);
  });
  const gBridge = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.02, 0.02), gFrameMat);
  gBridge.position.set(0, 0.058, 0.318);
  glassesGroup.add(gBridge);
  headGroup.add(glassesGroup);

  // 3. Four Stubby Cute Legs (exact geometry so paw bottom sits flush at y = 0.00!)
  // Hip pivot is at y = 0.24; leg cylinder extends down 0.16, paw sphere (r=0.08, scaleY=0.65 -> halfH=0.052) at local y=-0.188 -> bottom = 0.24 - 0.188 - 0.052 = 0.00!
  function buildLeg(x, z) {
    const hip = new THREE.Group();
    hip.position.set(x, 0.24, z);
    root.add(hip);

    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.075, 0.18, 12), furMat);
    upper.position.set(0, -0.08, 0);
    upper.castShadow = true;
    hip.add(upper);

    const paw = new THREE.Mesh(new THREE.SphereGeometry(0.086, 12, 10), pawMat);
    paw.scale.set(1.05, 0.62, 1.32);
    paw.position.set(0, -0.186, 0.028);
    paw.castShadow = true;
    hip.add(paw);

    return hip;
  }

  const legFL = buildLeg(-0.20, 0.20);
  const legFR = buildLeg(0.20, 0.20);
  const legBL = buildLeg(-0.21, -0.24);
  const legBR = buildLeg(0.21, -0.24);

  let currentExpr = 'happy';

  function setExpression(expr) {
    if (expr === currentExpr) return;
    currentExpr = expr;
    faceMat.map = getWombatFaceTexture(expr);
    faceMat.needsUpdate = true;
  }

  function setPose(opts = {}) {
    const {
      time = 0,
      walkPhase = 0,
      walkAmp = 0,
      bob = 0,
      headYaw = 0,
      headPitch = 0,
      headRoll = 0,
      bodyPitch = 0,
      expression = 'happy',
      glasses = false,
    } = opts;

    setExpression(expression);
    glassesGroup.visible = Boolean(glasses);

    const idleBreath = Math.sin(time * 3.1) * 0.012;
    const waddleBounce = Math.abs(Math.sin(walkPhase)) * 0.032 * walkAmp;
    bodyPivot.position.y = 0.45 + idleBreath + bob + waddleBounce;
    bodyPivot.rotation.z = Math.sin(walkPhase) * 0.07 * walkAmp;
    bodyPivot.rotation.x = bodyPitch;

    headGroup.rotation.y = headYaw;
    headGroup.rotation.x = headPitch + Math.sin(time * 2.4) * 0.025;
    headGroup.rotation.z = headRoll;

    const swing = Math.sin(walkPhase) * 0.48 * walkAmp;
    legFL.rotation.x = swing;
    legBR.rotation.x = swing;
    legFR.rotation.x = -swing;
    legBL.rotation.x = -swing;
  }

  return {
    root,
    bodyPivot,
    headGroup,
    setExpression,
    setPose,
  };
}
