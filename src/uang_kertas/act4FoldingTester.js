import * as THREE from 'three';
import {
  createToonMaterial,
  createMetallicMaterial,
  createGlossyLiquidMaterial,
  addCrispEdges,
} from '../toonMaterials.js';
import {
  createLabWallTexture,
  createWoodGrainTexture,
  createRupiahNoteTexture,
  createFoldCounterController,
} from './uangTextures.js';
import { createUangCharacterRig } from './uangRig.js';
import {
  createWoodenTable3D,
  createPendantLamp3D,
} from './uangProps.js';

function clamp01(x) { return Math.max(0, Math.min(1, x)); }
function smoothstep(a, b, x) { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); }
function lerp(a, b, t) { return a + (b - a) * t; }

/**
 * BABAK 4 (49.20s - 56.55s) — Mesin Uji Lipat Mekanik: Tahan Air & 4.000 Lipatan
 * - Compound 12+ sub-part steel & brass Mechanical Folding Tester on solid testing workbench (`topY = 0.86`).
 * - Water droplets bounce/bead cleanly off the intact cotton banknote (49.4-52.2s).
 * - Rapid back-and-forth mechanical folding clamp jaw + spinning brass gear + live 3D mechanical counter
 *   climbing to `4.000x` cleanly positioned in y = 18%-36% (zero collision with subtitle lane y = 64%-76%!).
 * - Scientist stands behind bench holding a wooden clipboard with `proud` expression!
 */
