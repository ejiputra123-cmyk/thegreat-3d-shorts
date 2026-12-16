import * as THREE from 'three';
import {
  createToonMaterial,
  createMetallicMaterial,
  createFlatMaterial,
} from '../toonMaterials.js';
import { getFaceTexture } from '../decals.js';
import { createClothingTexture } from './setirTextures.js';

const extraFaceCache = new Map();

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
  ctx.strokeStyle = '#141418';
  ctx.lineWidth = 15;
  ctx.beginPath();
  ctx.arc(lx, ey + 14, 42, Math.PI * 1.15, Math.PI * 1.85);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(rx, ey + 14, 42, Math.PI * 1.15, Math.PI * 1.85);
  ctx.stroke();

  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(lx - 32, ey - 66);
  ctx.quadraticCurveTo(lx, ey - 86, lx + 30, ey - 62);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(rx - 30, ey - 62);
  ctx.quadraticCurveTo(rx, ey - 86, rx + 32, ey - 66);
  ctx.stroke();

  ctx.fillStyle = 'rgba(255, 130, 145, 0.42)';
  ctx.beginPath();
  ctx.ellipse(lx - 30, ey + 48, 24, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(rx + 30, ey + 48, 24, 13, 0, 0, Math.PI * 2);
  ctx.fill();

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

function getDeterminedFaceTexture() {
  if (extraFaceCache.has('determined')) return extraFaceCache.get('determined');
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 512, 512);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const lx = 166;
  const rx = 346;
  const ey = 224;
  [lx, rx].forEach((cx) => {
    ctx.beginPath();
    ctx.arc(cx, ey, 54, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.lineWidth = 13;
    ctx.strokeStyle = '#141418';
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, ey + 2, 15, 0, Math.PI * 2);
    ctx.fillStyle = '#141418';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(cx - 5, ey - 3, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
  });

  // Focused V-angled eyebrows
  ctx.strokeStyle = '#141418';
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(lx - 38, ey - 84);
  ctx.lineTo(lx + 34, ey - 60);
  ctx.moveTo(rx + 38, ey - 84);
  ctx.lineTo(rx - 34, ey - 60);
  ctx.stroke();

  // Confident focused grin
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(212, 342);
  ctx.quadraticCurveTo(256, 356, 300, 336);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  extraFaceCache.set('determined', tex);
  return tex;
}

/**
 * Articulated @MimpibasahWNI Character Rig for Episode 13 (Setir Kiri):
 * Archetypes: 'traveler' | 'knight' | 'coachman' | 'napoleon' | 'driver'
 * - Standing mode: shoe soles rest strictly at local y = 0.016!
 * - Seated/Riding mode: pass seated/straddle hip/knee angles so hipsY === saddleTopY or seatTopY!
 * - Optional holographic golden translucent mode for Babak 6 spirit knight!
 */
export function createSetirCharacterRig(config = {}) {
  const {
    archetype = 'traveler',
    accentHex = '#2a9d8f',
    pantsColor = 0x334155,
    skinColor = 0xf5c8a2,
    hairColor = 0x452c1e,
    shoeColor = 0x242933,
    capeColor = 0xb91c1c,
    hologram = false,
  } = config;

  const root = new THREE.Group();
  root.name = `setir_char_${archetype}`;

  const bodyPivot = new THREE.Group();
  bodyPivot.position.set(0, 0.556, 0);
  root.add(bodyPivot);

  const makeMat = (hex, extra = {}) => {
    if (hologram) {
      return createToonMaterial(0xf59e0b, {
        emissive: 0xd97706,
        emissiveIntensity: 0.58,
        transparent: true,
        opacity: 0.72,
        roughness: 0.35,
        depthWrite: false,
        outlineThickness: 0.0026,
        outlineColor: [0.32, 0.14, 0.02],
        ...extra,
        map: null,
      });
    }
    return createToonMaterial(hex, extra);
  };

  const skinMat = makeMat(skinColor, { outlineThickness: 0.0030 });
  const pantsMat = makeMat(archetype === 'knight' ? 0x64748b : pantsColor, { outlineThickness: 0.0028 });
  const shoeMat = makeMat(archetype === 'knight' ? 0x475569 : shoeColor, { outlineThickness: 0.0028 });
  const soleMat = makeMat(archetype === 'knight' ? 0x334155 : 0xeef2f6, { outline: false });
  const hairMat = makeMat(hairColor, { outlineThickness: 0.0028 });
  const steelMat = hologram
    ? makeMat(0xfde047)
    : createMetallicMaterial(0xb4c0cf, { roughness: 0.28, metalness: 0.78, outlineThickness: 0.0028 });
  const goldMat = hologram
    ? makeMat(0xfef08a)
    : createMetallicMaterial(0xf5c542, { roughness: 0.26, metalness: 0.85, outlineThickness: 0.0024 });

  const torsoTex = hologram ? null : createClothingTexture(archetype, accentHex);
  const torsoMat = makeMat(0xffffff, {
    map: torsoTex,
    roughness: archetype === 'knight' ? 0.42 : 0.84,
    metalness: archetype === 'knight' ? 0.52 : 0.04,
    outlineThickness: 0.0032,
  });

  const sleeveHex =
    archetype === 'knight' ? 0x94a3b8
      : archetype === 'napoleon' ? 0x1b2c4e
        : archetype === 'coachman' ? 0xede3cf
          : new THREE.Color(accentHex).getHex();
  const sleeveMat = makeMat(sleeveHex, { outlineThickness: 0.0028 });

  // 1. Torso Capsule
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.228, 0.34, 10, 22), torsoMat);
  torso.position.set(0, 0.36, 0);
  torso.rotation.y = -Math.PI / 2;
  torso.castShadow = !hologram;
  torso.receiveShadow = !hologram;
  bodyPivot.add(torso);

  // Archetype Back / Shoulder Gear (Compound details!)
  if (archetype === 'traveler') {
    // 3D Compound Traveler Backpack on back (-Z)
    const packGroup = new THREE.Group();
    packGroup.position.set(0, 0.38, -0.26);
    const packMat = makeMat(0xd97706, { outlineThickness: 0.0026 });
    const packTrim = makeMat(0x78350f, { outlineThickness: 0.0020 });
    const mainBag = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.38, 0.16), packMat);
    mainBag.castShadow = !hologram;
    packGroup.add(mainBag);
    const topFlap = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.32, 12, 1, false, 0, Math.PI), packMat);
    topFlap.rotation.z = Math.PI / 2;
    topFlap.position.set(0, 0.19, 0);
    packGroup.add(topFlap);
    const frontPocket = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 0.06), packTrim);
    frontPocket.position.set(0, -0.07, -0.09);
    packGroup.add(frontPocket);
    const bedroll = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.34, 12), makeMat(0x38bdf8, { outlineThickness: 0.0020 }));
    bedroll.rotation.z = Math.PI / 2;
    bedroll.position.set(0, 0.24, -0.02);
    packGroup.add(bedroll);
    bodyPivot.add(packGroup);
  } else if (archetype === 'knight') {
    // Armored shoulder pauldrons + flowing knight cape + sword scabbard on LEFT hip (+X)!
    [-1, 1].forEach((sx) => {
      const pauldron = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.65), steelMat);
      pauldron.position.set(sx * 0.25, 0.54, 0);
      pauldron.rotation.z = -sx * 0.4;
      pauldron.castShadow = !hologram;
      bodyPivot.add(pauldron);
    });
    const capeMat = makeMat(capeColor, { side: THREE.DoubleSide, outlineThickness: 0.0024 });
    const cape = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.64, 0.03), capeMat);
    cape.position.set(0, 0.24, -0.24);
    cape.rotation.x = 0.22;
    cape.castShadow = !hologram;
    bodyPivot.add(cape);

    // Sword Scabbard mounted cleanly on character's LEFT hip (+X when facing +Z)!
    const scabbardGroup = new THREE.Group();
    scabbardGroup.position.set(0.24, 0.14, 0.02);
    scabbardGroup.rotation.set(0.45, 0.0, 0.22);
    const scabbardBody = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.022, 0.56, 10), makeMat(0x5c361c, { outlineThickness: 0.0022 }));
    scabbardBody.position.y = -0.22;
    scabbardGroup.add(scabbardBody);
    const scabbardTip = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.08, 10), goldMat);
    scabbardTip.rotation.x = Math.PI;
    scabbardTip.position.y = -0.53;
    scabbardGroup.add(scabbardTip);
    const scabbardMouth = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.036, 0.06, 10), goldMat);
    scabbardMouth.position.y = 0.06;
    scabbardGroup.add(scabbardMouth);
    bodyPivot.add(scabbardGroup);
  } else if (archetype === 'napoleon') {
    // Gold fringed military epaulets on shoulders
    [-1, 1].forEach((sx) => {
      const ep = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.045, 0.12), goldMat);
      ep.position.set(sx * 0.22, 0.59, 0);
      ep.rotation.z = -sx * 0.18;
      bodyPivot.add(ep);
    });
  }

  // 2. Head Group — oversized sphere directly atop torso
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.99, 0);
  bodyPivot.add(headGroup);

  const headR = 0.335;
  const headMesh = new THREE.Mesh(new THREE.SphereGeometry(headR, 28, 22), skinMat);
  headMesh.castShadow = !hologram;
  headMesh.receiveShadow = !hologram;
  headGroup.add(headMesh);

  [-1, 1].forEach((sx) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.062, 12, 10), skinMat);
    ear.position.set(sx * (headR - 0.01), -0.02, 0.0);
    ear.scale.set(0.6, 1.0, 0.75);
    headGroup.add(ear);
  });

  // 2D Curved Facial Decal (only if not hologram, or glowing eyes)
  const faceGeo = new THREE.SphereGeometry(
    headR + 0.007,
    24,
    20,
    Math.PI * 0.5 - 0.72,
    1.44,
    Math.PI * 0.5 - 0.62,
    1.24
  );
  const faceMat = createFlatMaterial(hologram ? 0xfffbeb : 0xffffff, {
    map: getFaceTexture('neutral'),
    transparent: true,
    opacity: hologram ? 0.65 : 1.0,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  const faceMesh = new THREE.Mesh(faceGeo, faceMat);
  faceMesh.renderOrder = 6;
  headGroup.add(faceMesh);

  // Archetype Headgear (Sculpted Multi-Part!)
  if (archetype === 'knight') {
    // Medieval Steel Helmet + Raised Visor (so cartoon expression stays 100% visible!) + Red/Gold Plume!
    const helmDome = new THREE.Mesh(
      new THREE.SphereGeometry(headR * 1.09, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.56),
      steelMat
    );
    helmDome.rotation.x = -0.22;
    helmDome.position.set(0, 0.03, -0.01);
    helmDome.castShadow = !hologram;
    headGroup.add(helmDome);

    const visorBand = new THREE.Mesh(new THREE.TorusGeometry(headR * 1.07, 0.034, 10, 24, Math.PI * 1.1), goldMat);
    visorBand.rotation.x = Math.PI * 0.42;
    visorBand.rotation.z = -Math.PI * 0.05;
    visorBand.position.set(0, 0.14, 0.08);
    headGroup.add(visorBand);

    // Iconic medieval crest plume
    const plumeMat = makeMat(capeColor, { outlineThickness: 0.0026 });
    for (let i = 0; i < 4; i++) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(0.082 - i * 0.01, 12, 10), plumeMat);
      puff.position.set(0, 0.42 - i * 0.045, -0.02 - i * 0.11);
      puff.scale.set(0.75, 1.05, 1.25);
      headGroup.add(puff);
    }
  } else if (archetype === 'coachman') {
    // 18th-Century Wide-Brim Colonial Coachman Hat + Hair
    const hatMat = makeMat(0x3a281d, { outlineThickness: 0.0030 });
    const bandMat = makeMat(0xb45309, { outline: false });
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.48, 0.036, 24), hatMat);
    brim.position.set(0, 0.24, 0.01);
    brim.rotation.x = -0.14;
    brim.castShadow = !hologram;
    headGroup.add(brim);

    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.31, 0.24, 20), hatMat);
    crown.position.set(0, 0.36, -0.01);
    crown.rotation.x = -0.14;
    crown.castShadow = !hologram;
    headGroup.add(crown);

    const hatBand = new THREE.Mesh(new THREE.CylinderGeometry(0.312, 0.315, 0.055, 20), bandMat);
    hatBand.position.set(0, 0.28, -0.005);
    hatBand.rotation.x = -0.14;
    headGroup.add(hatBand);
  } else if (archetype === 'napoleon') {
    // Iconic Napoleon Black Bicorne Hat worn sideways + French Tricolor Cockade + Hair tufts!
    const hairBack = new THREE.Mesh(
      new THREE.SphereGeometry(headR * 1.03, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.52),
      hairMat
    );
    hairBack.rotation.x = -0.35;
    hairBack.position.set(0, 0.0, -0.02);
    headGroup.add(hairBack);

    const bicorneMat = makeMat(0x181c26, { outlineThickness: 0.0032 });
    const hatBase = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.35, 0.11, 20), bicorneMat);
    hatBase.position.set(0, 0.26, 0);
    headGroup.add(hatBase);

    // Symmetric iconic sideways Napoleon bicorne crescent extruded cleanly centered at x = 0!
    const bicorneShape = new THREE.Shape();
    bicorneShape.moveTo(-0.56, 0.0);
    bicorneShape.quadraticCurveTo(-0.32, 0.38, 0.0, 0.42);
    bicorneShape.quadraticCurveTo(0.32, 0.38, 0.56, 0.0);
    bicorneShape.quadraticCurveTo(0.24, 0.08, 0.0, 0.08);
    bicorneShape.quadraticCurveTo(-0.24, 0.08, -0.56, 0.0);
    const fanGeo = new THREE.ExtrudeGeometry(bicorneShape, {
      depth: 0.14,
      bevelEnabled: true,
      bevelSize: 0.025,
      bevelThickness: 0.025,
      bevelSegments: 2,
    });
    fanGeo.center();
    const fan = new THREE.Mesh(fanGeo, bicorneMat);
    fan.position.set(0, 0.42, 0.02);
    fan.castShadow = !hologram;
    headGroup.add(fan);

    // Gold brim trim + French tricolor cockade centered on front of bicorne!
    const cockadeBlue = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.025, 16), makeMat(0x1d4ed8, { outline: false }));
    cockadeBlue.rotation.x = Math.PI / 2;
    cockadeBlue.position.set(0.0, 0.44, 0.115);
    headGroup.add(cockadeBlue);
    const cockadeWhite = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.028, 16), makeMat(0xffffff, { outline: false }));
    cockadeWhite.rotation.x = Math.PI / 2;
    cockadeWhite.position.set(0.0, 0.44, 0.120);
    headGroup.add(cockadeWhite);
    const cockadeRed = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.032, 16), makeMat(0xdc2626, { outline: false }));
    cockadeRed.rotation.x = Math.PI / 2;
    cockadeRed.position.set(0.0, 0.44, 0.125);
    headGroup.add(cockadeRed);
  } else {
    // Stylized sculpted hair cap + front tuft (traveler / driver)
    const hairDome = new THREE.Mesh(
      new THREE.SphereGeometry(headR * 1.038, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.48),
      hairMat
    );
    hairDome.rotation.x = -0.25;
    hairDome.position.set(0, 0.016, -0.012);
    hairDome.castShadow = !hologram;
    headGroup.add(hairDome);

    const tuftMat = makeMat(hairColor, { outline: false });
    const tuft = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 12), tuftMat);
    tuft.scale.set(1.36, 0.60, 0.84);
    tuft.position.set(-0.08, 0.285, 0.205);
    tuft.rotation.set(0.25, -0.2, 0.24);
    headGroup.add(tuft);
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

    const upper = new THREE.Mesh(new THREE.CapsuleGeometry(armR, upperLen - armR * 2, 6, 12), sleeveMat);
    upper.position.set(0, -upperLen * 0.5, 0);
    upper.castShadow = !hologram;
    shoulder.add(upper);

    const elbow = new THREE.Group();
    elbow.position.set(0, -upperLen + 0.018, 0);
    shoulder.add(elbow);

    const lowerMat = archetype === 'driver' ? skinMat : sleeveMat;
    const lower = new THREE.Mesh(new THREE.CapsuleGeometry(armR * 0.94, lowerLen - armR * 2, 6, 12), lowerMat);
    lower.position.set(0, -lowerLen * 0.5, 0);
    lower.castShadow = !hologram;
    elbow.add(lower);

    const handMat = archetype === 'knight' ? steelMat : skinMat;
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.070, 14, 12), handMat);
    hand.position.set(0, -lowerLen - 0.018, 0);
    hand.castShadow = !hologram;
    elbow.add(hand);

    const propMount = new THREE.Group();
    propMount.position.set(0, -lowerLen - 0.022, 0.035);
    elbow.add(propMount);

    return { shoulder, elbow, hand, propMount };
  }

  const rightArm = buildArm(-1); // Character's RIGHT arm is -X when facing +Z!
  const leftArm = buildArm(1);   // Character's LEFT arm is +X when facing +Z!

  // 4. Articulated Legs (Hip -> Thigh -> Knee -> Shin -> Shoe + Sole at y = 0.016!)
  function buildLeg(sideSign) {
    const hip = new THREE.Group();
    hip.position.set(sideSign * 0.11, 0.03, 0);
    bodyPivot.add(hip);

    const thighLen = 0.26;
    const shinLen = 0.26;
    const legR = 0.052;

    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(legR, thighLen - legR * 2, 6, 12), pantsMat);
    thigh.position.set(0, -thighLen * 0.5, 0);
    thigh.castShadow = !hologram;
    hip.add(thigh);

    const knee = new THREE.Group();
    knee.position.set(0, -thighLen + 0.02, 0);
    hip.add(knee);

    const shin = new THREE.Mesh(new THREE.CapsuleGeometry(legR * 0.92, shinLen - legR * 2, 6, 12), pantsMat);
    shin.position.set(0, -shinLen * 0.5, 0);
    shin.castShadow = !hologram;
    knee.add(shin);

    const shoeGroup = new THREE.Group();
    shoeGroup.position.set(0, -shinLen - 0.02, 0.036);
    knee.add(shoeGroup);

    const shoeTop = new THREE.Mesh(new THREE.SphereGeometry(0.088, 16, 12), shoeMat);
    shoeTop.scale.set(0.95, 0.54, 1.45);
    shoeTop.castShadow = !hologram;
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
    if (expr === 'proud') faceMat.map = getProudFaceTexture();
    else if (expr === 'determined') faceMat.map = getDeterminedFaceTexture();
    else faceMat.map = getFaceTexture(expr);
    faceMat.needsUpdate = true;
  }

  function updatePose(t, pose = {}) {
    const {
      idleAmp = 1.0,
      baseY = 0.556,
      bodyTiltX = 0,
      bodyTiltY = 0,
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
      // Riding / Seated leg overrides (for knights, coachman, car driver!)
      rightHipX = null,
      rightHipZ = 0,
      rightKneeX = null,
      leftHipX = null,
      leftHipZ = 0,
      leftKneeX = null,
    } = pose;

    const breath = Math.sin(t * 3.0) * 0.010 * idleAmp;
    bodyPivot.position.y = baseY + breath;
    bodyPivot.rotation.set(bodyTiltX, bodyTiltY, bodyTiltZ);

    headGroup.rotation.set(
      headRotX + Math.sin(t * 2.2) * 0.016 * idleAmp,
      headRotY,
      headRotZ
    );

    rightArm.shoulder.rotation.set(rightArmX, rightArmY, rightArmZ);
    rightArm.elbow.rotation.set(rightElbowX, 0, rightElbowZ);
    leftArm.shoulder.rotation.set(leftArmX, leftArmY, leftArmZ);
    leftArm.elbow.rotation.set(leftElbowX, 0, leftElbowZ);

    if (rightHipX !== null || leftHipX !== null) {
      rightLeg.hip.rotation.set(rightHipX ?? 0, 0, rightHipZ);
      rightLeg.knee.rotation.set(rightKneeX ?? 0, 0, 0);
      leftLeg.hip.rotation.set(leftHipX ?? 0, 0, leftHipZ);
      leftLeg.knee.rotation.set(leftKneeX ?? 0, 0, 0);
    } else {
      const swing = Math.sin(walkPhase) * 0.45 * walkAmp;
      rightLeg.hip.rotation.set(swing, 0, 0);
      rightLeg.knee.rotation.set(Math.max(0, -swing * 0.5), 0, 0);
      leftLeg.hip.rotation.set(-swing, 0, 0);
      leftLeg.knee.rotation.set(Math.max(0, swing * 0.5), 0, 0);
    }
  }

  return {
    root,
    bodyPivot,
    headGroup,
    rightArm,
    leftArm,
    rightLeg,
    leftLeg,
    rightHandMount: rightArm.propMount,
    leftHandMount: leftArm.propMount,
    setExpression,
    updatePose,
  };
}

