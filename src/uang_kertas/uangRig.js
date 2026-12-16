import * as THREE from 'three';
import { createToonMaterial, createFlatMaterial, createMetallicMaterial } from '../toonMaterials.js';
import { getFaceTexture } from '../decals.js';
import { createCasualTeeTexture, createLabCoatTexture } from './uangTextures.js';

const extraFaceCache = new Map();

/**
 * Crisp 512x512 'proud' cartoon face expression (smug confident smile + arched brows + soft rosy cheeks).
 */
function getProudFaceTexture() {
  if (extraFaceCache.has('proud')) return extraFaceCache.get('proud');
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 512, 512);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const lx = 166;
  const rx = 346;
  const ey = 222;

  // Confident happy-smug curved eyes
  ctx.strokeStyle = '#141418';
  ctx.lineWidth = 15;
  ctx.beginPath();
  ctx.arc(lx, ey + 14, 42, Math.PI * 1.15, Math.PI * 1.85);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(rx, ey + 14, 42, Math.PI * 1.15, Math.PI * 1.85);
  ctx.stroke();

  // Confident arched eyebrows
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(lx - 32, ey - 66);
  ctx.quadraticCurveTo(lx, ey - 86, lx + 30, ey - 62);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(rx - 30, ey - 62);
  ctx.quadraticCurveTo(rx, ey - 86, rx + 32, ey - 66);
  ctx.stroke();

  // Soft blush
  ctx.fillStyle = 'rgba(255, 130, 145, 0.42)';
  ctx.beginPath();
  ctx.ellipse(lx - 30, ey + 48, 24, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(rx + 30, ey + 48, 24, 13, 0, 0, Math.PI * 2);
  ctx.fill();

  // Confident tilted grin
  ctx.strokeStyle = '#141418';
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(206, 336);
  ctx.quadraticCurveTo(262, 368, 314, 322);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  extraFaceCache.set('proud', tex);
  return tex;
}

/**
 * Articulated @MimpibasahWNI Character Rig for Episode 12 (Uang Kertas):
 * - 'casual': Home cotton t-shirt + relaxed pants (Babak 1, 3, 6)
 * - 'scientist': Crisp white lab coat + glasses + inner shirt/tie (Babak 2, 4)
 * - Shoe soles rest strictly at local y = 0.016 when root.position.y = 0 (monotonic floor stack §9!)
 * - Full connected kinematic hierarchy (§8), zero detached parts!
 */
