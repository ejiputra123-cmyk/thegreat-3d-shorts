import * as THREE from 'three';
import {
  createToonMaterial,
  createMetallicMaterial,
  createSoftContactShadow,
} from '../toonMaterials.js';
import {
  createCobblestoneTexture,
  createAsphaltTexture,
  createSidewalkTexture,
  createGrassTexture,
  createWoodPlankTexture,
  createDiegeticSignTexture,
} from './setirTextures.js';
import {
  createSetirCharacterRig,
  createHorseRig,
} from './setirRig.js';
import {
  createStylizedCar3D,
  createDiegeticSignpost3D,
  createCompoundTree3D,
  createColonialBuilding3D,
  createIndoRuko3D,
  createCloudPuff3D,
} from './setirProps.js';

function clamp01(x) { return Math.max(0, Math.min(1, x)); }
function smoothstep(a, b, x) { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); }
function lerp(a, b, t) { return a + (b - a) * t; }

/**
 * Union Jack CanvasTexture for the miniature British colonial guardpost flag (Babak 5 Beat 2).
 */
function createUnionJackTexture() {
  const c = document.createElement('canvas');
  c.width = 320;
  c.height = 192;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#1e3a8a';
  ctx.fillRect(0, 0, 320, 192);
  // White diagonals
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 28;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(320, 192); ctx.moveTo(320, 0); ctx.lineTo(0, 192); ctx.stroke();
  // Red diagonals
  ctx.strokeStyle = '#dc2626';
  ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(320, 192); ctx.moveTo(320, 0); ctx.lineTo(0, 192); ctx.stroke();
  // White cross
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(130, 0, 60, 192);
  ctx.fillRect(0, 66, 320, 60);
  // Red cross
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(142, 0, 36, 192);
  ctx.fillRect(0, 78, 320, 36);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Compound Colonial Dutch Horse-Drawn Carriage (5+ sub-parts, wheels at y = 0.016!).
 */
function createColonialCarriage3D() {
  const g = new THREE.Group();
  const bodyMat = createToonMaterial(0x1e3a5f, { roughness: 0.72, outlineThickness: 0.0028 });
  const trimMat = createMetallicMaterial(0xe5b84b, { outlineThickness: 0.0020 });
  const woodMat = createToonMaterial(0x5c361a, { outlineThickness: 0.0024 });
  const roofMat = createToonMaterial(0x1f2937, { outlineThickness: 0.0026 });

  const wr = 0.34;
  const wy = wr + 0.016;

  const cabin = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.76, 1.24), bodyMat);
  cabin.position.set(0, wy + 0.46, 0);
  cabin.castShadow = true;
  g.add(cabin);

  const roof = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.12, 1.32), roofMat);
  roof.position.set(0, wy + 0.88, 0);
  roof.castShadow = true;
  g.add(roof);

  // Brass windows
  [-0.47, 0.47].forEach((sx) => {
    const win = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.32, 0.56), createToonMaterial(0xfef08a, { emissive: 0xfde047, emissiveIntensity: 0.35, outline: false }));
    win.position.set(sx, wy + 0.54, 0);
    g.add(win);
  });

  // Front driver box seat + shafts
  const seatBox = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.28, 0.38), woodMat);
  seatBox.position.set(0, wy + 0.42, 0.78);
  g.add(seatBox);

  [-0.36, 0.36].forEach((sx) => {
    const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 1.25), woodMat);
    shaft.position.set(sx, wy + 0.22, 1.32);
    g.add(shaft);
  });

  // 4 Spoked wheels
  const wheels = [];
  [[-0.54, 0.50, wr * 0.84], [0.54, 0.50, wr * 0.84], [-0.54, -0.48, wr], [0.54, -0.48, wr]].forEach(([wx, wz, r]) => {
    const wg = new THREE.Group();
    wg.position.set(wx, r + 0.016, wz);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(r - 0.02, 0.03, 8, 20), woodMat);
    rim.rotation.y = Math.PI / 2;
    rim.castShadow = true;
    wg.add(rim);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.12, 10), trimMat);
    hub.rotation.z = Math.PI / 2;
    wg.add(hub);
    for (let i = 0; i < 6; i++) {
      const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, (r - 0.04) * 2, 6), woodMat);
      sp.rotation.x = (i / 6) * Math.PI * 2;
      wg.add(sp);
    }
    g.add(wg);
    wheels.push(wg);
  });

  return { root: g, spinWheels: (a) => wheels.forEach((w) => { w.rotation.x = a; }) };
}

