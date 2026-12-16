import * as THREE from 'three';
import { createToonMaterial, createFlatMaterial } from '../toonMaterials.js';
import { createCharacterRig } from '../characterRig.js';
import { createMoleculeLabelTexture, createStarSparkleTexture, createBadgePlane } from './skyDecals.js';

function easeInOutCubic(x) {
  const t = Math.max(0, Math.min(1, x));
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/**
 * Dynamic Vertical Gradient Sky Backdrop Controller (smoothly blends Midday Blue -> Warm Golden-Orange Sunset!)
 */
function createGradientSkyBackdrop() {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  let lastKey = -1;

  const lerpC = (a, b, t) => Math.round(a + (b - a) * t);
  const rgb = (c1, c2, t) => `rgb(${lerpC(c1[0], c2[0], t)},${lerpC(c1[1], c2[1], t)},${lerpC(c1[2], c2[2], t)})`;

  function update(blend = 0) {
    const q = Math.round(blend * 100);
    if (q === lastKey) return;
    lastKey = q;
    const b = q / 100;

    // Daytime Blue -> Magical Half-Blue / Warm Sunset Gold-Orange Gradient!
    const top = rgb([46, 134, 222], [38, 92, 178], b);
    const mid = rgb([92, 184, 246], [234, 126, 74], b);
    const bot = rgb([162, 220, 255], [255, 198, 108], b);

    const g = ctx.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0.0, top);
    g.addColorStop(0.56, mid);
    g.addColorStop(1.0, bot);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 512);
    tex.needsUpdate = true;
  }

  update(0);
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 16),
    createFlatMaterial(0xffffff, { map: tex, depthWrite: false })
  );
  mesh.position.set(0, 3.4, -5.5);
  return { mesh, update };
}

/**
 * BABAK 6 (77.40s - 88.60s) — "Penutup: Pinball Cahaya di Atas Kepalamu"
 *
 * Shot 6A (77.40 - 88.60s): Lush green hill diorama with sky smoothly blending from bright blue
 *   into a gorgeous golden-orange sunset gradient! Protagonist sits relaxed gazing upward (happy ^_^).
 *   Camera tilts upward slowly revealing a translucent magical layer in the sky where glowing
 *   N₂ & O₂ molecules gently bounce twinkling cyan & golden-orange pinball light particles
 *   right above Protagonist's head! Calm clean final hold until 88.60s.
 */