export function createUangCharacterRig(config = {}) {
  const {
    archetype = 'casual', // 'casual' | 'scientist'
    shirtHex = '#2a9d8f',
    shirtTrimHex = '#1d6f66',
    pantsColor = 0x334155,
    skinColor = 0xf5c8a2,
    hairColor = 0x452c1e,
    shoeColor = 0x242933,
  } = config;

  const root = new THREE.Group();
  root.name = `uang_char_${archetype}`;

  // Body pivot tuned so shoe sole bottom rests cleanly at y = 0.016!
  const bodyPivot = new THREE.Group();
  bodyPivot.position.set(0, 0.556, 0);
  root.add(bodyPivot);

  const skinMat = createToonMaterial(skinColor, { outlineThickness: 0.0030 });
  const pantsMat = createToonMaterial(pantsColor, { outlineThickness: 0.0028 });
  const shoeMat = createToonMaterial(shoeColor, { outlineThickness: 0.0028 });
  const soleMat = createToonMaterial(0xeef2f6, { outline: false });
  const hairMat = createToonMaterial(hairColor, { outlineThickness: 0.0028 });

  const isScientist = archetype === 'scientist';
  const torsoTex = isScientist
    ? createLabCoatTexture()
    : createCasualTeeTexture(shirtHex, shirtTrimHex);
  const torsoMat = createToonMaterial(0xffffff, { map: torsoTex, outlineThickness: 0.0032 });
  const sleeveMat = createToonMaterial(
    isScientist ? 0xf1f5f9 : new THREE.Color(shirtHex).getHex(),
    { outlineThickness: 0.0028 }
  );

  // 1. Torso Capsule
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.228, 0.34, 10, 22), torsoMat);
  torso.position.set(0, 0.36, 0);
  torso.rotation.y = -Math.PI / 2;
  torso.castShadow = true;
  torso.receiveShadow = true;
  bodyPivot.add(torso);

  // 2. Oversized Spherical Head directly atop torso (NO neck)
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.99, 0);
  bodyPivot.add(headGroup);

  const headR = 0.335;
  const headMesh = new THREE.Mesh(new THREE.SphereGeometry(headR, 28, 22), skinMat);
  headMesh.castShadow = true;
  headMesh.receiveShadow = true;
  headGroup.add(headMesh);

  // Small stylized ears
  [-1, 1].forEach((sx) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 10), skinMat);
    ear.position.set(sx * (headR - 0.01), -0.02, 0.0);
    ear.scale.set(0.6, 1.0, 0.75);
    headGroup.add(ear);
  });

  // 2D Curved Facial Expression Decal
  const faceGeo = new THREE.SphereGeometry(
    headR + 0.007,
    24,
    20,
    Math.PI * 0.5 - 0.72,
    1.44,
    Math.PI * 0.5 - 0.62,
    1.24
  );
  const faceMat = createFlatMaterial(0xffffff, {
    map: getFaceTexture('neutral'),
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  const faceMesh = new THREE.Mesh(faceGeo, faceMat);
  faceMesh.renderOrder = 6;
  headGroup.add(faceMesh);

  // Sculpted Hair Cap + Front Tuft
  const hairDome = new THREE.Mesh(
    new THREE.SphereGeometry(headR * 1.038, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.48),
    hairMat
  );
  hairDome.rotation.x = -0.25;
  hairDome.position.set(0, 0.016, -0.012);
  hairDome.castShadow = true;
  headGroup.add(hairDome);

  const tuftMat = createToonMaterial(hairColor, { outline: false });
  const tuft = new THREE.Mesh(new THREE.SphereGeometry(0.108, 14, 12), tuftMat);
  tuft.scale.set(1.36, 0.60, 0.84);
  tuft.position.set(isScientist ? 0.08 : -0.08, 0.285, 0.205);
  tuft.rotation.set(0.25, isScientist ? 0.2 : -0.2, isScientist ? -0.22 : 0.24);
  headGroup.add(tuft);

  if (isScientist) {
    const frameMat = createToonMaterial(0x1b222c, { outlineThickness: 0.0018 });
    [-0.105, 0.105].forEach((gx) => {
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.014, 8, 20), frameMat);
      rim.position.set(gx, 0.028, 0.340);
      headGroup.add(rim);
    });
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.016, 0.016), frameMat);
    bridge.position.set(0, 0.032, 0.344);
    headGroup.add(bridge);
  }

  // 3. Articulated Arms (Shoulder -> Upper -> Elbow -> Forearm -> Hand + PropMount)
  function buildArm(sideSign) {
    const shoulder = new THREE.Group();
    shoulder.position.set(sideSign * 0.228, 0.50, 0);
    bodyPivot.add(shoulder);

    const upperLen = 0.25;
    const lowerLen = 0.24;
    const armR = 0.044;

    const shoulderCap = new THREE.Mesh(new THREE.SphereGeometry(0.056, 12, 10), sleeveMat);
    shoulder.add(shoulderCap);

    const upperMat = isScientist ? sleeveMat : skinMat;
    if (!isScientist) {
      const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.052, 0.14, 12), sleeveMat);
      sleeve.position.set(0, -0.06, 0);
      shoulder.add(sleeve);
    }

    const upper = new THREE.Mesh(new THREE.CapsuleGeometry(armR, upperLen - armR * 2, 6, 12), upperMat);
    upper.position.set(0, -upperLen * 0.5, 0);
    upper.castShadow = true;
    shoulder.add(upper);

    const elbow = new THREE.Group();
    elbow.position.set(0, -upperLen + 0.018, 0);
    shoulder.add(elbow);

    const lowerMat = isScientist ? sleeveMat : skinMat;
    const lower = new THREE.Mesh(new THREE.CapsuleGeometry(armR * 0.94, lowerLen - armR * 2, 6, 12), lowerMat);
    lower.position.set(0, -lowerLen * 0.5, 0);
    lower.castShadow = true;
    elbow.add(lower);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.070, 14, 12), skinMat);
    hand.position.set(0, -lowerLen - 0.018, 0);
    hand.castShadow = true;
    elbow.add(hand);

    const propMount = new THREE.Group();
    propMount.position.set(0, -lowerLen - 0.025, 0.04);
    elbow.add(propMount);

    return { shoulder, elbow, hand, propMount };
  }

  const rightArm = buildArm(-1);
  const leftArm = buildArm(1);

  // 4. Articulated Legs (Hip -> Thigh -> Knee -> Shin -> Shoe + Sole)
  function buildLeg(sideSign) {
    const hip = new THREE.Group();
    hip.position.set(sideSign * 0.11, 0.03, 0);
    bodyPivot.add(hip);

    const thighLen = 0.26;
    const shinLen = 0.26;
    const legR = 0.052;

    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(legR, thighLen - legR * 2, 6, 12), pantsMat);
    thigh.position.set(0, -thighLen * 0.5, 0);
    thigh.castShadow = true;
    hip.add(thigh);

    const knee = new THREE.Group();
    knee.position.set(0, -thighLen + 0.02, 0);
    hip.add(knee);

    const shin = new THREE.Mesh(new THREE.CapsuleGeometry(legR * 0.92, shinLen - legR * 2, 6, 12), pantsMat);
    shin.position.set(0, -shinLen * 0.5, 0);
    shin.castShadow = true;
    knee.add(shin);

    const shoeGroup = new THREE.Group();
    shoeGroup.position.set(0, -shinLen - 0.02, 0.036);
    knee.add(shoeGroup);

    const shoeTop = new THREE.Mesh(new THREE.SphereGeometry(0.088, 16, 12), shoeMat);
    shoeTop.scale.set(0.95, 0.54, 1.45);
    shoeTop.castShadow = true;
    shoeGroup.add(shoeTop);

    const sole = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.086, 0.024, 16), soleMat);
    sole.scale.set(0.96, 1.0, 1.44);
    sole.position.set(0, -0.038, 0);
    shoeGroup.add(sole);

    return { hip, knee, shoeGroup };
  }

  const rightLeg = buildLeg(-1);
  const leftLeg = buildLeg(1);

  let currentExpr = 'neutral';
  function setExpression(expr) {
    if (expr === currentExpr) return;
    currentExpr = expr;
    faceMat.map = expr === 'proud' ? getProudFaceTexture() : getFaceTexture(expr);
    faceMat.needsUpdate = true;
  }

  function updatePose(t, pose = {}) {
    const {
      idleAmp = 1.0,
      bodyTiltX = 0,
      bodyTiltZ = 0,
      headRotX = 0,
      headRotY = 0,
      headRotZ = 0,
      rightArmX = 0,
      rightArmY = 0,
      rightArmZ = -0.18,
      rightElbowX = -0.25,
      rightElbowZ = 0,
      leftArmX = 0,
      leftArmY = 0,
      leftArmZ = 0.18,
      leftElbowX = -0.25,
      leftElbowZ = 0,
      walkPhase = 0,
      walkAmp = 0,
    } = pose;

    const breath = Math.sin(t * 3.0) * 0.010 * idleAmp;
    bodyPivot.position.y = 0.556 + breath;
    bodyPivot.rotation.set(bodyTiltX, 0, bodyTiltZ);

    headGroup.rotation.set(
      headRotX + Math.sin(t * 2.2) * 0.016 * idleAmp,
      headRotY,
      headRotZ
    );

    rightArm.shoulder.rotation.set(rightArmX, rightArmY, rightArmZ);
    rightArm.elbow.rotation.set(rightElbowX, 0, rightElbowZ);
    leftArm.shoulder.rotation.set(leftArmX, leftArmY, leftArmZ);
    leftArm.elbow.rotation.set(leftElbowX, 0, leftElbowZ);

    const swing = Math.sin(walkPhase) * 0.45 * walkAmp;
    rightLeg.hip.rotation.set(swing, 0, 0);
    rightLeg.knee.rotation.set(Math.max(0, -swing * 0.5), 0, 0);
    leftLeg.hip.rotation.set(-swing, 0, 0);
    leftLeg.knee.rotation.set(Math.max(0, swing * 0.5), 0, 0);
  }

  return {
    root,
    bodyPivot,
    headGroup,
    rightHandMount: rightArm.propMount,
    leftHandMount: leftArm.propMount,
    setExpression,
    updatePose,
  };
}

