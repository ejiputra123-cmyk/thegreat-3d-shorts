import * as THREE from 'three';
import {
  createToonMaterial,
  createMetallicMaterial,
  createGlossyLiquidMaterial,
  createFlatMaterial,
  createLightHaloSprite,
} from '../toonMaterials.js';
import {
  createBrickFacadeTexture,
  createPlasterTexture,
  createWoodPlankTexture,
  createDiegeticSignTexture,
  createWorldGlobeTexture,
} from './setirTextures.js';

/**
 * Compound Stylized Car (12+ sub-parts):
 * - Wheel tire bottoms sit strictly at local y = 0.016 (monotonic road stack §9!).
 * - Faces +Z cleanly!
 * - Optional open cabin / right-hand steering wheel for Babak 6 driver!
 */
export function createStylizedCar3D(options = {}) {
  const {
    bodyColor = 0xe63946,
    roofColor = null,
    isAngkot = false,
    openTop = false,
    rightHandDrive = false,
  } = options;

  const root = new THREE.Group();
  root.name = 'stylized_car';

  const bodyMat = createToonMaterial(bodyColor, { roughness: 0.56, outlineThickness: 0.0032 });
  const roofMat = createToonMaterial(roofColor ?? bodyColor, { roughness: 0.60, outlineThickness: 0.0030 });
  const glassMat = createGlossyLiquidMaterial(0x7dd3fc, {
    roughness: 0.14,
    clearcoat: 1.0,
    opacity: openTop ? 0.45 : 0.85,
    transparent: true,
    outlineThickness: 0.0020,
  });
  const bumperMat = createMetallicMaterial(0xdbe4ef, { roughness: 0.30, outlineThickness: 0.0024 });
  const tireMat = createToonMaterial(0x1f242d, { roughness: 0.90, outlineThickness: 0.0028 });
  const rimMat = createMetallicMaterial(0xe2e8f0, { roughness: 0.25, outlineThickness: 0.0020 });
  const headMat = createToonMaterial(0xfef08a, { emissive: 0xfde047, emissiveIntensity: 0.75, outlineThickness: 0.0020 });
  const tailMat = createToonMaterial(0xef4444, { emissive: 0xdc2626, emissiveIntensity: 0.55, outlineThickness: 0.0020 });
  const darkMat = createToonMaterial(0x1e293b, { outlineThickness: 0.0022 });

  const wheelR = 0.21;
  const wheelY = wheelR + 0.016; // Tire bottom === 0.016!

  // Chassis + Lower Body
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.36, 1.92), bodyMat);
  chassis.position.set(0, wheelY + 0.19, 0);
  chassis.castShadow = true;
  chassis.receiveShadow = true;
  root.add(chassis);

  // Angkot / City Car Stripe Accent
  if (isAngkot) {
    const stripeMat = createToonMaterial(0xfacc15, { outline: false });
    const stripeL = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.11, 1.88), stripeMat);
    stripeL.position.set(0.485, wheelY + 0.19, 0);
    const stripeR = stripeL.clone();
    stripeR.position.x = -0.485;
    root.add(stripeL, stripeR);
  }

  // Front Hood Slope
  const hood = new THREE.Mesh(new THREE.BoxGeometry(0.90, 0.10, 0.54), bodyMat);
  hood.position.set(0, wheelY + 0.39, 0.62);
  hood.rotation.x = 0.12;
  hood.castShadow = true;
  root.add(hood);

  // Cabin Greenhouse
  const cabinZ = isAngkot ? -0.02 : -0.10;
  const cabinLen = isAngkot ? 1.44 : 1.02;
  if (openTop) {
    // Open-top convertible/cutaway cabin for Babak 6 driver visibility!
    const cabinFloor = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.06, 1.05), darkMat);
    cabinFloor.position.set(0, wheelY + 0.14, -0.08);
    root.add(cabinFloor);

    // Windshield frame + angled glass
    const wsFrame = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.34, 0.04), darkMat);
    wsFrame.position.set(0, wheelY + 0.50, 0.38);
    wsFrame.rotation.x = -0.34;
    root.add(wsFrame);
    const wsGlass = new THREE.Mesh(new THREE.BoxGeometry(0.80, 0.27, 0.05), glassMat);
    wsGlass.position.set(0, wheelY + 0.50, 0.38);
    wsGlass.rotation.x = -0.34;
    root.add(wsGlass);

    // Dashboard + Steering Wheel on RIGHT side (-X when car faces +Z!)
    const dash = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.18, 0.24), darkMat);
    dash.position.set(0, wheelY + 0.36, 0.34);
    root.add(dash);

    const steerX = rightHandDrive ? -0.22 : 0.22;
    const steerGroup = new THREE.Group();
    steerGroup.position.set(steerX, wheelY + 0.48, 0.20);
    steerGroup.rotation.x = 0.42;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.18, 10), darkMat);
    col.rotation.x = Math.PI / 2;
    col.position.z = 0.08;
    steerGroup.add(col);
    const wheelRing = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.018, 10, 20), darkMat);
    steerGroup.add(wheelRing);
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.022, 0.018), rimMat);
    steerGroup.add(spoke);
    root.add(steerGroup);

    // Two sculpted front seats
    [-0.22, 0.22].forEach((sx) => {
      const seatBase = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.10, 0.34), createToonMaterial(0x475569, { outlineThickness: 0.0020 }));
      seatBase.position.set(sx, wheelY + 0.22, -0.14);
      root.add(seatBase);
      const seatBack = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.38, 0.09), createToonMaterial(0x475569, { outlineThickness: 0.0020 }));
      seatBack.position.set(sx, wheelY + 0.42, -0.30);
      seatBack.rotation.x = -0.12;
      root.add(seatBack);
    });
  } else {
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.40, cabinLen), roofMat);
    cabin.position.set(0, wheelY + 0.54, cabinZ);
    cabin.castShadow = true;
    root.add(cabin);

    // Front & rear windshields (offset cleanly +0.015 along Z normal!)
    const fWin = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.28, 0.04), glassMat);
    fWin.position.set(0, wheelY + 0.54, cabinZ + cabinLen * 0.5 + 0.005);
    root.add(fWin);

    const rWin = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.26, 0.04), glassMat);
    rWin.position.set(0, wheelY + 0.54, cabinZ - cabinLen * 0.5 - 0.005);
    root.add(rWin);

    // Side windows
    [-1, 1].forEach((sx) => {
      const sWin = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.26, cabinLen * 0.80), glassMat);
      sWin.position.set(sx * 0.435, wheelY + 0.54, cabinZ);
      root.add(sWin);
    });
  }

  // Front & Rear Metallic Bumpers + Grille
  const fBump = new THREE.Mesh(new THREE.BoxGeometry(1.00, 0.11, 0.11), bumperMat);
  fBump.position.set(0, wheelY + 0.07, 0.97);
  const rBump = fBump.clone();
  rBump.position.z = -0.97;
  root.add(fBump, rBump);

  const grille = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.14, 0.04), darkMat);
  grille.position.set(0, wheelY + 0.21, 0.965);
  root.add(grille);

  // Headlights & Taillights
  [-0.33, 0.33].forEach((lx) => {
    const hl = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.05, 14), headMat);
    hl.rotation.x = Math.PI / 2;
    hl.position.set(lx, wheelY + 0.23, 0.96);
    root.add(hl);

    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.10, 0.05), tailMat);
    tl.position.set(lx, wheelY + 0.24, -0.96);
    root.add(tl);
  });

  // Side mirrors
  [-1, 1].forEach((sx) => {
    const mir = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.07, 0.06), bodyMat);
    mir.position.set(sx * 0.52, wheelY + 0.42, 0.30);
    root.add(mir);
  });

  // 4 Compound Wheels (Tire + Metallic Rim + Hubcap)
  const wheels = [];
  [
    [-0.47, 0.58],
    [0.47, 0.58],
    [-0.47, -0.58],
    [0.47, -0.58],
  ].forEach(([wx, wz]) => {
    const wg = new THREE.Group();
    wg.position.set(wx, wheelY, wz);
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(wheelR, wheelR, 0.16, 20), tireMat);
    tire.rotation.z = Math.PI / 2;
    tire.castShadow = true;
    wg.add(tire);

    const rim = new THREE.Mesh(new THREE.CylinderGeometry(wheelR * 0.58, wheelR * 0.58, 0.175, 16), rimMat);
    rim.rotation.z = Math.PI / 2;
    wg.add(rim);

    const lug = new THREE.Mesh(new THREE.BoxGeometry(0.185, 0.04, 0.16), darkMat);
    wg.add(lug);

    root.add(wg);
    wheels.push(wg);
  });

  function spinWheels(angle) {
    wheels.forEach((w) => { w.rotation.x = angle; });
  }

  return { root, wheels, spinWheels, seatTopY: wheelY + 0.27 };
}

