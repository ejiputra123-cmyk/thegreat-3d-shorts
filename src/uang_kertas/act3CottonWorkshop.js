import * as THREE from 'three';
import {
  createToonMaterial,
  createMetallicMaterial,
} from '../toonMaterials.js';
import {
  createTextileWallTexture,
  createWoodGrainTexture,
} from './uangTextures.js';
import {
  createUangCharacterRig,
  createLightbulb3D,
} from './uangRig.js';
import {
  createWoodenTable3D,
  createFramedWallPlaque3D,
  createCottonBoll3D,
  createLinenSpool3D,
  createBanknote3D,
  createPendantLamp3D,
  createPottedPlant3D,
} from './uangProps.js';

function clamp01(x) { return Math.max(0, Math.min(1, x)); }
function smoothstep(a, b, x) { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); }
function lerp(a, b, t) { return a + (b - a) * t; }

/**
 * BABAK 3 (32.88s - 49.20s) — Workshop Tekstil: Serat Kapas & Linen Seperti Kaos
 * - Warm wooden textile workshop with diegetic plaque `SERAT KAPAS + LINEN` (y = 16%-28%).
 * - Cotton boll cluster tray, natural linen spools, folded teal cotton t-shirt, Rupiah & Dollar stand,
 *   and HERO 3D Wooden Weaving Loom showing LONG, FLEXIBLE, INTERLOCKING 3D COTTON WEAVE STRANDS!
 * - Protagonist in matching teal cotton t-shirt points to his OWN shirt ("kaos yang kamu pakai sekarang")
 *   with `aha` expression + glowing 3D lightbulb, then showcases the flexing cloth weave!
 */