/**
 * 3D Floating Comic Question Mark (`?`) for Babak 1 "Kok bisa?" beat.
 */
export function createQuestionMark3D() {
  const g = new THREE.Group();
  const mat = createToonMaterial(0xfacc15, {
    emissive: 0xd97706,
    emissiveIntensity: 0.25,
    outlineThickness: 0.0032,
  });

  const hookCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.07, 0.16, 0),
    new THREE.Vector3(-0.02, 0.24, 0),
    new THREE.Vector3(0.08, 0.22, 0),
    new THREE.Vector3(0.08, 0.12, 0),
    new THREE.Vector3(0.0, 0.07, 0),
    new THREE.Vector3(0.0, 0.01, 0),
  ]);
  const hook = new THREE.Mesh(new THREE.TubeGeometry(hookCurve, 20, 0.034, 10, false), mat);
  hook.castShadow = true;
  g.add(hook);

  const dot = new THREE.Mesh(new THREE.SphereGeometry(0.042, 14, 12), mat);
  dot.position.set(0, -0.09, 0);
  dot.castShadow = true;
  g.add(dot);

  return g;
}

/**
 * 3D Glowing Comic Lightbulb (`aha` moment in Babak 3).
 */
export function createLightbulb3D() {
  const g = new THREE.Group();
  const glassMat = createToonMaterial(0xfef08a, {
    emissive: 0xfacc15,
    emissiveIntensity: 0.65,
    roughness: 0.35,
    outlineThickness: 0.0028,
  });
  const baseMat = createMetallicMaterial(0x94a3b8, { outlineThickness: 0.0024 });

  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 18, 16), glassMat);
  bulb.position.y = 0.09;
  g.add(bulb);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.052, 0.07, 14), glassMat);
  neck.position.y = -0.01;
  g.add(neck);

  const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.050, 0.044, 0.07, 14), baseMat);
  screw.position.y = -0.075;
  g.add(screw);

  // Comic radial rays around bulb
  const rayMat = createToonMaterial(0xfde047, { emissive: 0xf59e0b, emissiveIntensity: 0.5, outline: false });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const ray = new THREE.Mesh(new THREE.CapsuleGeometry(0.011, 0.055, 4, 8), rayMat);
    ray.position.set(Math.cos(a) * 0.19, 0.09 + Math.sin(a) * 0.19, 0);
    ray.rotation.z = a - Math.PI / 2;
    g.add(ray);
  }

  return g;
}

