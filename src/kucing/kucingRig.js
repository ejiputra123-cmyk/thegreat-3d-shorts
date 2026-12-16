import * as THREE from 'three';
import {
  createToonMaterial,
  createMetallicMaterial,
  createGlossyLiquidMaterial,
  createFlatMaterial,
} from '../toonMaterials.js';
import { createTabbyFurTexture } from './kucingTextures.js';

function clamp01(x) { return Math.max(0, Math.min(1, x)); }
function lerp(a, b, t) { return a + (b - a) * t; }

function enableShadows(obj, cast = true, receive = true) {
  obj.traverse((c) => {
    if (c.isMesh) {
      c.castShadow = cast;
      c.receiveShadow = receive;
    }
  });
}

/**
 * 2-Segment Articulated Tabby Cat Rig (@MimpibasahWNI V4):
 * - Local space: cat faces +X, standing pawBottomY === 0.000 exactly.
 * - Body splits cleanly into `frontSegment` (chest, head, ears, whiskers, scholar gear, 2 front legs)
 *   and `rearSegment` (pelvis, 2 hind legs, 4-segment articulated tail), joined by a central bridging
 *   waist sphere inside `spinePivot` so independent twisting never creates gaps or clipping!
 * - Closed-form IK crouch math keeps all 4 paws planted flat at y = 0.000 during shock-absorber landing.
 */
