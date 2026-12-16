import * as THREE from 'three';
import { createToonMaterial, createMetallicMaterial, createFlatMaterial } from '../toonMaterials.js';
import { getFaceTexture } from '../decals.js';
import { createBloopClothingTexture } from './bloopTextures.js';

/**
 * Episode 15 ("The Bloop") Protagonist Scientist Rig (§8 compliant):
 * - Same consistent protagonist (glasses + face + proportions) across 1997 & 2005-2012!
 * - outfit: 'noaa' (navy-teal knitted NOAA field sweater + large retro studio headphones)
 *           'antarctica' (orange-red quilted polar parka + fluffy white fur collar + warm beanie)
 * - Unbroken kinematic chain:
 *     root -> bodyPivot -> shoulder -> upperArm -> elbow -> forearm -> hand -> propMount
 *     bodyPivot -> hip -> thigh -> knee -> shin -> shoeGroup
 * - Exact standing math: shoe sole bottom sits at y = 0.000 in root space (place root.position.y = 0.016 per §9!)
 */
export function createBloopScientist(config = {}) {
  const {
    outfit = 'noaa', // 'noaa' | 'antarctica'
    skinColor = 0xf4c59e,
    hairColor = 0x3b2416,
    pantsColor = outfit === 'antarctica' ? 0x1e293b : 0x243342,
    shoeColor = outfit === 'antarctica' ? 0x3d2817 : 0x1f242d,
  } = config;

  const root = new THREE.Group();
  root.name = `bloop_scientist_${outfit}`;

  const STANDING_HIP_Y = 0.56;
  const bodyPivot = new THREE.Group();
  bodyPivot.position.set(0, STANDING_HIP_Y, 0);
  root.add(bodyPivot);

  const skinMat = createToonMaterial(skinColor, { outlineThickness: 0.0030 });
  const pantsMat = createToonMaterial(pantsColor, { outlineThickness: 0.0029 });
  const shoeMat = createToonMaterial(shoeColor, { outlineThickness: 0.0027 });
  const soleMat = createToonMaterial(0xd1d5db, { outline: false });
  const hairMat = createToonMaterial(hairColor, { outlineThickness: 0.0029 });

  const shirtTex = createBloopClothingTexture({ style: outfit });
  const shirtMat = createToonMaterial(0xffffff, { map: shirtTex, outlineThickness: 0.0032 });
  const sleeveColorHex = outfit === 'antarctica' ? 0xd94826 : 0x1e5f74;
  const sleeveMat = createToonMaterial(sleeveColorHex, { outlineThickness: 0.0029 });
  const cuffMat = createToonMaterial(outfit === 'antarctica' ? 0x1e293b : 0x133d4d, { outlineThickness: 0.0024 });

  // 1. Torso Capsule (rotated -PI/2 so u=0.5 front aligns straight to +Z)
  const torsoRadius = outfit === 'antarctica' ? 0.255 : 0.228;
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(torsoRadius, 0.34, 10, 22), shirtMat);
  torso.position.set(0, 0.36, 0);
  torso.rotation.y = -Math.PI / 2;
  torso.castShadow = true;
  torso.receiveShadow = true;
  bodyPivot.add(torso);

  // Polar parka fluffy white faux-fur collar ring (6+ puffy fur clusters around shoulders!)
  if (outfit === 'antarctica') {
    const furMat = createToonMaterial(0xf1f5f9, { roughness: 0.92, outlineThickness: 0.0024 });
    const collarRing = new THREE.Mesh(new THREE.TorusGeometry(0.245, 0.068, 10, 22), furMat);
    collarRing.rotation.x = Math.PI / 2;
    collarRing.position.set(0, 0.655, -0.01);
    collarRing.castShadow = true;
    bodyPivot.add(collarRing);

    for (let i = 0; i < 10; i++) {
      const ang = (i / 10) * Math.PI * 2;
      const puff = new THREE.Mesh(new THREE.SphereGeometry(0.062, 10, 8), furMat);
      puff.position.set(Math.cos(ang) * 0.238, 0.662 + (i % 2) * 0.014, Math.sin(ang) * 0.238 - 0.01);
      bodyPivot.add(puff);
    }
  }

  // 2. Head Group directly atop torso
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.99, 0);
  bodyPivot.add(headGroup);

  const headR = 0.332;
  const headMesh = new THREE.Mesh(new THREE.SphereGeometry(headR, 28, 22), skinMat);
  headMesh.castShadow = true;
  headMesh.receiveShadow = true;
  headGroup.add(headMesh);

  // Ears
  [-1, 1].forEach((sx) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.062, 12, 10), skinMat);
    ear.position.set(sx * (headR - 0.012), -0.02, 0.0);
    ear.scale.set(0.56, 1.0, 0.72);
    headGroup.add(ear);
  });

  // 2D Curved Facial Decal Patch (+0.009 offset, polygonOffset, depthWrite: false)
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

  // Consistent dark-rimmed glasses (same scientist continuity in 1997 & 2005-2012!)
  const frameMat = createToonMaterial(0x161d28, { outlineThickness: 0.0018 });
  [-0.105, 0.105].forEach((gx) => {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.014, 8, 22), frameMat);
    rim.position.set(gx, 0.026, 0.338);
    headGroup.add(rim);
  });
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.016, 0.016), frameMat);
  bridge.position.set(0, 0.030, 0.342);
  headGroup.add(bridge);

  // Headgear: NOAA hair + LARGE RETRO HEADPHONES vs Antarctica warm knitted beanie
  let headphonesGroup = null;
  if (outfit === 'noaa') {
    const hairDome = new THREE.Mesh(
      new THREE.SphereGeometry(headR * 1.04, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.48),
      hairMat
    );
    hairDome.rotation.x = -0.25;
    hairDome.position.set(0, 0.018, -0.012);
    hairDome.castShadow = true;
    headGroup.add(hairDome);

    const tuftGeo = new THREE.SphereGeometry(0.102, 14, 12);
    tuftGeo.scale(1.32, 0.58, 0.85);
    const tuft = new THREE.Mesh(tuftGeo, hairMat);
    tuft.position.set(0.08, 0.285, 0.205);
    tuft.rotation.set(0.25, 0.2, -0.22);
    headGroup.add(tuft);

    // Compound Large Retro 1997 NOAA Studio Headphones (7 sub-parts!)
    headphonesGroup = new THREE.Group();
    const bandMat = createMetallicMaterial(0xcbd5e1, { roughness: 0.30, metalness: 0.82, outlineThickness: 0.0022 });
    const cupMat = createToonMaterial(0x1e293b, { outlineThickness: 0.0026 });
    const padMat = createToonMaterial(0x334155, { roughness: 0.90, outlineThickness: 0.0020 });
    const accentMat = createToonMaterial(0xf59e0b, { outlineThickness: 0.0018 });

    // Overhead padded headband arch
    const arch = new THREE.Mesh(new THREE.TorusGeometry(headR + 0.052, 0.024, 10, 28, Math.PI), bandMat);
    arch.position.set(0, 0.02, 0.0);
    arch.castShadow = true;
    headphonesGroup.add(arch);

    const topPad = new THREE.Mesh(new THREE.TorusGeometry(headR + 0.044, 0.032, 8, 18, Math.PI * 0.46), padMat);
    topPad.rotation.z = Math.PI * 0.27;
    topPad.position.set(0, 0.02, 0.0);
    headphonesGroup.add(topPad);

    // Twin large retro earcups + soft cushions + amber studio badge rings
    [-1, 1].forEach((sx) => {
      const cupHolder = new THREE.Group();
      cupHolder.position.set(sx * (headR + 0.055), -0.018, 0.0);

      const cushion = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.034, 10, 20), padMat);
      cushion.rotation.y = Math.PI / 2;
      cushion.position.set(-sx * 0.018, 0, 0);
      cupHolder.add(cushion);

      const shell = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.112, 0.088, 20), cupMat);
      shell.rotation.z = Math.PI / 2;
      shell.position.set(sx * 0.022, 0, 0);
      shell.castShadow = true;
      cupHolder.add(shell);

      const capRing = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.018, 16), accentMat);
      capRing.rotation.z = Math.PI / 2;
      capRing.position.set(sx * 0.068, 0, 0);
      cupHolder.add(capRing);

      headphonesGroup.add(cupHolder);
    });
    headGroup.add(headphonesGroup);
  } else {
    // Antarctic knitted winter beanie hat (dome + folded rib cuff + fluffy pom-pom) + side hair bangs
    const beanieMat = createToonMaterial(0x1e3a5f, { roughness: 0.90, outlineThickness: 0.0028 });
    const cuffBeanieMat = createToonMaterial(0xf59e0b, { roughness: 0.88, outlineThickness: 0.0026 });

    const hatDome = new THREE.Mesh(
      new THREE.SphereGeometry(headR * 1.07, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.50),
      beanieMat
    );
    hatDome.rotation.x = -0.18;
    hatDome.position.set(0, 0.045, -0.015);
    hatDome.castShadow = true;
    headGroup.add(hatDome);

    const hatCuff = new THREE.Mesh(new THREE.TorusGeometry(headR * 1.02, 0.046, 10, 24), cuffBeanieMat);
    hatCuff.rotation.x = Math.PI / 2 - 0.18;
    hatCuff.position.set(0, 0.095, -0.005);
    hatCuff.castShadow = true;
    headGroup.add(hatCuff);

    const pomPom = new THREE.Mesh(new THREE.SphereGeometry(0.082, 14, 12), createToonMaterial(0xf8fafc, { outlineThickness: 0.0024 }));
    pomPom.position.set(0, headR * 1.16, -0.06);
    pomPom.castShadow = true;
    headGroup.add(pomPom);

    // Small hair tuft peeking under beanie front
    const bangs = new THREE.Mesh(new THREE.SphereGeometry(0.082, 12, 10), hairMat);
    bangs.scale.set(1.2, 0.45, 0.7);
    bangs.position.set(0.08, 0.165, 0.275);
    headGroup.add(bangs);
  }

  // 3. Articulated Arms (unbroken kinematic hierarchy: shoulder -> upper -> elbow -> forearm -> hand -> propMount)
  function buildArm(sideSign) {
    const shoulder = new THREE.Group();
    shoulder.position.set(sideSign * (torsoRadius + 0.012), 0.51, 0);
    bodyPivot.add(shoulder);

    const upperLen = 0.25;
    const lowerLen = 0.24;
    const armRad = outfit === 'antarctica' ? 0.056 : 0.046;

    const shoulderCap = new THREE.Mesh(new THREE.SphereGeometry(armRad * 1.15, 12, 10), sleeveMat);
    shoulder.add(shoulderCap);

    const upperMesh = new THREE.Mesh(new THREE.CapsuleGeometry(armRad, upperLen - armRad * 1.2, 6, 12), sleeveMat);
    upperMesh.position.set(0, -upperLen * 0.48, 0);
    upperMesh.castShadow = true;
    shoulder.add(upperMesh);

    const elbow = new THREE.Group();
    elbow.position.set(0, -upperLen + 0.015, 0);
    shoulder.add(elbow);

    // Long sleeves for both NOAA sweater & polar parka!
    const lowerMesh = new THREE.Mesh(new THREE.CapsuleGeometry(armRad * 0.94, lowerLen - armRad * 1.2, 6, 12), sleeveMat);
    lowerMesh.position.set(0, -lowerLen * 0.48, 0);
    lowerMesh.castShadow = true;
    elbow.add(lowerMesh);

    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(armRad * 1.04, armRad * 1.04, 0.042, 14), cuffMat);
    cuff.position.set(0, -lowerLen + 0.02, 0);
    elbow.add(cuff);

    const handMat = outfit === 'antarctica' ? createToonMaterial(0x1e293b, { outlineThickness: 0.0026 }) : skinMat;
    const hand = new THREE.Mesh(new THREE.SphereGeometry(outfit === 'antarctica' ? 0.072 : 0.066, 16, 14), handMat);
    hand.position.set(0, -lowerLen - 0.016, 0);
    hand.castShadow = true;
    elbow.add(hand);

    const propMount = new THREE.Group();
    propMount.position.set(0, -lowerLen - 0.022, 0.03);
    elbow.add(propMount);

    return { shoulder, elbow, hand, propMount };
  }

  const rightArm = buildArm(-1);
  const leftArm = buildArm(1);

  // 4. Articulated Legs (thigh -> knee -> shin -> shoeGroup; sole bottom at y = 0.000 in root space!)
  function buildLeg(sideSign) {
    const hip = new THREE.Group();
    hip.position.set(sideSign * 0.105, 0.0, 0);
    bodyPivot.add(hip);

    const thighLen = 0.26;
    const shinLen = 0.25;
    const legRad = outfit === 'antarctica' ? 0.058 : 0.048;

    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(legRad, thighLen - legRad * 1.2, 6, 12), pantsMat);
    thigh.position.set(0, -thighLen * 0.5, 0);
    thigh.castShadow = true;
    hip.add(thigh);

    const knee = new THREE.Group();
    knee.position.set(0, -thighLen, 0);
    hip.add(knee);

    const shin = new THREE.Mesh(new THREE.CapsuleGeometry(legRad * 0.94, shinLen - legRad * 1.2, 6, 12), pantsMat);
    shin.position.set(0, -shinLen * 0.5, 0);
    shin.castShadow = true;
    knee.add(shin);

    const shoeGroup = new THREE.Group();
    shoeGroup.position.set(0, -shinLen, 0);
    knee.add(shoeGroup);

    // Shoe upper + flat sole whose bottom sits at y = -0.050 -> hip(0.56) - 0.26 - 0.25 - 0.05 = 0.000!
    const shoeUpper = new THREE.Mesh(new THREE.SphereGeometry(0.088, 16, 12), shoeMat);
    shoeUpper.scale.set(0.95, 0.52, 1.45);
    shoeUpper.position.set(0, -0.012, 0.036);
    shoeUpper.castShadow = true;
    shoeGroup.add(shoeUpper);

    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.022, 0.24), soleMat);
    sole.position.set(0, -0.039, 0.036);
    shoeGroup.add(sole);

    return { hip, knee, shoeGroup };
  }

  const rightLeg = buildLeg(-1);
  const leftLeg = buildLeg(1);

  let currentExpr = 'neutral';
  function setExpression(expr) {
    if (expr === currentExpr) return;
    currentExpr = expr;
    faceMat.map = getFaceTexture(expr);
    faceMat.needsUpdate = true;
  }

  function updatePose(t, pose = {}) {
    const {
      idleAmp = 1.0,
      bodyTiltX = 0,
      bodyTiltY = 0,
      bodyTiltZ = 0,
      headRotX = 0,
      headRotY = 0,
      headRotZ = 0,
      rightArmX = 0,
      rightArmY = 0,
      rightArmZ = -0.16,
      rightElbowX = -0.18,
      leftArmX = 0,
      leftArmY = 0,
      leftArmZ = 0.16,
      leftElbowX = -0.18,
      shakeAmp = 0,
      bounceY = 0,
    } = pose;

    const bob = Math.sin(t * 3.4) * 0.014 * idleAmp;
    const sway = Math.sin(t * 1.7) * 0.020 * idleAmp;
    const jitter = shakeAmp > 0 ? Math.sin(t * 48) * 0.018 * shakeAmp : 0;

    bodyPivot.position.set(jitter, STANDING_HIP_Y + bob + bounceY, 0);
    bodyPivot.rotation.set(bodyTiltX, bodyTiltY, bodyTiltZ + sway * 0.4);

    headGroup.rotation.set(
      headRotX + Math.sin(t * 2.2) * 0.018 * idleAmp,
      headRotY,
      headRotZ + Math.cos(t * 1.8) * 0.020 * idleAmp + jitter * 1.6
    );

    rightLeg.hip.rotation.set(0, 0, -0.025);
    leftLeg.hip.rotation.set(0, 0, 0.025);
    rightLeg.knee.rotation.set(0, 0, 0);
    leftLeg.knee.rotation.set(0, 0, 0);

    rightArm.shoulder.rotation.set(rightArmX, rightArmY, rightArmZ);
    rightArm.elbow.rotation.set(rightElbowX, 0, 0);

    leftArm.shoulder.rotation.set(leftArmX, leftArmY, leftArmZ);
    leftArm.elbow.rotation.set(leftElbowX, 0, 0);
  }

  return {
    root,
    bodyPivot,
    headGroup,
    headphonesGroup,
    rightArm,
    leftArm,
    rightLeg,
    leftLeg,
    setExpression,
    updatePose,
  };
}