/**
 * Compound Diegetic 3D Signpost planted in stone/concrete plinth (NEVER on bare asphalt!).
 * Decal sits strictly +0.016 along Z normal with polygonOffset + depthWrite: false!
 */
export function createDiegeticSignpost3D(title, options = {}) {
  const {
    subtitle = '',
    bgColor = '#1e5aa8',
    borderColor = '#ffffff',
    textColor = '#ffffff',
    subColor = '#fde047',
    woodStyle = false,
    poleHeight = 1.65,
    boardW = 1.26,
    boardH = 0.52,
    doublePost = false,
  } = options;

  const g = new THREE.Group();
  const poleMat = woodStyle
    ? createToonMaterial(0x7c4d28, { map: createWoodPlankTexture('#7c4d28'), outlineThickness: 0.0028 })
    : createMetallicMaterial(0x94a3b8, { roughness: 0.35, outlineThickness: 0.0026 });
  const baseMat = createToonMaterial(0x64748b, { roughness: 0.88, outlineThickness: 0.0024 });
  const frameMat = woodStyle
    ? createToonMaterial(0x5c361a, { outlineThickness: 0.0028 })
    : createToonMaterial(0x1e293b, { outlineThickness: 0.0028 });

  const postXs = doublePost ? [-boardW * 0.34, boardW * 0.34] : [0];
  postXs.forEach((px) => {
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.12, 12), baseMat);
    plinth.position.set(px, 0.06, 0);
    plinth.castShadow = true;
    g.add(plinth);

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.048, poleHeight, 12), poleMat);
    pole.position.set(px, poleHeight * 0.5 + 0.06, 0);
    pole.castShadow = true;
    g.add(pole);

    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), frameMat);
    cap.position.set(px, poleHeight + 0.07, 0);
    g.add(cap);
  });

  const boardY = poleHeight - boardH * 0.28;
  const backing = new THREE.Mesh(new THREE.BoxGeometry(boardW, boardH, 0.065), frameMat);
  backing.position.set(0, boardY, 0.03);
  backing.castShadow = true;
  backing.receiveShadow = true;
  g.add(backing);

  // Decal strictly offset +0.016 from backing front face (+0.0325 + 0.016 = +0.0485 -> z = 0.079)!
  const signTex = createDiegeticSignTexture(title, {
    subtitle,
    bgColor,
    borderColor,
    textColor,
    subColor,
    woodStyle,
  });
  const decalMat = createToonMaterial(0xffffff, {
    map: signTex,
    roughness: 0.72,
    outline: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const frontPlate = new THREE.Mesh(new THREE.PlaneGeometry(boardW - 0.04, boardH - 0.04), decalMat);
  frontPlate.position.set(0, boardY, 0.079);
  g.add(frontPlate);

  return g;
}

/**
 * Compound Stylized 3D Trees ('oak' | 'pine' | 'palm') — 6+ distinct sub-parts + base grass tufts!
 */
export function createCompoundTree3D(kind = 'oak', scale = 1.0) {
  const g = new THREE.Group();
  const trunkMat = createToonMaterial(0x7c4f2b, {
    map: createWoodPlankTexture('#7c4f2b'),
    outlineThickness: 0.0030,
  });
  const grassMat = createToonMaterial(0x4d8c3a, { outlineThickness: 0.0020 });

  if (kind === 'palm') {
    // Segmented curving tropical palm trunk + 7 arched palm fronds + coconuts!
    for (let i = 0; i < 5; i++) {
      const seg = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11 - i * 0.012, 0.135 - i * 0.012, 0.44, 10),
        trunkMat
      );
      seg.position.set(Math.sin(i * 0.25) * 0.08, 0.22 + i * 0.40, i * 0.03);
      seg.rotation.z = -0.06 + i * 0.025;
      seg.castShadow = true;
      g.add(seg);
    }
    const frondMat = createToonMaterial(0x3a9a44, { outlineThickness: 0.0024 });
    const crownY = 2.18;
    const crownX = Math.sin(1.0) * 0.08;
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      const fg = new THREE.Group();
      fg.position.set(crownX, crownY, 0.12);
      fg.rotation.y = a;
      const frond = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), frondMat);
      frond.scale.set(0.65, 0.22, 2.65);
      frond.position.set(0, 0.02, 0.56);
      frond.rotation.x = 0.34;
      frond.castShadow = true;
      fg.add(frond);
      g.add(fg);
    }
    const cocoMat = createToonMaterial(0x5c3a1a, { outlineThickness: 0.0018 });
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      const coco = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), cocoMat);
      coco.position.set(crownX + Math.cos(a) * 0.12, crownY - 0.10, 0.12 + Math.sin(a) * 0.12);
      g.add(coco);
    }
  } else if (kind === 'pine') {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.16, 0.72, 10), trunkMat);
    trunk.position.y = 0.36;
    trunk.castShadow = true;
    g.add(trunk);

    const colors = [0x2d6a3e, 0x357c48, 0x3f8f53];
    for (let i = 0; i < 4; i++) {
      const cone = new THREE.Mesh(
        new THREE.ConeGeometry(0.76 - i * 0.15, 0.78 - i * 0.08, 12),
        createToonMaterial(colors[i % colors.length], { outlineThickness: 0.0028 })
      );
      cone.position.y = 0.88 + i * 0.44;
      cone.castShadow = true;
      g.add(cone);
    }
  } else {
    // Stylized Oak / Street Tree: tapered trunk + branch + 5 overlapping foliage puffs!
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.17, 0.96, 12), trunkMat);
    trunk.position.y = 0.48;
    trunk.castShadow = true;
    g.add(trunk);

    const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.08, 0.42, 8), trunkMat);
    branch.position.set(0.16, 0.86, 0.04);
    branch.rotation.z = -0.62;
    g.add(branch);

    const puffs = [
      [0.0, 1.46, 0.0, 0.56, 0x4ca64c],
      [-0.38, 1.24, 0.16, 0.40, 0x3f9142],
      [0.38, 1.26, -0.10, 0.42, 0x58b854],
      [0.08, 1.28, 0.34, 0.36, 0x4aa24a],
      [-0.14, 1.32, -0.32, 0.38, 0x39823c],
    ];
    puffs.forEach(([px, py, pz, r, col]) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 12), createToonMaterial(col, { outlineThickness: 0.0028 }));
      m.position.set(px, py, pz);
      m.castShadow = true;
      g.add(m);
    });
  }

  // Ground grass tufts around trunk base
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.16, 6), grassMat);
    tuft.position.set(Math.cos(a) * 0.22, 0.08, Math.sin(a) * 0.22);
    tuft.rotation.z = -Math.cos(a) * 0.25;
    g.add(tuft);
  }

  g.scale.setScalar(scale);
  return g;
}