export function createUangAct4Scene() {
  const group = new THREE.Group();
  group.name = 'uang_act4_folding_tester';

  // 1. Workshop Floor & Flush Steel-Blue Lab Walls
  const floorMat = createToonMaterial(0xffffff, {
    map: createWoodGrainTexture('#7d634b', '#4d3a29', 3, 3),
    roughness: 0.84,
    outlineThickness: 0.0001,
  });
  const floor = new THREE.Mesh(new THREE.BoxGeometry(10, 0.30, 8), floorMat);
  floor.position.set(0, -0.15, 0.8);
  floor.receiveShadow = true;
  floor.userData.noOutline = true;
  group.add(floor);

  const wallMat = createToonMaterial(0xffffff, {
    map: createLabWallTexture('#dde7f0', '#9eb4c9'),
    roughness: 0.82,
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

  const lamp = createPendantLamp3D(0xeab308);
  lamp.position.set(-0.22, 2.66, -0.22);
  group.add(lamp);

  // 2. Heavy Solid-Front Testing Bench (topY = 0.86)
  const table = createWoodenTable3D({
    width: 2.50,
    depth: 1.10,
    height: 0.86,
    solidFront: true,
    topHex: '#94653d',
    baseHex: '#4a3220',
  });
  table.group.position.set(0.0, 0.0, 0.04);
  group.add(table.group);
  const tableY = table.topY;

  // 3. Scientist behind right side of testing bench (`z = -0.84 < counterBackZ - 0.18 §8`)
  const scientist = createUangCharacterRig({
    archetype: 'scientist',
    hairColor: 0x2c221e,
    pantsColor: 0x1e293b,
  });
  scientist.root.position.set(0.58, 0.0, -0.84);
  scientist.root.rotation.y = -0.32;
  group.add(scientist.root);

  // Wooden Lab Clipboard mounted in Scientist's left hand!
  const clipboard = new THREE.Group();
  const cbBoard = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.32, 0.022),
    createToonMaterial(0x9a6537, { outlineThickness: 0.0020 })
  );
  const cbPaper = new THREE.Mesh(
    new THREE.PlaneGeometry(0.20, 0.26),
    createToonMaterial(0xf8fafc, {
      outline: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  cbPaper.position.z = 0.016;
  const cbClip = new THREE.Mesh(
    new THREE.BoxGeometry(0.10, 0.04, 0.03),
    createMetallicMaterial(0xd1d5db)
  );
  cbClip.position.set(0, 0.145, 0.015);
  clipboard.add(cbBoard, cbPaper, cbClip);
  clipboard.position.set(0.0, 0.04, 0.08);
  clipboard.rotation.set(-0.4, -0.2, 0.1);
  scientist.leftHandMount.add(clipboard);

  // 4. HERO COMPOUND MECHANICAL FOLDING TESTER (14+ sub-parts!)
  const tester = new THREE.Group();
  tester.position.set(-0.22, tableY + 0.004, 0.06);
  tester.rotation.y = 0.18;
  group.add(tester);

  const steelMat = createToonMaterial(0x334155, { roughness: 0.56, metalness: 0.35, outlineThickness: 0.0026 });
  const darkIronMat = createToonMaterial(0x1e293b, { roughness: 0.68, outlineThickness: 0.0024 });
  const brassMat = createMetallicMaterial(0xdcb04c, { roughness: 0.28, metalness: 0.85 });
  const chromeMat = createMetallicMaterial(0xcbd5e1, { roughness: 0.24, metalness: 0.88 });

  // Heavy Bolted Steel Base Plate
  const basePlate = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.09, 0.68), steelMat);
  basePlate.position.y = 0.045;
  basePlate.castShadow = true;
  basePlate.receiveShadow = true;
  addCrispEdges(basePlate, 28, 0x0f172a, 0.65);
  tester.add(basePlate);

  // 4 Brass Corner Bolts
  [[-0.50, -0.27], [0.50, -0.27], [-0.50, 0.27], [0.50, 0.27]].forEach(([bx, bz]) => {
    const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.04, 6), brassMat);
    bolt.position.set(bx, 0.105, bz);
    tester.add(bolt);
  });

  // Twin Vertical Machined Gantry Pillars
  [-0.44, 0.44].forEach((px) => {
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.048, 0.78, 16), chromeMat);
    pillar.position.set(px, 0.46, -0.14);
    pillar.castShadow = true;
    tester.add(pillar);

    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.06, 16), brassMat);
    collar.position.set(px, 0.12, -0.14);
    tester.add(collar);
  });

  // Top Crossbeam + Physical 3D Mechanical Counter Housing (y = 0.86 + 0.94 = 1.80 -> cleanly in y = 18%-36%!)
  const crossbeam = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.08, 0.16), steelMat);
  crossbeam.position.set(0, 0.84, -0.14);
  crossbeam.castShadow = true;
  tester.add(crossbeam);

  const counterHousing = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.36, 0.18), darkIronMat);
  counterHousing.position.set(0, 1.04, -0.14);
  counterHousing.castShadow = true;
  addCrispEdges(counterHousing, 28, 0x090d14, 0.75);
  tester.add(counterHousing);

  // Live Mechanical Counter Faceplate (offset +0.018 outward from housing front +0.09 -> z = -0.032!)
  const counterCtrl = createFoldCounterController();
  const counterFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.78, 0.31),
    createToonMaterial(0xffffff, {
      map: counterCtrl.texture,
      roughness: 0.45,
      emissive: 0x111827,
      emissiveIntensity: 0.25,
      outline: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  counterFace.position.set(0, 1.04, -0.032);
  tester.add(counterFace);

  // Side Brass Drive Gear Wheel (rotates continuously during folding!)
  const gearGroup = new THREE.Group();
  gearGroup.position.set(-0.52, 0.36, -0.02);
  tester.add(gearGroup);
  const gearDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.04, 18), brassMat);
  gearDisc.rotation.z = Math.PI / 2;
  gearGroup.add(gearDisc);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.045, 0.045), brassMat);
    tooth.position.set(0, Math.cos(a) * 0.15, Math.sin(a) * 0.15);
    gearGroup.add(tooth);
  }

  // Lower Fixed Clamp Anvil holding bottom half of Banknote
  const anvil = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 0.16), darkIronMat);
  anvil.position.set(0, 0.16, 0.08);
  anvil.castShadow = true;
  tester.add(anvil);

  const clampBar = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.045, 0.10), brassMat);
  clampBar.position.set(0, 0.24, 0.08);
  tester.add(clampBar);

  // Articulated Hinged Folding Arm + 2-Half Banknote (pivoting right at the crease y = 0.38!)
  const noteTex = createRupiahNoteTexture();
  const noteMat = createToonMaterial(0xffffff, {
    map: noteTex,
    roughness: 0.78,
    side: THREE.DoubleSide,
    outlineThickness: 0.0020,
  });

  // Lower clamped half of Rupiah banknote (UV bottom half)
  const botNoteGeo = new THREE.PlaneGeometry(0.32, 0.26);
  const botUV = botNoteGeo.attributes.uv;
  for (let i = 0; i < botUV.count; i++) botUV.setY(i, botUV.getY(i) * 0.5);
  const botNote = new THREE.Mesh(botNoteGeo, noteMat);
  botNote.position.set(0, 0.33, 0.08);
  botNote.castShadow = true;
  tester.add(botNote);

  // Upper folding pivot right at the banknote crease line (y = 0.46, z = 0.08)
  const foldPivot = new THREE.Group();
  foldPivot.position.set(0, 0.46, 0.08);
  tester.add(foldPivot);

  const topNoteGeo = new THREE.PlaneGeometry(0.32, 0.26);
  const topUV = topNoteGeo.attributes.uv;
  for (let i = 0; i < topUV.count; i++) topUV.setY(i, 0.5 + topUV.getY(i) * 0.5);
  const topNote = new THREE.Mesh(topNoteGeo, noteMat);
  topNote.position.set(0, 0.13, 0);
  topNote.castShadow = true;
  foldPivot.add(topNote);

  // Brass Oscillating Folding Jaw Arms gripping top of banknote
  const jawBar = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.055, 0.075), brassMat);
  jawBar.position.set(0, 0.25, 0);
  jawBar.castShadow = true;
  foldPivot.add(jawBar);
  [-0.22, 0.22].forEach((jx) => {
    const link = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.28, 10), chromeMat);
    link.position.set(jx, 0.12, 0);
    foldPivot.add(link);
  });

  // 5. Bouncing Water Droplets (demonstrating waterproof resilience 49.4s - 52.3s!)
  const dropMat = createGlossyLiquidMaterial(0x38bdf8, { transparent: true, opacity: 0.88, outlineThickness: 0.0016 });
  const bounceDrops = [];
  for (let i = 0; i < 5; i++) {
    const d = new THREE.Mesh(new THREE.SphereGeometry(0.030, 10, 8), dropMat);
    d.visible = false;
    tester.add(d);
    bounceDrops.push(d);
  }

  // =========================================================================
  // DETERMINISTIC UPDATE (t in [49.20, 56.55])
  // =========================================================================
  function update(t, camera, lightsController, whipBlurNode) {
    lightsController.setMood('labBright');
    lightsController.practicalLight.color.setHex(0xffe49e);
    lightsController.practicalLight.position.set(-0.22, 2.40, -0.18);
    lightsController.practicalLight.intensity = 9.0;

    // 1. Water droplets bead & bounce cleanly off intact cotton banknote (49.4s - 52.4s)
    const waterOn = t >= 49.4 && t <= 52.4;
    bounceDrops.forEach((d, idx) => {
      if (!waterOn) {
        d.visible = false;
        return;
      }
      d.visible = true;
      const cyc = ((t - 49.4) * 1.45 + idx * 0.20) % 1.0;
      const side = idx % 2 === 0 ? -1 : 1;
      if (cyc < 0.45) {
        const u = cyc / 0.45;
        d.position.set((idx - 2) * 0.04, lerp(0.86, 0.56, u * u), 0.14);
      } else {
        // Bounces cleanly off the cotton banknote surface!
        const u = (cyc - 0.45) / 0.55;
        d.position.set(
          (idx - 2) * 0.04 + side * u * 0.26,
          0.56 + Math.sin(u * Math.PI) * 0.14 - u * u * 0.34,
          0.14 + u * 0.22
        );
      }
    });

    // 2. Rapid Mechanical Folding + Counter climbing cleanly to 4.000x!
    const foldIntensity = smoothstep(51.6, 52.4, t);
    const foldAngle = Math.sin((t - 51.6) * 14.5) * 1.18 * foldIntensity;
    foldPivot.rotation.x = foldAngle;
    gearGroup.rotation.x = (t - 49.2) * (1.2 + foldIntensity * 7.5);

    const countP = smoothstep(52.1, 55.4, t);
    const displayCount = Math.round(countP * countP * 4000);
    counterCtrl.update(displayCount);

    // 3. Scientist holds clipboard & watches with proud admiration
    scientist.setExpression(t >= 54.0 ? 'proud' : 'aha');
    scientist.updatePose(t, {
      headRotY: -0.24,
      headRotX: 0.06,
      rightArmX: -0.78,
      rightArmY: -0.18,
      rightArmZ: -0.22,
      rightElbowX: -0.58,
      leftArmX: -1.02,
      leftArmY: -0.15,
      leftArmZ: 0.26,
      leftElbowX: -0.75,
    });

    // 4. Heroic 3/4 Medium-Close framing both 4.000x folding machine & proud scientist cleanly!
    const closeP = smoothstep(50.2, 55.4, t);
    let camX = lerp(0.92, 0.72, closeP);
    let camY = lerp(1.66, 1.62, closeP);
    let camZ = lerp(3.42, 3.06, closeP);
    let lookX = lerp(0.04, 0.02, closeP);
    let lookY = lerp(1.40, 1.44, closeP);
    let lookZ = lerp(-0.08, -0.06, closeP);

    if (t < 49.42) {
      const wp = 1 - smoothstep(49.20, 49.42, t);
      camX -= wp * 4.5;
      lookX -= wp * 5.2;
      if (whipBlurNode) whipBlurNode.setAttribute('stdDeviation', `${(Math.sin(wp * Math.PI) * 32).toFixed(1)} 0`);
    } else if (t >= 56.32) {
      const wp = smoothstep(56.32, 56.55, t);
      camX += wp * 4.5;
      lookX += wp * 5.2;
      if (whipBlurNode) whipBlurNode.setAttribute('stdDeviation', `${(Math.sin(wp * Math.PI) * 32).toFixed(1)} 0`);
    }

    camera.position.set(camX, camY, camZ);
    camera.lookAt(lookX, lookY, lookZ);
  }

  return { group, update };
}
