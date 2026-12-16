import * as THREE from 'three';
import { createToonMaterial, createFlatMaterial } from '../toonMaterials.js';
import { getFaceTexture } from '../decals.js';
import { createBeachShirtTexture } from './airTextures.js';

const extraFaceCache = new Map();

/**
 * High-resolution 512x512 salty/sour grimace facial expression (`> <` squeezed eyes + wavy mouth).
 */
function getSourFaceTexture() {
  if (extraFaceCache.has('sour')) return extraFaceCache.get('sour');
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 512, 512);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Pinkish cheek flush
  ctx.fillStyle = 'rgba(244, 114, 182, 0.38)';
  ctx.beginPath();
  ctx.ellipse(122, 272, 34, 20, 0, 0, Math.PI * 2);
  ctx.ellipse(390, 272, 34, 20, 0, 0, Math.PI * 2);
  ctx.fill();

  // Squeezed tight >  < eyes
  ctx.strokeStyle = '#141418';
  ctx.lineWidth = 16;
  // Left '>'
  ctx.beginPath();
  ctx.moveTo(132, 184);
  ctx.lineTo(196, 224);
  ctx.lineTo(132, 260);
  ctx.stroke();

  // Right '<'
  ctx.beginPath();
  ctx.moveTo(380, 184);
  ctx.lineTo(316, 224);
  ctx.lineTo(380, 260);
  ctx.stroke();

  // Wrinkled nose bridge scrunch
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(234, 246);
  ctx.quadraticCurveTo(256, 232, 278, 246);
  ctx.stroke();

  // Wavy grimace mouth
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.moveTo(186, 338);
  ctx.quadraticCurveTo(212, 308, 238, 336);
  ctx.quadraticCurveTo(256, 356, 274, 336);
  ctx.quadraticCurveTo(300, 308, 326, 338);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  extraFaceCache.set('sour', tex);
  return tex;
}

/**
 * V4 Context-Appropriate Articulated Beach Character Rig (§8 Anatomy Logic):
 * - Wears short-sleeve tropical beach tee + board shorts + bare shins + sandals (NO office suit/buttons!)
 * - Exact standing clearance: sandal sole bottom === y = 0.000 in root space when standing!
 * - Unbroken kinematic hierarchy (Torso -> Shoulder -> UpperArm -> Elbow -> Forearm -> Wrist -> Hand).
 */