/**
 * Compound Stylized American/European Brick Building (8+ sub-parts).
 */
export function createUSBuilding3D(options = {}) {
  const { width = 2.0, height = 3.2, depth = 1.6, brickHex = '#b45a46' } = options;
  const g = new THREE.Group();

  const wallMat = createToonMaterial(0xffffff, {
    map: createBrickFacadeTexture(brickHex, 2, 3),
    roughness: 0.88,
    outlineThickness: 0.0030,
  });
  const trimMat = createToonMaterial(0xdfd5c5, { roughness: 0.82, outlineThickness: 0.0024 });
  const winMat = createToonMaterial(0x7dd3fc, { roughness: 0.35, outlineThickness: 0.0020 });
  const awningMat = createToonMaterial(0x1d4ed8, { outlineThickness: 0.0024 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), wallMat);
  body.position.y = height * 0.5;
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  // Stone cornice roof cap
  const cornice = new THREE.Mesh(new THREE.BoxGeometry(width + 0.14, 0.18, depth + 0.14), trimMat);
  cornice.position.y = height + 0.09;
  cornice.castShadow = true;
  g.add(cornice);

  // Ground floor stone plinth
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(width + 0.06, 0.32, depth + 0.06), trimMat);
  plinth.position.y = 0.16;
  g.add(plinth);

  // Storefront awning on front (+Z)
  const awning = new THREE.Mesh(new THREE.BoxGeometry(width * 0.78, 0.10, 0.42), awningMat);
  awning.position.set(0, 1.15, depth * 0.5 + 0.18);
  awning.rotation.x = 0.24;
  awning.castShadow = true;
  g.add(awning);

  // Framed upper windows
  for (let row = 0; row < 2; row++) {
    for (let col = -1; col <= 1; col += 2) {
      const wx = col * (width * 0.26);
      const wy = 1.78 + row * 0.82;
      const frame = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.52, 0.06), trimMat);
      frame.position.set(wx, wy, depth * 0.5 + 0.02);
      g.add(frame);
      const pane = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.42, 0.03), winMat);
      pane.position.set(wx, wy, depth * 0.5 + 0.048);
      g.add(pane);
    }
  }

  return g;
}

