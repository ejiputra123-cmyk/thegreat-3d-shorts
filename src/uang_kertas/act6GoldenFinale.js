import * as THREE from 'three';
import {
  createToonMaterial,
  createMetallicMaterial,
  createLightHaloSprite,
  createSoftContactShadow,
} from '../toonMaterials.js';
import {
  createWoodGrainTexture,
  createTextileWallTexture,
} from './uangTextures.js';
import { createUangCharacterRig } from './uangRig.js';
import {
  createWoodenTable3D,
  createLeatherWallet3D,
  createBanknote3D,
  createCoffeeCup3D,
  createCottonBoll3D,
  createPottedPlant3D,
  createWallShelf3D,
} from './uangProps.js';

function clamp01(x) { return Math.max(0, Math.min(1, x)); }
function smoothstep(a, b, x) { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); }
function lerp(a, b, t) { return a + (b - a) * t; }

/**
 * Mini 3D Woven Cotton Fabric Patch for Babak 6 Orbiting Finale Trio!
 */
function createMiniWeavePatch3D() {
  const g = new THREE.Group();
  const cMat = createToonMaterial(0xfef9c3, { roughness: 0.86, outlineThickness: 0.0018 });
  const lMat = createToonMaterial(0xe5c896, { roughness: 0.86, outlineThickness: 0.0018 });
  for (let i = -1; i <= 1; i++) {
    const hBar = new THREE.Mesh(new THREE.CapsuleGeometry(0.016, 0.14, 4, 8), cMat);
    hBar.rotation.z = Math.PI / 2;
    hBar.position.set(0, i * 0.052, (i % 2) * 0.01);
    const vBar = new THREE.Mesh(new THREE.CapsuleGeometry(0.016, 0.14, 4, 8), lMat);
    vBar.position.set(i * 0.052, 0, -(i % 2) * 0.01);
    g.add(hBar, vBar);
  }
  return g;
}

/**
 * Mini Glowing 3D High-Tech Security Shield Emblem for Babak 6 Orbiting Finale Trio!
 */
function createTechShield3D() {
  const g = new THREE.Group();
  const shieldShape = new THREE.Shape();
  shieldShape.moveTo(0, 0.14);
  shieldShape.lineTo(0.11, 0.09);
  shieldShape.lineTo(0.09, -0.04);
  shieldShape.quadraticCurveTo(0, -0.15, 0, -0.15);
  shieldShape.quadraticCurveTo(0, -0.15, -0.09, -0.04);
  shieldShape.lineTo(-0.11, 0.09);
  shieldShape.closePath();

  const geo = new THREE.ExtrudeGeometry(shieldShape, { depth: 0.032, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012 });
  geo.center();
  const goldMat = createMetallicMaterial(0x38bdf8, {
    emissive: 0x0ea5e9,
    emissiveIntensity: 0.48,
    roughness: 0.24,
    metalness: 0.82,
    outlineThickness: 0.0020,
  });
  const shield = new THREE.Mesh(geo, goldMat);
  shield.castShadow = true;
  g.add(shield);

  const star = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.042, 0),
    createMetallicMaterial(0xfde047, { emissive: 0xf59e0b, emissiveIntensity: 0.55 })
  );
  star.position.z = 0.028;
  g.add(star);

  const halo = createLightHaloSprite(0x38bdf8, 0.52, 0.55);
  g.add(halo);
  return g;
}

/**
 * BABAK 6 (75.60s - 86.00s) — Penutup: Kain Kapas Berteknologi Tinggi di Dompetmu
 * - Warm Golden-Hour Cafe / Cozy Lounge Diorama (wood floor, golden window, warm shelves, potted plant).
 * - Foreground wooden cafe table with steaming ceramic coffee cup.
 * - Protagonist pulls crisp stylized Rupiah banknote from leather wallet with `happy` -> `proud` expression!
 * - Above the banknote (hero zone y = 18%-48%, ZERO collision with subtitle lane y = 64%-76%) orbit 3 glowing
 *   3D miniatures: Fluffy Cotton Boll + Woven Cotton Patch + Glowing High-Tech Security Shield!
 * - Graceful slow golden-hour dolly-out until 86.00s!
 */
