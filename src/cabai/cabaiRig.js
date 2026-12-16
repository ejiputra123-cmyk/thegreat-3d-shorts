import * as THREE from 'three';
import { createToonMaterial, createFlatMaterial } from '../toonMaterials.js';
import { getFaceTexture } from '../decals.js';
import { createDetailedShirtTexture } from './cabaiTextures.js';

const extraFaceCache = new Map();

/**
 * Extra high-res 512x512 2D facial expression for chili-heat "burning" reaction!
 * Wide panicked eyes + tiny pupils + panting red tongue + raised distressed brows!
 */
function getBurningFaceTexture() {
  if (extraFaceCache.has('burning')) return extraFaceCache.get('burning');
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 512, 512);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const lx = 178;
  const rx = 334;
  const ey = 216;

  // Fiery flush cheek stripes ///
  ctx.strokeStyle = 'rgba(185, 28, 28, 0.55)';
  ctx.lineWidth = 8;
  [-1, 1].forEach((side) => {
    const bx = side < 0 ? 124 : 388;
    for (let k = -1; k <= 1; k++) {
      ctx.beginPath();
      ctx.moveTo(bx + k * 14 - 8, 286);
      ctx.lineTo(bx + k * 14 + 8, 264);
      ctx.stroke();
    }
  });

  // Huge panicked white eyes + tiny shivering pupils
  [lx, rx].forEach((cx) => {
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#141418';
    ctx.lineWidth = 13;
    ctx.beginPath();
    ctx.arc(cx, ey, 48, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#141418';
    ctx.beginPath();
    ctx.arc(cx, ey + 2, 11, 0, Math.PI * 2);
    ctx.fill();
  });

  // Distressed slanted brows
  ctx.strokeStyle = '#141418';
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(lx - 36, ey - 54);
  ctx.lineTo(lx + 24, ey - 76);
  ctx.moveTo(rx + 36, ey - 54);
  ctx.lineTo(rx - 24, ey - 76);
  ctx.stroke();

  // Open shocked mouth + bright panting cartoon tongue!
  ctx.fillStyle = '#4A0E17';
  ctx.strokeStyle = '#141418';
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.ellipse(256, 330, 56, 40, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Panting pink-red tongue sticking slightly out!
  ctx.fillStyle = '#FB7185';
  ctx.beginPath();
  ctx.ellipse(256, 358, 34, 28, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(256, 346);
  ctx.lineTo(256, 376);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  extraFaceCache.set('burning', tex);
  return tex;
}

/**
 * High-Detail V2 Articulated @MimpibasahWNI Character Rig:
 * - Detailed procedural shirt texture (collar, button placket, 3 buttons, chest pocket, belt!)
 * - Articulated ELBOWS & KNEES (capable of genuinely sitting on stools, biting food, pulling levers!)
 * - Dynamic skin blush (normal peach -> fiery chili-red)
 * - Mountable hand prop sockets (leftHandMount, rightHandMount)
 * - Built-in 3D comic FX (ear steam clouds + cascading 3D blue sweat droplets!)
 * - Optional headgear ('protagonist' | 'operator' | 'fireman')
 */
export function createArticulatedCharacterRig(config = {}) {
  const {
    shirtHex = '#24949B',
    shirtAccentHex = '#196C72',
    pantsColor = 0x2c3b4d,
    skinColor = 0xf5c8a2,
    hairColor = 0x4b3121,
    shoeColor = 0x22262e,
    archetype = 'protagonist', // 'protagonist' | 'operator' | 'fireman'
  } = config;

  const root = new THREE.Group();
  root.name = `articulated_${archetype}`;

  const bodyPivot = new THREE.Group();
  bodyPivot.position.set(0, 0.56, 0);
  root.add(bodyPivot);

  const skinMat = createToonMaterial(skinColor, { outlineThickness: 0.0032 });
  const headSkinMat = createToonMaterial(skinColor, { outlineThickness: 0.0032 }); // Separate so head can blush fiery red!
  const pantsMat = createToonMaterial(pantsColor, { outlineThickness: 0.0030 });
  const shoeMat = createToonMaterial(shoeColor, { outlineThickness: 0.0028 });
  const soleMat = createToonMaterial(0xe5e7eb, { outline: false });
  const hairMat = createToonMaterial(hairColor, { outlineThickness: 0.0030 });

  // Detailed procedural shirt material (never a plain flat block!)
  const shirtTex = createDetailedShirtTexture(shirtHex, shirtAccentHex);
  const shirtMat = createToonMaterial(0xffffff, { map: shirtTex, outlineThickness: 0.0034 });
  const sleeveMat = createToonMaterial(new THREE.Color(shirtHex).getHex(), { outlineThickness: 0.0028 });

  // 1. Torso Capsule (rotated Y = -Math.PI/2 so u=0.5 front collar/buttons/pocket aligns straight toward +Z!)
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.228, 0.34, 10, 22), shirtMat);
  torso.position.set(0, 0.36, 0);
  torso.rotation.y = -Math.PI / 2;
  torso.castShadow = true;
  torso.receiveShadow = true;
  bodyPivot.add(torso);

  // 2. Head Group directly atop torso (NO neck)
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.99, 0);
  bodyPivot.add(headGroup);

  const headR = 0.335;
  const headMesh = new THREE.Mesh(new THREE.SphereGeometry(headR, 28, 22), headSkinMat);
  headMesh.castShadow = true;
  headMesh.receiveShadow = true;
  headGroup.add(headMesh);

  // Cute small rounded toon ears on left & right of head (anchoring steam FX!)
  [-1, 1].forEach((sx) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 10), headSkinMat);
    ear.position.set(sx * (headR - 0.01), -0.02, 0.0);
    ear.scale.set(0.6, 1.0, 0.75);
    headGroup.add(ear);
  });

  // High-res 2D curved front facial expression patch (zero UV mirror, zero lip-sync!)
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

  // Sculpted Multi-Part Hair / Headgear
  if (archetype === 'fireman') {
    // Classic Red Fireman Helmet with gold badge shield!
    const helmMat = createToonMaterial(0xdc2626, { outlineThickness: 0.0032 });
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(headR * 1.08, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.54),
      helmMat
    );
    dome.position.y = 0.03;
    headGroup.add(dome);
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(headR * 1.18, headR * 1.28, 0.05, 24), helmMat);
    brim.position.set(0, 0.04, -0.03);
    headGroup.add(brim);
    const shield = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, 0.04), createToonMaterial(0xfacc15, { outlineThickness: 0.0022 }));
    shield.position.set(0, 0.16, headR * 1.05);
    headGroup.add(shield);
  } else {
    // Layered stylized hair cap + smooth tuft (zero internal seam outline!)
    const hairDome = new THREE.Mesh(
      new THREE.SphereGeometry(headR * 1.038, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.48),
      hairMat
    );
    hairDome.rotation.x = -0.24;
    hairDome.position.set(0, 0.016, -0.012);
    hairDome.castShadow = true;
    headGroup.add(hairDome);

    const tuftMat = createToonMaterial(hairColor, { outline: false });
    const tuft1 = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 12), tuftMat);
    tuft1.scale.set(1.38, 0.62, 0.85);
    tuft1.position.set(-0.08, 0.285, 0.205);
    tuft1.rotation.set(0.25, -0.2, 0.25);
    headGroup.add(tuft1);

    if (archetype === 'operator') {
      // Sleek Brain-Control Operator Headset + Boom Mic!
      const bandMat = createToonMaterial(0x1e293b, { outlineThickness: 0.0022 });
      const band = new THREE.Mesh(new THREE.TorusGeometry(headR * 1.06, 0.022, 8, 24, Math.PI), bandMat);
      band.position.y = 0.02;
      headGroup.add(band);
      [-1, 1].forEach((sx) => {
        const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.05, 16), bandMat);
        cup.rotation.z = Math.PI / 2;
        cup.position.set(sx * (headR + 0.025), 0.0, 0);
        headGroup.add(cup);
      });
      const boom = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.24, 8), bandMat);
      boom.rotation.z = 1.25;
      boom.rotation.y = -0.5;
      boom.position.set(0.24, -0.09, 0.22);
      headGroup.add(boom);
    }
  }

  // 3D Comic Heat FX mounted to Head: Twin Steam Clouds from Ears + Glossy Sweat Drops!
  const steamGroup = new THREE.Group();
  headGroup.add(steamGroup);
  const steamMat = createToonMaterial(0xffffff, { outlineThickness: 0.0020, transparent: true, opacity: 0.92 });
  const steamPuffs = [];
  [-1, 1].forEach((side) => {
    for (let i = 0; i < 4; i++) {
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.075 + i * 0.022, 12, 10), steamMat);
      p.visible = false;
      steamGroup.add(p);
      steamPuffs.push({ mesh: p, side, idx: i });
    }
  });

  const sweatMat = createToonMaterial(0x38bdf8, { outlineThickness: 0.0018 });
  const sweatDrops = [];
  for (let i = 0; i < 6; i++) {
    const dg = new THREE.Group();
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 8), sweatMat);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.034, 0.062, 8), sweatMat);
    tip.position.y = 0.042;
    dg.add(bulb, tip);
    dg.visible = false;
    headGroup.add(dg);
    sweatDrops.push({
      mesh: dg,
      side: i % 2 === 0 ? -1 : 1,
      phase: i * 0.42,
      zOff: 0.16 + (i % 3) * 0.06,
    });
  }

  // 3. Articulated Arms with Shoulder + Elbow + Hand Prop Sockets!
  function buildArm(sideSign) {
    // sideSign: -1 = character's right (viewer's left), +1 = character's left (viewer's right)
    const shoulder = new THREE.Group();
    shoulder.position.set(sideSign * 0.225, 0.50, 0);
    bodyPivot.add(shoulder);

    const upperLen = 0.25;
    const lowerLen = 0.24;
    const armR = 0.044;

    // Short sleeve cuff at top of arm
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.052, 0.14, 12), sleeveMat);
    sleeve.position.set(0, -0.06, 0);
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

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.072, 14, 12), skinMat);
    hand.position.set(0, -lowerLen - 0.02, 0);
    hand.castShadow = true;
    elbow.add(hand);

    // Dedicated Prop Mount right inside the palm!
    const propMount = new THREE.Group();
    propMount.position.set(0, -lowerLen - 0.03, 0.03);
    elbow.add(propMount);

    return { shoulder, elbow, hand, propMount };
  }

  const rightArm = buildArm(-1);
  const leftArm = buildArm(1);

  // 4. Articulated Legs with Hip + Knee + Oval Shoes with Crisp White Soles!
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

  const _baseSkin = new THREE.Color(skinColor);
  const _redBlush = new THREE.Color(0xf24a3d);
  let currentExpr = 'happy';

  function setExpression(expr) {
    if (expr === currentExpr) return;
    currentExpr = expr;
    faceMat.map = expr === 'burning' ? getBurningFaceTexture() : getFaceTexture(expr);
    faceMat.needsUpdate = true;
  }

  function setHeadBlush(amount = 0) {
    const b = Math.max(0, Math.min(1, amount));
    headSkinMat.color.copy(_baseSkin).lerp(_redBlush, b);
  }

  function setHeatFX(steamAmp = 0, sweatAmp = 0, t = 0) {
    // Billowing steam puffs shooting outward from both ears!
    steamPuffs.forEach((sp) => {
      if (steamAmp <= 0.02) {
        sp.mesh.visible = false;
        return;
      }
      sp.mesh.visible = true;
      const cycle = ((t * 1.85 + sp.idx * 0.25) % 1.0);
      const outX = sp.side * (headR + 0.06 + cycle * 0.42);
      const upY = -0.02 + cycle * 0.24 + Math.sin(cycle * 6.0) * 0.03;
      sp.mesh.position.set(outX, upY, 0.04);
      const pop = cycle < 0.25 ? cycle / 0.25 : 1.0 - (cycle - 0.25) / 0.75;
      sp.mesh.scale.setScalar(Math.max(0.001, pop * steamAmp * 1.15));
    });

    // Glossy 3D sweat drops arcing & falling off temples!
    sweatDrops.forEach((sd) => {
      if (sweatAmp <= 0.02) {
        sd.mesh.visible = false;
        return;
      }
      sd.mesh.visible = true;
      const cycle = ((t * 1.45 + sd.phase) % 1.0);
      const sx = sd.side * (headR * 0.88 + cycle * 0.22);
      const sy = 0.16 + Math.sin(cycle * Math.PI) * 0.08 - cycle * cycle * 0.56;
      sd.mesh.position.set(sx, sy, sd.zOff);
      sd.mesh.rotation.z = -sd.side * (0.25 + cycle * 0.4);
      const sc = cycle < 0.15 ? cycle / 0.15 : 1.0 - Math.max(0, (cycle - 0.78) / 0.22);
      sd.mesh.scale.setScalar(Math.max(0.001, sc * sweatAmp));
    });
  }

  /**
   * Apply full articulated pose (standing or seated, bent elbows, expressive head & torso)!
   */
  function updatePose(t, pose = {}) {
    const {
      seated = false,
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
      legSpread = 0.08,
      walkPhase = 0,
      walkAmp = 0,
    } = pose;

    const breath = Math.sin(t * 3.0) * 0.012 * idleAmp;
    bodyPivot.position.y = (seated ? 0.44 : 0.56) + breath;
    bodyPivot.rotation.set(bodyTiltX, 0, bodyTiltZ);

    headGroup.rotation.set(
      headRotX + Math.sin(t * 2.2) * 0.018 * idleAmp,
      headRotY,
      headRotZ
    );

    rightArm.shoulder.rotation.set(rightArmX, rightArmY, rightArmZ);
    rightArm.elbow.rotation.set(rightElbowX, 0, rightElbowZ);
    leftArm.shoulder.rotation.set(leftArmX, leftArmY, leftArmZ);
    leftArm.elbow.rotation.set(leftElbowX, 0, leftElbowZ);

    if (seated) {
      // Genuine seated posture: thighs forward ~82deg, knees bent down ~82deg!
      rightLeg.hip.rotation.set(-1.38, -legSpread, 0);
      rightLeg.knee.rotation.set(1.36, 0, 0);
      leftLeg.hip.rotation.set(-1.38, legSpread, 0);
      leftLeg.knee.rotation.set(1.36, 0, 0);
    } else {
      const swing = Math.sin(walkPhase) * 0.48 * walkAmp;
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
    rightHandMount: rightArm.propMount,
    leftHandMount: leftArm.propMount,
    setExpression,
    setHeadBlush,
    setHeatFX,
    updatePose,
  };
}