/**
 * Compound Indonesian Ruko / Tropical Warung Shop (Babak 1 & Babak 5/6!).
 */
export function createIndoRuko3D(options = {}) {
  const { width = 1.95, height = 2.75, depth = 1.55, wallHex = '#f5e9d2', roofColor = 0xc8553d } = options;
  const g = new THREE.Group();

  const wallMat = createToonMaterial(0xffffff, {
    map: createPlasterTexture(wallHex, 2, 2),
    roughness: 0.86,
    outlineThickness: 0.0030,
  });
  const roofMat = createToonMaterial(roofColor, { roughness: 0.84, outlineThickness: 0.0030 });
  const shutterMat = createToonMaterial(0x15803d, { outlineThickness: 0.0022 });
  const awningMat = createToonMaterial(0xdc2626, { outlineThickness: 0.0024 });
  const woodMat = createToonMaterial(0x7c4d28, { outlineThickness: 0.0022 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), wallMat);
  body.position.y = height * 0.5;
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  // Classic Indonesian Terracotta Pitched Roof (genteng)
  const roof = new THREE.Mesh(new THREE.ConeGeometry(Math.max(width, depth) * 0.78, 0.78, 4), roofMat);
  roof.rotation.y = Math.PI / 4;
  roof.position.y = height + 0.39;
  roof.castShadow = true;
  g.add(roof);

  // Rolling door / warung front counter + striped canopy
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(width * 0.88, 0.08, 0.48), awningMat);
  canopy.position.set(0, 1.24, depth * 0.5 + 0.22);
  canopy.rotation.x = 0.28;
  canopy.castShadow = true;
  g.add(canopy);

  const door = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.05, 0.06), shutterMat);
  door.position.set(0, 0.56, depth * 0.5 + 0.02);
  g.add(door);

  // Upper wooden shuttered windows
  [-0.45, 0.45].forEach((wx) => {
    const win = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.54, 0.06), woodMat);
    win.position.set(wx, 1.95, depth * 0.5 + 0.02);
    g.add(win);
    const pane = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.42, 0.03), createToonMaterial(0x38bdf8, { outline: false }));
    pane.position.set(wx, 1.95, depth * 0.5 + 0.048);
    g.add(pane);
  });

  return g;
}