export function createUangAct3Scene() {
  const group = new THREE.Group();
  group.name = 'uang_act3_cotton_workshop';

  // 1. Warm Oak Floor & Flush Textile Workshop Corner Walls
  const floorMat = createToonMaterial(0xffffff, {
    map: createWoodGrainTexture('#915f35', '#5e3819', 3, 3),
    roughness: 0.82,
    outlineThickness: 0.0001,
  });
  const floor = new THREE.Mesh(new THREE.BoxGeometry(10, 0.30, 8), floorMat);
  floor.position.set(0, -0.15, 0.8);
  floor.receiveShadow = true;
  floor.userData.noOutline = true;
  group.add(floor);

  const wallMat = createToonMaterial(0xffffff, {
    map: createTextileWallTexture(),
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

  // 2. Diegetic 3D Wall Plaque `SERAT KAPAS + LINEN` (centered cleanly in upper hero zone y = 16%-28%)
  const plaque = createFramedWallPlaque3D('SERAT KAPAS', '+ LINEN', 1.38, 0.46, {
    bgHex: '#183a37',
    borderHex: '#e9c46a',
    text1Hex: '#fef9c3',
    text2Hex: '#86efac',
    frameColor: 0x7c4d25,
  });
  plaque.position.set(-0.34, 2.34, -1.77);
  group.add(plaque);

  // Decorative Wooden Yarn Peg Rack on background left wall
  const pegBar = new THREE.Mesh(
    new THREE.BoxGeometry(1.08, 0.09, 0.05),
    createToonMaterial(0x7c4d25, { outlineThickness: 0.0022 })
  );
  pegBar.position.set(-1.35, 1.88, -1.76);
  group.add(pegBar);
  const yarnColors = [0xfef3c7, 0x2a9d8f, 0xe76f51, 0xf4a261];
  yarnColors.forEach((col, i) => {
    const skein = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.055, 0.16, 6, 10),
      createToonMaterial(col, { roughness: 0.92, outlineThickness: 0.0020 })
    );
    skein.position.set(-1.72 + i * 0.24, 1.78, -1.70);
    group.add(skein);
  });

  // Warm Pendant Lamp & Potted Plant
  const lamp = createPendantLamp3D(0xe9a44c);
  lamp.position.set(0.38, 2.68, -0.45);
  group.add(lamp);

  const plant = createPottedPlant3D(0.95);
  plant.position.set(1.42, 0.016, -1.35);
  group.add(plant);

  // 3. Solid-Front Textile Studio Table (topY = 0.86)
  const table = createWoodenTable3D({
    width: 2.55,
    depth: 1.10,
    height: 0.86,
    solidFront: true,
    topHex: '#b8824c',
    baseHex: '#633d1e',
  });
  table.group.position.set(0.0, 0.0, 0.04);
  group.add(table.group);
  const tableY = table.topY;

  // 4. Protagonist in Casual Teal Cotton T-Shirt behind studio table (`z = -0.86 < counterBackZ - 0.18 §8`)
  const protagonist = createUangCharacterRig({
    archetype: 'casual',
    shirtHex: '#2a9d8f',
    shirtTrimHex: '#1b6b63',
    pantsColor: 0x334155,
  });
  protagonist.root.position.set(-0.56, 0.0, -0.86);
  protagonist.root.rotation.y = 0.26;
  group.add(protagonist.root);

  // Glowing 3D Lightbulb for "aha" moment ("bahan yang sama dengan kaos yang kamu pakai sekarang!")
  const bulb = createLightbulb3D();
  bulb.position.set(-0.56, 2.14, -0.78);
  bulb.visible = false;
  group.add(bulb);

  // 5. Left Tabletop: Wooden Tray of 3D Cotton Bolls + Linen Spools + Folded Teal T-Shirt
  const tray = new THREE.Mesh(
    new THREE.BoxGeometry(0.54, 0.045, 0.36),
    createToonMaterial(0x7c4d25, { roughness: 0.82, outlineThickness: 0.0022 })
  );
  tray.position.set(-0.78, tableY + 0.026, -0.14);
  tray.rotation.y = 0.18;
  tray.castShadow = true;
  group.add(tray);

  const cottonPositions = [
    [-0.90, tableY + 0.10, -0.18, 1.05],
    [-0.74, tableY + 0.11, -0.10, 1.15],
    [-0.64, tableY + 0.10, -0.20, 0.98],
  ];
  cottonPositions.forEach(([cx, cy, cz, sc]) => {
    const cb = createCottonBoll3D(sc);
    cb.position.set(cx, cy, cz);
    group.add(cb);
  });

  // Two Natural Linen Spools
  const spool1 = createLinenSpool3D(1.0);
  spool1.position.set(-0.92, tableY + 0.004, 0.28);
  group.add(spool1);
  const spool2 = createLinenSpool3D(0.84);
  spool2.position.set(-0.68, tableY + 0.004, 0.34);
  spool2.rotation.z = Math.PI / 2;
  spool2.position.y = tableY + 0.098;
  group.add(spool2);

  // Folded Teal Cotton T-Shirt (compound 5-part stack!)
  const foldedTee = new THREE.Group();
  const teeMainMat = createToonMaterial(0x2a9d8f, { roughness: 0.90, outlineThickness: 0.0022 });
  const teeStripeMat = createToonMaterial(0xf4e8c1, { roughness: 0.90, outline: false });
  const teeBase = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.075, 0.28), teeMainMat);
  teeBase.position.y = 0.038;
  teeBase.castShadow = true;
  const teeBand = new THREE.Mesh(new THREE.BoxGeometry(0.364, 0.024, 0.05), teeStripeMat);
  teeBand.position.set(0, 0.076, 0.02);
  const teeCollar = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.014, 8, 16, Math.PI), teeMainMat);
  teeCollar.rotation.x = Math.PI / 2;
  teeCollar.position.set(0, 0.078, -0.11);
  foldedTee.add(teeBase, teeBand, teeCollar);
  foldedTee.position.set(-0.34, tableY + 0.004, 0.32);
  foldedTee.rotation.y = -0.22;
  group.add(foldedTee);

  // 6. Center-Front Wooden Stand displaying BOTH Rupiah (Red) & Dollar (Green) Banknotes!
  const standBase = new THREE.Mesh(
    new THREE.BoxGeometry(0.86, 0.04, 0.16),
    createToonMaterial(0x5c3a1d, { outlineThickness: 0.0022 })
  );
  standBase.position.set(-0.22, tableY + 0.024, -0.14);
  standBase.rotation.y = 0.12;
  group.add(standBase);

  const rupiahBill = createBanknote3D({ type: 'rupiah', width: 0.42, height: 0.21 });
  rupiahBill.group.position.set(-0.41, tableY + 0.16, -0.12);
  rupiahBill.group.rotation.set(-0.18, 0.14, 0.04);
  group.add(rupiahBill.group);

  const dollarBill = createBanknote3D({ type: 'dollar', width: 0.42, height: 0.21 });
  dollarBill.group.position.set(0.01, tableY + 0.16, -0.17);
  dollarBill.group.rotation.set(-0.18, 0.10, -0.04);
  group.add(dollarBill.group);

  // 7. HERO RIGHT: 3D Wooden Weaving Loom Frame displaying LONG FLEXIBLE INTERLOCKING COTTON FIBERS!
  const loomGroup = new THREE.Group();
  loomGroup.position.set(0.46, tableY + 0.004, 0.12);
  loomGroup.rotation.y = -0.30;
  group.add(loomGroup);

  const loomWoodMat = createToonMaterial(0x7c4d25, { roughness: 0.80, outlineThickness: 0.0024 });
  const brassPinMat = createMetallicMaterial(0xdcb04c);

  // Sturdy angled A-frame loom base + 4 wooden border rails
  const loomFootL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.34), loomWoodMat);
  loomFootL.position.set(-0.34, 0.03, 0);
  const loomFootR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.34), loomWoodMat);
  loomFootR.position.set(0.34, 0.03, 0);
  loomGroup.add(loomFootL, loomFootR);

  const frameTilt = new THREE.Group();
  frameTilt.position.set(0, 0.40, 0);
  frameTilt.rotation.x = -0.22;
  loomGroup.add(frameTilt);

  const railTop = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.055, 0.055), loomWoodMat);
  railTop.position.y = 0.33;
  const railBot = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.055, 0.055), loomWoodMat);
  railBot.position.y = -0.33;
  const railLeft = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.72, 0.055), loomWoodMat);
  railLeft.position.x = -0.35;
  const railRight = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.72, 0.055), loomWoodMat);
  railRight.position.x = 0.35;
  frameTilt.add(railTop, railBot, railLeft, railRight);

  // Brass corner pins
  [[-0.35, 0.33], [0.35, 0.33], [-0.35, -0.33], [0.35, -0.33]].forEach(([px, py]) => {
    const pin = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 8), brassPinMat);
    pin.position.set(px, py, 0.032);
    frameTilt.add(pin);
  });

  // Interlaced 3D Woven Cotton & Linen Strands (6 horizontal + 6 vertical sinusoidal TubeGeometries!)
  const cottonStrandMat = createToonMaterial(0xfefcf5, { roughness: 0.88, outlineThickness: 0.0020 });
  const linenStrandMat = createToonMaterial(0xe6cfa8, { roughness: 0.88, outlineThickness: 0.0020 });
  const weaveGroup = new THREE.Group();
  frameTilt.add(weaveGroup);

  for (let row = 0; row < 5; row++) {
    const y = -0.22 + row * 0.11;
    const pts = [];
    for (let s = 0; s <= 16; s++) {
      const u = s / 16;
      const x = lerp(-0.32, 0.32, u);
      const z = Math.sin(u * Math.PI * 5 + (row % 2) * Math.PI) * 0.026;
      pts.push(new THREE.Vector3(x, y, z));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 32, 0.022, 8, false),
      row % 2 === 0 ? cottonStrandMat : linenStrandMat
    );
    tube.castShadow = true;
    weaveGroup.add(tube);
  }

  for (let col = 0; col < 5; col++) {
    const x = -0.22 + col * 0.11;
    const pts = [];
    for (let s = 0; s <= 16; s++) {
      const u = s / 16;
      const y = lerp(-0.30, 0.30, u);
      const z = Math.sin(u * Math.PI * 5 + ((col + 1) % 2) * Math.PI) * 0.026;
      pts.push(new THREE.Vector3(x, y, z));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 32, 0.022, 8, false),
      col % 2 === 0 ? cottonStrandMat : linenStrandMat
    );
    tube.castShadow = true;
    weaveGroup.add(tube);
  }

  // =========================================================================
  // DETERMINISTIC UPDATE (t in [32.88, 49.20])
  // =========================================================================
  function update(t, camera, lightsController, whipBlurNode) {
    lightsController.setMood('livingRoomWarm');
    lightsController.practicalLight.color.setHex(0xffd078);
    lightsController.practicalLight.position.set(0.38, 2.45, -0.40);
    lightsController.practicalLight.intensity = 9.8;

    // 1. Subtle buoyant display bob on Rupiah & Dollar during 34.0-38.5s
    const billFocus = smoothstep(34.5, 35.6, t) * (1 - smoothstep(37.6, 38.8, t));
    rupiahBill.group.position.y = tableY + 0.16 + billFocus * 0.12;
    dollarBill.group.position.y = tableY + 0.16 + billFocus * 0.12;

    // 2. Elastic flex demonstration on 3D Woven Cotton & Linen Strands (43.8s - 49.2s!)
    const flexAmt = smoothstep(43.8, 45.2, t);
    const flexWave = Math.sin(t * 4.2) * 0.10 * flexAmt;
    weaveGroup.scale.set(1.0 + flexWave, 1.0 - flexWave * 0.55, 1.0);
    weaveGroup.position.z = Math.sin(t * 4.2) * 0.022 * flexAmt;

    // 3. Protagonist Acting: Points to bills -> Points to OWN COTTON SHIRT + Lightbulb -> Points to Weave!
    if (t < 39.0) {
      protagonist.setExpression('happy');
      bulb.visible = false;
      protagonist.updatePose(t, {
        headRotY: 0.12,
        rightArmX: -0.92,
        rightArmY: 0.18,
        rightArmZ: -0.24,
        rightElbowX: -0.40,
        leftArmX: -0.68,
        leftArmZ: 0.30,
        leftElbowX: -0.45,
      });
    } else if (t < 42.4) {
      // AHA! Points cleanly to his own cotton t-shirt chest ("kaos yang kamu pakai sekarang")!
      protagonist.setExpression('aha');
      const popP = smoothstep(39.15, 39.55, t);
      bulb.visible = true;
      bulb.scale.setScalar(Math.max(0.001, popP * 1.05));
      bulb.position.set(-0.08, 2.02 + Math.sin(t * 5.0) * 0.03, -0.74);

      protagonist.updatePose(t, {
        headRotY: 0.04,
        headRotZ: -0.06,
        // Both hands gesturing clearly inward/down toward his teal cotton t-shirt (angled outward at elbows!)
        rightArmX: -0.82,
        rightArmY: 0.35,
        rightArmZ: -0.45,
        rightElbowX: -0.95,
        leftArmX: -0.82,
        leftArmY: -0.35,
        leftArmZ: 0.45,
        leftElbowX: -0.95,
      });
    } else {
      // Proudly gestures toward the flexing 3D Cotton/Linen Weave Loom!
      protagonist.setExpression('proud');
      bulb.visible = false;
      protagonist.updatePose(t, {
        bodyTiltX: 0.04,
        headRotY: 0.28,
        rightArmX: -1.08,
        rightArmY: 0.40,
        rightArmZ: -0.18,
        rightElbowX: -0.26,
        leftArmX: -0.58,
        leftArmZ: 0.26,
        leftElbowX: -0.48,
      });
    }

    // 4. Smooth 3/4 Arc Camera highlighting Cotton Bolls -> T-Shirt -> Woven Loom + Whip-Pans
    const arcP = smoothstep(42.2, 47.8, t);
    let camX = lerp(0.94, 1.24, arcP);
    let camY = lerp(1.88, 1.66, arcP);
    let camZ = lerp(3.48, 2.52, arcP);
    let lookX = lerp(-0.08, 0.34, arcP);
    let lookY = lerp(1.24, 1.22, arcP);
    let lookZ = lerp(-0.18, 0.06, arcP);

    if (t < 33.10) {
      const wp = 1 - smoothstep(32.88, 33.10, t);
      camX -= wp * 4.5;
      lookX -= wp * 5.2;
      if (whipBlurNode) whipBlurNode.setAttribute('stdDeviation', `${(Math.sin(wp * Math.PI) * 32).toFixed(1)} 0`);
    } else if (t >= 48.96) {
      const wp = smoothstep(48.96, 49.20, t);
      camX += wp * 4.5;
      lookX += wp * 5.2;
      if (whipBlurNode) whipBlurNode.setAttribute('stdDeviation', `${(Math.sin(wp * Math.PI) * 32).toFixed(1)} 0`);
    }

    camera.position.set(camX, camY, camZ);
    camera.lookAt(lookX, lookY, lookZ);
  }

  return { group, update };
}