export function createBeachCharacterRig(config = {}) {
  const {
    shirtHex = '#14b8a6',
    stripeHex = '#fde047',
    shortsColor = 0xf97316,
    skinColor = 0xf5c8a2,
    hairColor = 0x4b3121,
    sandalColor = 0x0284c7,
  } = config;

  const root = new THREE.Group();
  root.name = 'beach_character_rig';

  // Exact leg geometry math so sandal sole sits flush at root y = 0.000:
  // legsBaseY (0.54) + hip (0.04) + knee (-0.23) + foot (-0.28) + soleOffset (-0.055) - soleHalfH (0.015) = 0.000!
  const legsPivot = new THREE.Group();
  legsPivot.position.set(0, 0.54, 0);
  root.add(legsPivot);

  const upperBodyPivot = new THREE.Group();
  upperBodyPivot.position.set(0, 0.54, 0);
  root.add(upperBodyPivot);

  const skinMat = createToonMaterial(skinColor, { outlineThickness: 0.0030 });
  const shortsMat = createToonMaterial(shortsColor, { outlineThickness: 0.0030 });
  const hairMat = createToonMaterial(hairColor, { outlineThickness: 0.0030 });
  const strapMat = createToonMaterial(sandalColor, { outlineThickness: 0.0024 });
  const soleMat = createToonMaterial(0xfef3c7, { outlineThickness: 0.0024 });

  const shirtTex = createBeachShirtTexture(shirtHex, stripeHex);
  const shirtMat = createToonMaterial(0xffffff, { map: shirtTex, outlineThickness: 0.0032 });
  const sleeveMat = createToonMaterial(new THREE.Color(shirtHex).getHex(), { outlineThickness: 0.0028 });

  // 1. Torso Capsule (rotated Y=-PI/2 so front chest faces +Z)
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.224, 0.32, 10, 22), shirtMat);
  torso.position.set(0, 0.35, 0);
  torso.rotation.y = -Math.PI / 2;
  torso.castShadow = true;
  torso.receiveShadow = true;
  upperBodyPivot.add(torso);

  // Pelvis / Board Shorts Waist Band anchored cleanly at base of torso
  const shortsHip = new THREE.Mesh(new THREE.CylinderGeometry(0.228, 0.215, 0.14, 18), shortsMat);
  shortsHip.position.set(0, 0.10, 0);
  shortsHip.castShadow = true;
  upperBodyPivot.add(shortsHip);

  // 2. Oversized Round Head directly atop torso (NO neck)
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.96, 0);
  upperBodyPivot.add(headGroup);

  const headR = 0.33;
  const headMesh = new THREE.Mesh(new THREE.SphereGeometry(headR, 26, 20), skinMat);
  headMesh.castShadow = true;
  headMesh.receiveShadow = true;
  headGroup.add(headMesh);

  [-1, 1].forEach((sx) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 10), skinMat);
    ear.position.set(sx * (headR - 0.01), -0.02, 0.0);
    ear.scale.set(0.6, 1.0, 0.75);
    headGroup.add(ear);
  });

  // 2D Facial Decal Patch (+0.008 normal radius, polygonOffset prevents z-fighting!)
  const faceGeo = new THREE.SphereGeometry(
    headR + 0.008,
    24,
    20,
    Math.PI * 0.5 - 0.72,
    1.44,
    Math.PI * 0.5 - 0.62,
    1.24
  );
  const faceMat = createFlatMaterial(0xffffff, {
    map: getFaceTexture('happy'),
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  const faceMesh = new THREE.Mesh(faceGeo, faceMat);
  faceMesh.renderOrder = 6;
  headGroup.add(faceMesh);

  // Hair cap + smooth tuft
  const hairDome = new THREE.Mesh(
    new THREE.SphereGeometry(headR * 1.038, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.48),
    hairMat
  );
  hairDome.rotation.x = -0.24;
  hairDome.position.set(0, 0.016, -0.012);
  hairDome.castShadow = true;
  headGroup.add(hairDome);

  const tuftMat = createToonMaterial(hairColor, { outline: false });
  const tuft = new THREE.Mesh(new THREE.SphereGeometry(0.105, 14, 12), tuftMat);
  tuft.scale.set(1.38, 0.62, 0.85);
  tuft.position.set(-0.08, 0.28, 0.20);
  tuft.rotation.set(0.25, -0.2, 0.25);
  headGroup.add(tuft);

  // 3. Articulated Bare Arms with Short Beach Sleeves + Seamless Connected Hands
  function buildArm(sideSign) {
    const shoulder = new THREE.Group();
    shoulder.position.set(sideSign * 0.222, 0.49, 0);
    upperBodyPivot.add(shoulder);

    const upperLen = 0.24;
    const lowerLen = 0.23;
    const armR = 0.043;

    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.052, 0.13, 12), sleeveMat);
    sleeve.position.set(0, -0.055, 0);
    shoulder.add(sleeve);

    const upper = new THREE.Mesh(new THREE.CapsuleGeometry(armR, upperLen - armR * 2, 6, 12), skinMat);
    upper.position.set(0, -upperLen * 0.5, 0);
    upper.castShadow = true;
    shoulder.add(upper);

    const elbow = new THREE.Group();
    elbow.position.set(0, -upperLen + 0.02, 0);
    shoulder.add(elbow);

    const lower = new THREE.Mesh(new THREE.CapsuleGeometry(armR * 0.94, lowerLen - armR * 2, 6, 12), skinMat);
    lower.position.set(0, -lowerLen * 0.5, 0);
    lower.castShadow = true;
    elbow.add(lower);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.066, 14, 12), skinMat);
    hand.position.set(0, -lowerLen - 0.015, 0);
    hand.castShadow = true;
    elbow.add(hand);

    const propMount = new THREE.Group();
    propMount.position.set(0, -lowerLen - 0.02, 0.025);
    elbow.add(propMount);

    return { shoulder, elbow, hand, propMount };
  }

  const rightArm = buildArm(-1);
  const leftArm = buildArm(1);

  // 4. Articulated Legs: Board Shorts Thighs + Seamless Bare Legs + Flip-Flop Sandals (bottom flush at y = 0.000!)
  const legSkinInnerMat = createToonMaterial(skinColor, { outline: false });
  function buildLeg(sideSign) {
    const hip = new THREE.Group();
    hip.position.set(sideSign * 0.11, 0.04, 0);
    legsPivot.add(hip);

    const thighLen = 0.25;
    const shinLen = 0.27;
    const legR = 0.050;

    // Board-short cuff + bare lower thigh
    const shortLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.078, 0.17, 14), shortsMat);
    shortLeg.position.set(0, -0.09, 0);
    shortLeg.castShadow = true;
    hip.add(shortLeg);

    const thighSkin = new THREE.Mesh(new THREE.CapsuleGeometry(legR * 0.94, thighLen - legR * 2, 6, 12), skinMat);
    thighSkin.position.set(0, -thighLen * 0.5, 0);
    thighSkin.castShadow = true;
    hip.add(thighSkin);

    const knee = new THREE.Group();
    knee.position.set(0, -0.23, 0);
    hip.add(knee);

    // Smooth knee cap without internal outline ring
    const kneeCap = new THREE.Mesh(new THREE.SphereGeometry(legR * 0.93, 10, 8), legSkinInnerMat);
    knee.add(kneeCap);

    const shin = new THREE.Mesh(new THREE.CapsuleGeometry(legR * 0.90, shinLen - legR * 2, 6, 12), skinMat);
    shin.position.set(0, -shinLen * 0.5, 0);
    shin.castShadow = true;
    knee.add(shin);

    // Bare foot + flip-flop sandal sole anchored at exact root y = 0.000!
    const footGroup = new THREE.Group();
    footGroup.position.set(0, -0.28, 0.038);
    knee.add(footGroup);

    const ankleJoin = new THREE.Mesh(new THREE.SphereGeometry(legR * 0.88, 10, 8), legSkinInnerMat);
    ankleJoin.position.set(0, 0.02, -0.038);
    footGroup.add(ankleJoin);

    const footSkin = new THREE.Mesh(new THREE.SphereGeometry(0.068, 14, 10), skinMat);
    footSkin.scale.set(0.95, 0.52, 1.48);
    footSkin.position.set(0, -0.018, 0);
    footSkin.castShadow = true;
    footGroup.add(footSkin);

    const sandalStrap = new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.014, 6, 14, Math.PI), strapMat);
    sandalStrap.position.set(0, -0.016, 0.02);
    sandalStrap.rotation.x = 0.25;
    footGroup.add(sandalStrap);

    const sandalSole = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.080, 0.030, 16), soleMat);
    sandalSole.scale.set(0.96, 1.0, 1.54);
    sandalSole.position.set(0, -0.055, 0);
    sandalSole.castShadow = true;
    footGroup.add(sandalSole);

    return { hip, knee, footGroup };
  }

  const rightLeg = buildLeg(-1);
  const leftLeg = buildLeg(1);

  let currentExpr = 'happy';
  function setExpression(expr) {
    if (expr === currentExpr) return;
    currentExpr = expr;
    faceMat.map = expr === 'sour' ? getSourFaceTexture() : getFaceTexture(expr);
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
      rightArmZ = -0.22,
      rightElbowX = -0.35,
      rightElbowZ = 0,
      leftArmX = 0,
      leftArmY = 0,
      leftArmZ = 0.22,
      leftElbowX = -0.35,
      leftElbowZ = 0,
      stanceSpread = 0.06,
    } = pose;

    // Gentle upper-body breath while keeping legs & sandal soles locked at y = 0.000!
    const breath = Math.sin(t * 2.8) * 0.008 * idleAmp;
    upperBodyPivot.position.y = 0.54 + breath;
    upperBodyPivot.rotation.set(bodyTiltX, 0, bodyTiltZ);

    headGroup.rotation.set(
      headRotX + Math.sin(t * 2.1) * 0.016 * idleAmp,
      headRotY,
      headRotZ
    );

    rightArm.shoulder.rotation.set(rightArmX, rightArmY, rightArmZ);
    rightArm.elbow.rotation.set(rightElbowX, 0, rightElbowZ);
    leftArm.shoulder.rotation.set(leftArmX, leftArmY, leftArmZ);
    leftArm.elbow.rotation.set(leftElbowX, 0, leftElbowZ);

    rightLeg.hip.rotation.set(0, 0, -stanceSpread);
    rightLeg.knee.rotation.set(0, 0, 0);
    leftLeg.hip.rotation.set(0, 0, stanceSpread);
    leftLeg.knee.rotation.set(0, 0, 0);
  }

  return {
    root,
    upperBodyPivot,
    headGroup,
    rightHandMount: rightArm.propMount,
    leftHandMount: leftArm.propMount,
    setExpression,
    updatePose,
  };
}