/**
 * Compound Yellow US/Euro Traffic Light Pole (Babak 1).
 */
export function createTrafficLight3D() {
  const g = new THREE.Group();
  const poleMat = createMetallicMaterial(0x64748b, { roughness: 0.35, outlineThickness: 0.0026 });
  const housingMat = createToonMaterial(0xeab308, { outlineThickness: 0.0028 });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.14, 12), poleMat);
  base.position.y = 0.07;
  g.add(base);

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 2.35, 12), poleMat);
  pole.position.y = 1.24;
  pole.castShadow = true;
  g.add(pole);

  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.92, 10), poleMat);
  arm.rotation.z = Math.PI / 2;
  arm.position.set(0.44, 2.30, 0);
  g.add(arm);

  const box = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.62, 0.22), housingMat);
  box.position.set(0.76, 2.10, 0);
  box.castShadow = true;
  g.add(box);

  [
    [2.28, 0xef4444, 0.25],
    [2.10, 0xfacc15, 0.25],
    [1.92, 0x22c55e, 1.10],
  ].forEach(([ly, col, em]) => {
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.068, 12, 10),
      createToonMaterial(col, { emissive: col, emissiveIntensity: em, outline: false })
    );
    bulb.position.set(0.76, ly, 0.09);
    g.add(bulb);
  });

  return g;
}