/**
 * Compound Medieval Sword (metallic blade + crossguard + wrapped grip + pommel).
 */
export function createMedievalSword3D(hologram = false) {
  const g = new THREE.Group();
  const bladeMat = hologram
    ? createToonMaterial(0xfef08a, { emissive: 0xf59e0b, emissiveIntensity: 0.85, transparent: true, opacity: 0.62, depthWrite: false, outlineThickness: 0.0020 })
    : createMetallicMaterial(0xdbe4ef, { roughness: 0.22, metalness: 0.88, outlineThickness: 0.0024 });
  const guardMat = hologram
    ? bladeMat
    : createMetallicMaterial(0xf5c542, { roughness: 0.26, metalness: 0.86, outlineThickness: 0.0022 });
  const gripMat = hologram
    ? bladeMat
    : createToonMaterial(0x5c361c, { outlineThickness: 0.0020 });

  const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.020, 0.16, 10), gripMat);
  grip.position.y = 0.02;
  g.add(grip);

  const pommel = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 10), guardMat);
  pommel.position.y = -0.07;
  g.add(pommel);

  const guard = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.034, 0.042), guardMat);
  guard.position.y = 0.11;
  g.add(guard);

  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.72, 0.020), bladeMat);
  blade.position.y = 0.48;
  blade.castShadow = !hologram;
  g.add(blade);

  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.14, 4), bladeMat);
  tip.rotation.y = Math.PI / 4;
  tip.position.y = 0.90;
  g.add(tip);

  return g;
}