export function createUangAct6Scene() {
  const group = new THREE.Group();
  group.name = 'uang_act6_golden_finale';

  // 1. Warm Oak Floor & Flush Cozy Cafe Walls
  const floorMat = createToonMaterial(0xffffff, {
    map: createWoodGrainTexture('#85522c', '#522f14', 3, 3),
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

  // 2. Golden-Hour Sunlit Cafe Window (back-left) casting warm amber glow!
  const winFrameMat = createToonMaterial(0x6b3e1f, { roughness: 0.78, outlineThickness: 0.0024 });
  const winSky = new THREE.Mesh(
    new THREE.PlaneGeometry(1.12, 1.24),
    createToonMaterial(0xfdba74, {
      emissive: 0xf59e0b,
      emissiveIntensity: 0.65,
      outline: false,
    })
  );
  winSky.position.set(-1.12, 2.02, -1.78);
  group.add(winSky);

  const mullionV = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.26, 0.06), winFrameMat);
  mullionV.position.set(-1.12, 2.02, -1.75);
  const mullionH = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.05, 0.06), winFrameMat);
  mullionH.position.set(-1.12, 2.02, -1.75);
  const winSill = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.07, 0.16), winFrameMat);
  winSill.position.set(-1.12, 1.38, -1.72);
  group.add(mullionV, mullionH, winSill);

  const sunHalo = createLightHaloSprite(0xffbe55, 2.2, 0.55);
  sunHalo.position.set(-1.05, 2.06, -1.60);
  group.add(sunHalo);

  // Background Wooden Cafe Shelf + Potted Plant + Ceramic Coffee Jars
  const shelf = createWallShelf3D(1.15, 0.24);
  shelf.position.set(0.76, 2.02, -1.66);
  group.add(shelf);

  const jarColors = [0xfef3c7, 0xd97706, 0x0f766e];
  jarColors.forEach((col, i) => {
    const jar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.075, 0.08, 0.18, 14),
      createToonMaterial(col, { roughness: 0.68, outlineThickness: 0.0020 })
    );
    jar.position.set(0.42 + i * 0.28, 2.14, -1.66);
    group.add(jar);
  });

  const plant = createPottedPlant3D(1.02);
  plant.position.set(1.18, 0.016, -1.26);
  group.add(plant);
  const plantShadow = createSoftContactShadow(0.28, 0.28, 0.40);
  plantShadow.position.set(1.18, 0.014, -1.26);
  group.add(plantShadow);

  // 3. Solid-Front Cozy Cafe Counter Table (topY = 0.86) + Steaming Coffee Cup!
  const table = createWoodenTable3D({
    width: 2.30,
    depth: 1.02,
    height: 0.86,
    solidFront: true,
    topHex: '#a36836',
    baseHex: '#593418',
  });
  table.group.position.set(0.0, 0.0, 0.10);
  group.add(table.group);
  const tableY = table.topY;

  const coffee = createCoffeeCup3D();
  coffee.group.position.set(-0.62, tableY + 0.004, 0.28);
  group.add(coffee.group);

  // 4. Protagonist standing warmly behind cafe table (`z = -0.68 < counterBackZ - 0.18 §8`)
  const protagonist = createUangCharacterRig({
    archetype: 'casual',
    shirtHex: '#2a9d8f',
    shirtTrimHex: '#1b6b63',
    pantsColor: 0x334155,
  });
  protagonist.root.position.set(0.04, 0.0, -0.68);
  protagonist.root.rotation.y = 0.08;
  group.add(protagonist.root);

  // Open Leather Wallet held in Left Hand & Crisp Rupiah Banknote held up in Right Hand!
  const wallet = createLeatherWallet3D();
  wallet.scale.setScalar(0.92);
  group.add(wallet);

  const heroNote = createBanknote3D({ type: 'rupiah', width: 0.48, height: 0.24 });
  group.add(heroNote.group);

  // 5. HERO ORBITING 3D MINIATURE TRIO (Cotton Boll + Woven Cloth Patch + Glowing Security Shield!)
  // Positioned strictly inside upper-mid hero zone (y ~ 1.72 - 2.15) -> ZERO subtitle lane collision!
  const orbitCenter = new THREE.Group();
  orbitCenter.position.set(0.04, 1.88, 0.04);
  orbitCenter.visible = false;
  group.add(orbitCenter);

  const miniCotton = createCottonBoll3D(0.92);
  const miniWeave = createMiniWeavePatch3D();
  const miniShield = createTechShield3D();
  orbitCenter.add(miniCotton, miniWeave, miniShield);

  // Golden floating dust motes
  const moteMat = createToonMaterial(0xfef08a, { emissive: 0xf59e0b, emissiveIntensity: 0.7, outline: false });
  const motes = [];
  for (let i = 0; i < 12; i++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.014, 6, 6), moteMat);
    group.add(m);
    motes.push({
      mesh: m,
      bx: -1.1 + ((i * 37) % 22) * 0.11,
      by: 1.1 + ((i * 23) % 14) * 0.12,
      bz: -0.9 + ((i * 19) % 15) * 0.12,
      ph: i * 0.7,
    });
  }

  const _wPos = new THREE.Vector3();

  // =========================================================================
  // DETERMINISTIC UPDATE (t in [75.60, 86.00])
  // =========================================================================
  function update(t, camera, lightsController, whipBlurNode) {
    lightsController.setMood('livingRoomGolden');
    lightsController.practicalLight.color.setHex(0xffc864);
    lightsController.practicalLight.position.set(-1.02, 2.08, -1.20);
    lightsController.practicalLight.intensity = 12.5;

    // 1. Steaming coffee animation
    coffee.steamPuffs.forEach((sp, i) => {
      const cyc = ((t * 0.65 + i * 0.25) % 1.0);
      sp.position.set(Math.sin(cyc * 5 + i) * 0.025, 0.22 + cyc * 0.34, 0);
      const sc = cyc < 0.2 ? cyc / 0.2 : 1 - (cyc - 0.2) / 0.8;
      sp.scale.setScalar(Math.max(0.001, sc * 1.15));
    });

    // Floating golden dust motes
    motes.forEach((m) => {
      m.mesh.position.set(
        m.bx + Math.sin(t * 0.8 + m.ph) * 0.08,
        m.by + Math.cos(t * 0.6 + m.ph) * 0.08,
        m.bz
      );
    });

    // 2. Protagonist pulls Rupiah banknote from leather wallet -> raises proudly!
    const pullP = smoothstep(76.4, 79.2, t);
    const orbitP = smoothstep(80.2, 82.0, t);

    protagonist.setExpression(t >= 81.8 ? 'proud' : 'happy');
    protagonist.updatePose(t, {
      headRotY: Math.sin(t * 1.1) * 0.06,
      headRotZ: t >= 81.8 ? 0.06 : 0,
      // Right hand raises banknote smoothly toward camera
      rightArmX: lerp(-1.10, -1.48, pullP),
      rightArmY: 0.14,
      rightArmZ: -0.44,
      rightElbowX: -0.48,
      // Left hand holds open leather wallet cleanly
      leftArmX: -1.16,
      leftArmY: -0.18,
      leftArmZ: 0.42,
      leftElbowX: -0.64,
    });

    // Anchor wallet & banknote directly to articulated palms facing camera crisply!
    protagonist.root.updateMatrixWorld(true);
    protagonist.leftHandMount.getWorldPosition(_wPos);
    wallet.position.set(_wPos.x + 0.02, _wPos.y + 0.04, _wPos.z + 0.06);
    wallet.rotation.set(-0.14, -0.26, -0.08);

    protagonist.rightHandMount.getWorldPosition(_wPos);
    heroNote.group.position.set(
      lerp(wallet.position.x - 0.08, _wPos.x + 0.05, pullP),
      lerp(wallet.position.y + 0.14, _wPos.y + 0.10, pullP),
      lerp(wallet.position.z + 0.02, _wPos.z + 0.12, pullP)
    );
    heroNote.group.rotation.set(-0.08, 0.14, 0.05 + Math.sin(t * 2.8) * 0.04);

    // 3. Orbiting 3D Miniatures (Cotton + Weave + Tech Shield) float cleanly ABOVE protagonist head!
    if (orbitP > 0.01) {
      orbitCenter.visible = true;
      orbitCenter.position.set(-0.08, 2.24, -0.12);
      const rX = 0.56 * orbitP;
      const rZ = 0.22 * orbitP;
      const baseAngle = (t - 80.2) * 0.85;
      [miniCotton, miniWeave, miniShield].forEach((item, idx) => {
        const a = baseAngle + (idx / 3) * Math.PI * 2;
        item.position.set(Math.cos(a) * rX, Math.sin(a * 2) * 0.05, Math.sin(a) * rZ);
        item.rotation.y = t * 1.1 + idx;
        item.scale.setScalar(Math.max(0.001, orbitP * (idx === 0 ? 0.90 : 1.02)));
      });
    } else {
      orbitCenter.visible = false;
    }

    // 4. Elegant Slow Golden-Hour Dolly-Out until 86.00s!
    const outP = smoothstep(76.2, 85.8, t);
    let camX = lerp(0.56, 0.88, outP);
    let camY = lerp(1.62, 1.78, outP);
    let camZ = lerp(2.78, 3.62, outP);
    let lookX = lerp(-0.02, -0.04, outP);
    let lookY = lerp(1.34, 1.36, outP);
    let lookZ = lerp(-0.26, -0.24, outP);

    if (t < 75.84) {
      const wp = 1 - smoothstep(75.60, 75.84, t);
      camX -= wp * 4.5;
      lookX -= wp * 5.2;
      if (whipBlurNode) whipBlurNode.setAttribute('stdDeviation', `${(Math.sin(wp * Math.PI) * 32).toFixed(1)} 0`);
    }

    camera.position.set(camX, camY, camZ);
    camera.lookAt(lookX, lookY, lookZ);
  }

  return { group, update };
}
