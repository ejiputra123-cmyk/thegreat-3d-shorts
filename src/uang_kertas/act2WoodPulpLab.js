import * as THREE from 'three';
import {
  createToonMaterial,
  createMetallicMaterial,
  createGlossyLiquidMaterial,
  createSoftContactShadow,
} from '../toonMaterials.js';
import {
  createLabWallTexture,
  createWoodGrainTexture,
} from './uangTextures.js';
import { createUangCharacterRig } from './uangRig.js';
import {
  createWoodenTable3D,
  createWallShelf3D,
  createFramedWallPlaque3D,
  createBrassMicroscope3D,
  createLeatherWallet3D,
  createBanknote3D,
  createPaperReceiptProp3D,
  createPendantLamp3D,
} from './uangProps.js';

function clamp01(x) { return Math.max(0, Math.min(1, x)); }
function smoothstep(a, b, x) { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); }
function lerp(a, b, t) { return a + (b - a) * t; }

/**
 * BABAK 2 (13.30s - 32.88s) — Meja Lab Material: Bubur Kayu & Serat Pendek
 * - Solid-front lab workbench (topY = 0.86) with Scientist standing behind (z = -0.82 < counterBackZ - 0.18 §8!).
 * - Diegetic 3D wall plaque `SERAT KAYU` cleanly inside y = 16%-28%.
 * - Wallet + Banknote, Notebook + Receipt, Wood block + Pulp bowl, Glass Beaker + Brass Microscope +
 *   Enlarged 3D Wood Fiber Stage where short stiff wood rods swell & disintegrate when water droplets hit!
 */