/**
 * Compound 18th-Century Coachman Riding Whip (handle + curved braided lash).
 */
export function createRidingWhip3D() {
  const g = new THREE.Group();
  const handleMat = createToonMaterial(0x5c3317, { outlineThickness: 0.0022 });
  const lashMat = createToonMaterial(0x2a180d, { outlineThickness: 0.0018 });
  const capMat = createMetallicMaterial(0xd9a74a, { outlineThickness: 0.0018 });

  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.024, 0.38, 10), handleMat);
  handle.position.y = 0.16;
  g.add(handle);

  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 8), capMat);
  cap.position.y = -0.03;
  g.add(cap);

  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.35, 0),
    new THREE.Vector3(0.06, 0.68, 0.14),
    new THREE.Vector3(0.14, 0.92, 0.38),
    new THREE.Vector3(0.08, 0.88, 0.72),
    new THREE.Vector3(-0.04, 0.74, 1.02),
  ]);
  const lash = new THREE.Mesh(new THREE.TubeGeometry(curve, 20, 0.018, 8, false), lashMat);
  g.add(lash);

  return g;
}

/**
 * Proportional Compound 3D Horse Rig (14+ sub-parts, §8 Creature Anatomy Logic):
 * - Faces +Z cleanly.
 * - All 4 hooves rest strictly on local y = 0.016 when standing!
 * - Exposes `saddleTopY = 1.04` and `saddleMount` so riders sit flush on the saddle (hipsY === saddleTopY)!
 * - Supports optional translucent golden holographic mode for Babak 6!
 */