/**
 * BABAK 5 (55.66s - 75.94s) — Nusantara Kolonial ke Indonesia Modern: Tetap di Jalur Kiri
 *
 * Connected Dual-Era Diorama along X:
 * - Left Era (x = -3.4, t = 55.66s - 72.10s): Colonial Nusantara cobblestone boulevard,
 *   white Dutch colonial architecture with green shutters, tropical palms, horse carriage on LEFT lane,
 *   sign "NUSANTARA: KIRI", plus popping British Union Jack guardpost ("INGGRIS: KIRI") at t = 69.2s!
 * - Right Era (x = +3.6, t = 72.10s - 75.94s): Smooth pan to Modern Indonesian Toll Highway,
 *   mini "GERBANG TOL" arch, modern cars & angkot cruising LEFT lane, plus stacked 3D budget crates,
 *   gold coin stacks & traffic cones beside sign "BIAYA UBAH MAHAL" in y = 18%-34%!
 */
export function createSetirAct5Scene() {
  const group = new THREE.Group();
  group.name = 'setir_act5_nusantara_to_modern';

  // 1. Base Tropical Meadow Ground
  const grassMat = createToonMaterial(0xffffff, {
    map: createGrassTexture('#579642', 8, 8),
    roughness: 0.92,
    outlineThickness: 0.0001,
  });
  const baseGround = new THREE.Mesh(new THREE.BoxGeometry(36, 0.40, 34), grassMat);
  baseGround.position.set(0, -0.22, -4);
  baseGround.receiveShadow = true;
  baseGround.userData.noOutline = true;
  group.add(baseGround);

  // =========================================================================
  // SECTION 5A: COLONIAL NUSANTARA (Centered at x = -3.4)
  // =========================================================================
  const cobbleRoad = new THREE.Mesh(
    new THREE.BoxGeometry(2.8, 0.10, 24),
    createToonMaterial(0xffffff, { map: createCobblestoneTexture(1.5, 8), roughness: 0.88, outlineThickness: 0.0001 })
  );
  cobbleRoad.position.set(-3.4, -0.05, -2.5);
  cobbleRoad.receiveShadow = true;
  cobbleRoad.userData.noOutline = true;
  group.add(cobbleRoad);

  // Colonial white buildings with green shutters lining left side (x = -6.0)
  const colBldg1 = createColonialBuilding3D({ width: 2.4, height: 2.8, depth: 1.6 });
  colBldg1.position.set(-6.0, 0.0, -4.4);
  colBldg1.rotation.y = Math.PI / 2;
  group.add(colBldg1);

  const colBldg2 = createColonialBuilding3D({ width: 2.3, height: 2.6, depth: 1.6 });
  colBldg2.position.set(-6.0, 0.0, -1.2);
  colBldg2.rotation.y = Math.PI / 2;
  group.add(colBldg2);

  // Tropical palms & lush trees on colonial avenue
  [
    [-5.05, -5.8, 'palm', 1.05],
    [-5.05, 0.6, 'palm', 0.95],
    [-1.55, -5.2, 'oak', 1.05],
  ].forEach(([tx, tz, kind, sc]) => {
    const tr = createCompoundTree3D(kind, sc);
    tr.position.set(tx, 0.0, tz);
    group.add(tr);
  });

  // Diegetic Wooden Signpost: "NUSANTARA: KIRI" planted on dry grassy verge!
  const signNusantara = createDiegeticSignpost3D('NUSANTARA: KIRI', {
    subtitle: 'ATURAN BELANDA LAMA',
    bgColor: '#6f4524',
    borderColor: '#fde68a',
    textColor: '#fffbeb',
    subColor: '#fde047',
    woodStyle: true,
    poleHeight: 2.30,
    boardW: 1.48,
    boardH: 0.56,
  });
  signNusantara.position.set(-2.12, 0.0, -3.75);
  signNusantara.rotation.y = -0.14;
  group.add(signNusantara);

  // Dutch Colonial Horse Carriage driving cleanly on the LEFT lane (x = -4.02, heading -Z!)
  const carriageRig = new THREE.Group();
  carriageRig.position.set(-4.02, 0.0, 1.2);
  carriageRig.rotation.y = Math.PI; // Facing -Z -> LEFT lane is x = -4.02!
  group.add(carriageRig);

  const carriage = createColonialCarriage3D();
  carriage.root.position.set(0, 0, -0.95);
  carriageRig.add(carriage.root);

  const carriageShadow = createSoftContactShadow(0.68, 0.95, 0.42);
  carriageShadow.position.set(0, 0.014, -0.95);
  carriageRig.add(carriageShadow);

  const carriageHorse = createHorseRig({ coatColor: 0x8a5430, maneColor: 0x221208, hasSaddle: false });
  carriageHorse.root.position.set(0, 0, 1.05);
  carriageRig.add(carriageHorse.root);

  const chShadow = createSoftContactShadow(0.42, 0.72, 0.40);
  chShadow.position.set(0, 0.014, 1.05);
  carriageRig.add(chShadow);

  const carriageDriver = createSetirCharacterRig({ archetype: 'coachman', pantsColor: 0x1e293b });
  carriageDriver.root.position.set(0, 0.65, -0.18);
  carriageRig.add(carriageDriver.root);

  // British Colonial Guardpost + Hoisting Union Jack Flag + "INGGRIS: KIRI" sign (pops at t = 69.2s!)
  const britishPost = new THREE.Group();
  britishPost.position.set(-1.95, 0.0, -1.65);
  group.add(britishPost);

  const guardBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.60, 1.02, 0.60),
    createToonMaterial(0x991b1b, { roughness: 0.80, outlineThickness: 0.0026 })
  );
  guardBox.position.y = 0.52;
  guardBox.castShadow = true;
  britishPost.add(guardBox);
  const guardRoof = new THREE.Mesh(
    new THREE.ConeGeometry(0.52, 0.36, 4),
    createToonMaterial(0x1e293b, { outlineThickness: 0.0024 })
  );
  guardRoof.rotation.y = Math.PI / 4;
  guardRoof.position.y = 1.20;
  britishPost.add(guardRoof);

  const flagPole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.028, 0.036, 2.35, 10),
    createMetallicMaterial(0xdbe4ef, { outlineThickness: 0.0020 })
  );
  flagPole.position.set(-0.34, 1.18, 0);
  britishPost.add(flagPole);

  const unionJackMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.76, 0.46, 0.024),
    createToonMaterial(0xffffff, { map: createUnionJackTexture(), roughness: 0.76, outlineThickness: 0.0020 })
  );
  unionJackMesh.position.set(-0.74, 2.08, 0);
  unionJackMesh.castShadow = true;
  britishPost.add(unionJackMesh);

  // Diegetic plaque "INGGRIS: KIRI" mounted cleanly above guardbox (100% unclipped inside frame!)
  const britPlaqueBack = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.40, 0.05), createToonMaterial(0x1e3a8a, { outlineThickness: 0.0024 }));
  britPlaqueBack.position.set(-0.18, 1.56, 0.22);
  britishPost.add(britPlaqueBack);
  const britPlaqueFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.98, 0.34),
    createToonMaterial(0xffffff, {
      map: createDiegeticSignTexture('INGGRIS: KIRI', {
        subtitle: 'PRO JALUR KIRI',
        bgColor: '#1e3a8a',
        borderColor: '#ffffff',
        textColor: '#ffffff',
        subColor: '#fde047',
      }),
      roughness: 0.72,
      outline: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  britPlaqueFace.position.set(-0.18, 1.56, 0.262); // Strict +0.017 offset!
  britishPost.add(britPlaqueFace);
  britishPost.scale.setScalar(0.001);

  // =========================================================================
  // SECTION 5B: MODERN INDONESIA HIGHWAY & BUDGET COST (Centered at x = +3.6)
  // =========================================================================
  const modernRoad = new THREE.Mesh(
    new THREE.BoxGeometry(2.8, 0.10, 24),
    createToonMaterial(0xffffff, { map: createAsphaltTexture(1.5, 8), roughness: 0.88, outlineThickness: 0.0001 })
  );
  modernRoad.position.set(3.6, -0.05, -2.5);
  modernRoad.receiveShadow = true;
  modernRoad.userData.noOutline = true;
  group.add(modernRoad);

  const whiteMarkMat = createToonMaterial(0xf8fafc, {
    roughness: 0.80,
    outline: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  for (let z = -11; z <= 6; z += 1.6) {
    const dash = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.86), whiteMarkMat);
    dash.rotation.x = -Math.PI / 2;
    dash.position.set(3.6, 0.008, z);
    group.add(dash);
  }

  // Concrete Modern Sidewalks flanking modern highway (top y = 0.140)
  const swMat = createToonMaterial(0xffffff, { map: createSidewalkTexture(2, 8), roughness: 0.86, outlineThickness: 0.0018 });
  const modWalkL = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.14, 24), swMat);
  modWalkL.position.set(1.1, 0.07, -2.5);
  modWalkL.receiveShadow = true;
  const modWalkR = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.14, 24), swMat);
  modWalkR.position.set(6.8, 0.07, -2.5);
  modWalkR.receiveShadow = true;
  group.add(modWalkL, modWalkR);

  // Miniature Modern Indonesian Toll Gate Arch ("GERBANG TOL") straddling modern road in background!
  const tollGroup = new THREE.Group();
  tollGroup.position.set(3.6, 0.0, -4.6);
  const tollPillarMat = createToonMaterial(0xe2e8f0, { outlineThickness: 0.0026 });
  const tollRoofMat = createToonMaterial(0x0284c7, { outlineThickness: 0.0028 });
  [-1.55, 1.55].forEach((px) => {
    const pil = new THREE.Mesh(new THREE.BoxGeometry(0.28, 2.05, 0.36), tollPillarMat);
    pil.position.set(px, 1.025, 0);
    pil.castShadow = true;
    tollGroup.add(pil);
  });
  const tollBeam = new THREE.Mesh(new THREE.BoxGeometry(3.65, 0.56, 0.62), tollRoofMat);
  tollBeam.position.set(0, 2.24, 0);
  tollBeam.castShadow = true;
  tollGroup.add(tollBeam);
  const tollLabel = new THREE.Mesh(
    new THREE.PlaneGeometry(2.4, 0.42),
    createToonMaterial(0xffffff, {
      map: createDiegeticSignTexture('GERBANG TOL', { bgColor: '#0369a1', borderColor: '#ffffff', textColor: '#ffffff' }),
      outline: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  tollLabel.position.set(0, 2.24, 0.326);
  tollGroup.add(tollLabel);
  group.add(tollGroup);

  // Modern Indonesian Ruko & Palm Trees on right sidewalk
  const modRuko = createIndoRuko3D({ width: 2.0, height: 2.8, depth: 1.6, wallHex: '#f5ead6' });
  modRuko.position.set(6.4, 0.14, -2.4);
  modRuko.rotation.y = -Math.PI / 2;
  group.add(modRuko);
  const modPalm = createCompoundTree3D('palm', 0.96);
  modPalm.position.set(5.45, 0.14, -0.3);
  group.add(modPalm);

  // Stacked 3D Budget Crates + Gold Coin Stacks + Traffic Cones + Sign "BIAYA UBAH MAHAL" on sidewalk!
  const budgetGroup = new THREE.Group();
  budgetGroup.position.set(1.55, 0.14, -1.65);
  group.add(budgetGroup);

  const crateMat = createToonMaterial(0xffffff, { map: createWoodPlankTexture('#a1622e'), outlineThickness: 0.0026 });
  const crate1 = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.52, 0.62), crateMat);
  crate1.position.set(0, 0.26, 0);
  crate1.castShadow = true;
  budgetGroup.add(crate1);

  const goldCoinMat = createMetallicMaterial(0xfacc15, { roughness: 0.22, metalness: 0.88, outlineThickness: 0.0020 });
  [
    [-0.18, 0.12, 0.28],
    [0.02, -0.08, 0.38],
    [0.20, 0.08, 0.22],
  ].forEach(([cx, cz, ch]) => {
    const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, ch, 14), goldCoinMat);
    stack.position.set(cx, 0.52 + ch * 0.5, cz);
    stack.castShadow = true;
    budgetGroup.add(stack);
  });

  // Orange traffic cone next to budget crate
  const coneMat = createToonMaterial(0xf97316, { outlineThickness: 0.0022 });
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.42, 12), coneMat);
  cone.position.set(0.42, 0.21, 0.35);
  cone.castShadow = true;
  budgetGroup.add(cone);

  const signCost = createDiegeticSignpost3D('BIAYA UBAH', {
    subtitle: 'SANGAT MAHAL!',
    bgColor: '#eab308',
    borderColor: '#18181b',
    textColor: '#18181b',
    subColor: '#b91c1c',
    poleHeight: 2.30,
    boardW: 1.44,
    boardH: 0.56,
  });
  signCost.position.set(2.05, 0.14, -2.75);
  signCost.rotation.y = 0.18;
  group.add(signCost);

  // Modern Indonesian Cars cruising cleanly on LEFT lane!
  const modCar1 = createStylizedCar3D({ bodyColor: 0x0ea5e9, roofColor: 0x0284c7, isAngkot: true });
  modCar1.root.position.set(2.95, 0.0, 0.8);
  modCar1.root.rotation.y = Math.PI; // Left lane going away (-Z)
  group.add(modCar1.root);
  const mc1Sh = createSoftContactShadow(0.60, 1.0, 0.42);
  mc1Sh.position.set(2.95, 0.014, 0.8);
  group.add(mc1Sh);

  const modCar2 = createStylizedCar3D({ bodyColor: 0xef4444, roofColor: 0xf8fafc });
  modCar2.root.position.set(4.25, 0.0, -3.4);
  modCar2.root.rotation.y = 0; // Oncoming left lane (+Z)
  group.add(modCar2.root);
  const mc2Sh = createSoftContactShadow(0.60, 1.0, 0.42);
  mc2Sh.position.set(4.25, 0.014, -3.4);
  group.add(mc2Sh);

  // Distant hills & 3D clouds
  [
    [-7.5, -14.5, 6.4, 2.8, 0x4b8740],
    [0.5, -15.0, 7.2, 3.0, 0x5d9d4e],
    [8.2, -14.2, 6.2, 2.7, 0x4b8740],
  ].forEach(([hx, hz, rx, ry, col]) => {
    const h = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), createToonMaterial(col, { outlineThickness: 0.0020 }));
    h.scale.set(rx, ry, 4.0);
    h.position.set(hx, -0.35, hz);
    group.add(h);
  });

  const clouds = [];
  [
    [-5.0, 4.0, -11.0, 1.2],
    [-0.5, 4.3, -11.8, 1.3],
    [4.4, 4.0, -11.2, 1.25],
  ].forEach(([cx, cy, cz, sc]) => {
    const cl = createCloudPuff3D(sc);
    cl.position.set(cx, cy, cz);
    group.add(cl);
    clouds.push({ mesh: cl, baseX: cx });
  });

  function update(t, camera, lights, whipBlurNode) {
    const toModern = smoothstep(71.85, 73.15, t);
    lights.setMood(toModern < 0.5 ? 'beachDay' : 'officeGoldenHour');

    clouds.forEach((c, idx) => {
      c.mesh.position.x = c.baseX + Math.sin(t * 0.24 + idx) * 0.35;
    });

    // Animate Colonial Horse Carriage smoothly along LEFT lane of Nusantara street (framed clearly at t=60s!)
    const localT = t - 55.66;
    let cZ = 1.6 - (localT * 0.42) % 9.5;
    if (cZ < -6.2) cZ += 9.5;
    carriageRig.position.z = cZ;
    carriage.spinWheels(localT * 2.2);
    carriageHorse.updateGait(t, 0.82, 0.0);
    carriageDriver.setExpression('neutral');
    carriageDriver.updatePose(t, {
      baseY: 0.25,
      idleAmp: 0.4,
      rightArmX: -0.78,
      leftArmX: -0.78,
      rightHipX: -1.25,
      rightKneeX: 1.25,
      leftHipX: -1.25,
      leftKneeX: 1.25,
    });

    // Pop in British Guardpost + Hoist Union Jack at t = 69.1s ("apalagi Inggris yang pro jalur kiri...")
    const britPop = smoothstep(69.05, 69.55, t);
    britishPost.scale.setScalar(britPop > 0.001 ? britPop : 0.001);
    unionJackMesh.position.y = lerp(1.35, 2.12, smoothstep(69.25, 70.10, t));
    unionJackMesh.rotation.y = Math.sin(t * 4.5) * 0.14;

    // Animate Modern Indonesian cars looping smoothly along LEFT lane!
    let mZ1 = 3.2 - ((localT * 1.15) % 13.0);
    if (mZ1 < -7.5) mZ1 += 13.0;
    modCar1.root.position.z = mZ1;
    mc1Sh.position.z = mZ1;
    modCar1.spinWheels(t * 5.2);

    let mZ2 = -6.5 + ((localT * 1.05) % 13.0);
    if (mZ2 > 5.5) mZ2 -= 13.0;
    modCar2.root.position.z = mZ2;
    mc2Sh.position.z = mZ2;
    modCar2.spinWheels(t * 4.8);

    // Camera Choreography (generous 9:16 margins so ALL colonial, British & modern signs read 100% unclipped!):
    const britFocus = smoothstep(68.8, 70.0, t) * (1.0 - toModern);

    let camX = lerp(-1.25, 1.75, toModern) + britFocus * 0.22;
    let camY = lerp(2.48, 2.52, toModern);
    let camZ = lerp(5.35, 5.45, toModern) - britFocus * 0.25;

    let lookX = lerp(-2.95, 3.05, toModern) + britFocus * 0.28;
    let lookY = lerp(1.22, 1.24, toModern);
    let lookZ = lerp(-2.35, -2.35, toModern);

    // Whip-pan IN from Babak 4 (55.66s -> 55.86s)
    const whipIn = 1.0 - smoothstep(55.66, 55.86, t);
    if (whipIn > 0.001) {
      camX -= whipIn * 4.6;
      lookX -= whipIn * 7.0;
      const blurPx = Math.sin(whipIn * Math.PI) * 26.0;
      if (whipBlurNode) whipBlurNode.setAttribute('stdDeviation', `${blurPx.toFixed(1)} 0`);
    }

    // Whip-pan OUT to Babak 6 (75.74s -> 75.94s)
    const whipOut = smoothstep(75.74, 75.94, t);
    if (whipOut > 0.001) {
      camX += whipOut * 4.8;
      lookX += whipOut * 7.6;
      const blurPx = Math.sin(whipOut * Math.PI) * 28.0;
      if (whipBlurNode) whipBlurNode.setAttribute('stdDeviation', `${blurPx.toFixed(1)} 0`);
    }

    camera.position.set(camX, camY, camZ);
    camera.lookAt(lookX, lookY, lookZ);
  }

  return { group, update };
}
