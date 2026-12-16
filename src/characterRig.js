import * as THREE from 'three';
import { createToonMaterial, createFlatMaterial } from './toonMaterials.js';
import { getFaceTexture } from './decals.js';

/**
 * Modular procedural @MimpibasahWNI character rig:
 * - Capsule torso (no neck)
 * - Oversized spherical head directly atop torso
 * - Crisp 2D curved front face decal (swappable expressions, no lip-sync)
 * - Thin stick-like 3D tube arms & legs, spherical knob hands, oval shoes
 * - Optional archetype headgear (hair cap / yellow engineer hard hat + vest)
 */
export function createCharacterRig(config = {}) {
  const {
    shirtColor = 0x26989f, // Signature protagonist teal
    pantsColor = 0x2d3a4b,
    skinColor = 0xf5c8a2,
    hairColor = 0x4b3121,
    shoeColor = 0x23262e,
    archetype = 'protagonist', // 'protagonist' | 'engineer' | 'passenger'
  } = config;

  const root = new THREE.Group();
  root.name = `character_${archetype}`;

  // Body pivot sits at hip height so feet touch y = 0 cleanly
  const bodyGroup = new THREE.Group();
  bodyGroup.position.set(0, 0.56, 0);
  root.add(bodyGroup);

  const skinMat = createToonMaterial(skinColor, { outlineThickness: 0.0032 });
  const shirtMat = createToonMaterial(shirtColor, { outlineThickness: 0.0034 });
  const pantsMat = createToonMaterial(pantsColor, { outlineThickness: 0.0030 });
  const shoeMat = createToonMaterial(shoeColor, { outlineThickness: 0.0028 });
  const hairMat = createToonMaterial(hairColor, { outlineThickness: 0.0030 });

  // 1. Torso: Smooth capsule/pill (radius 0.23, middle height 0.34 -> total height 0.80)
  const torsoGeo = new THREE.CapsuleGeometry(0.225, 0.32, 8, 20);
  const torso = new THREE.Mesh(torsoGeo, shirtMat);
  torso.position.set(0, 0.36, 0);
  torso.castShadow = true;
  torso.receiveShadow = true;
  bodyGroup.add(torso);

  // Subtle belt / hem ring dividing torso visually
  const beltGeo = new THREE.CylinderGeometry(0.226, 0.226, 0.055, 20);
  const beltMat = createToonMaterial(0x1f2833, { outline: false });
  const belt = new THREE.Mesh(beltGeo, beltMat);
  belt.position.set(0, 0.17, 0);
  bodyGroup.add(belt);

  // Optional engineer reflective vest stripes OR 1870s Sholes vintage waistcoat + buttons
  if (archetype === 'engineer') {
    const stripeMat = createToonMaterial(0xeef57c, { outline: false });
    const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.231, 0.231, 0.06, 20), stripeMat);
    stripe.position.set(0, 0.30, 0);
    bodyGroup.add(stripe);
  } else if (archetype === 'sholes') {
    // Vintage cream waistcoat front panel + brass buttons + dark bow-tie!
    const vestMat = createToonMaterial(0xb38a58, { outlineThickness: 0.0020 });
    const vest = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.36, 0.08), vestMat);
    vest.position.set(0, 0.36, 0.185);
    bodyGroup.add(vest);

    const btnMat = createToonMaterial(0xffe055, { outline: false });
    [0.44, 0.34, 0.24].forEach((by) => {
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), btnMat);
      b.position.set(0, by, 0.23);
      bodyGroup.add(b);
    });

    const bowMat = createToonMaterial(0x7a2222, { outlineThickness: 0.0020 });
    const bowL = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.09, 8), bowMat);
    bowL.rotation.z = -Math.PI / 2;
    bowL.position.set(-0.045, 0.56, 0.21);
    bodyGroup.add(bowL);
    const bowR = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.09, 8), bowMat);
    bowR.rotation.z = Math.PI / 2;
    bowR.position.set(0.045, 0.56, 0.21);
    bodyGroup.add(bowR);
  } else if (archetype === 'scientist') {
    // Crisp white lab coat inner teal shirt V-panel + neat dark tie + pocket!
    const innerMat = createToonMaterial(0x26989f, { outline: false });
    const innerPanel = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.44, 0.06), innerMat);
    innerPanel.position.set(0, 0.36, 0.195);
    bodyGroup.add(innerPanel);

    const tieMat = createToonMaterial(0x1f3a52, { outline: false });
    const tie = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.28, 0.02), tieMat);
    tie.position.set(0, 0.40, 0.228);
    bodyGroup.add(tie);

    // Lab coat side lapels
    const lapelMat = createToonMaterial(0xe6edf5, { outlineThickness: 0.0018 });
    [-1, 1].forEach((sx) => {
      const lapel = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.24, 0.03), lapelMat);
      lapel.position.set(sx * 0.095, 0.45, 0.212);
      lapel.rotation.z = sx * 0.16;
      bodyGroup.add(lapel);
    });
  }

  // 2. Head Group — oversized sphere sitting directly atop torso (NO neck)
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.99, 0); // Touches top of capsule torso cleanly
  bodyGroup.add(headGroup);

  const headRadius = 0.335;
  const headGeo = new THREE.SphereGeometry(headRadius, 28, 22);
  const headMesh = new THREE.Mesh(headGeo, skinMat);
  headMesh.castShadow = true;
  headMesh.receiveShadow = true;
  headGroup.add(headMesh);

  // 2D Facial Decal curved patch mapped cleanly onto the front (+Z) hemisphere
  // SphereGeometry phi=0 starts at +X, phi=PI/2 is at +Z!
  // Let's make a dedicated front patch centered around +Z with clean planar UVs so zero distortion!
  const facePatchGeo = new THREE.SphereGeometry(
    headRadius + 0.006,
    24,
    20,
    Math.PI * 0.5 - 0.72, // phiStart centered at +Z (Wait: let's verify Three.js SphereGeometry phi!)
    1.44,                 // phiLength
    Math.PI * 0.5 - 0.62, // thetaStart centered at equator
    1.24                  // thetaLength
  );
  // Note: In Three.js SphereGeometry:
  // x = -r * cos(phi) * sin(theta)
  // y =  r * cos(theta)
  // z =  r * sin(phi) * sin(theta)
  // So at phi = PI/2: x = 0, z = +r!
  // And as phi increases from (PI/2 - 0.72) to (PI/2 + 0.72):
  // cos(phi) goes from +sin(0.72) to -sin(0.72), so x = -r*cos(phi) goes from -x (left) to +x (right)!
  // That means u=0 is on the viewer's LEFT (-X) and u=1 is on the viewer's RIGHT (+X) — NO MIRRORING!
  const faceMat = createFlatMaterial(0xffffff, {
    map: getFaceTexture('neutral'),
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  const faceMesh = new THREE.Mesh(facePatchGeo, faceMat);
  faceMesh.renderOrder = 5;
  headGroup.add(faceMesh);

  // Hair cap OR Yellow Engineer Hard Hat
  if (archetype === 'engineer') {
    const hatMat = createToonMaterial(0xffca28, { outlineThickness: 0.0032 });
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(headRadius * 1.08, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.52),
      hatMat
    );
    dome.position.y = 0.04;
    dome.castShadow = true;
    headGroup.add(dome);

    const brim = new THREE.Mesh(new THREE.CylinderGeometry(headRadius * 1.18, headRadius * 1.22, 0.045, 24), hatMat);
    brim.position.set(0, 0.05, 0.04);
    headGroup.add(brim);

    const ridge = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.12, headRadius * 1.65), hatMat);
    ridge.position.set(0, headRadius * 0.92, 0);
    headGroup.add(ridge);
  } else if (archetype === 'sholes') {
    // 1870s Inventor Christopher Latham Sholes: silver-gray hair crown + vintage 3D mustache/beard + small round brass spectacles!
    const grayHairMat = createToonMaterial(0x9ca3af, { outlineThickness: 0.0028 });
    const hairDome = new THREE.Mesh(
      new THREE.SphereGeometry(headRadius * 1.045, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.48),
      grayHairMat
    );
    hairDome.rotation.x = -0.32;
    hairDome.position.set(0, 0.015, -0.02);
    headGroup.add(hairDome);

    // Side tufts
    [-1, 1].forEach((sx) => {
      const sideTuft = new THREE.Mesh(new THREE.SphereGeometry(0.095, 12, 10), grayHairMat);
      sideTuft.position.set(sx * 0.31, 0.05, 0.02);
      sideTuft.scale.set(0.65, 1.15, 0.9);
      headGroup.add(sideTuft);
    });

    // Iconic 1870s handlebar mustache + neat chin beard (positioned clearly below eyes, never hiding mouth!)
    [-1, 1].forEach((sx) => {
      const stache = new THREE.Mesh(new THREE.CapsuleGeometry(0.036, 0.09, 6, 10), grayHairMat);
      stache.position.set(sx * 0.075, -0.075, 0.325);
      stache.rotation.z = sx * 1.25;
      headGroup.add(stache);
    });
    const beard = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 12), grayHairMat);
    beard.position.set(0, -0.22, 0.255);
    beard.scale.set(1.15, 0.95, 0.72);
    headGroup.add(beard);

    // Small round vintage brass spectacles sitting cleanly around the 2D cartoon eyes
    const specMat = createToonMaterial(0xd9a74a, { outlineThickness: 0.0018 });
    [-0.105, 0.105].forEach((gx) => {
      const lensRim = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.013, 8, 20), specMat);
      lensRim.position.set(gx, 0.028, 0.335);
      headGroup.add(lensRim);
    });
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.015, 0.015), specMat);
    bridge.position.set(0, 0.032, 0.34);
    headGroup.add(bridge);
  } else if (archetype === 'scientist') {
    // Neat dark hair cap + clean black-rimmed scientist glasses
    const hairDomeGeo = new THREE.SphereGeometry(headRadius * 1.035, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.48);
    const hairDome = new THREE.Mesh(hairDomeGeo, hairMat);
    hairDome.rotation.x = -0.26;
    hairDome.position.set(0, 0.018, -0.012);
    hairDome.castShadow = true;
    headGroup.add(hairDome);

    const tuftGeo = new THREE.SphereGeometry(0.10, 14, 12);
    tuftGeo.scale(1.3, 0.58, 0.85);
    const tuftMat = createToonMaterial(hairColor, { outline: false });
    const tuft = new THREE.Mesh(tuftGeo, tuftMat);
    tuft.position.set(0.08, 0.285, 0.205);
    tuft.rotation.set(0.25, 0.2, -0.22);
    headGroup.add(tuft);

    const frameMat = createToonMaterial(0x1b222c, { outlineThickness: 0.0018 });
    [-0.105, 0.105].forEach((gx) => {
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.014, 8, 20), frameMat);
      rim.position.set(gx, 0.028, 0.338);
      headGroup.add(rim);
    });
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.016, 0.016), frameMat);
    bridge.position.set(0, 0.032, 0.342);
    headGroup.add(bridge);
  } else {
    // Simple stylized brown hair cap (closed sphere-cap seated snugly with zero underside gap!)
    const hairDomeGeo = new THREE.SphereGeometry(headRadius * 1.035, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.48);
    const hairDome = new THREE.Mesh(hairDomeGeo, hairMat);
    hairDome.rotation.x = -0.24; // Tilts slightly back so forehead & eyebrows stay 100% crisp
    hairDome.position.set(0, 0.015, -0.012);
    hairDome.castShadow = true;
    headGroup.add(hairDome);

    // Cute stylized front hair tuft / bangs accent
    const tuftGeo = new THREE.SphereGeometry(0.11, 14, 12);
    tuftGeo.scale(1.38, 0.62, 0.85);
    const tuft = new THREE.Mesh(tuftGeo, hairMat);
    tuft.position.set(-0.08, 0.285, 0.205);
    tuft.rotation.set(0.25, -0.2, 0.25);
    headGroup.add(tuft);
  }

  // 3. Arms — thin stick-like 3D tubes with snug shoulder/elbow overlap (zero detachment!)
  function buildArm(sideSign) {
    // sideSign: -1 = character's right (viewer's left when facing +Z), +1 = character's left
    const shoulder = new THREE.Group();
    shoulder.position.set(sideSign * 0.215, 0.51, 0);
    bodyGroup.add(shoulder);

    const upperLen = 0.24;
    const lowerLen = 0.23;
    const armRad = 0.044;

    // Small shoulder joint cap keeps arm seamlessly attached at any raise angle
    const shoulderCap = new THREE.Mesh(new THREE.SphereGeometry(armRad * 1.15, 12, 10), shirtMat);
    shoulder.add(shoulderCap);

    const upperMesh = new THREE.Mesh(new THREE.CapsuleGeometry(armRad, upperLen - armRad * 1.2, 6, 12), shirtMat);
    upperMesh.position.set(0, -upperLen * 0.48, 0);
    upperMesh.castShadow = true;
    shoulder.add(upperMesh);

    const elbow = new THREE.Group();
    elbow.position.set(0, -upperLen + 0.015, 0);
    shoulder.add(elbow);

    const lowerMesh = new THREE.Mesh(new THREE.CapsuleGeometry(armRad * 0.94, lowerLen - armRad * 1.2, 6, 12), skinMat);
    lowerMesh.position.set(0, -lowerLen * 0.48, 0);
    lowerMesh.castShadow = true;
    elbow.add(lowerMesh);

    // Spherical knob hand overlapping wrist cleanly
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.068, 16, 14), skinMat);
    hand.position.set(0, -lowerLen - 0.015, 0);
    hand.castShadow = true;
    elbow.add(hand);

    return { shoulder, elbow, hand };
  }

  // Note: when character faces +Z:
  // character's RIGHT arm is at -X, character's LEFT arm is at +X
  const rightArm = buildArm(-1);
  const leftArm = buildArm(1);

  // 4. Legs — thin cylindrical tubes + oval shoes resting cleanly on y = 0
  function buildLeg(sideSign) {
    const hip = new THREE.Group();
    hip.position.set(sideSign * 0.105, 0.02, 0);
    bodyGroup.add(hip);

    const legLen = 0.48;
    const legRad = 0.048;

    const legMesh = new THREE.Mesh(new THREE.CapsuleGeometry(legRad, legLen - legRad * 2, 6, 12), pantsMat);
    legMesh.position.set(0, -legLen * 0.5, 0);
    legMesh.castShadow = true;
    hip.add(legMesh);

    const shoeGeo = new THREE.SphereGeometry(0.088, 16, 12);
    shoeGeo.scale(0.95, 0.56, 1.45);
    const shoe = new THREE.Mesh(shoeGeo, shoeMat);
    shoe.position.set(0, -legLen - 0.032, 0.038);
    shoe.castShadow = true;
    hip.add(shoe);

    return { hip, shoe };
  }

  const rightLeg = buildLeg(-1);
  const leftLeg = buildLeg(1);

  // Soft radial contact shadow blob beneath feet (cheap, crisp grounding)
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 128;
  shadowCanvas.height = 128;
  const sctx = shadowCanvas.getContext('2d');
  const grad = sctx.createRadialGradient(64, 64, 4, 64, 64, 60);
  grad.addColorStop(0, 'rgba(15, 18, 25, 0.36)');
  grad.addColorStop(0.65, 'rgba(15, 18, 25, 0.14)');
  grad.addColorStop(1, 'rgba(15, 18, 25, 0)');
  sctx.fillStyle = grad;
  sctx.fillRect(0, 0, 128, 128);
  const shadowTex = new THREE.CanvasTexture(shadowCanvas);
  shadowTex.colorSpace = THREE.SRGBColorSpace;

  const contactShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(0.82, 0.82),
    createFlatMaterial(0xffffff, { map: shadowTex, transparent: true, depthWrite: false })
  );
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.006;
  root.add(contactShadow);

  let currentExpr = 'neutral';

  function setExpression(expr) {
    if (expr === currentExpr) return;
    currentExpr = expr;
    faceMat.map = getFaceTexture(expr);
    faceMat.needsUpdate = true;
  }

  /**
   * Apply clean deterministic pose + subtle idle breathing/bobbing.
   */
  function updatePose(t, pose = {}) {
    const {
      idleAmp = 1.0,
      floatY = 0,
      bodyTiltX = 0,
      bodyTiltZ = 0,
      headRotX = 0,
      headRotY = 0,
      headRotZ = 0,
      rightArmX = 0,
      rightArmY = 0,
      rightArmZ = -0.14,
      rightElbowX = -0.12,
      leftArmX = 0,
      leftArmY = 0,
      leftArmZ = 0.14,
      leftElbowX = -0.12,
      walkPhase = 0,
      walkAmp = 0,
      squashY = 1.0,
    } = pose;

    const bob = Math.sin(t * 3.8) * 0.018 * idleAmp;
    const sway = Math.sin(t * 1.9) * 0.025 * idleAmp;

    bodyGroup.position.y = 0.56 + floatY + bob;
    bodyGroup.rotation.set(bodyTiltX, 0, bodyTiltZ + sway * 0.5);
    bodyGroup.scale.set(1 / Math.sqrt(squashY), squashY, 1 / Math.sqrt(squashY));

    // Contact shadow shrinks & softens slightly when character floats upward!
    const shadowScale = THREE.MathUtils.clamp(1.0 - floatY * 1.4, 0.45, 1.05);
    contactShadow.scale.setScalar(shadowScale);
    contactShadow.material.opacity = THREE.MathUtils.clamp(1.0 - floatY * 2.2, 0.25, 1.0);

    headGroup.rotation.set(
      headRotX + Math.sin(t * 2.4) * 0.02 * idleAmp,
      headRotY,
      headRotZ + Math.cos(t * 1.9) * 0.025 * idleAmp
    );

    // Legs walk swing or calm stance
    const swing = Math.sin(walkPhase) * walkAmp;
    rightLeg.hip.rotation.set(swing, 0, -0.03);
    leftLeg.hip.rotation.set(-swing, 0, 0.03);

    // Arms (counter-swing with walk when walking)
    const armWalk = Math.sin(walkPhase) * walkAmp * 0.7;
    rightArm.shoulder.rotation.set(rightArmX - armWalk, rightArmY, rightArmZ);
    rightArm.elbow.rotation.set(rightElbowX, 0, 0);

    leftArm.shoulder.rotation.set(leftArmX + armWalk, leftArmY, leftArmZ);
    leftArm.elbow.rotation.set(leftElbowX, 0, 0);
  }

  return {
    root,
    bodyGroup,
    headGroup,
    rightArm,
    leftArm,
    rightLeg,
    leftLeg,
    setExpression,
    updatePose,
  };
}
