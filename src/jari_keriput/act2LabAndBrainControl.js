import * as THREE from 'three';
import {
  createToonMaterial,
  createMetallicMaterial,
  createGlossyLiquidMaterial,
  createSoftContactShadow,
  createLightHaloSprite,
  createFlatMaterial,
} from '../toonMaterials.js';
import { createArticulatedCharacterRig } from '../cabai/cabaiRig.js';
import {
  createLabWallTexture,
  createBrainControlWallTexture,
  createBrainMonitorTexture,
} from './jariTextures.js';
import {
  createLabMicroscope3D,
  createTestTubeRack3D,
  createBrassDeskLamp3D,
  createDiegeticBathSign,
} from './jariProps.js';

function clamp01(x) { return Math.max(0, Math.min(1, x)); }
function smoothstep(a, b, x) { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); }
function lerp(a, b, t) { return a + (b - a) * t; }

/**
 * Helper: Sculpted Smooth 3D Semi-Transparent Hand with Internal Nerve Line (broken or intact)
 * for Shot 2A Biology Lab Glass Water Basin!
 */
function createNerveHandSpecimen() {
  const g = new THREE.Group();
  const handGlassMat = createGlossyLiquidMaterial(0xf8cba6, {
    transparent: true,
    opacity: 0.56,
    roughness: 0.16,
    clearcoat: 1.0,
    outlineThickness: 0.0024,
  });
  const deadNerveMat = createToonMaterial(0x475569, { roughness: 0.65, outlineThickness: 0.0018 });
  const redXMat = createToonMaterial(0xef4444, {
    emissive: 0xdc2626,
    emissiveIntensity: 0.55,
    outlineThickness: 0.0022,
  });

  // Forearm wrist base
  const wrist = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 0.24, 14), handGlassMat);
  wrist.position.set(0, -0.18, 0);
  g.add(wrist);

  // Smooth unwrinkled palm
  const palm = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 14), handGlassMat);
  palm.scale.set(1.15, 1.12, 0.54);
  g.add(palm);

  // 4 smooth unwrinkled fingers extending UPWARD (+Y) in basin
  const fxList = [-0.095, -0.032, 0.032, 0.095];
  const lens = [0.16, 0.19, 0.175, 0.135];
  fxList.forEach((fx, idx) => {
    const f = new THREE.Mesh(new THREE.CapsuleGeometry(0.029, lens[idx], 6, 10), handGlassMat);
    f.position.set(fx, 0.145 + lens[idx] * 0.45, 0);
    g.add(f);

    // Dim severed nerve filament inside each finger (no signal!)
    const fNerve = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, lens[idx] + 0.08, 6), deadNerveMat);
    fNerve.position.set(fx, 0.09 + lens[idx] * 0.35, 0);
    g.add(fNerve);
  });

  // Smooth thumb
  const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.028, 0.11, 6, 10), handGlassMat);
  thumb.position.set(-0.145, 0.02, 0.02);
  thumb.rotation.z = 0.62;
  g.add(thumb);

  // Severed wrist nerve trunk + bright red X break marker
  const trunkBot = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.12, 8), deadNerveMat);
  trunkBot.position.set(0, -0.24, 0);
  g.add(trunkBot);

  const trunkTop = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.12, 8), deadNerveMat);
  trunkTop.position.set(0, -0.02, 0);
  g.add(trunkTop);

  // Bold 3D red X over severed nerve gap!
  [-1, 1].forEach((dir) => {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.026, 0.026), redXMat);
    bar.position.set(0, -0.13, 0.06);
    bar.rotation.z = dir * 0.78;
    g.add(bar);
  });

  return g;
}

/**
 * ACT 2 (14.00s - 28.86s):
 * - Shot 2A (14.00s - 21.66s): Biology Lab Diorama — Damaged Nerve Specimen stays smooth!
 * - Shot 2B (21.66s - 28.86s): Brain Control HQ — Active command signal pulses down nerve!
 */