/**
 * STRICT §8 CONNECTED KINEMATIC TACTILE HAND RIG (Babak 5 Beat 3 — Tinta Timbul):
 * Unbroken Sleeve -> Forearm -> Wrist -> Palm -> Articulated Thumb + 4 Fingers!
 * Extends cleanly off the right edge of the frame so ZERO floating fingers ever appear!
 */
export function createConnectedTactileHandRig() {
  const root = new THREE.Group();
  root.name = 'connected_tactile_hand';

  const skinMat = createToonMaterial(0xf5c8a2, { outlineThickness: 0.0026 });
  const nailMat = createToonMaterial(0xfde6d8, { outline: false });
  const sleeveMat = createToonMaterial(0x2a9d8f, { outlineThickness: 0.0028 });
  const cuffMat = createToonMaterial(0x1d6f66, { outlineThickness: 0.0024 });

  // Long sleeve extending cleanly past frame right (+X)
  const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.165, 1.35, 16), sleeveMat);
  sleeve.rotation.z = Math.PI / 2;
  sleeve.position.set(1.12, 0.05, 0);
  sleeve.castShadow = true;
  root.add(sleeve);

  const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.138, 0.138, 0.09, 16), cuffMat);
  cuff.rotation.z = Math.PI / 2;
  cuff.position.set(0.47, 0.04, 0);
  root.add(cuff);

  // Forearm segment solidly bridging sleeve into wrist
  const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.088, 0.34, 8, 14), skinMat);
  forearm.rotation.z = Math.PI / 2;
  forearm.position.set(0.28, 0.02, 0);
  forearm.castShadow = true;
  root.add(forearm);

  // Wrist joint sphere
  const wrist = new THREE.Mesh(new THREE.SphereGeometry(0.092, 14, 12), skinMat);
  wrist.position.set(0.11, 0.01, 0);
  root.add(wrist);

  // Sculpted Palm block (sleeker stylized hand silhouette so articulated fingers read clearly!)
  const palm = new THREE.Mesh(new THREE.SphereGeometry(0.112, 18, 14), skinMat);
  palm.scale.set(1.10, 0.46, 0.96);
  palm.position.set(-0.04, 0.0, 0);
  palm.castShadow = true;
  root.add(palm);

  // 4 Articulated Fingers solidly parented to Palm front edge!
  const fingerConfigs = [
    { z: -0.072, len1: 0.125, len2: 0.095, r: 0.026, curl: 0.16 }, // Index (primary tactile rubbing finger!)
    { z: -0.020, len1: 0.125, len2: 0.095, r: 0.026, curl: 0.26 }, // Middle
    { z: 0.032, len1: 0.112, len2: 0.085, r: 0.024, curl: 0.36 },  // Ring
    { z: 0.078, len1: 0.092, len2: 0.072, r: 0.022, curl: 0.44 },  // Pinky
  ];

  const fingerJoints = [];
  fingerConfigs.forEach((fc) => {
    const knuckle = new THREE.Group();
    knuckle.position.set(-0.145, -0.005, fc.z);
    root.add(knuckle);

    const kBall = new THREE.Mesh(new THREE.SphereGeometry(fc.r * 1.05, 10, 8), skinMat);
    knuckle.add(kBall);

    const seg1 = new THREE.Mesh(new THREE.CapsuleGeometry(fc.r, fc.len1 - fc.r, 6, 10), skinMat);
    seg1.rotation.z = Math.PI / 2;
    seg1.position.set(-fc.len1 * 0.5, 0, 0);
    seg1.castShadow = true;
    knuckle.add(seg1);

    const mid = new THREE.Group();
    mid.position.set(-fc.len1, 0, 0);
    knuckle.add(mid);

    const seg2 = new THREE.Mesh(new THREE.CapsuleGeometry(fc.r * 0.92, fc.len2 - fc.r, 6, 10), skinMat);
    seg2.rotation.z = Math.PI / 2;
    seg2.position.set(-fc.len2 * 0.5, 0, 0);
    seg2.castShadow = true;
    mid.add(seg2);

    const nail = new THREE.Mesh(new THREE.BoxGeometry(0.030, 0.008, fc.r * 1.3), nailMat);
    nail.position.set(-fc.len2 + 0.006, fc.r * 0.78, 0);
    mid.add(nail);

    knuckle.rotation.z = fc.curl;
    mid.rotation.z = fc.curl * 0.8;
    fingerJoints.push({ knuckle, mid, baseCurl: fc.curl });
  });

  // Articulated Thumb connected cleanly to side of Palm
  const thumbBase = new THREE.Group();
  thumbBase.position.set(-0.04, -0.02, -0.105);
  thumbBase.rotation.set(0.25, 0.55, 0.32);
  root.add(thumbBase);

  const thumbSeg = new THREE.Mesh(new THREE.CapsuleGeometry(0.031, 0.095, 6, 10), skinMat);
  thumbSeg.rotation.z = Math.PI / 2;
  thumbSeg.position.set(-0.055, 0, 0);
  thumbSeg.castShadow = true;
  thumbBase.add(thumbSeg);

  return { root, fingerJoints };
}