export function createHorseRig(config = {}) {
  const {
    coatColor = 0x8b5a34,
    maneColor = 0x2c1a0e,
    saddleColor = 0x5c2c16,
    blanketColor = 0x1d4ed8,
    hasSaddle = true,
    hologram = false,
  } = config;

  const root = new THREE.Group();
  root.name = 'setir_horse';

  const bodyPivot = new THREE.Group();
  bodyPivot.position.set(0, 0.86, 0);
  root.add(bodyPivot);

  const makeMat = (hex, extra = {}) => {
    if (hologram) {
      return createToonMaterial(0xf59e0b, {
        emissive: 0xd97706,
        emissiveIntensity: 0.52,
        transparent: true,
        opacity: 0.68,
        roughness: 0.32,
        depthWrite: false,
        outlineThickness: 0.0026,
        outlineColor: [0.32, 0.14, 0.02],
        ...extra,
      });
    }
    return createToonMaterial(hex, extra);
  };

  const coatMat = makeMat(coatColor, { outlineThickness: 0.0032 });
  const maneMat = makeMat(maneColor, { outlineThickness: 0.0026 });
  const hoofMat = makeMat(0x231b15, { outlineThickness: 0.0024 });
  const saddleMat = makeMat(saddleColor, { outlineThickness: 0.0026 });
  const blanketMat = makeMat(blanketColor, { outlineThickness: 0.0022 });
  const goldMat = hologram
    ? makeMat(0xfef08a)
    : createMetallicMaterial(0xe5b84b, { outlineThickness: 0.0020 });

  // 1. Barrel Torso (Horizontal Capsule along Z)
  const barrel = new THREE.Mesh(new THREE.CapsuleGeometry(0.27, 0.66, 10, 20), coatMat);
  barrel.rotation.x = Math.PI / 2;
  barrel.scale.set(0.92, 1.0, 1.05);
  barrel.castShadow = !hologram;
  barrel.receiveShadow = !hologram;
  bodyPivot.add(barrel);

  // Sculpted Chest & Haunches
  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 14), coatMat);
  chest.position.set(0, 0.02, 0.34);
  chest.scale.set(0.92, 1.04, 0.95);
  chest.castShadow = !hologram;
  bodyPivot.add(chest);

  const haunch = new THREE.Mesh(new THREE.SphereGeometry(0.27, 16, 14), coatMat);
  haunch.position.set(0, 0.03, -0.35);
  haunch.scale.set(0.94, 1.02, 0.95);
  haunch.castShadow = !hologram;
  bodyPivot.add(haunch);

  // 2. Tapered Neck + Head + Snout + Ears + Eyes + Mane
  const neckGroup = new THREE.Group();
  neckGroup.position.set(0, 0.14, 0.42);
  bodyPivot.add(neckGroup);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.195, 0.56, 16), coatMat);
  neck.position.set(0, 0.24, 0.14);
  neck.rotation.x = 0.50;
  neck.castShadow = !hologram;
  neckGroup.add(neck);

  // Mane crest along back of neck
  for (let i = 0; i < 4; i++) {
    const tuft = new THREE.Mesh(new THREE.SphereGeometry(0.068 - i * 0.005, 10, 8), maneMat);
    tuft.position.set(0, 0.12 + i * 0.115, -0.02 + i * 0.062);
    tuft.scale.set(0.55, 1.15, 1.1);
    neckGroup.add(tuft);
  }

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.50, 0.28);
  neckGroup.add(headGroup);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.155, 16, 14), coatMat);
  skull.scale.set(0.84, 0.95, 1.12);
  skull.castShadow = !hologram;
  headGroup.add(skull);

  const snout = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.122, 0.28, 14), coatMat);
  snout.rotation.x = Math.PI * 0.62;
  snout.position.set(0, -0.065, 0.20);
  snout.castShadow = !hologram;
  headGroup.add(snout);

  const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.092, 12, 10), makeMat(0x5c3c28, { outlineThickness: 0.0020 }));
  muzzle.position.set(0, -0.115, 0.32);
  muzzle.scale.set(0.95, 0.82, 0.85);
  headGroup.add(muzzle);

  // Forelock tuft
  const forelock = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.14, 10), maneMat);
  forelock.position.set(0, 0.12, 0.09);
  forelock.rotation.x = 0.72;
  headGroup.add(forelock);

  // Pointed ears
  [-1, 1].forEach((sx) => {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.15, 10), coatMat);
    ear.position.set(sx * 0.082, 0.17, -0.02);
    ear.rotation.z = -sx * 0.16;
    ear.rotation.x = 0.15;
    headGroup.add(ear);
  });

  // Crisp Cartoon Eyes on sides of head
  const eyeWhiteMat = createFlatMaterial(0xffffff);
  const pupilMat = createFlatMaterial(0x141418);
  [-1, 1].forEach((sx) => {
    const ew = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 8), eyeWhiteMat);
    ew.position.set(sx * 0.118, 0.025, 0.075);
    headGroup.add(ew);
    const ep = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 8), pupilMat);
    ep.position.set(sx * 0.142, 0.025, 0.092);
    headGroup.add(ep);
  });

  // Leather Bridle straps
  const bridle = new THREE.Mesh(new THREE.TorusGeometry(0.098, 0.014, 8, 16), saddleMat);
  bridle.position.set(0, -0.085, 0.24);
  bridle.rotation.x = 0.35;
  headGroup.add(bridle);

  // 3. Flowing Tail
  const tailGroup = new THREE.Group();
  tailGroup.position.set(0, 0.08, -0.60);
  bodyPivot.add(tailGroup);
  const tail1 = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.38, 6, 10), maneMat);
  tail1.position.set(0, -0.22, -0.08);
  tail1.rotation.x = 0.32;
  tailGroup.add(tail1);

  // 4. Saddle + Blanket + Stirrups (saddleTopY = 0.86 + 0.26 = 1.12 in horse local coords!)
  const saddleMount = new THREE.Group();
  saddleMount.position.set(0, 0.25, 0.0);
  bodyPivot.add(saddleMount);

  if (hasSaddle) {
    const blanket = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.18, 0.56), blanketMat);
    blanket.position.set(0, 0.15, -0.02);
    bodyPivot.add(blanket);

    const saddleSeat = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.09, 0.42), saddleMat);
    saddleSeat.position.set(0, 0.24, -0.02);
    bodyPivot.add(saddleSeat);

    const pommel = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.14, 10), saddleMat);
    pommel.rotation.z = Math.PI / 2;
    pommel.position.set(0, 0.30, 0.16);
    bodyPivot.add(pommel);

    const cantle = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.12, 0.07), saddleMat);
    cantle.position.set(0, 0.31, -0.20);
    bodyPivot.add(cantle);

    // Side stirrup straps + metallic stirrups
    [-1, 1].forEach((sx) => {
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.38, 0.032), saddleMat);
      strap.position.set(sx * 0.265, 0.02, 0.02);
      bodyPivot.add(strap);
      const stirrup = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.012, 8, 14), goldMat);
      stirrup.rotation.y = Math.PI / 2;
      stirrup.position.set(sx * 0.275, -0.18, 0.02);
      bodyPivot.add(stirrup);
    });
  }

  // 5. Four Articulated Horse Legs (Hoof bottoms sit strictly at local y = 0.016!)
  // bodyPivot.y = 0.86; hip.y = -0.14 (world 0.72); upperLen = 0.35 -> knee at -0.35 (world 0.37);
  // lowerLen = 0.31 -> hoof center at -0.315 (world 0.055), hoof height = 0.078 -> hoof bottom = 0.055 - 0.039 = 0.016!
  function buildHorseLeg(xPos, zPos) {
    const hip = new THREE.Group();
    hip.position.set(xPos, -0.14, zPos);
    bodyPivot.add(hip);

    const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.064, 0.25, 6, 12), coatMat);
    upper.position.set(0, -0.17, 0);
    upper.castShadow = !hologram;
    hip.add(upper);

    const knee = new THREE.Group();
    knee.position.set(0, -0.35, 0);
    hip.add(knee);

    const lower = new THREE.Mesh(new THREE.CapsuleGeometry(0.048, 0.22, 6, 12), coatMat);
    lower.position.set(0, -0.15, 0);
    lower.castShadow = !hologram;
    knee.add(lower);

    const hoof = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.062, 0.078, 12), hoofMat);
    hoof.position.set(0, -0.315, 0.01);
    hoof.castShadow = !hologram;
    knee.add(hoof);

    return { hip, knee };
  }

  const legFL = buildHorseLeg(0.16, 0.34);
  const legFR = buildHorseLeg(-0.16, 0.34);
  const legBL = buildHorseLeg(0.16, -0.36);
  const legBR = buildHorseLeg(-0.16, -0.36);

  function updateGait(t, speed = 1.0, phaseOffset = 0) {
    const p = t * 5.2 * speed + phaseOffset;
    const amp = speed > 0.01 ? 0.34 : 0.0;
    // Diagonal trot/walk gait: FL & BR move together, FR & BL move together
    const sA = Math.sin(p) * amp;
    const sB = Math.sin(p + Math.PI) * amp;

    legFL.hip.rotation.x = sA;
    legFL.knee.rotation.x = Math.max(0, -sA * 0.9);

    legBR.hip.rotation.x = sA * 0.92;
    legBR.knee.rotation.x = Math.max(0, sA * 0.65);

    legFR.hip.rotation.x = sB;
    legFR.knee.rotation.x = Math.max(0, -sB * 0.9);

    legBL.hip.rotation.x = sB * 0.92;
    legBL.knee.rotation.x = Math.max(0, sB * 0.65);

    const bob = speed > 0.01 ? Math.abs(Math.sin(p)) * 0.038 : Math.sin(t * 2.2 + phaseOffset) * 0.008;
    bodyPivot.position.y = 0.86 + bob;
    neckGroup.rotation.x = Math.sin(p) * 0.06 * (speed > 0.01 ? 1 : 0.25);
    tailGroup.rotation.z = Math.sin(t * 3.2 + phaseOffset) * 0.14;
  }

  return {
    root,
    bodyPivot,
    neckGroup,
    headGroup,
    saddleMount,
    saddleTopY: 1.11,
    updateGait,
  };
}

/**
 * 3D Floating Comic Question Mark (`?`) for Babak 1 "Kenapa dunia terbelah dua?" beat.
 */
export function createQuestionMark3D() {
  const g = new THREE.Group();
  const mat = createToonMaterial(0xfacc15, {
    emissive: 0xd97706,
    emissiveIntensity: 0.28,
    outlineThickness: 0.0032,
  });

  const hookCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.08, 0.17, 0),
    new THREE.Vector3(-0.02, 0.26, 0),
    new THREE.Vector3(0.09, 0.24, 0),
    new THREE.Vector3(0.09, 0.13, 0),
    new THREE.Vector3(0.0, 0.07, 0),
    new THREE.Vector3(0.0, 0.01, 0),
  ]);
  const hook = new THREE.Mesh(new THREE.TubeGeometry(hookCurve, 20, 0.038, 10, false), mat);
  hook.castShadow = true;
  g.add(hook);

  const dot = new THREE.Mesh(new THREE.SphereGeometry(0.046, 14, 12), mat);
  dot.position.set(0, -0.095, 0);
  dot.castShadow = true;
  g.add(dot);

  return g;
}