export function createJariAct2Scene() {
  const group = new THREE.Group();
  group.name = 'jari_act2_lab_and_brain';

  // =========================================================================
  // SUB-SCENE 2A: BIOLOGY LAB DIORAMA (14.00 - 21.66s)
  // =========================================================================
  const labGroup = new THREE.Group();
  group.add(labGroup);

  const labWallMat = createToonMaterial(0xffffff, {
    map: createLabWallTexture(),
    roughness: 0.78,
    outlineThickness: 0.0001,
  });
  const backWallA = new THREE.Mesh(new THREE.BoxGeometry(11, 6.2, 0.3), labWallMat);
  backWallA.position.set(0, 2.8, -2.25);
  backWallA.receiveShadow = true;
  backWallA.userData.noOutline = true;
  labGroup.add(backWallA);

  const leftWallA = new THREE.Mesh(new THREE.BoxGeometry(0.3, 6.2, 9), labWallMat);
  leftWallA.position.set(-2.95, 2.8, 1.0);
  leftWallA.receiveShadow = true;
  leftWallA.userData.noOutline = true;
  labGroup.add(leftWallA);

  // Foreground + Midground Lab Table
  const benchWoodMat = createToonMaterial(0xc6945d, { roughness: 0.78, outlineThickness: 0.0028 });
  const benchLegMat = createMetallicMaterial(0x475569, { roughness: 0.40, metalness: 0.75 });
  const tableTopA = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.14, 1.85), benchWoodMat);
  tableTopA.position.set(0.05, 0.86, 0.15);
  tableTopA.castShadow = true;
  tableTopA.receiveShadow = true;
  labGroup.add(tableTopA);

  [[-1.65, -0.6], [1.75, -0.6], [-1.65, 0.85], [1.75, 0.85]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.86, 10), benchLegMat);
    leg.position.set(lx, 0.43, lz);
    leg.castShadow = true;
    labGroup.add(leg);
  });

  // Background Lab Shelf + Microscope + Test Tube Rack + Desk Lamp
  const shelfA = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.08, 0.45), benchWoodMat);
  shelfA.position.set(0.35, 2.35, -1.88);
  labGroup.add(shelfA);

  const microscope = createLabMicroscope3D();
  microscope.position.set(-0.55, 2.39, -1.85);
  microscope.rotation.y = 0.32;
  labGroup.add(microscope);

  const rackA = createTestTubeRack3D();
  rackA.position.set(0.85, 2.39, -1.85);
  rackA.rotation.y = -0.22;
  labGroup.add(rackA);

  const deskLamp = createBrassDeskLamp3D(6.5);
  deskLamp.group.position.set(-1.35, 0.93, -0.25);
  deskLamp.group.rotation.y = -0.45;
  labGroup.add(deskLamp.group);

  // Hero Glass Water Basin on Right-Center of Lab Table
  const basinGroup = new THREE.Group();
  basinGroup.position.set(0.45, 0.94, 0.25);
  labGroup.add(basinGroup);

  const basinShadow = createSoftContactShadow(0.75, 0.52, 0.45);
  basinShadow.position.y = 0.005;
  basinGroup.add(basinShadow);

  const glassWallMat = createGlossyLiquidMaterial(0xdbeafe, {
    transparent: true,
    opacity: 0.42,
    clearcoat: 1.0,
    roughness: 0.08,
    outlineThickness: 0.0022,
  });
  const basinBase = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.04, 0.78), glassWallMat);
  basinBase.position.y = 0.02;
  basinGroup.add(basinBase);

  const bFront = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.42, 0.03), glassWallMat);
  bFront.position.set(0, 0.22, 0.375);
  basinGroup.add(bFront);
  const bBack = bFront.clone();
  bBack.position.z = -0.375;
  basinGroup.add(bBack);
  const bLeft = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.42, 0.74), glassWallMat);
  bLeft.position.set(-0.565, 0.22, 0);
  basinGroup.add(bLeft);
  const bRight = bLeft.clone();
  bRight.position.x = 0.565;
  basinGroup.add(bRight);

  const basinWaterMat = createGlossyLiquidMaterial(0x38bdf8, {
    transparent: true,
    opacity: 0.55,
    clearcoat: 1.0,
    roughness: 0.06,
    outline: false,
  });
  const basinWater = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.32, 0.70), basinWaterMat);
  basinWater.position.y = 0.18;
  basinWater.userData.noOutline = true;
  basinGroup.add(basinWater);

  // Submerged Smooth Severed-Nerve 3D Hand inside Basin!
  const nerveHand = createNerveHandSpecimen();
  nerveHand.position.set(0, 0.24, 0.02);
  nerveHand.rotation.set(0.18, -0.25, -0.10);
  basinGroup.add(nerveHand);

  // Diegetic Brass-Framed Lab Plaque cleanly inside y = 16%-30% with wide side margins
  const nerveSign = createDiegeticBathSign('SARAF RUSAK', 'TETAP MULUS', 1.06, 0.44, {
    bgTop: '#f8fafc',
    bgBot: '#cbd5e1',
    border: '#1e293b',
    text1: '#b91c1c',
    text2: '#0f172a',
  });
  nerveSign.position.set(0.18, 2.02, -0.46);
  nerveSign.rotation.y = -0.14;
  labGroup.add(nerveSign);

  const signStand = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.90, 8), benchLegMat);
  signStand.position.set(0.18, 1.38, -0.46);
  labGroup.add(signStand);

  // Foreground Glass Beakers / Petri Dish on Table Corners
  const petriMat = createGlossyLiquidMaterial(0x7dd3fc, { transparent: true, opacity: 0.65, clearcoat: 1.0 });
  const petri = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.05, 16), petriMat);
  petri.position.set(-0.95, 0.955, 0.68);
  labGroup.add(petri);

  // Articulated Scientist Standing Behind Left Side of Lab Table
  const scientist = createArticulatedCharacterRig({
    archetype: 'protagonist',
    shirtHex: '#f8fafc',
    shirtAccentHex: '#cbd5e1',
    pantsColor: 0x334155,
    hairColor: 0x3f2c22,
  });
  scientist.root.position.set(-0.72, 0.0, -0.58);
  scientist.root.rotation.y = 0.34;
  labGroup.add(scientist.root);

  // Round Scientist Glasses on headGroup
  const glassFrameMat = createMetallicMaterial(0x1e293b, { roughness: 0.35, metalness: 0.8 });
  [-0.088, 0.088].forEach((gx) => {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.011, 8, 18), glassFrameMat);
    rim.position.set(gx, 0.04, 0.335);
    scientist.headGroup.add(rim);
  });
  const gBridge = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.012, 0.012), glassFrameMat);
  gBridge.position.set(0, 0.045, 0.338);
  scientist.headGroup.add(gBridge);

  // Magnifying Glass mounted in Scientist's RIGHT hand (extending down/forward along -Y!)
  const magGroup = new THREE.Group();
  const magWoodMat = createToonMaterial(0x78350f, { roughness: 0.78, outlineThickness: 0.0022 });
  const magHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.024, 0.22, 10), magWoodMat);
  magHandle.position.set(0, -0.10, 0);
  magGroup.add(magHandle);
  const magRim = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.018, 8, 20), createMetallicMaterial(0xd97706));
  magRim.position.set(0, -0.32, 0);
  magGroup.add(magRim);
  const magLens = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.015, 18), glassWallMat);
  magLens.rotation.x = Math.PI / 2;
  magLens.position.set(0, -0.32, 0);
  magGroup.add(magLens);
  magGroup.rotation.set(0.25, 0, -0.15);
  scientist.rightHandMount.add(magGroup);

  // Clipboard in Scientist's LEFT hand
  const clipGroup = new THREE.Group();
  const clipBoard = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.30, 0.02), magWoodMat);
  clipBoard.position.set(0, -0.05, 0.03);
  clipGroup.add(clipBoard);
  const clipPaper = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.24, 0.024),
    createToonMaterial(0xffffff, { roughness: 0.85, outline: false })
  );
  clipPaper.position.set(0, -0.05, 0.034);
  clipGroup.add(clipPaper);
  clipGroup.rotation.set(-0.35, 0.3, 0);
  scientist.leftHandMount.add(clipGroup);

  // =========================================================================
  // SUB-SCENE 2B: BRAIN CONTROL ROOM HQ (21.66 - 28.86s)
  // =========================================================================
  const brainGroup = new THREE.Group();
  brainGroup.visible = false;
  group.add(brainGroup);

  const brainWallMat = createToonMaterial(0xffffff, {
    map: createBrainControlWallTexture(),
    roughness: 0.62,
    envMapIntensity: 0.55,
    outlineThickness: 0.0001,
  });
  const floorB = new THREE.Mesh(
    new THREE.BoxGeometry(12, 0.24, 10),
    createToonMaterial(0x162033, { roughness: 0.75, outlineThickness: 0.0001 })
  );
  floorB.position.set(0, -0.12, 0);
  floorB.receiveShadow = true;
  floorB.userData.noOutline = true;
  brainGroup.add(floorB);

  const backWallB = new THREE.Mesh(new THREE.BoxGeometry(11, 6.2, 0.3), brainWallMat);
  backWallB.position.set(0, 2.8, -2.25);
  backWallB.receiveShadow = true;
  backWallB.userData.noOutline = true;
  brainGroup.add(backWallB);

  const leftWallB = new THREE.Mesh(new THREE.BoxGeometry(0.3, 6.2, 9), brainWallMat);
  leftWallB.position.set(-2.95, 2.8, 1.0);
  leftWallB.receiveShadow = true;
  leftWallB.userData.noOutline = true;
  brainGroup.add(leftWallB);

  // Giant Wall CRT Monitor ("PERINTAH OTAK: AKTIF!") cleanly framed inside y = 14%-36%
  const crtFrameMat = createMetallicMaterial(0x334155, { roughness: 0.35, metalness: 0.82 });
  const crtGroup = new THREE.Group();
  crtGroup.position.set(-0.04, 2.38, -1.78);
  crtGroup.rotation.y = -0.12;
  crtGroup.scale.setScalar(0.88);
  brainGroup.add(crtGroup);

  const crtBody = new THREE.Mesh(new THREE.BoxGeometry(1.96, 1.18, 0.26), crtFrameMat);
  crtBody.castShadow = true;
  crtGroup.add(crtBody);

  const crtScreenMat = createFlatMaterial(0xffffff, {
    map: createBrainMonitorTexture(),
  });
  const crtScreen = new THREE.Mesh(new THREE.PlaneGeometry(1.78, 1.02), crtScreenMat);
  crtScreen.position.z = 0.135;
  crtScreen.userData.noOutline = true;
  crtGroup.add(crtScreen);

  const crtHalo = createLightHaloSprite(0x38bdf8, 1.5, 0.36);
  crtHalo.position.set(0.18, 2.38, -1.55);
  brainGroup.add(crtHalo);

  // Curved Steel Control Console Desk
  const consoleMat = createToonMaterial(0x283548, { roughness: 0.58, outlineThickness: 0.0028 });
  const deckTopMat = createMetallicMaterial(0x475569, { roughness: 0.42, metalness: 0.72 });
  const consoleBase = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.92, 1.18), consoleMat);
  consoleBase.position.set(0.0, 0.46, 0.15);
  consoleBase.castShadow = true;
  consoleBase.receiveShadow = true;
  brainGroup.add(consoleBase);

  const consoleDeck = new THREE.Mesh(new THREE.BoxGeometry(3.32, 0.10, 1.26), deckTopMat);
  consoleDeck.position.set(0.0, 0.96, 0.16);
  consoleDeck.rotation.x = 0.12;
  consoleDeck.castShadow = true;
  consoleDeck.receiveShadow = true;
  brainGroup.add(consoleDeck);

  // Console Buttons (cyan, amber, red) + Mechanical Lever
  const btnSpecs = [
    { x: -0.65, c: 0x38bdf8 },
    { x: -0.35, c: 0xfacc15 },
    { x: -0.05, c: 0xf43f5e },
    { x: 0.25, c: 0x22d3ee },
  ];
  const btnMeshes = [];
  btnSpecs.forEach((b) => {
    const bm = createToonMaterial(b.c, {
      emissive: b.c,
      emissiveIntensity: 0.45,
      outlineThickness: 0.002,
    });
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.075, 0.06, 14), bm);
    mesh.position.set(b.x, 1.04, 0.32);
    mesh.rotation.x = 0.12;
    brainGroup.add(mesh);
    btnMeshes.push({ mesh, mat: bm });
  });

  // Hero Cyan Activate Button + Pull Lever
  const heroBtnMat = createToonMaterial(0x38bdf8, {
    emissive: 0x0ea5e9,
    emissiveIntensity: 0.65,
    outlineThickness: 0.0024,
  });
  const heroBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.125, 0.07, 16), heroBtnMat);
  heroBtn.position.set(0.62, 1.04, 0.28);
  heroBtn.rotation.x = 0.12;
  brainGroup.add(heroBtn);

  const leverPivot = new THREE.Group();
  leverPivot.position.set(-0.98, 1.02, 0.18);
  brainGroup.add(leverPivot);
  const leverStick = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.36, 10), deckTopMat);
  leverStick.position.y = 0.18;
  leverPivot.add(leverStick);
  const leverKnob = new THREE.Mesh(
    new THREE.SphereGeometry(0.058, 12, 10),
    createToonMaterial(0xef4444, { emissive: 0xb91c1c, emissiveIntensity: 0.35 })
  );
  leverKnob.position.y = 0.36;
  leverPivot.add(leverKnob);

  // Articulated Brain Operator (Capsule rig + Headset) standing behind Console
  const operator = createArticulatedCharacterRig({
    archetype: 'operator',
    shirtHex: '#0284c7',
    shirtAccentHex: '#0369a1',
    pantsColor: 0x0f172a,
    hairColor: 0x292524,
  });
  operator.root.position.set(-0.18, 0.0, -0.58);
  operator.root.rotation.y = 0.18;
  brainGroup.add(operator.root);

  // Armored Translucent Nerve Conduit Tube visible across right console -> 14 Glowing Command Beads!
  const conduitCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.48, 1.04, 0.30),
    new THREE.Vector3(0.66, 1.14, 0.48),
    new THREE.Vector3(0.82, 0.94, 0.72),
    new THREE.Vector3(0.95, 0.62, 0.96),
  ]);
  const conduitTube = new THREE.Mesh(
    new THREE.TubeGeometry(conduitCurve, 28, 0.082, 12, false),
    createGlossyLiquidMaterial(0x7dd3fc, {
      transparent: true,
      opacity: 0.45,
      clearcoat: 1.0,
      outlineThickness: 0.0022,
    })
  );
  brainGroup.add(conduitTube);

  const pulseMat = createFlatMaterial(0xfef08a);
  const pulseCyanMat = createFlatMaterial(0x22d3ee);
  const pulseBeads = [];
  for (let i = 0; i < 14; i++) {
    const bead = new THREE.Mesh(
      new THREE.SphereGeometry(0.048, 10, 8),
      i % 2 === 0 ? pulseCyanMat : pulseMat
    );
    bead.userData.noOutline = true;
    brainGroup.add(bead);
    pulseBeads.push(bead);
  }

  // =========================================================================
  // DETERMINISTIC UPDATE (t in [14.00, 28.86])
  // =========================================================================
  function update(t, camera, lightsController, whipBlurNode) {
    const isBrain = t >= 21.66;
    labGroup.visible = !isBrain;
    brainGroup.visible = isBrain;

    // Horizontal whip-pan blur around 21.44-21.84s and exit 28.64-28.86s
    let whipPeak = 0;
    if (t >= 21.44 && t <= 21.84) {
      whipPeak = Math.sin(((t - 21.44) / 0.40) * Math.PI);
    } else if (t >= 28.64) {
      whipPeak = smoothstep(28.64, 28.86, t);
    }
    if (whipBlurNode) {
      whipBlurNode.setAttribute('stdDeviation', `${(whipPeak * 26).toFixed(1)} 0`);
    }

    if (!isBrain) {
      lightsController.setMood('labBright');
      deskLamp.lampLight.intensity = 6.5 + Math.sin(t * 7.0) * 0.2;

      const u = clamp01((t - 14.00) / (21.66 - 14.00));
      const ahaOn = t >= 17.60;
      scientist.setExpression(ahaOn ? 'aha' : 'curious');

      // Scientist leans slightly inspecting severed-nerve specimen with raised magnifying glass
      const lean = smoothstep(14.5, 17.8, t);
      scientist.updatePose(t, {
        seated: false,
        headRotY: lerp(0.18, 0.34, lean),
        headRotX: lerp(0.10, 0.14, lean),
        bodyTiltX: lerp(0.04, 0.08, lean),
        rightArmX: lerp(-0.78, -1.02, lean),
        rightArmY: lerp(0.28, 0.42, lean),
        rightArmZ: -0.18,
        rightElbowX: lerp(-1.12, -1.28, lean),
        leftArmX: -0.45,
        leftArmZ: 0.22,
        leftElbowX: -0.92,
      });

      // Gentle float/shimmer on submerged hand
      nerveHand.rotation.z = -0.10 + Math.sin(t * 2.0) * 0.03;

      const whipSlide = t >= 21.44 ? smoothstep(21.44, 21.66, t) * 2.1 : 0;
      const camX = lerp(1.48, 1.18, u) + whipSlide;
      const camY = lerp(2.08, 1.94, u);
      const camZ = lerp(4.78, 4.24, u);
      camera.position.set(camX, camY, camZ);
      camera.lookAt(lerp(-0.12, -0.05, u) + whipSlide * 0.4, 1.32, -0.08);
    } else {
      lightsController.setMood('brainControl');
      const u = clamp01((t - 21.66) / (28.86 - 21.66));
      const pressPhase = smoothstep(24.8, 25.8, t);
      const fired = t >= 25.6;

      operator.setExpression(fired ? 'aha' : 'curious');
      operator.updatePose(t, {
        seated: false,
        headRotY: lerp(0.10, 0.22, pressPhase),
        headRotX: lerp(0.06, 0.12, pressPhase),
        bodyTiltX: lerp(0.04, 0.10, pressPhase),
        // Left arm presses toward hero cyan button on viewer's right
        leftArmX: lerp(-0.55, -0.95, pressPhase),
        leftArmZ: lerp(0.24, -0.18, pressPhase),
        leftElbowX: lerp(-0.85, -0.45, pressPhase),
        // Right arm pulls mechanical lever forward!
        rightArmX: lerp(-0.48, -0.82, pressPhase),
        rightArmZ: -0.22,
        rightElbowX: lerp(-0.88, -0.58, pressPhase),
      });

      leverPivot.rotation.x = lerp(-0.32, 0.42, pressPhase);
      heroBtn.position.y = lerp(1.045, 1.015, pressPhase);
      heroBtnMat.emissiveIntensity = fired ? 1.45 : 0.65 + Math.sin(t * 8.0) * 0.2;

      btnMeshes.forEach((b, idx) => {
        b.mat.emissiveIntensity = 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(t * 7.5 + idx * 1.4));
      });

      // Nerve command pulse beads shooting continuously (faster after lever press!)
      const speed = fired ? 1.65 : 0.72;
      pulseBeads.forEach((bead, idx) => {
        const ph = (t * speed + idx / 14) % 1.0;
        const pos = conduitCurve.getPointAt(ph);
        bead.position.copy(pos);
        bead.scale.setScalar(fired ? 1.25 : 0.84);
      });

      const whipSlideIn = t <= 21.84 ? (1.0 - smoothstep(21.66, 21.84, t)) * -1.8 : 0;
      const whipSlideOut = t >= 28.64 ? smoothstep(28.64, 28.86, t) * 2.2 : 0;
      const camX = lerp(1.42, 1.15, u) + whipSlideIn + whipSlideOut;
      const camY = lerp(2.08, 1.94, u);
      const camZ = lerp(4.74, 4.18, u);
      camera.position.set(camX, camY, camZ);
      camera.lookAt(lerp(-0.02, 0.08, u) + (whipSlideIn + whipSlideOut) * 0.45, lerp(1.48, 1.38, u), -0.32);
    }
  }

  return { group, update };
}