/**
 * Compound Mini 3D World Globe on Stone Pedestal with Brass Meridian Arc (Babak 1).
 */
export function createMiniGlobeStand3D() {
  const g = new THREE.Group();
  const stoneMat = createToonMaterial(0x94a3b8, { roughness: 0.88, outlineThickness: 0.0028 });
  const brassMat = createMetallicMaterial(0xe5b84b, { roughness: 0.26, outlineThickness: 0.0024 });

  const pedBase = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.14, 0.58), stoneMat);
  pedBase.position.y = 0.07;
  pedBase.castShadow = true;
  g.add(pedBase);

  const pedCol = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.58, 0.42), stoneMat);
  pedCol.position.y = 0.42;
  pedCol.castShadow = true;
  g.add(pedCol);

  const pedCap = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.10, 0.54), stoneMat);
  pedCap.position.y = 0.74;
  g.add(pedCap);

  const brassStem = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.075, 0.14, 14), brassMat);
  brassStem.position.y = 0.86;
  g.add(brassStem);

  const arc = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.024, 10, 24, Math.PI * 1.15), brassMat);
  arc.position.set(0, 1.24, 0);
  arc.rotation.z = -Math.PI * 0.55;
  g.add(arc);

  const globeMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.31, 24, 20),
    createToonMaterial(0xffffff, { map: createWorldGlobeTexture(), roughness: 0.65, outlineThickness: 0.0028 })
  );
  globeMesh.position.set(0, 1.24, 0);
  globeMesh.rotation.z = 0.28;
  globeMesh.castShadow = true;
  g.add(globeMesh);

  // Split divider golden ring highlighting world divided in two!
  const splitRing = new THREE.Mesh(new THREE.TorusGeometry(0.325, 0.014, 8, 28), brassMat);
  splitRing.position.set(0, 1.24, 0);
  splitRing.rotation.y = Math.PI * 0.22;
  g.add(splitRing);

  return { root: g, globeMesh };
}

/**
 * Multi-puff 3D stylized cloud (5 overlapping spheres).
 */
export function createCloudPuff3D(scale = 1.0) {
  const g = new THREE.Group();
  const mat = createToonMaterial(0xfffdf8, { roughness: 0.94, outlineThickness: 0.0018 });
  [
    [0, 0, 0, 0.42],
    [-0.36, -0.06, 0.04, 0.32],
    [0.38, -0.08, -0.02, 0.34],
    [-0.14, 0.18, -0.06, 0.28],
    [0.16, 0.14, 0.08, 0.26],
  ].forEach(([x, y, z, r]) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), mat);
    m.position.set(x, y, z);
    g.add(m);
  });
  g.scale.setScalar(scale);
  return g;
}

/**
 * Compound Street Lamp with Practical Warm Glow Halo (Babak 5 & 6).
 */
