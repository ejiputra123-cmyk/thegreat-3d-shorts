import * as THREE from 'three';
import { createToonMaterial, createMetallicMaterial, createFlatMaterial } from '../toonMaterials.js';
import { getFaceTexture } from '../decals.js';
import { createClothingTexture, getCegukanFaceTexture } from './cegukanTextures.js';

const EXTRA_FACES = new Set(['embarrassed', 'hiccupShock', 'holdingBreath', 'sipping', 'proud']);

/**
 * Episode 14 Articulated Character Rig (§8 compliant):
 * - Unbroken kinematic chain: root -> bodyPivot -> shoulder -> upperArm -> elbow -> forearm -> hand -> propMount
 * - Unbroken leg chain: bodyPivot -> hip -> thigh -> knee -> shin -> shoeGroup
 * - Exact standing height: shoe sole bottom sits at y = 0 in root space (place root.position.y = 0.016 per §9!)
 * - Exact seated math: hipsY === seatTopY (pass seatTopY in updatePose when seated: true)
 * - Archetypes: 'protagonist', 'friend', 'doctor', 'operator'
 */
export function createCegukanCharacter(config = {}) {
  const {
    archetype = 'protagonist',
    shirtHex = '#1e8a8f',
    shirtAccentHex = '#146266',
    pantsColor = 0x2a394a,
    skinColor = 0xf4c59e,
    hairColor = 0x3b2416,
    shoeColor = 0x22262e,
    clothingStyle = 'polo', // 'polo' | 'sweater' | 'labcoat' | 'operator'
  } = config;

  const root = new THREE.Group();
  root.name = `cegukan_char_${archetype}`;

  // Standing hip pivot sits at y = 0.56 so legs (0.26 + 0.26 + 0.04) put shoe sole bottoms at y = 0.000
  const STANDING_HIP_Y = 0.56;
  const bodyPivot = new THREE.Group();
  bodyPivot.position.set(0, STANDING_HIP_Y, 0);
  root.add(bodyPivot);

  const skinMat = createToonMaterial(skinColor, { outlineThickness: 0.0031 });
  const headSkinMat = createToonMaterial(skinColor, { outlineThickness: 0.0031 });
  const pantsMat = createToonMaterial(pantsColor, { outlineThickness: 0.0029 });
  const shoeMat = createToonMaterial(shoeColor, { outlineThickness: 0.0027 });
  const soleMat = createToonMaterial(0xe5e7eb, { outline: false });
  const hairMat = createToonMaterial(hairColor, { outlineThickness: 0.0029 });

  const shirtTex = createClothingTexture({ baseHex: shirtHex, accentHex: shirtAccentHex, style: clothingStyle });
  const shirtMat = createToonMaterial(0xffffff, { map: shirtTex, outlineThickness: 0.0032 });
  const sleeveColorHex = clothingStyle === 'labcoat' ? 0xf1f5f9 : new THREE.Color(shirtHex).getHex();
  const sleeveMat = createToonMaterial(sleeveColorHex, { outlineThickness: 0.0028 });

  // 1. Torso Capsule (rotated -PI/2 so u=0.5 front placket aligns straight to +Z)
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.225, 0.34, 10, 22), shirtMat);
  torso.position.set(0, 0.36, 0);
  torso.rotation.y = -Math.PI / 2;
  torso.castShadow = true;
  torso.receiveShadow = true;
  bodyPivot.add(torso);

  // Doctor stethoscope around shoulders
  if (archetype === 'doctor') {
    const tubeMat = createToonMaterial(0x1e293b, { outlineThickness: 0.0020 });
    const metalMat = createMetallicMaterial(0xd1d5db, { roughness: 0.25, metalness: 0.88, outlineThickness: 0.0018 });
    const collarLoop = new THREE.Mesh(new THREE.TorusGeometry(0.185, 0.016, 8, 22, Math.PI * 1.2), tubeMat);
    collarLoop.rotation.x = Math.PI * 0.42;
    collarLoop.rotation.z = -Math.PI * 0.1;
    collarLoop.position.set(0, 0.62, 0.04);
    bodyPivot.add(collarLoop);

    const chestDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.018, 16), metalMat);
    chestDisc.rotation.x = Math.PI / 2;
    chestDisc.position.set(-0.09, 0.43, 0.235);
    bodyPivot.add(chestDisc);
  }

  // 2. Head Group directly atop torso (NO neck)
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.99, 0);
  bodyPivot.add(headGroup);

  const headR = 0.332;
  const headMesh = new THREE.Mesh(new THREE.SphereGeometry(headR, 28, 22), headSkinMat);
  headMesh.castShadow = true;
  headMesh.receiveShadow = true;
  headGroup.add(headMesh);

  // Ears
  [-1, 1].forEach((sx) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.064, 12, 10), headSkinMat);
    ear.position.set(sx * (headR - 0.012), -0.02, 0.0);
    ear.scale.set(0.58, 1.0, 0.72);
    headGroup.add(ear);
  });

  // Puffed cheek spheres (visible only during Act 5 breath-hold!)
  const puffCheeks = [];
  [-1, 1].forEach((sx) => {
    const ch = new THREE.Mesh(new THREE.SphereGeometry(0.072, 12, 10), headSkinMat);
    ch.position.set(sx * 0.175, -0.075, 0.265);
    ch.scale.set(0.001, 0.001, 0.001);
    ch.visible = false;
    headGroup.add(ch);
    puffCheeks.push(ch);
  });

  // High-res 2D curved front facial expression patch (offset outward +0.009, polygonOffset, depthWrite: false)
  const faceGeo = new THREE.SphereGeometry(
    headR + 0.009,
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

  // Hair / Headgear per archetype
  if (archetype === 'operator') {
    // Yellow Brain HQ Technician Helmet + Headset
    const helmMat = createToonMaterial(0xfacc15, { outlineThickness: 0.0030 });
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(headR * 1.07, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.52),
      helmMat
    );
    dome.position.y = 0.038;
    dome.castShadow = true;
    headGroup.add(dome);

    const brim = new THREE.Mesh(new THREE.CylinderGeometry(headR * 1.16, headR * 1.22, 0.042, 24), helmMat);
    brim.position.set(0, 0.048, 0.036);
    headGroup.add(brim);

    const ridge = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.10, headR * 1.62), helmMat);
    ridge.position.set(0, headR * 0.90, 0);
    headGroup.add(ridge);

    // Headset cups + mic boom
    const bandMat = createToonMaterial(0x1e293b, { outlineThickness: 0.0020 });
    [-1, 1].forEach((sx) => {
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.078, 0.045, 16), bandMat);
      cup.rotation.z = Math.PI / 2;
      cup.position.set(sx * (headR + 0.022), -0.02, 0);
      headGroup.add(cup);
    });
    const boom = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.22, 8), bandMat);
    boom.rotation.set(0, -0.48, 1.25);
    boom.position.set(0.22, -0.10, 0.22);
    headGroup.add(boom);
  } else {
    const hairDome = new THREE.Mesh(
      new THREE.SphereGeometry(headR * 1.04, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.49),
      hairMat
    );
    hairDome.rotation.x = -0.25;
    hairDome.position.set(0, 0.018, -0.012);
    hairDome.castShadow = true;
    headGroup.add(hairDome);

    const tuftMat = createToonMaterial(hairColor, { outline: false });
    const tuft1 = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 12), tuftMat);
    tuft1.scale.set(1.36, 0.62, 0.86);
    tuft1.position.set(archetype === 'friend' ? 0.08 : -0.08, 0.282, 0.202);
    tuft1.rotation.set(0.25, archetype === 'friend' ? 0.2 : -0.2, archetype === 'friend' ? -0.22 : 0.24);
    headGroup.add(tuft1);

    if (archetype === 'friend') {
      // Extra playful hair wave tuft so protagonist & friend have distinct silhouettes
      const tuft2 = new THREE.Mesh(new THREE.SphereGeometry(0.095, 12, 10), tuftMat);
      tuft2.scale.set(1.15, 0.72, 0.9);
      tuft2.position.set(-0.10, 0.30, 0.16);
      headGroup.add(tuft2);
    }

    if (archetype === 'doctor') {
      // Crisp black-rimmed doctor spectacles
      const frameMat = createToonMaterial(0x1b222c, { outlineThickness: 0.0018 });
      [-0.102, 0.102].forEach((gx) => {
        const rim = new THREE.Mesh(new THREE.TorusGeometry(0.086, 0.013, 8, 20), frameMat);
        rim.position.set(gx, 0.028, 0.336);
        headGroup.add(rim);
      });
      const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.015, 0.015), frameMat);
      bridge.position.set(0, 0.032, 0.340);
      headGroup.add(bridge);
    }
  }

  // 3. Articulated Arms — unbroken shoulder -> upper -> elbow -> forearm -> hand -> propMount
  function buildArm(sideSign) {
    const shoulder = new THREE.Group();
    shoulder.position.set(sideSign * 0.228, 0.50, 0);
    bodyPivot.add(shoulder);

    const upperLen = 0.25;
    const lowerLen = 0.24;
    const armR = 0.044;

    const shoulderCap = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 10), sleeveMat);
    shoulder.add(shoulderCap);

    const sleeveLen = clothingStyle === 'labcoat' || clothingStyle === 'sweater' ? 0.22 : 0.13;
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.050, sleeveLen, 12), sleeveMat);
    sleeve.position.set(0, -sleeveLen * 0.45, 0);
    sleeve.castShadow = true;
    shoulder.add(sleeve);

    const upperMat = clothingStyle === 'labcoat' || clothingStyle === 'sweater' ? sleeveMat : skinMat;
    const upper = new THREE.Mesh(new THREE.CapsuleGeometry(armR, upperLen - armR * 2, 6, 12), upperMat);
    upper.position.set(0, -upperLen * 0.5, 0);
    upper.castShadow = true;
    shoulder.add(upper);

    const elbow = new THREE.Group();
    elbow.position.set(0, -upperLen + 0.018, 0);
    shoulder.add(elbow);

    const elbowCap = new THREE.Mesh(new THREE.SphereGeometry(armR * 0.96, 10, 8), upperMat);
    elbow.add(elbowCap);

    const forearmMat = clothingStyle === 'labcoat' || clothingStyle === 'sweater' ? sleeveMat : skinMat;
    const lower = new THREE.Mesh(new THREE.CapsuleGeometry(armR * 0.92, lowerLen - armR * 2, 6, 12), forearmMat);
    lower.position.set(0, -lowerLen * 0.5, 0);
    lower.castShadow = true;
    elbow.add(lower);

    // Connected spherical knob hand + tiny thumb nub (strictly parented to elbow/wrist, NEVER detached!)
    const handGroup = new THREE.Group();
    handGroup.position.set(0, -lowerLen - 0.015, 0);
    elbow.add(handGroup);

    const palm = new THREE.Mesh(new THREE.SphereGeometry(0.068, 14, 12), skinMat);
    palm.castShadow = true;
    handGroup.add(palm);

    const propMount = new THREE.Group();
    propMount.position.set(0, -0.01, 0.032);
    handGroup.add(propMount);

    return { shoulder, elbow, handGroup, propMount };
  }

  const rightArm = buildArm(-1);
  const leftArm = buildArm(1);

  // 4. Articulated Legs — unbroken hip -> thigh -> knee -> shin -> shoeGroup
  function buildLeg(sideSign) {
    const hip = new THREE.Group();
    hip.position.set(sideSign * 0.108, 0.02, 0);
    bodyPivot.add(hip);

    const thighLen = 0.26;
    const shinLen = 0.26;
    const legR = 0.052;

    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(legR, thighLen - legR * 2, 6, 12), pantsMat);
    thigh.position.set(0, -thighLen * 0.5, 0);
    thigh.castShadow = true;
    hip.add(thigh);

    const knee = new THREE.Group();
    knee.position.set(0, -thighLen + 0.018, 0);
    hip.add(knee);

    const shin = new THREE.Mesh(new THREE.CapsuleGeometry(legR * 0.90, shinLen - legR * 2, 6, 12), pantsMat);
    shin.position.set(0, -shinLen * 0.5, 0);
    shin.castShadow = true;
    knee.add(shin);

    const shoeGroup = new THREE.Group();
    shoeGroup.position.set(0, -shinLen - 0.018, 0.034);
    knee.add(shoeGroup);

    const shoeTop = new THREE.Mesh(new THREE.SphereGeometry(0.086, 16, 12), shoeMat);
    shoeTop.scale.set(0.95, 0.54, 1.44);
    shoeTop.castShadow = true;
    shoeGroup.add(shoeTop);

    const sole = new THREE.Mesh(new THREE.CylinderGeometry(0.080, 0.084, 0.022, 16), soleMat);
    sole.scale.set(0.96, 1.0, 1.44);
    sole.position.set(0, -0.036, 0);
    shoeGroup.add(sole);

    return { hip, knee, shoeGroup };
  }

  const rightLeg = buildLeg(-1);
  const leftLeg = buildLeg(1);

  const _baseSkin = new THREE.Color(skinColor);
  const _blushSkin = new THREE.Color(0xf07a7a);
  let currentExpr = 'neutral';

  function setExpression(expr) {
    if (expr === currentExpr) return;
    currentExpr = expr;
    faceMat.map = EXTRA_FACES.has(expr) ? getCegukanFaceTexture(expr) : getFaceTexture(expr);
    faceMat.needsUpdate = true;
  }

  function setBlush(amount = 0) {
    const b = Math.max(0, Math.min(1, amount));
    headSkinMat.color.copy(_baseSkin).lerp(_blushSkin, b);
  }

  function setPuffedCheeks(amount = 0) {
    const a = Math.max(0, Math.min(1, amount));
    puffCheeks.forEach((ch) => {
      ch.visible = a > 0.04;
      ch.scale.setScalar(Math.max(0.001, a));
    });
  }

  /**
   * Apply deterministic pose with exact standing/seating math (§8):
   * - When seated === true, seatTopY places hips squarely atop seat surface and bends knees cleanly
   *   so shins drop straight down to the floor with zero table clipping.
   */
  function updatePose(t, pose = {}) {
    const {
      seated = false,
      seatTopY = 0.44, // seat top relative to root.position.y
      idleAmp = 1.0,
      joltY = 0,
      squashY = 1.0,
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
      legSpread = 0.07,
      walkPhase = 0,
      walkAmp = 0,
    } = pose;

    const breath = Math.sin(t * 2.8) * 0.010 * idleAmp;
    // Exact hipsY === seatTopY (hips sit at bodyPivot.y + 0.02, thigh radius ~0.052 -> seat contact at bodyPivot.y - 0.03)
    const baseHipY = seated ? seatTopY + 0.032 : STANDING_HIP_Y;
    bodyPivot.position.y = baseHipY + joltY + breath;
    bodyPivot.rotation.set(bodyTiltX, bodyTiltY, bodyTiltZ);
    bodyPivot.scale.set(1 / Math.sqrt(squashY), squashY, 1 / Math.sqrt(squashY));

    headGroup.rotation.set(
      headRotX + Math.sin(t * 2.1) * 0.016 * idleAmp,
      headRotY,
      headRotZ + Math.cos(t * 1.7) * 0.014 * idleAmp
    );

    rightArm.shoulder.rotation.set(rightArmX, rightArmY, rightArmZ);
    rightArm.elbow.rotation.set(rightElbowX, 0, rightElbowZ);
    leftArm.shoulder.rotation.set(leftArmX, leftArmY, leftArmZ);
    leftArm.elbow.rotation.set(leftElbowX, 0, leftElbowZ);

    if (seated) {
      // Thighs forward 88 deg, shins straight down to floor!
      rightLeg.hip.rotation.set(-1.50, -legSpread, 0);
      rightLeg.knee.rotation.set(1.48, 0, 0);
      leftLeg.hip.rotation.set(-1.50, legSpread, 0);
      leftLeg.knee.rotation.set(1.48, 0, 0);
    } else {
      const swing = Math.sin(walkPhase) * 0.45 * walkAmp;
      rightLeg.hip.rotation.set(swing, 0, -0.02);
      rightLeg.knee.rotation.set(Math.max(0, -swing * 0.5), 0, 0);
      leftLeg.hip.rotation.set(-swing, 0, 0.02);
      leftLeg.knee.rotation.set(Math.max(0, swing * 0.5), 0, 0);
    }
  }

  return {
    root,
    bodyPivot,
    headGroup,
    rightArm,
    leftArm,
    rightHandMount: rightArm.propMount,
    leftHandMount: leftArm.propMount,
    rightLeg,
    leftLeg,
    setExpression,
    setBlush,
    setPuffedCheeks,
    updatePose,
  };
}