export function createSkyAct6Scene() {
  const group = new THREE.Group();
  group.name = 'sky_act6_magical_closing';

  // Smooth procedural gradient sky backdrop
  const skyGrad = createGradientSkyBackdrop();
  group.add(skyGrad.mesh);

  // Rolling green diorama hill + stylized tree + wildflowers
  const grassMat = createToonMaterial(0x63a347, { outlineThickness: 0.0030 });
  const hill = new THREE.Mesh(new THREE.SphereGeometry(4.2, 32, 22), grassMat);
  hill.scale.set(1.25, 0.34, 1.0);
  hill.position.set(0, -1.428, 0);
  hill.receiveShadow = true;
  group.add(hill);

  const treeGroup = new THREE.Group();
  treeGroup.position.set(-1.18, -0.10, -1.0);
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.15, 1.05, 12), createToonMaterial(0x7d5336, { outlineThickness: 0.0028 }));
  trunk.position.y = 0.52;
  treeGroup.add(trunk);
  const leafMat = createToonMaterial(0x478a3e, { outlineThickness: 0.0030 });
  [
    [0, 1.22, 0, 0.50],
    [-0.32, 1.02, 0.08, 0.34],
    [0.32, 1.04, -0.05, 0.36],
  ].forEach(([cx, cy, cz, r]) => {
    const p = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), leafMat);
    p.position.set(cx, cy, cz);
    treeGroup.add(p);
  });
  group.add(treeGroup);

  // Protagonist seated comfortably on the lush hill gazing upward (happy ^_^)!
  const protag6 = createCharacterRig({
    archetype: 'protagonist',
    shirtColor: 0x26989f,
    pantsColor: 0x2c3b4d,
    hairColor: 0x4b3121,
  });
  // Lower root slightly & tilt gently back into a cute relaxed sitting posture on the grass!
  protag6.root.position.set(0.08, -0.16, 0.24);
  protag6.root.rotation.y = -0.15;
  group.add(protag6.root);

  // Translucent Magical Sky-Pinball Layer high above Protagonist's head!
  const skyPinballGroup = new THREE.Group();
  skyPinballGroup.position.set(0, 2.38, -1.35);
  group.add(skyPinballGroup);

  const n2Tex = createMoleculeLabelTexture('N₂', '#93C5FD', '#0F172A');
  const o2Tex = createMoleculeLabelTexture('O₂', '#F1F5F9', '#0F172A');

  const skyBumperCoords = [
    [-0.86, 0.42, true],
    [0.02, 0.72, false],
    [0.88, 0.38, true],
    [-0.44, -0.18, false],
    [0.48, -0.14, true],
    [0.0, 0.14, true],
  ];
  const skyBumpers = [];
  skyBumperCoords.forEach(([bx, by, isN2], idx) => {
    const mat = createFlatMaterial(0xffffff, {
      map: isN2 ? n2Tex : o2Tex,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
    });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.36), mat);
    m.position.set(bx, by, 0);
    skyPinballGroup.add(m);
    skyBumpers.push({ mesh: m, mat, bx, by, phase: idx * 1.35 });
  });

  // Twinkling Pinball Light Particles gently ricocheting between sky molecules!
  const cyanStarTex = createStarSparkleTexture('#BAE6FD', '#0284C7');
  const goldStarTex = createStarSparkleTexture('#FDE68A', '#D97706');
  const pinPaths = [
    [[-0.86, 0.42], [0.0, 0.14], [0.88, 0.38], [0.48, -0.14], [0.02, 0.72], [-0.86, 0.42]],
    [[0.88, 0.38], [0.02, 0.72], [-0.86, 0.42], [-0.44, -0.18], [0.0, 0.14], [0.88, 0.38]],
    [[-0.44, -0.18], [0.0, 0.14], [0.02, 0.72], [0.48, -0.14], [-0.44, -0.18]],
    [[0.48, -0.14], [-0.44, -0.18], [-0.86, 0.42], [0.02, 0.72], [0.48, -0.14]],
  ];
  const magicParticles = [];
  pinPaths.forEach((pts, i) => {
    const pMat = createFlatMaterial(0xffffff, {
      map: i % 2 === 0 ? cyanStarTex : goldStarTex,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    });
    const pm = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.22), pMat);
    pm.position.z = 0.12;
    skyPinballGroup.add(pm);
    magicParticles.push({ mesh: pm, mat: pMat, pts, offset: i * 0.27 });
  });

  function samplePoly(pts, uNorm) {
    const segs = pts.length - 1;
    const s = ((uNorm % 1) + 1) % 1 * segs;
    const idx = Math.min(segs - 1, Math.floor(s));
    const f = s - idx;
    return [
      pts[idx][0] + (pts[idx + 1][0] - pts[idx][0]) * f,
      pts[idx][1] + (pts[idx + 1][1] - pts[idx][1]) * f,
    ];
  }

  // =========================================================================
  // DETERMINISTIC UPDATE (t in [77.40, 88.60])
  // =========================================================================
  function update(t, camera, lights, setWhipBlur) {
    const lt = t - 77.40;

    // Brief smooth whip-in settle (77.40 - 77.70s)
    const inP = Math.min(1, lt / 0.30);
    const whipInX = (1 - easeInOutCubic(inP)) * -3.5;
    setWhipBlur(inP < 1 ? Math.sin(inP * Math.PI) * 26 : 0);

    // Sky transitions gracefully from bright midday blue -> warm half-blue & golden-orange sunset!
    const sunsetP = easeInOutCubic(Math.min(1, lt / 6.2));
    skyGrad.update(sunsetP);
    lights.setMood('sunsetClosing', sunsetP);

    // Calm slow tilt-up showcasing Protagonist & the magical translucent sky pinball constellation above!
    const camP = easeInOutCubic(Math.min(1, lt / 10.2));
    camera.position.set(
      whipInX,
      THREE.MathUtils.lerp(1.12, 1.32, camP),
      THREE.MathUtils.lerp(4.78, 4.55, camP)
    );
    camera.lookAt(whipInX * 0.65, THREE.MathUtils.lerp(1.22, 1.72, camP), 0.0);

    // Protagonist sits peacefully gazing up smiling ^_^
    protag6.setExpression('happy');
    protag6.updatePose(t, {
      bodyTiltX: -0.10,
      headRotX: -0.36,
      headRotY: Math.sin(t * 1.1) * 0.08,
      rightArmX: 0.25,
      rightArmZ: -0.32,
      leftArmX: 0.25,
      leftArmZ: 0.32,
    });

    // Magical semi-transparent sky pinball constellation fades in gracefully as narrator says "triliunan molekul udara tak terlihat bermain pinball cahaya..."!
    const magicFade = easeInOutCubic(Math.max(0, Math.min(1, (t - 80.50) / 2.20)));
    skyBumpers.forEach((b) => {
      b.mat.opacity = 0.22 + magicFade * 0.56;
      b.mesh.position.set(
        b.bx + Math.sin(t * 1.1 + b.phase) * 0.05,
        b.by + Math.cos(t * 1.3 + b.phase) * 0.05,
        0
      );
      b.mesh.scale.setScalar(0.88 + Math.sin(t * 2.5 + b.phase) * 0.08);
    });

    magicParticles.forEach((mp) => {
      mp.mat.opacity = magicFade * 0.92;
      const [px, py] = samplePoly(mp.pts, lt * 0.22 + mp.offset);
      mp.mesh.position.set(px, py, 0.12);
      mp.mesh.rotation.z = t * 2.2 + mp.offset * 5;
      mp.mesh.scale.setScalar(0.72 + 0.35 * Math.sin(t * 5.0 + mp.offset * 10));
    });
  }

  return { group, update };
}