export function createTwoSegmentCatRig(opts = {}) {
  const { furBase = '#f59e0b', furStripe = '#b45309' } = opts;

  const root = new THREE.Group();
  root.name = 'cat_2seg_rig';

  const furMat = createToonMaterial(0xffffff, {
    map: createTabbyFurTexture(furBase, furStripe),
    roughness: 0.84,
    outlineThickness: 0.0026,
  });
  const orangeMat = createToonMaterial(0xf59e0b, { roughness: 0.84, outlineThickness: 0.0024 });
  const creamMat = createToonMaterial(0xfef3c7, { roughness: 0.84, outlineThickness: 0.0022 });
  const earPinkMat = createToonMaterial(0xfda4af, { roughness: 0.78, outlineThickness: 0.0018 });
  const noseMat = createToonMaterial(0xf43f5e, { roughness: 0.55, outlineThickness: 0.0016 });
  const eyeMat = createGlossyLiquidMaterial(0x16a34a, { roughness: 0.08, clearcoat: 1.0 });
  const pupilMat = createFlatMaterial(0x09090b);
  const catchMat = createFlatMaterial(0xffffff);
  const whiskerMat = createFlatMaterial(0x1f2937);
  const goldMat = createMetallicMaterial(0xfbbf24, { roughness: 0.28, metalness: 0.85, outlineThickness: 0.0016 });
  const bowMat = createToonMaterial(0xdc2626, { roughness: 0.60, outlineThickness: 0.0018 });

  // Spine pivot at standing height y = 0.360
  const spinePivot = new THREE.Group();
  spinePivot.position.set(0, 0.360, 0);
  root.add(spinePivot);

  // Bridging waist sphere keeps front and rear segments seamlessly fused during twists
  const waistBridge = new THREE.Mesh(new THREE.SphereGeometry(0.122, 16, 14), orangeMat);
  spinePivot.add(waistBridge);

  // =========================================================================
  // FRONT SEGMENT (Chest + Neck + Cute Head + Whiskers + Scholar Gear + 2 Front Legs)
  // =========================================================================
  const frontSegment = new THREE.Group();
  spinePivot.add(frontSegment);

  const chestMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.125, 0.21, 8, 16), furMat);
  chestMesh.rotation.z = Math.PI / 2;
  chestMesh.position.set(0.13, 0, 0);
  frontSegment.add(chestMesh);

  const chestBib = new THREE.Mesh(new THREE.SphereGeometry(0.105, 14, 12), creamMat);
  chestBib.scale.set(0.95, 0.95, 0.85);
  chestBib.position.set(0.22, -0.02, 0);
  frontSegment.add(chestBib);

  // Neck + Cute Cat Head
  const headGroup = new THREE.Group();
  headGroup.position.set(0.28, 0.145, 0);
  frontSegment.add(headGroup);

  const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.168, 22, 18), orangeMat);
  headMesh.scale.set(1.02, 0.96, 1.08);
  headGroup.add(headMesh);

  // Pointed cat ears with pink inner triangles
  [-1, 1].forEach((side) => {
    const earOuter = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.14, 4), orangeMat);
    earOuter.position.set(-0.02, 0.165, side * 0.095);
    earOuter.rotation.set(side * 0.28, Math.PI * 0.25, -0.10);
    headGroup.add(earOuter);

    const earInner = new THREE.Mesh(new THREE.ConeGeometry(0.038, 0.09, 4), earPinkMat);
    earInner.position.set(0.015, 0.162, side * 0.095);
    earInner.rotation.set(side * 0.28, Math.PI * 0.25, -0.10);
    earInner.userData.noOutline = true;
    headGroup.add(earInner);
  });

  // Cream muzzle puffs + pink triangle nose
  [-1, 1].forEach((side) => {
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.056, 12, 10), creamMat);
    cheek.position.set(0.138, -0.045, side * 0.044);
    headGroup.add(cheek);
  });
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 8), noseMat);
  nose.scale.set(0.8, 0.75, 1.0);
  nose.position.set(0.172, -0.015, 0);
  headGroup.add(nose);

  // Glossy expressive eyes with pupils & crisp white catchlights
  [-1, 1].forEach((side) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.040, 14, 12), eyeMat);
    eye.position.set(0.135, 0.036, side * 0.068);
    eye.userData.noOutline = true;
    headGroup.add(eye);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 10), pupilMat);
    pupil.scale.set(0.7, 1.0, 0.75);
    pupil.position.set(0.164, 0.036, side * 0.068);
    pupil.userData.noOutline = true;
    headGroup.add(pupil);

    const catchlight = new THREE.Mesh(new THREE.SphereGeometry(0.010, 8, 8), catchMat);
    catchlight.position.set(0.176, 0.048, side * 0.058);
    catchlight.userData.noOutline = true;
    headGroup.add(catchlight);
  });

  // Whiskers (3 per cheek)
  [-1, 1].forEach((side) => {
    [-0.22, 0.0, 0.22].forEach((tilt) => {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.13, 6), whiskerMat);
      w.rotation.x = Math.PI / 2;
      w.rotation.z = tilt;
      w.position.set(0.145, -0.038 + tilt * 0.04, side * 0.115);
      w.userData.noOutline = true;
      headGroup.add(w);
    });
  });

  // Optional Scholar Gear for Act 6 (round wire glasses + crisp red bow tie)
  const scholarGroup = new THREE.Group();
  scholarGroup.visible = false;
  headGroup.add(scholarGroup);

  [-1, 1].forEach((side) => {
    const lensRim = new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.007, 8, 18), goldMat);
    lensRim.rotation.y = Math.PI / 2;
    lensRim.position.set(0.172, 0.036, side * 0.068);
    scholarGroup.add(lensRim);
  });
  const bridge = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.048, 8), goldMat);
  bridge.rotation.x = Math.PI / 2;
  bridge.position.set(0.172, 0.042, 0);
  scholarGroup.add(bridge);

  const bowGroup = new THREE.Group();
  bowGroup.position.set(0.08, -0.155, 0);
  scholarGroup.add(bowGroup);
  [-1, 1].forEach((side) => {
    const wing = new THREE.Mesh(new THREE.ConeGeometry(0.038, 0.068, 4), bowMat);
    wing.rotation.x = side * Math.PI * 0.5;
    wing.position.set(0, 0, side * 0.032);
    bowGroup.add(wing);
  });
  const bowKnot = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), bowMat);
  bowGroup.add(bowKnot);

  // Articulated Leg Builder (`shoulder -> upper -> elbow -> lower -> paw`)
  function buildCatLeg(parent, xPos, zPos, isFront) {
    const hipOrShoulder = new THREE.Group();
    hipOrShoulder.position.set(xPos, -0.050, zPos);
    parent.add(hipOrShoulder);

    const upperLen = 0.140;
    const lowerLen = 0.140;
    const legR = isFront ? 0.038 : 0.042;

    const upper = new THREE.Mesh(new THREE.CapsuleGeometry(legR, upperLen - legR * 1.4, 6, 12), orangeMat);
    upper.position.set(0, -upperLen * 0.5, 0);
    hipOrShoulder.add(upper);

    const elbowOrKnee = new THREE.Group();
    elbowOrKnee.position.set(0, -upperLen, 0);
    hipOrShoulder.add(elbowOrKnee);

    const lower = new THREE.Mesh(new THREE.CapsuleGeometry(legR * 0.88, lowerLen - legR * 1.4, 6, 12), orangeMat);
    lower.position.set(0, -lowerLen * 0.5, 0);
    elbowOrKnee.add(lower);

    const pawPivot = new THREE.Group();
    pawPivot.position.set(0, -lowerLen, 0);
    elbowOrKnee.add(pawPivot);

    const paw = new THREE.Mesh(new THREE.SphereGeometry(0.044, 12, 10), creamMat);
    paw.scale.set(1.22, 0.68, 0.96);
    paw.position.set(0.015, -0.008, 0);
    pawPivot.add(paw);

    return { joint1: hipOrShoulder, joint2: elbowOrKnee, pawPivot };
  }

  const frontLeftLeg = buildCatLeg(frontSegment, 0.175, -0.086, true);
  const frontRightLeg = buildCatLeg(frontSegment, 0.175, 0.086, true);

  // =========================================================================
  // REAR SEGMENT (Pelvis + 2 Hind Legs + 4-Segment Articulated Tabby Tail)
  // =========================================================================
  const rearSegment = new THREE.Group();
  spinePivot.add(rearSegment);

  const pelvisMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.125, 0.21, 8, 16), furMat);
  pelvisMesh.rotation.z = Math.PI / 2;
  pelvisMesh.position.set(-0.13, 0, 0);
  rearSegment.add(pelvisMesh);

  const rearLeftLeg = buildCatLeg(rearSegment, -0.185, -0.090, false);
  const rearRightLeg = buildCatLeg(rearSegment, -0.185, 0.090, false);

  // 4-Segment Articulated Curved Tail
  const tailSegments = [];
  let tailParent = rearSegment;
  for (let i = 0; i < 4; i++) {
    const tPivot = new THREE.Group();
    tPivot.position.set(i === 0 ? -0.25 : 0, i === 0 ? 0.04 : 0.105, 0);
    tailParent.add(tPivot);

    const segR = 0.036 - i * 0.004;
    const segMat = i === 3 ? creamMat : (i % 2 === 0 ? orangeMat : createToonMaterial(0xb45309, { roughness: 0.84, outlineThickness: 0.0020 }));
    const segMesh = new THREE.Mesh(new THREE.CapsuleGeometry(segR, 0.08, 6, 10), segMat);
    segMesh.position.y = 0.055;
    tPivot.add(segMesh);

    tailSegments.push(tPivot);
    tailParent = tPivot;
  }

  enableShadows(root, true, true);

  function updatePose(pose = {}) {
    const {
      frontTwist = 0,
      rearTwist = 0,
      spineArch = 0,
      frontTuck = 0,
      rearTuck = 0,
      frontSpread = 0,
      rearSpread = 0,
      crouch = 0,
      sit = 0,
      headYaw = 0,
      headPitch = 0,
      tailWag = 0,
      showScholarGear = false,
    } = pose;

    scholarGroup.visible = !!showScholarGear;

    // Closed-form IK crouch calculation keeps pawBottomY locked at 0.000
    const crouchDrop = clamp01(crouch) * 0.13;
    const bendAngle = Math.acos(clamp01(1 - crouchDrop / 0.26));

    // Sit pose lifts chest & settles pelvis neatly onto rug
    const s = clamp01(sit);
    spinePivot.position.y = lerp(0.360 - crouchDrop, 0.265, s);
    spinePivot.rotation.z = lerp(0, 0.56, s);

    frontSegment.rotation.x = frontTwist;
    frontSegment.rotation.z = -spineArch * 0.38 - s * 0.12;

    rearSegment.rotation.x = rearTwist;
    rearSegment.rotation.z = spineArch * 0.38 - s * 0.22;

    headGroup.rotation.y = headYaw;
    headGroup.rotation.z = headPitch - s * 0.42;

    // Front Legs (Tuck, Spread, Crouch, or Sit)
    [
      { leg: frontLeftLeg, side: -1 },
      { leg: frontRightLeg, side: 1 },
    ].forEach(({ leg, side }) => {
      const fT = clamp01(frontTuck);
      const fS = clamp01(frontSpread);
      leg.joint1.rotation.z = lerp(-bendAngle + fT * 0.85, -0.45, s);
      leg.joint1.rotation.x = side * fS * 0.82;
      leg.joint2.rotation.z = lerp(bendAngle * 2.0 + fT * 1.48, 0.08, s);
      leg.pawPivot.rotation.z = lerp(-bendAngle - fT * 0.6, -0.10, s);
    });

    // Hind Legs (Tuck, Spread, Crouch, or Sit)
    [
      { leg: rearLeftLeg, side: -1 },
      { leg: rearRightLeg, side: 1 },
    ].forEach(({ leg, side }) => {
      const rT = clamp01(rearTuck);
      const rS = clamp01(rearSpread);
      leg.joint1.rotation.z = lerp(bendAngle + rT * 0.92, 0.95, s);
      leg.joint1.rotation.x = side * (rS * 0.88 + s * 0.24);
      leg.joint2.rotation.z = lerp(-bendAngle * 2.0 - rT * 1.45, -1.55, s);
      leg.pawPivot.rotation.z = lerp(bendAngle + rT * 0.4, 0.25, s);
    });

    // Articulated Tail Sweep
    tailSegments.forEach((seg, idx) => {
      const baseAngle = idx === 0 ? 0.55 - s * 0.85 : 0.28;
      seg.rotation.z = baseAngle + Math.sin(tailWag + idx * 0.6) * 0.14;
      seg.rotation.x = Math.cos(tailWag * 0.8 + idx * 0.7) * 0.12;
    });
  }

  updatePose();
  return { root, spinePivot, frontSegment, rearSegment, headGroup, updatePose };
}