export function createStreetLamp3D(lit = true) {
  const g = new THREE.Group();
  const ironMat = createMetallicMaterial(0x27303f, { roughness: 0.36, outlineThickness: 0.0024 });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.14, 0.26, 12), ironMat);
  base.position.y = 0.13;
  g.add(base);

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.052, 2.50, 12), ironMat);
  pole.position.y = 1.48;
  pole.castShadow = true;
  g.add(pole);

  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.65, 10), ironMat);
  arm.rotation.z = Math.PI / 2;
  arm.position.set(0.30, 2.66, 0);
  g.add(arm);

  const hood = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.12, 12), ironMat);
  hood.position.set(0.58, 2.68, 0);
  g.add(hood);

  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.09, 12, 10),
    createToonMaterial(lit ? 0xffe49e : 0xcbd5e1, {
      emissive: lit ? 0xffb347 : 0x000000,
      emissiveIntensity: lit ? 1.2 : 0,
      outline: false,
    })
  );
  bulb.position.set(0.58, 2.57, 0);
  g.add(bulb);

  if (lit) {
    const halo = createLightHaloSprite(0xffbe55, 1.35, 0.68);
    halo.position.set(0.58, 2.55, 0);
    g.add(halo);
  }

  return g;
}

/**
 * Compound 18th-Century Conestoga Freight Wagon (Babak 3 — 12+ sub-parts!).
 * Spoked wooden wheel bottoms rest strictly at local y = 0.016!
 * Faces +Z cleanly!
 */
export function createConestogaWagon3D() {
  const g = new THREE.Group();
  const woodMat = createToonMaterial(0xffffff, {
    map: createWoodPlankTexture('#8c5a32', 2, 2),
    roughness: 0.88,
    outlineThickness: 0.0030,
  });
  const darkWoodMat = createToonMaterial(0x5a361b, { roughness: 0.88, outlineThickness: 0.0028 });
  const ironMat = createMetallicMaterial(0x334155, { roughness: 0.42, outlineThickness: 0.0022 });
  const canvasMat = createToonMaterial(0xf2e8d2, { roughness: 0.94, outlineThickness: 0.0028 });

  const wheelR = 0.42;
  const wheelY = wheelR + 0.016; // Wheel bottom === 0.016!

  // Heavy Timber Undercarriage & Axles
  [-0.78, 0.78].forEach((az) => {
    const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.48, 10), darkWoodMat);
    axle.rotation.z = Math.PI / 2;
    axle.position.set(0, wheelY, az);
    g.add(axle);
  });

  // Main Wooden Cargo Bed (flared boat-shaped Conestoga box)
  const bedFloor = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.10, 2.26), darkWoodMat);
  bedFloor.position.set(0, wheelY + 0.18, 0);
  bedFloor.castShadow = true;
  g.add(bedFloor);

  // Side plank walls + front/back boards
  [-0.56, 0.56].forEach((sx) => {
    const side = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.52, 2.26), woodMat);
    side.position.set(sx, wheelY + 0.46, 0);
    side.castShadow = true;
    g.add(side);
  });
  [-1.10, 1.10].forEach((sz) => {
    const end = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.52, 0.08), woodMat);
    end.position.set(0, wheelY + 0.46, sz);
    end.castShadow = true;
    g.add(end);
  });

  // Curved Arched Canvas Canopy Roof + Wooden Bows (Iconic Conestoga silhouette!)
  const canopyGeo = new THREE.CylinderGeometry(0.62, 0.62, 2.24, 18, 1, false, 0, Math.PI);
  const canopy = new THREE.Mesh(canopyGeo, canvasMat);
  canopy.rotation.z = Math.PI / 2;
  canopy.rotation.y = Math.PI / 2;
  canopy.scale.set(1.0, 1.0, 1.02);
  canopy.position.set(0, wheelY + 0.72, 0);
  canopy.castShadow = true;
  g.add(canopy);

  // Canvas hoop ribs
  [-0.96, -0.32, 0.32, 0.96].forEach((rz) => {
    const rib = new THREE.Mesh(new THREE.TorusGeometry(0.635, 0.022, 8, 20, Math.PI), darkWoodMat);
    rib.position.set(0, wheelY + 0.72, rz);
    g.add(rib);
  });

  // Cargo Barrels visible inside front/rear opening
  const barrelMat = createToonMaterial(0x7c4824, { outlineThickness: 0.0022 });
  [-0.24, 0.24].forEach((bx) => {
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.42, 12), barrelMat);
    barrel.position.set(bx, wheelY + 0.46, 0.72);
    g.add(barrel);
  });

  // Front Tongue / Drawbar extending toward horses (+Z)
  const tongue = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.08, 1.65), darkWoodMat);
  tongue.position.set(0, wheelY + 0.16, 1.82);
  g.add(tongue);

  // 4 Compound Spoked Wooden Wheels (Iron Rim + Wood Felloe + Hub + 8 Spokes!)
  const wheels = [];
  function buildSpokedWheel(wx, wz, r) {
    const wg = new THREE.Group();
    wg.position.set(wx, r + 0.016, wz);

    const ironRim = new THREE.Mesh(new THREE.TorusGeometry(r - 0.02, 0.036, 10, 24), ironMat);
    ironRim.rotation.y = Math.PI / 2;
    ironRim.castShadow = true;
    wg.add(ironRim);

    const woodRim = new THREE.Mesh(new THREE.TorusGeometry(r - 0.05, 0.032, 8, 24), darkWoodMat);
    woodRim.rotation.y = Math.PI / 2;
    wg.add(woodRim);

    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.16, 12), darkWoodMat);
    hub.rotation.z = Math.PI / 2;
    wg.add(hub);

    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, (r - 0.06) * 2, 6), darkWoodMat);
      spoke.rotation.x = a;
      wg.add(spoke);
    }

    g.add(wg);
    wheels.push(wg);
  }

  buildSpokedWheel(-0.72, 0.78, wheelR * 0.88);
  buildSpokedWheel(0.72, 0.78, wheelR * 0.88);
  buildSpokedWheel(-0.72, -0.78, wheelR);
  buildSpokedWheel(0.72, -0.78, wheelR);

  function spinWheels(angle) {
    wheels.forEach((w) => { w.rotation.x = angle; });
  }

  return { root: g, wheels, spinWheels };
}