export function createUangAct2Scene() {
  const group = new THREE.Group();
  group.name = 'uang_act2_wood_pulp_lab';

  // 1. Floor (y = 0.000) & Flush Lab Corner Walls (ZERO coplanar overlap §9!)
  const floorMat = createToonMaterial(0xffffff, {
    map: createWoodGrainTexture('#8c6b4b', '#5e442c', 3, 3),
    roughness: 0.82,
    outlineThickness: 0.0001,
  });
  const floor = new THREE.Mesh(new THREE.BoxGeometry(10, 0.30, 8), floorMat);
  floor.position.set(0, -0.15, 0.8);
  floor.receiveShadow = true;
  floor.userData.noOutline = true;
  group.add(floor);

  const wallMat = createToonMaterial(0xffffff, {
    map: createLabWallTexture('#e5eef6', '#b8cadb'),
    roughness: 0.84,
    outlineThickness: 0.0001,
  });
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(6.6, 5.4, 0.30), wallMat);
  backWall.position.set(0.5, 2.7, -1.95);
  backWall.receiveShadow = true;
  backWall.userData.noOutline = true;
  group.add(backWall);

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.30, 5.4, 6.2), wallMat);
  leftWall.position.set(-2.65, 2.7, 1.30);
  leftWall.receiveShadow = true;
  leftWall.userData.noOutline = true;
  group.add(leftWall);

  // 2. Diegetic 3D Wall Plaque `SERAT KAYU` (centered cleanly inside upper hero zone y = 16%-28%)
  const plaque = createFramedWallPlaque3D('SERAT KAYU', 'PENDEK & KAKU', 1.34, 0.46, {
    bgHex: '#2c1e16',
    borderHex: '#d4a346',
    text1Hex: '#fde047',
    text2Hex: '#fca5a5',
    frameColor: 0x6b4423,
  });
  plaque.position.set(-0.34, 2.34, -1.77);
  group.add(plaque);

  // Background Wall Lab Shelf with Glass Flasks & Reagent Bottles
  const shelf = createWallShelf3D(1.20, 0.24);
  shelf.position.set(-1.38, 1.88, -1.66);
  group.add(shelf);

  const glassMat = createGlossyLiquidMaterial(0xdff5ff, { transparent: true, opacity: 0.42, outlineThickness: 0.0018 });
  const amberLiq = createGlossyLiquidMaterial(0xf59e0b, { outline: false });
  const cyanLiq = createGlossyLiquidMaterial(0x06b6d4, { outline: false });

  [-1.66, -1.38, -1.10].forEach((bx, idx) => {
    const flask = new THREE.Group();
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.08, 14, 12), glassMat);
    bulb.position.y = 0.08;
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.12, 12), glassMat);
    neck.position.y = 0.18;
    const liq = new THREE.Mesh(new THREE.SphereGeometry(0.066, 12, 10), idx === 1 ? amberLiq : cyanLiq);
    liq.position.y = 0.07;
    flask.add(bulb, neck, liq);
    flask.position.set(bx, 1.912, -1.66);
    group.add(flask);
  });

  // Hanging Lab Lamp
  const lamp = createPendantLamp3D(0x64748b);
  lamp.position.set(0.32, 2.72, -0.35);
  group.add(lamp);

  // 3. Solid-Front Wooden Laboratory Workbench (z spans [-0.52, +0.58], topY = 0.86)
  const table = createWoodenTable3D({
    width: 2.55,
    depth: 1.10,
    height: 0.86,
    solidFront: true,
    topHex: '#b07b47',
    baseHex: '#5c3c20',
  });
  table.group.position.set(0.0, 0.0, 0.04);
  group.add(table.group);

  const tableY = table.topY; // 0.860

  // 4. Scientist behind solid workbench (`z = -0.86 < counterBackZ(-0.51) - 0.18` per §8!)
  const scientist = createUangCharacterRig({
    archetype: 'scientist',
    hairColor: 0x2c221e,
    pantsColor: 0x1e293b,
  });
  scientist.root.position.set(-0.52, 0.0, -0.86);
  scientist.root.rotation.y = 0.24;
  group.add(scientist.root);

  // Wooden Pointer Stick mounted in Scientist's right hand!
  const pointerStick = new THREE.Mesh(
    new THREE.CylinderGeometry(0.012, 0.018, 0.62, 10),
    createToonMaterial(0x7c4d25, { outlineThickness: 0.0018 })
  );
  pointerStick.rotation.x = Math.PI / 2;
  pointerStick.position.set(0, -0.02, 0.28);
  scientist.rightHandMount.add(pointerStick);

  // 5. Left Tabletop Props: Open Leather Wallet + Banknote, Notebook + Receipt, Wood Block & Pulp Bowl
  const wallet = createLeatherWallet3D();
  wallet.position.set(-0.88, tableY + 0.105, 0.24);
  wallet.rotation.y = 0.36;
  group.add(wallet);

  const walletNote = createBanknote3D({ type: 'rupiah', width: 0.38, height: 0.19 });
  walletNote.group.position.set(-0.84, tableY + 0.24, 0.25);
  walletNote.group.rotation.set(-0.12, 0.36, 0.06);
  group.add(walletNote.group);

  // Book + Curled Paper Receipt
  const notebook = new THREE.Mesh(
    new THREE.BoxGeometry(0.34, 0.055, 0.44),
    createToonMaterial(0x2563eb, { roughness: 0.84, outlineThickness: 0.0022 })
  );
  notebook.position.set(-0.42, tableY + 0.032, 0.26);
  notebook.rotation.y = -0.14;
  notebook.castShadow = true;
  group.add(notebook);

  const receipt = createPaperReceiptProp3D();
  receipt.position.set(-0.40, tableY + 0.064, 0.28);
  receipt.rotation.y = 0.12;
  group.add(receipt);

  // Small Wood Log Chunk + Ceramic Bowl of Wood Pulp
  const woodLog = new THREE.Mesh(
    new THREE.CylinderGeometry(0.068, 0.072, 0.22, 12),
    createToonMaterial(0x7c4a22, { roughness: 0.90, outlineThickness: 0.0022 })
  );
  woodLog.rotation.z = Math.PI / 2;
  woodLog.rotation.y = 0.32;
  woodLog.position.set(-0.82, tableY + 0.074, -0.22);
  woodLog.castShadow = true;
  group.add(woodLog);

  const bowlMat = createToonMaterial(0xf8fafc, { roughness: 0.65, outlineThickness: 0.0022 });
  const pulpBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.10, 0.10, 18), bowlMat);
  pulpBowl.position.set(-0.44, tableY + 0.054, -0.22);
  pulpBowl.castShadow = true;
  group.add(pulpBowl);

  const pulpMound = new THREE.Mesh(
    new THREE.SphereGeometry(0.12, 14, 10),
    createToonMaterial(0xd6bfa2, { roughness: 0.94, outlineThickness: 0.0018 })
  );
  pulpMound.scale.set(1.0, 0.55, 1.0);
  pulpMound.position.set(-0.44, tableY + 0.10, -0.22);
  group.add(pulpMound);

  // Glass Water Beaker on far right
  const beakerGroup = new THREE.Group();
  const beakerWall = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.26, 18), glassMat);
  beakerWall.position.y = 0.13;
  const beakerWater = new THREE.Mesh(
    new THREE.CylinderGeometry(0.098, 0.098, 0.16, 16),
    createGlossyLiquidMaterial(0x38bdf8, { transparent: true, opacity: 0.72, outline: false })
  );
  beakerWater.position.y = 0.085;
  beakerGroup.add(beakerWall, beakerWater);
  beakerGroup.position.set(0.92, tableY + 0.004, 0.24);
  group.add(beakerGroup);

  // 6. HERO RIGHT-CENTER: Brass 3D Microscope + Enlarged 3D Wood Fiber Stage Pedestal!
  const microscope = createBrassMicroscope3D();
  microscope.scale.setScalar(1.12);
  microscope.position.set(0.76, tableY + 0.004, -0.20);
  microscope.rotation.y = -0.58;
  group.add(microscope);

  // Elevated Brass-Rimmed Specimen Dish showcasing 3D SHORT RIGID WOOD FIBERS!
  const stageGroup = new THREE.Group();
  stageGroup.position.set(0.24, tableY + 0.004, 0.14);
  group.add(stageGroup);

  const pedestal = new THREE.Mesh(
    new THREE.CylinderGeometry(0.38, 0.42, 0.09, 24),
    createToonMaterial(0x283344, { roughness: 0.65, outlineThickness: 0.0024 })
  );
  pedestal.position.y = 0.045;
  pedestal.castShadow = true;
  pedestal.receiveShadow = true;
  stageGroup.add(pedestal);

  const brassRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.38, 0.024, 10, 28),
    createMetallicMaterial(0xdcb04c)
  );
  brassRim.rotation.x = Math.PI / 2;
  brassRim.position.y = 0.095;
  stageGroup.add(brassRim);

  const dishGlass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.36, 0.36, 0.02, 24),
    createToonMaterial(0xf4efe6, { roughness: 0.72, outline: false })
  );
  dishGlass.position.y = 0.092;
  dishGlass.receiveShadow = true;
  stageGroup.add(dishGlass);

  // 18 Short Rigid 3D Wood Fiber Rods (split cleanly into left/right halves when soaked!)
  const woodFibers = [];
  const dryColor = new THREE.Color(0xc89963);
  const wetColor = new THREE.Color(0x6d4724);
  const fiberCoords = [
    [-0.14, 0.13, -0.10, 0.25, -1], [-0.06, 0.14, -0.14, -0.45, -1],
    [-0.16, 0.14, 0.02, 0.85, -1],  [-0.08, 0.15, 0.06, -0.20, -1],
    [-0.12, 0.13, 0.14, 0.55, -1],  [-0.04, 0.16, -0.02, 0.12, -1],
    [-0.18, 0.16, -0.05, 1.10, -1], [-0.05, 0.13, 0.12, -0.80, -1],
    [-0.10, 0.17, 0.01, -0.35, -1],
    [0.12, 0.13, -0.11, -0.30, 1],  [0.05, 0.14, -0.06, 0.60, 1],
    [0.16, 0.14, 0.03, -0.90, 1],   [0.07, 0.16, 0.08, 0.32, 1],
    [0.14, 0.13, 0.13, -0.52, 1],   [0.04, 0.15, -0.14, 0.18, 1],
    [0.18, 0.15, -0.04, 0.95, 1],   [0.08, 0.17, 0.00, -0.15, 1],
    [0.02, 0.17, 0.04, 0.72, 1],
  ];
  fiberCoords.forEach(([fx, fy, fz, rotY, side], idx) => {
    const fMat = createToonMaterial(0xc89963, { roughness: 0.86, outlineThickness: 0.0020 });
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.022, 0.19, 8), fMat);
    rod.rotation.set(Math.PI / 2, 0, rotY);
    rod.position.set(fx, fy, fz);
    rod.castShadow = true;
    stageGroup.add(rod);
    woodFibers.push({
      mesh: rod,
      mat: fMat,
      baseX: fx,
      baseY: fy,
      baseZ: fz,
      baseRotY: rotY,
      side,
      jitter: ((idx * 37) % 11) / 11 - 0.5,
    });
  });

  // Expanding Wet Water Puddle + Falling Glossy 3D Water Droplets over the Wood Fibers!
  const waterDropMat = createGlossyLiquidMaterial(0x38bdf8, { transparent: true, opacity: 0.86, outlineThickness: 0.0018 });
  const fallingDrops = [];
  for (let i = 0; i < 4; i++) {
    const d = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 10), waterDropMat);
    d.scale.set(0.82, 1.38, 0.82);
    d.visible = false;
    stageGroup.add(d);
    fallingDrops.push(d);
  }

  const puddleMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.30, 0.30, 0.012, 24),
    createGlossyLiquidMaterial(0x38bdf8, { transparent: true, opacity: 0.58, outline: false })
  );
  puddleMesh.position.y = 0.106;
  puddleMesh.scale.set(0.001, 1, 0.001);
  stageGroup.add(puddleMesh);

  // =========================================================================
  // DETERMINISTIC UPDATE (t in [13.30, 32.88])
  // =========================================================================
  function update(t, camera, lightsController, whipBlurNode) {
    lightsController.setMood('labBright');
    lightsController.practicalLight.color.setHex(0xffe9b5);
    lightsController.practicalLight.position.set(0.32, 2.48, -0.30);
    lightsController.practicalLight.intensity = 8.0;

    // 1. Wallet banknote gently lifts during "benda yang ada di dompetmu..." (15.0 - 21.0s)
    const noteLift = smoothstep(15.2, 16.4, t) * (1 - smoothstep(20.6, 21.6, t));
    walletNote.group.position.y = tableY + 0.24 + noteLift * 0.18 + Math.sin(t * 3.5) * 0.015 * noteLift;

    // 2. Water Droplets & Wood Fiber Disintegration!
    // Droplets start falling at 26.8s ("mudah menyerap air" -> "Begitu basah... langsung buyar dan sobek")
    const dropActive = t >= 26.6 && t <= 32.2;
    fallingDrops.forEach((d, idx) => {
      if (!dropActive) {
        d.visible = false;
        return;
      }
      const cyc = ((t - 26.6) * 1.15 + idx * 0.25) % 1.0;
      d.visible = true;
      d.position.set((idx - 1.5) * 0.055, lerp(0.82, 0.12, cyc * cyc), (idx % 2 === 0 ? -0.03 : 0.04));
    });

    const soakP = smoothstep(27.4, 30.2, t);
    const tearP = smoothstep(29.8, 32.2, t);

    puddleMesh.scale.set(Math.max(0.001, soakP * 1.02), 1, Math.max(0.001, soakP * 1.02));

    woodFibers.forEach((wf) => {
      wf.mat.color.copy(dryColor).lerp(wetColor, soakP);
      // Swell slightly when soaked, then tear apart & scatter outward!
      const swell = 1.0 + soakP * 0.28;
      wf.mesh.scale.set(swell, 1.0, swell);
      wf.mesh.position.set(
        wf.baseX + wf.side * tearP * (0.20 + Math.abs(wf.jitter) * 0.12),
        wf.baseY + Math.sin(tearP * Math.PI) * 0.035,
        wf.baseZ + wf.jitter * tearP * 0.26
      );
      wf.mesh.rotation.set(
        Math.PI / 2 + tearP * wf.jitter * 0.45,
        tearP * wf.side * 0.35,
        wf.baseRotY + tearP * wf.side * 0.85
      );
    });

    // 3. Scientist Articulated Acting & Expressions
    if (t < 21.0) {
      scientist.setExpression('aha');
      scientist.updatePose(t, {
        headRotY: -0.14,
        rightArmX: -0.82,
        rightArmY: -0.12,
        rightArmZ: -0.24,
        rightElbowX: -0.35,
        leftArmX: -0.45,
        leftArmZ: 0.24,
        leftElbowX: -0.40,
      });
    } else if (t < 29.6) {
      scientist.setExpression('curious');
      scientist.updatePose(t, {
        bodyTiltX: 0.06,
        headRotY: 0.22,
        headRotX: 0.10,
        // Points cleanly with wooden pointer stick toward the 3D wood fiber stage!
        rightArmX: -1.05,
        rightArmY: 0.36,
        rightArmZ: -0.14,
        rightElbowX: -0.22,
        leftArmX: -0.65,
        leftArmZ: 0.28,
        leftElbowX: -0.55,
      });
    } else {
      scientist.setExpression('skeptical');
      scientist.updatePose(t, {
        bodyTiltX: 0.04,
        headRotY: 0.24,
        headRotX: 0.12,
        rightArmX: -1.15,
        rightArmY: 0.32,
        rightArmZ: -0.20,
        rightElbowX: -0.35,
        leftArmX: -1.10,
        leftArmZ: 0.42,
        leftElbowX: -0.75,
      });
    }

    // 4. 3/4 Lab Establishing -> Smooth Push-In to 3D Wood Fiber Stage + Whip-Pans
    const pushP = smoothstep(23.5, 29.0, t);
    let camX = lerp(1.06, 0.86, pushP);
    let camY = lerp(1.94, 1.72, pushP);
    let camZ = lerp(3.52, 2.38, pushP);
    let lookX = lerp(-0.08, 0.16, pushP);
    let lookY = lerp(1.24, 1.06, pushP);
    let lookZ = lerp(-0.18, 0.08, pushP);

    if (t < 13.52) {
      const wp = 1 - smoothstep(13.30, 13.52, t);
      camX -= wp * 4.5;
      lookX -= wp * 5.2;
      if (whipBlurNode) whipBlurNode.setAttribute('stdDeviation', `${(Math.sin(wp * Math.PI) * 32).toFixed(1)} 0`);
    } else if (t >= 32.64) {
      const wp = smoothstep(32.64, 32.88, t);
      camX += wp * 4.5;
      lookX += wp * 5.2;
      if (whipBlurNode) whipBlurNode.setAttribute('stdDeviation', `${(Math.sin(wp * Math.PI) * 32).toFixed(1)} 0`);
    }

    camera.position.set(camX, camY, camZ);
    camera.lookAt(lookX, lookY, lookZ);
  }

  return { group, update };
}