/**
 * Clean Cute Stylized Cat Head Inner-Ear Cutaway Model (Babak 2 — Living Gyroscope Lab).
 * Displays 3 pastel semicircular canals inside a tidy side recess + glowing neural link + brain dome.
 */
export function createCatHeadInnerEarCutaway() {
  const g = new THREE.Group();

  const woodMat = createToonMaterial(0x4a2c16, { roughness: 0.78, outlineThickness: 0.0022 });
  const brassMat = createMetallicMaterial(0xd4a359, { roughness: 0.28, metalness: 0.85, outlineThickness: 0.0020 });
  const orangeMat = createToonMaterial(0xf59e0b, { roughness: 0.80, outlineThickness: 0.0024 });
  const creamMat = createToonMaterial(0xfef3c7, { roughness: 0.82, outlineThickness: 0.0020 });
  const chamberMat = createToonMaterial(0x1e293b, { roughness: 0.72, outlineThickness: 0.0020 });
  const brainMat = createToonMaterial(0xf472b6, { roughness: 0.65, outlineThickness: 0.0020 });
  const eyeMat = createGlossyLiquidMaterial(0x16a34a, { roughness: 0.08, clearcoat: 1.0 });

  // Lab Pedestal Stand
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.07, 20), woodMat);
  base.position.y = 0.035;
  g.add(base);

  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.058, 0.36, 14), brassMat);
  post.position.y = 0.24;
  g.add(post);

  const headPivot = new THREE.Group();
  headPivot.position.y = 0.76;
  g.add(headPivot);

  const headShell = new THREE.Mesh(new THREE.SphereGeometry(0.42, 24, 20), orangeMat);
  headShell.scale.set(1.04, 0.94, 0.98);
  headPivot.add(headShell);

  // Ears
  [-1, 1].forEach((side) => {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.28, 4), orangeMat);
    ear.position.set(side * 0.23, 0.39, -0.04);
    ear.rotation.set(0.1, Math.PI * 0.25, -side * 0.26);
    headPivot.add(ear);
  });

  // Left-front cute face details
  const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 12), creamMat);
  muzzle.scale.set(1.2, 0.8, 0.9);
  muzzle.position.set(-0.18, -0.10, 0.34);
  headPivot.add(muzzle);

  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 10), eyeMat);
  eyeL.position.set(-0.22, 0.06, 0.35);
  eyeL.userData.noOutline = true;
  headPivot.add(eyeL);

  // Clean pastel cutaway recess on front-right cheek housing 3 Semicircular Canals + Brain Orb
  const recessRim = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.024, 10, 24), brassMat);
  recessRim.position.set(0.18, 0.02, 0.34);
  recessRim.rotation.y = 0.42;
  headPivot.add(recessRim);

  const recessBack = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.05, 22), chamberMat);
  recessBack.rotation.x = Math.PI / 2;
  recessBack.rotation.z = -0.42;
  recessBack.position.set(0.16, 0.02, 0.31);
  headPivot.add(recessBack);

  const canalGroup = new THREE.Group();
  canalGroup.position.set(0.19, -0.02, 0.37);
  canalGroup.rotation.y = 0.42;
  headPivot.add(canalGroup);

  const canalColors = [0x38bdf8, 0xfb7185, 0xfacc15];
  const canalRots = [
    [0, 0, 0],
    [Math.PI / 2, 0.4, 0],
    [0.35, Math.PI / 2, 0.2],
  ];
  canalColors.forEach((col, i) => {
    const canal = new THREE.Mesh(
      new THREE.TorusGeometry(0.082, 0.018, 10, 20, Math.PI * 1.45),
      createToonMaterial(col, { roughness: 0.45, outlineThickness: 0.0016 })
    );
    canal.rotation.set(...canalRots[i]);
    canalGroup.add(canal);
  });

  // Cute Brain Orb + Neural Pathway Bead Conduit at top of cutaway
  const brainOrb = new THREE.Mesh(new THREE.SphereGeometry(0.088, 14, 12), brainMat);
  brainOrb.scale.set(1.25, 0.9, 0.85);
  brainOrb.position.set(0.08, 0.20, 0.36);
  headPivot.add(brainOrb);

  const nerveCurve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(0.19, 0.02, 0.38),
    new THREE.Vector3(0.22, 0.14, 0.41),
    new THREE.Vector3(0.08, 0.20, 0.38)
  );
  const nerveTube = new THREE.Mesh(
    new THREE.TubeGeometry(nerveCurve, 16, 0.014, 8, false),
    createToonMaterial(0x7dd3fc, { roughness: 0.4, outlineThickness: 0.0012 })
  );
  headPivot.add(nerveTube);

  const signalBeads = [];
  for (let i = 0; i < 3; i++) {
    const bead = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 8), createFlatMaterial(0x38bdf8));
    bead.userData.noOutline = true;
    bead.userData.phase = i / 3;
    headPivot.add(bead);
    signalBeads.push(bead);
  }

  enableShadows(g, true, true);

  function setSignalPulse(t, active = true) {
    signalBeads.forEach((b) => {
      b.visible = active;
      if (!active) return;
      const u = (t * 0.95 + b.userData.phase) % 1;
      b.position.copy(nerveCurve.getPoint(u));
      const pulse = 0.8 + Math.sin(u * Math.PI) * 0.45;
      b.scale.setScalar(pulse);
    });
  }

  return { group: g, headPivot, canalGroup, setSignalPulse };
}