/**
 * Compound Colonial Dutch White Building with Green Louvered Shutters (Babak 5).
 */
export function createColonialBuilding3D(options = {}) {
  const { width = 2.4, height = 2.8, depth = 1.6 } = options;
  const g = new THREE.Group();

  const wallMat = createToonMaterial(0xffffff, {
    map: createPlasterTexture('#f4efe4', 2, 2),
    roughness: 0.86,
    outlineThickness: 0.0030,
  });
  const roofMat = createToonMaterial(0xb44830, { roughness: 0.85, outlineThickness: 0.0030 });
  const shutterMat = createToonMaterial(0x166534, { outlineThickness: 0.0022 });
  const trimMat = createToonMaterial(0xe2d8c5, { outlineThickness: 0.0022 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), wallMat);
  body.position.y = height * 0.5;
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  // Classic colonial hipped terracotta roof
  const roof = new THREE.Mesh(new THREE.ConeGeometry(Math.max(width, depth) * 0.76, 0.86, 4), roofMat);
  roof.rotation.y = Math.PI / 4;
  roof.position.y = height + 0.43;
  roof.castShadow = true;
  g.add(roof);

  // Front colonnade pillars
  const porchRoof = new THREE.Mesh(new THREE.BoxGeometry(width + 0.08, 0.12, 0.62), trimMat);
  porchRoof.position.set(0, 1.56, depth * 0.5 + 0.28);
  g.add(porchRoof);
  [-0.95, -0.32, 0.32, 0.95].forEach((px) => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.078, 1.54, 12), trimMat);
    col.position.set(px, 0.77, depth * 0.5 + 0.48);
    col.castShadow = true;
    g.add(col);
  });

  // Tall Dutch colonial green-shuttered windows
  [-0.68, 0.0, 0.68].forEach((wx) => {
    const shutter = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.72, 0.06), shutterMat);
    shutter.position.set(wx, 2.08, depth * 0.5 + 0.02);
    g.add(shutter);
  });

  return g;
}
