import * as THREE from 'three';
import {
  createToonMaterial,
  createMetallicMaterial,
  createGlossyLiquidMaterial,
  createSoftContactShadow,
} from '../toonMaterials.js';
import { createArticulatedCharacterRig } from '../cabai/cabaiRig.js';
import {
  createLabWallTexture,
  createChalkboardTexture,
  createCraftPaperTexture,
} from './jariTextures.js';
import {
  createTestTubeRack3D,
  createBrassDeskLamp3D,
  createBrassStopwatch3D,
  createWrinkledHandProps,
  createDiegeticBathSign,
} from './jariProps.js';

function clamp01(x) { return Math.max(0, Math.min(1, x)); }
function smoothstep(a, b, x) { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); }
function lerp(a, b, t) { return a + (b - a) * t; }

/**
 * ACT 5 (61.50s - 72.42s):
 * - Shot 5A (61.50 - 68.52s): Wet Marble Lab Test — Wrinkled Fingers outperform Smooth Fingers!
 * - Shot 5B (68.52 - 72.42s): Towel Drying -> Smooth Fingers regain Touch Sensitivity on Leaf & Paper!
 */
export function createJariAct5Scene() {
  const group = new THREE.Group();
  group.name = 'jari_act5_marble_lab_and_towel';

  // Shared Lab Walls & Wooden Bench
  const labWallMat = createToonMaterial(0xffffff, {
    map: createLabWallTexture(),
    roughness: 0.78,
    outlineThickness: 0.0001,
  });
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(11, 6.2, 0.3), labWallMat);
  backWall.position.set(0, 2.8, -2.25);
  backWall.receiveShadow = true;
  backWall.userData.noOutline = true;
  group.add(backWall);

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.3, 6.2, 9), labWallMat);
  leftWall.position.set(-2.95, 2.8, 1.0);
  leftWall.receiveShadow = true;
  leftWall.userData.noOutline = true;
  group.add(leftWall);

  const benchMat = createToonMaterial(0xc6945d, { roughness: 0.78, outlineThickness: 0.0028 });
  const tableTop = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.14, 2.0), benchMat);
  tableTop.position.set(0, 0.86, 0.15);
  tableTop.castShadow = true;
  tableTop.receiveShadow = true;
  group.add(tableTop);

  const deskLamp = createBrassDeskLamp3D(6.4);
  deskLamp.group.position.set(-1.55, 0.93, -0.35);
  deskLamp.group.rotation.y = -0.32;
  group.add(deskLamp.group);

  // =========================================================================
  // SUB-SCENE 5A: WET MARBLE LAB TRANSFER TEST (61.50 - 68.52s)
  // =========================================================================
  const marbleGroup = new THREE.Group();
  group.add(marbleGroup);

  // Background Chalkboard ("UJI LAB") cleanly inside y = 12%-28%
  const chalkBoard = new THREE.Mesh(
    new THREE.BoxGeometry(1.76, 1.04, 0.08),
    createToonMaterial(0xffffff, { map: createChalkboardTexture(), roughness: 0.86, outlineThickness: 0.0028 })
  );
  chalkBoard.position.set(0.05, 2.66, -1.86);
  chalkBoard.rotation.y = -0.06;
  marbleGroup.add(chalkBoard);

  const rack = createTestTubeRack3D();
  rack.position.set(1.38, 2.15, -1.78);
  rack.rotation.y = -0.35;
  marbleGroup.add(rack);
  const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.06, 0.36), benchMat);
  shelf.position.set(1.38, 2.11, -1.80);
  marbleGroup.add(shelf);

  // Ticking Brass Stopwatch angled on center-front of bench
  const stopwatch = createBrassStopwatch3D();
  stopwatch.group.position.set(0.0, 1.12, 0.56);
  stopwatch.group.rotation.set(-0.26, -0.12, 0);
  marbleGroup.add(stopwatch.group);

  const glassBowlMat = createGlossyLiquidMaterial(0xe0f2fe, {
    transparent: true,
    opacity: 0.45,
    clearcoat: 1.0,
    roughness: 0.08,
    outlineThickness: 0.0022,
  });
  const trayMat = createToonMaterial(0xf8fafc, { roughness: 0.52, outlineThickness: 0.0024 });
  const marbleMat = createGlossyLiquidMaterial(0x0284c7, {
    roughness: 0.08,
    clearcoat: 1.0,
    outlineThickness: 0.0018,
  });
  const waterDiskMat = createGlossyLiquidMaterial(0x38bdf8, {
    transparent: true,
    opacity: 0.58,
    clearcoat: 1.0,
    outline: false,
  });

  function buildStation(xPos) {
    const sg = new THREE.Group();
    sg.position.set(xPos, 0.935, 0.16);
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.17, 0.18, 18, 1, false), glassBowlMat);
    bowl.position.set(-0.14, 0.09, 0.04);
    sg.add(bowl);

    const wPool = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.18, 0.10, 16), waterDiskMat);
    wPool.position.set(-0.14, 0.08, 0.04);
    wPool.userData.noOutline = true;
    sg.add(wPool);

    const dryTray = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.045, 0.28), trayMat);
    dryTray.position.set(0.18, 0.022, 0.06);
    dryTray.castShadow = true;
    dryTray.receiveShadow = true;
    sg.add(dryTray);

    const sh = createSoftContactShadow(0.46, 0.30, 0.36);
    sh.position.set(0, 0.004, 0.05);
    sg.add(sh);

    marbleGroup.add(sg);
    return sg;
  }

  buildStation(-0.52);
  buildStation(0.52);

  // Left Participant ("JARI KERIPUT", happy, teal shirt) + Right Participant ("JARI MULUS", panicked, coral shirt)
  const leftGuy = createArticulatedCharacterRig({
    archetype: 'protagonist',
    shirtHex: '#24949B',
    shirtAccentHex: '#17676D',
    pantsColor: 0x1e3a8a,
  });
  leftGuy.root.position.set(-0.52, 0.0, -0.58);
  leftGuy.root.rotation.y = 0.14;
  marbleGroup.add(leftGuy.root);

  const rightGuy = createArticulatedCharacterRig({
    archetype: 'protagonist',
    shirtHex: '#fb7185',
    shirtAccentHex: '#e11d48',
    pantsColor: 0x334155,
    hairColor: 0x2c1e16,
  });
  rightGuy.root.position.set(0.52, 0.0, -0.58);
  rightGuy.root.rotation.y = -0.14;
  marbleGroup.add(rightGuy.root);

  // Compact Diegetic Table Signs cleanly framed inside 9:16 width & above subtitle lane!
  const signLeft = createDiegeticBathSign('JARI KERIPUT', '', 0.68, 0.28, {
    bgTop: '#f0f9ff', bgBot: '#bae6fd', border: '#0369a1', text1: '#0c4a6e',
  });
  signLeft.position.set(-0.52, 1.15, 0.56);
  signLeft.rotation.y = 0.12;
  marbleGroup.add(signLeft);

  const signRight = createDiegeticBathSign('JARI MULUS', '', 0.68, 0.28, {
    bgTop: '#fef2f2', bgBot: '#fecaca', border: '#991b1b', text1: '#991b1b',
  });
  signRight.position.set(0.52, 1.15, 0.56);
  signRight.rotation.y = -0.14;
  marbleGroup.add(signRight);

  // Left Participant's Active Transferring Marble + 6 Stacked Success Marbles in Dry Tray
  const leftActiveMarble = new THREE.Mesh(new THREE.SphereGeometry(0.048, 12, 10), marbleMat);
  marbleGroup.add(leftActiveMarble);

  const leftStack = [];
  const stackOffsets = [
    [-0.06, 0.045, -0.04], [0.03, 0.045, -0.04], [0.10, 0.045, 0.02],
    [-0.02, 0.045, 0.06], [0.05, 0.105, 0.0], [-0.03, 0.105, 0.01],
  ];
  stackOffsets.forEach(([ox, oy, oz]) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.048, 12, 10), marbleMat);
    m.position.set(-0.52 + 0.18 + ox, 0.96 + oy, 0.22 + oz);
    m.visible = false;
    marbleGroup.add(m);
    leftStack.push(m);
  });

  // Right Participant's Slipping Marble + Water Splash Ring
  const rightSlipMarble = new THREE.Mesh(new THREE.SphereGeometry(0.048, 12, 10), marbleMat);
  marbleGroup.add(rightSlipMarble);
  const splashRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.11, 0.014, 6, 18),
    createToonMaterial(0xe0f2fe, { outline: false, transparent: true, opacity: 0.78 })
  );
  splashRing.rotation.x = Math.PI / 2;
  splashRing.position.set(0.52 - 0.14, 1.10, 0.20);
  marbleGroup.add(splashRing);

  // =========================================================================
  // SUB-SCENE 5B: TOWEL DRYING & LEAF/PAPER TOUCH TEST (68.52 - 72.42s)
  // =========================================================================
  const towelGroup = new THREE.Group();
  towelGroup.visible = false;
  group.add(towelGroup);

  const dryGuy = createArticulatedCharacterRig({
    archetype: 'protagonist',
    shirtHex: '#24949B',
    shirtAccentHex: '#17676D',
    pantsColor: 0x1e3a8a,
  });
  dryGuy.root.position.set(-0.32, 0.0, -0.58);
  dryGuy.root.rotation.y = 0.24;
  towelGroup.add(dryGuy.root);

  // Hide default wrist sphere & mount -Y wrinkled hand that smooths out cleanly!
  [dryGuy.leftHandMount.parent, dryGuy.rightHandMount.parent].forEach((elbow) => {
    elbow.children.forEach((child) => {
      if (child.isMesh && child.geometry?.type === 'SphereGeometry') child.visible = false;
    });
  });
  const dryRightHand = createWrinkledHandProps(-1);
  dryRightHand.position.set(0, 0.02, -0.03);
  dryRightHand.rotation.set(0.08, -0.35, 0);
  dryGuy.rightHandMount.add(dryRightHand);

  const dryLeftHand = createWrinkledHandProps(1);
  dryLeftHand.position.set(0, 0.02, -0.03);
  dryLeftHand.rotation.set(0.08, 0.35, 0);
  dryGuy.leftHandMount.add(dryLeftHand);

  // Collect wrinkle torus rings so they disappear smoothly as towel dries hands!
  const dryWrinkleRings = [];
  [dryRightHand, dryLeftHand].forEach((handGrp) => {
    handGrp.traverse((c) => {
      if (c.isMesh && c.geometry?.type === 'TorusGeometry') dryWrinkleRings.push(c);
    });
  });

  // Soft Coral 3D Towel Mesh
  const towelMat = createToonMaterial(0xfb7185, { roughness: 0.90, outlineThickness: 0.0028 });
  const handTowel = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.14, 0.34), towelMat);
  handTowel.position.set(-0.22, 1.38, -0.15);
  handTowel.castShadow = true;
  towelGroup.add(handTowel);

  // Textured Craft Paper Sheet + Sculpted Green Leaf on Desk Right!
  const paperSheet = new THREE.Mesh(
    new THREE.BoxGeometry(0.68, 0.018, 0.54),
    createToonMaterial(0xffffff, { map: createCraftPaperTexture(), roughness: 0.88, outlineThickness: 0.0022 })
  );
  paperSheet.position.set(0.42, 0.945, 0.24);
  paperSheet.rotation.y = -0.18;
  paperSheet.receiveShadow = true;
  towelGroup.add(paperSheet);

  const leafMat = createToonMaterial(0x22c55e, { roughness: 0.72, outlineThickness: 0.0024 });
  const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), leafMat);
  leaf.scale.set(1.45, 0.14, 0.88);
  leaf.position.set(0.45, 0.968, 0.22);
  leaf.rotation.y = 0.35;
  towelGroup.add(leaf);

  const pekaSign = createDiegeticBathSign('PEKA MERABA', '', 0.98, 0.40, {
    bgTop: '#ecfdf5', bgBot: '#a7f3d0', border: '#047857', text1: '#064e3b',
  });
  pekaSign.position.set(0.24, 2.22, -0.38);
  pekaSign.rotation.y = -0.14;
  towelGroup.add(pekaSign);

  // =========================================================================
  // DETERMINISTIC UPDATE (t in [61.50, 72.42])
  // =========================================================================
  function update(t, camera, lightsController, whipBlurNode) {
    lightsController.setMood('labBright');
    deskLamp.lampLight.intensity = 6.4 + Math.sin(t * 7.0) * 0.18;

    const isTowel = t >= 68.52;
    marbleGroup.visible = !isTowel;
    towelGroup.visible = isTowel;

    let whipPeak = 0;
    if (t <= 61.70) whipPeak = 1.0 - smoothstep(61.50, 61.70, t);
    else if (t >= 68.34 && t <= 68.70) whipPeak = Math.sin(((t - 68.34) / 0.36) * Math.PI);
    else if (t >= 72.20) whipPeak = smoothstep(72.20, 72.42, t);
    if (whipBlurNode) {
      whipBlurNode.setAttribute('stdDeviation', `${(whipPeak * 26).toFixed(1)} 0`);
    }

    if (!isTowel) {
      const u = clamp01((t - 61.50) / (68.52 - 61.50));
      stopwatch.hand.rotation.z = -(t - 61.50) * 2.4;

      // Left Participant fast marble transfer cycles (6 completed transfers!)
      const cyclePos = (t - 61.50) * 0.92;
      const completed = Math.floor(cyclePos);
      const lf = cyclePos - completed;
      leftGuy.setExpression('happy');
      leftGuy.updatePose(t, {
        headRotY: 0.08,
        headRotX: 0.14,
        rightArmX: -0.68 - Math.sin(lf * Math.PI) * 0.18,
        rightArmY: lerp(-0.18, 0.25, Math.sin(lf * Math.PI)),
        rightArmZ: -0.22,
        rightElbowX: -0.95,
        leftArmX: -0.35,
        leftArmZ: 0.24,
        leftElbowX: -0.78,
      });

      leftActiveMarble.position.set(
        lerp(-0.66, -0.34, lf),
        1.06 + Math.sin(lf * Math.PI) * 0.36,
        0.20
      );
      leftStack.forEach((m, idx) => {
        m.visible = idx < completed;
      });

      // Right Participant marble keeps slipping & splashing back into bowl!
      const rf = ((t - 61.50) * 0.85) % 1.0;
      rightGuy.setExpression('panicked');
      rightGuy.updatePose(t, {
        headRotY: -0.10,
        headRotX: 0.16,
        bodyTiltZ: Math.sin(t * 7.0) * 0.03,
        rightArmX: -0.66 - Math.sin(rf * Math.PI) * 0.22,
        rightArmZ: -0.20,
        rightElbowX: -0.92,
        leftArmX: -0.55,
        leftArmZ: 0.35,
        leftElbowX: -1.15,
      });

      // Marble rises until rf=0.45, then slips and falls straight back into water bowl!
      if (rf < 0.48) {
        const up = rf / 0.48;
        rightSlipMarble.position.set(0.38, lerp(1.04, 1.44, up), 0.20);
        splashRing.visible = false;
      } else {
        const fall = (rf - 0.48) / 0.52;
        rightSlipMarble.position.set(0.38, Math.max(1.02, 1.44 - fall * fall * 0.50), 0.20);
        const splashF = clamp01((fall - 0.45) / 0.55);
        splashRing.visible = splashF > 0.05;
        splashRing.scale.setScalar(0.5 + splashF * 1.15);
      }

      const whipSlideIn = t <= 61.70 ? (1.0 - smoothstep(61.50, 61.70, t)) * -1.8 : 0;
      camera.position.set(lerp(1.22, 1.04, u) + whipSlideIn, lerp(2.22, 2.08, u), lerp(5.12, 4.68, u));
      camera.lookAt(0.0 + whipSlideIn * 0.4, 1.42, -0.12);
    } else {
      const u = clamp01((t - 68.52) / (72.42 - 68.52));
      const dryProg = smoothstep(68.6, 70.35, t);
      const touchProg = smoothstep(70.35, 71.75, t);

      // Wrinkle crease rings vanish cleanly as fingers dry!
      const ringScale = Math.max(0.001, 1.0 - dryProg);
      dryWrinkleRings.forEach((r) => r.scale.setScalar(ringScale));

      dryGuy.setExpression('happy');
      const rubOsc = (1.0 - touchProg) * Math.sin(t * 14.0) * 0.12;
      dryGuy.updatePose(t, {
        headRotY: lerp(0.10, 0.30, touchProg),
        headRotX: lerp(0.14, 0.18, touchProg),
        // Hands rub towel down at chest/bench height (never blocking face!), then touch leaf/paper!
        rightArmX: lerp(-0.56, -0.78, touchProg),
        rightArmY: lerp(0.24 + rubOsc, -0.26, touchProg),
        rightArmZ: lerp(-0.22, -0.12, touchProg),
        rightElbowX: lerp(-0.82, -0.82, touchProg),
        leftArmX: lerp(-0.56, -0.42, touchProg),
        leftArmY: lerp(-0.22 - rubOsc, 0.04, touchProg),
        leftArmZ: lerp(0.22, 0.25, touchProg),
        leftElbowX: lerp(-0.82, -0.78, touchProg),
      });

      // Towel stays cleanly at chest/bench level during drying, then rests on left desk!
      handTowel.position.set(
        lerp(-0.24 + rubOsc * 0.35, -0.85, touchProg),
        lerp(1.12, 1.00, touchProg),
        lerp(-0.08, 0.26, touchProg)
      );
      handTowel.rotation.y = lerp(0.2 + rubOsc, 0.55, touchProg);

      const whipSlideOut = t >= 72.20 ? smoothstep(72.20, 72.42, t) * 2.2 : 0;
      camera.position.set(lerp(1.32, 1.08, u) + whipSlideOut, lerp(2.04, 1.92, u), lerp(4.42, 3.95, u));
      camera.lookAt(lerp(-0.04, 0.08, touchProg) + whipSlideOut * 0.4, 1.38, 0.02);
    }
  }

  return { group, update };
}
