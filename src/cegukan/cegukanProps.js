import * as THREE from 'three';
import {
  createToonMaterial,
  createMetallicMaterial,
  createGlossyLiquidMaterial,
  createFlatMaterial,
  createLightHaloSprite,
} from '../toonMaterials.js';
import {
  createWoodTexture,
  createDiegeticSignTexture,
  createComicCalloutTexture,
  createStopwatchFaceTexture,
  createPaperBagTexture,
} from './cegukanTextures.js';

export function enableShadows(obj, cast = true, receive = true) {
  obj.traverse((c) => {
    if (c.isMesh && !c.userData.noShadow) {
      c.castShadow = cast;
      c.receiveShadow = receive;
    }
  });
}

/**
 * Compound Warm Wooden Cafe Table (10+ sub-parts):
 * Beveled tabletop + apron rails + 4 tapered legs + brass foot caps.
 * Exact tabletop top surface at local y = 0.780 (floor foot bottoms at y = 0.000).
 */
export function createCafeTable3D(width = 1.38, depth = 0.94, height = 0.78) {
  const g = new THREE.Group();
  const topWood = createToonMaterial(0xffffff, {
    map: createWoodTexture('#a06332', '#683a16', 5),
    roughness: 0.78,
    outlineThickness: 0.0026,
  });
  const legWood = createToonMaterial(0xffffff, {
    map: createWoodTexture('#6b3c1c', '#40210d', 3),
    roughness: 0.82,
    outlineThickness: 0.0024,
  });
  const brassMat = createMetallicMaterial(0xd4a359, { roughness: 0.28, metalness: 0.86, outlineThickness: 0.0018 });

  // Tabletop top at y = height (thickness 0.06 -> centered at height - 0.03)
  const top = new THREE.Mesh(new THREE.BoxGeometry(width, 0.06, depth), topWood);
  top.position.y = height - 0.03;
  g.add(top);

  // Under-bevel trim lip
  const trim = new THREE.Mesh(new THREE.BoxGeometry(width - 0.06, 0.025, depth - 0.06), legWood);
  trim.position.y = height - 0.072;
  g.add(trim);

  // Apron frame (bottom sits at height - 0.14 = 0.64 -> generous knee clearance!)
  const apronH = 0.07;
  const apronY = height - 0.105;
  const apronF = new THREE.Mesh(new THREE.BoxGeometry(width - 0.16, apronH, 0.035), legWood);
  apronF.position.set(0, apronY, depth * 0.5 - 0.09);
  g.add(apronF);
  const apronB = apronF.clone();
  apronB.position.z = -(depth * 0.5 - 0.09);
  g.add(apronB);

  const apronL = new THREE.Mesh(new THREE.BoxGeometry(0.035, apronH, depth - 0.18), legWood);
  apronL.position.set(-(width * 0.5 - 0.09), apronY, 0);
  g.add(apronL);
  const apronR = apronL.clone();
  apronR.position.x = width * 0.5 - 0.09;
  g.add(apronR);

  // 4 Tapered wooden legs with brass foot ferrules resting cleanly at y = 0
  const legH = height - 0.08;
  const lx = width * 0.5 - 0.11;
  const lz = depth * 0.5 - 0.10;
  [
    [-lx, -lz],
    [lx, -lz],
    [-lx, lz],
    [lx, lz],
  ].forEach(([px, pz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.024, legH, 12), legWood);
    leg.position.set(px, legH * 0.5, pz);
    g.add(leg);

    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.026, 0.05, 12), brassMat);
    cap.position.set(px, 0.025, pz);
    g.add(cap);
  });

  enableShadows(g, true, true);
  return g;
}

/**
 * Compound Wooden Cafe Chair (11 sub-parts):
 * Seat + soft fabric cushion + 4 legs + side stretchers + curved wooden backrest + rails.
 * Exact seat cushion top surface at local y = 0.440 (feet at y = 0.000).
 */
export function createCafeChair3D(cushionColor = 0xc85a32) {
  const g = new THREE.Group();
  const woodMat = createToonMaterial(0xffffff, {
    map: createWoodTexture('#7c4824', '#4d2911', 4),
    roughness: 0.80,
    outlineThickness: 0.0024,
  });
  const cushionMat = createToonMaterial(cushionColor, { roughness: 0.86, outlineThickness: 0.0022 });

  // Seat wooden frame (top at 0.405)
  const seatBase = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.045, 0.44), woodMat);
  seatBase.position.y = 0.382;
  g.add(seatBase);

  // Plush seat cushion (top at EXACTLY 0.440)
  const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.036, 0.40), cushionMat);
  cushion.position.y = 0.422;
  g.add(cushion);

  // 4 legs resting cleanly at y = 0.000
  [
    [-0.19, -0.18],
    [0.19, -0.18],
    [-0.19, 0.18],
    [0.19, 0.18],
  ].forEach(([px, pz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.018, 0.38, 10), woodMat);
    leg.position.set(px, 0.19, pz);
    g.add(leg);
  });

  // Side crossbars
  [-0.19, 0.19].forEach((px) => {
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.36, 8), woodMat);
    bar.rotation.x = Math.PI / 2;
    bar.position.set(px, 0.14, 0);
    g.add(bar);
  });

  // Backrest posts (on -Z side of chair so character faces +Z!)
  [-0.19, 0.19].forEach((px) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.022, 0.56, 10), woodMat);
    post.position.set(px, 0.66, -0.19);
    post.rotation.x = -0.08;
    g.add(post);
  });

  // 2 horizontal backrest slats
  [0.64, 0.85].forEach((by, i) => {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.40, i === 1 ? 0.11 : 0.07, 0.028), woodMat);
    slat.position.set(0, by, -0.205 - i * 0.016);
    g.add(slat);
  });

  enableShadows(g, true, true);
  return g;
}

/**
 * Compound Food Plate (ceramic dish + rim + golden rice mound + fried chicken drumstick + sunny egg + greens).
 * Base sits at local y = 0.000.
 */
export function createFoodPlate3D() {
  const g = new THREE.Group();
  const plateMat = createToonMaterial(0xf8f5ee, { roughness: 0.45, outlineThickness: 0.0022 });
  const rimMat = createToonMaterial(0xd97706, { roughness: 0.55, outline: false });
  const riceMat = createToonMaterial(0xfef3c7, { roughness: 0.88, outlineThickness: 0.0018 });
  const chickenMat = createToonMaterial(0xb45309, { roughness: 0.78, outlineThickness: 0.0020 });
  const boneMat = createToonMaterial(0xfef9e7, { roughness: 0.72, outlineThickness: 0.0016 });
  const greenMat = createToonMaterial(0x16a34a, { roughness: 0.82, outlineThickness: 0.0016 });
  const yolkMat = createToonMaterial(0xf59e0b, { roughness: 0.45, outlineThickness: 0.0016 });
  const metalMat = createMetallicMaterial(0xd1d5db, { roughness: 0.25, metalness: 0.88, outlineThickness: 0.0015 });

  // Plate dish + rim
  const dish = new THREE.Mesh(new THREE.CylinderGeometry(0.195, 0.145, 0.026, 22), plateMat);
  dish.position.y = 0.013;
  g.add(dish);

  const stripe = new THREE.Mesh(new THREE.TorusGeometry(0.184, 0.006, 8, 24), rimMat);
  stripe.rotation.x = Math.PI / 2;
  stripe.position.y = 0.026;
  g.add(stripe);

  // Rice dome
  const rice = new THREE.Mesh(new THREE.SphereGeometry(0.088, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), riceMat);
  rice.scale.set(1.05, 0.72, 1.05);
  rice.position.set(-0.042, 0.024, -0.02);
  g.add(rice);

  // Fried chicken piece + bone
  const chick = new THREE.Mesh(new THREE.CapsuleGeometry(0.036, 0.055, 6, 12), chickenMat);
  chick.rotation.set(0.2, 0.4, 1.25);
  chick.position.set(0.068, 0.048, 0.028);
  g.add(chick);
  const bone = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.013, 0.045, 8), boneMat);
  bone.rotation.z = 1.25;
  bone.position.set(0.118, 0.042, 0.036);
  g.add(bone);

  // Sunny-side egg
  const eggW = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.058, 0.012, 16), plateMat);
  eggW.position.set(0.035, 0.030, -0.065);
  g.add(eggW);
  const eggY = new THREE.Mesh(new THREE.SphereGeometry(0.024, 12, 10), yolkMat);
  eggY.scale.set(1, 0.58, 1);
  eggY.position.set(0.035, 0.039, -0.065);
  g.add(eggY);

  // Cucumber/lettuce slices
  [-0.08, -0.03].forEach((gx, i) => {
    const leaf = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.01, 12), greenMat);
    leaf.position.set(gx, 0.029, 0.085 - i * 0.02);
    g.add(leaf);
  });

  // Resting fork next to plate
  const fork = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.008, 0.18), metalMat);
  fork.position.set(-0.23, 0.008, 0.01);
  g.add(fork);

  enableShadows(g, true, true);
  return g;
}

/**
 * Compound Handheld Spoon (for character's rightHandMount).
 */
export function createSpoon3D() {
  const g = new THREE.Group();
  const metalMat = createMetallicMaterial(0xdbe2ea, { roughness: 0.22, metalness: 0.90, outlineThickness: 0.0016 });
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.006, 0.18, 8), metalMat);
  handle.rotation.x = Math.PI / 2;
  handle.position.set(0, 0, 0.06);
  g.add(handle);
  const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.024, 12, 10), metalMat);
  bowl.scale.set(0.85, 0.42, 1.35);
  bowl.position.set(0, 0, 0.165);
  g.add(bowl);
  enableShadows(g, true, false);
  return g;
}

/**
 * Compound Fizzy Soda Glass (7+ sub-parts):
 * Clear glossy glass + rich cola liquid + foam head + 3 floating ice cubes + striped straw + animated fizz bubbles!
 * Base sits at local y = 0.000.
 */
export function createFizzySodaGlass3D() {
  const g = new THREE.Group();
  const glassMat = createGlossyLiquidMaterial(0xe0f2fe, {
    transparent: true,
    opacity: 0.34,
    roughness: 0.08,
    outlineThickness: 0.0020,
    depthWrite: false,
  });
  const sodaMat = createGlossyLiquidMaterial(0x7c2d12, {
    roughness: 0.14,
    clearcoat: 1.0,
    outlineThickness: 0.0018,
  });
  const foamMat = createToonMaterial(0xfef3c7, { roughness: 0.85, outlineThickness: 0.0016 });
  const iceMat = createGlossyLiquidMaterial(0xbae6fd, {
    transparent: true,
    opacity: 0.72,
    roughness: 0.10,
    outlineThickness: 0.0014,
  });
  const strawMat = createToonMaterial(0xef4444, { roughness: 0.65, outlineThickness: 0.0016 });
  const bubbleMat = createFlatMaterial(0xfef9c3, { transparent: true, opacity: 0.85 });

  // Heavy glass base
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.054, 0.024, 18), glassMat);
  base.position.y = 0.012;
  g.add(base);

  // Dark amber cola liquid
  const liquid = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.050, 0.165, 18), sodaMat);
  liquid.position.y = 0.105;
  g.add(liquid);

  // Outer glass tumbler
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.056, 0.225, 20), glassMat);
  wall.position.y = 0.118;
  wall.renderOrder = 3;
  g.add(wall);

  // Creamy fizz foam collar
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 8), foamMat);
    puff.position.set(Math.cos(a) * 0.032, 0.194, Math.sin(a) * 0.032);
    g.add(puff);
  }

  // Floating translucent ice cubes
  [
    [-0.018, 0.165, 0.014, 0.25],
    [0.022, 0.155, -0.016, -0.35],
  ].forEach(([ix, iy, iz, rot]) => {
    const cube = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.036, 0.036), iceMat);
    cube.position.set(ix, iy, iz);
    cube.rotation.set(rot, rot * 1.4, 0.2);
    g.add(cube);
  });

  // Bent drinking straw
  const straw = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.28, 10), strawMat);
  straw.position.set(0.022, 0.17, 0.0);
  straw.rotation.z = -0.18;
  g.add(straw);

  // Animated fizz bubbles rising above soda!
  const bubbles = [];
  for (let i = 0; i < 8; i++) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.008 + (i % 3) * 0.003, 8, 6), bubbleMat);
    b.userData.noOutline = true;
    b.userData.noShadow = true;
    g.add(b);
    bubbles.push({ mesh: b, phase: i * 0.37, angle: i * 1.9, radius: 0.015 + (i % 4) * 0.012 });
  }

  enableShadows(g, true, true);

  function update(t) {
    bubbles.forEach((b) => {
      const cyc = (t * 1.65 + b.phase) % 1.0;
      b.mesh.position.set(
        Math.cos(b.angle + t * 1.2) * b.radius,
        0.195 + cyc * 0.16,
        Math.sin(b.angle + t * 1.2) * b.radius
      );
      const sc = cyc < 0.2 ? cyc / 0.2 : 1.0 - (cyc - 0.2) / 0.8;
      b.mesh.scale.setScalar(Math.max(0.01, sc));
    });
  }

  return { group: g, update };
}

/**
 * Compound Cold Ice-Water Glass (for Act 5 & Act 6).
 */
export function createColdWaterGlass3D() {
  const g = new THREE.Group();
  const glassMat = createGlossyLiquidMaterial(0xe0f2fe, {
    transparent: true,
    opacity: 0.34,
    roughness: 0.08,
    outlineThickness: 0.0020,
    depthWrite: false,
  });
  const waterMat = createGlossyLiquidMaterial(0x38bdf8, {
    transparent: true,
    opacity: 0.74,
    roughness: 0.08,
    clearcoat: 1.0,
    outlineThickness: 0.0018,
  });
  const iceMat = createGlossyLiquidMaterial(0xf0f9ff, {
    transparent: true,
    opacity: 0.82,
    roughness: 0.10,
    outlineThickness: 0.0014,
  });

  const water = new THREE.Mesh(new THREE.CylinderGeometry(0.060, 0.048, 0.16, 18), waterMat);
  water.position.y = 0.095;
  g.add(water);

  const wall = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.054, 0.21, 20), glassMat);
  wall.position.y = 0.108;
  wall.renderOrder = 3;
  g.add(wall);

  [
    [-0.016, 0.155, 0.012, 0.22],
    [0.018, 0.145, -0.014, -0.30],
    [0.0, 0.125, 0.018, 0.45],
  ].forEach(([ix, iy, iz, rot]) => {
    const cube = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.032, 0.032), iceMat);
    cube.position.set(ix, iy, iz);
    cube.rotation.set(rot, rot * 1.2, 0.15);
    g.add(cube);
  });

  enableShadows(g, true, true);
  return g;
}

/**
 * Compound Hanging Cafe Pendant Lamp (canopy + cord + brass socket + enamel dome shade + warm bulb + halo + PointLight).
 */
export function createCafePendantLamp3D(cordLen = 0.72, shadeColor = 0x1e3a34) {
  const g = new THREE.Group();
  const brassMat = createMetallicMaterial(0xd4a359, { roughness: 0.28, metalness: 0.86, outlineThickness: 0.0020 });
  const shadeMat = createToonMaterial(shadeColor, { roughness: 0.62, outlineThickness: 0.0024 });
  const cordMat = createToonMaterial(0x1f2937, { outlineThickness: 0.0015 });

  // Ceiling canopy at local y = cordLen
  const canopy = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.04, 14), brassMat);
  canopy.position.y = cordLen;
  g.add(canopy);

  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.010, cordLen, 8), cordMat);
  cord.position.y = cordLen * 0.5;
  g.add(cord);

  const socket = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.052, 0.07, 14), brassMat);
  socket.position.y = 0.06;
  g.add(socket);

  const shade = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.54),
    shadeMat
  );
  shade.position.y = -0.08;
  g.add(shade);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.218, 0.012, 8, 24), brassMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = -0.095;
  g.add(rim);

  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.058, 12, 10), createFlatMaterial(0xfff4c2));
  bulb.position.y = -0.07;
  bulb.userData.noOutline = true;
  bulb.userData.noShadow = true;
  g.add(bulb);

  const halo = createLightHaloSprite(0xffc966, 1.45, 0.62);
  halo.position.set(0, -0.10, 0.08);
  g.add(halo);

  enableShadows(g, true, false);
  return g;
}

/**
 * Compound Potted Indoor Cafe/Kitchen Plant (terracotta pot + rim + dark soil + 7 lush curved leaves).
 * Base sits cleanly at y = 0.000.
 */
export function createPottedPlant3D(scale = 1.0) {
  const g = new THREE.Group();
  const potMat = createToonMaterial(0xc25938, { roughness: 0.84, outlineThickness: 0.0022 });
  const soilMat = createToonMaterial(0x3f2718, { roughness: 0.92, outline: false });
  const leafDark = createToonMaterial(0x15803d, { roughness: 0.78, outlineThickness: 0.0020 });
  const leafLight = createToonMaterial(0x22c55e, { roughness: 0.78, outlineThickness: 0.0018 });

  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.105, 0.22, 16), potMat);
  pot.position.y = 0.11;
  g.add(pot);

  const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.162, 0.155, 0.042, 16), potMat);
  rim.position.y = 0.215;
  g.add(rim);

  const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.138, 0.138, 0.02, 14), soilMat);
  soil.position.y = 0.21;
  g.add(soil);

  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    const leafGroup = new THREE.Group();
    leafGroup.position.set(Math.cos(a) * 0.03, 0.22, Math.sin(a) * 0.03);
    leafGroup.rotation.y = a;
    leafGroup.rotation.z = -0.32 - (i % 3) * 0.14;

    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.011, 0.22 + (i % 2) * 0.06, 6), leafDark);
    stem.position.y = 0.11;
    leafGroup.add(stem);

    const blade = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 8), i % 2 === 0 ? leafDark : leafLight);
    blade.scale.set(0.72, 1.55, 0.22);
    blade.position.y = 0.25 + (i % 2) * 0.05;
    leafGroup.add(blade);
    g.add(leafGroup);
  }

  g.scale.setScalar(scale);
  enableShadows(g, true, true);
  return g;
}

/**
 * 3D Comic Callout Starburst ("HIK!", "SLAM!") + concentric 3D shockwave rings.
 * Positioned in Hero Zone (y = 18%-34%), NEVER in subtitle lane!
 */
export function createComicShockBurst3D(label = 'HIK!', fillHex = '#FFE055', textHex = '#DC2626') {
  const g = new THREE.Group();
  const tex = createComicCalloutTexture(label, fillHex, textHex);
  const badgeMat = createFlatMaterial(0xffffff, {
    map: tex,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });

  const plane = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.76), badgeMat);
  plane.renderOrder = 8;
  plane.userData.noOutline = true;
  plane.userData.noShadow = true;
  g.add(plane);

  const ringMat = createFlatMaterial(0xfef08a, { transparent: true, opacity: 0.85, depthWrite: false });
  const ring1 = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.018, 8, 28), ringMat);
  ring1.position.z = -0.02;
  ring1.userData.noOutline = true;
  ring1.userData.noShadow = true;
  g.add(ring1);

  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.012, 8, 28), ringMat.clone());
  ring2.position.z = -0.03;
  ring2.userData.noOutline = true;
  ring2.userData.noShadow = true;
  g.add(ring2);

  return { group: g, plane, ring1, ring2 };
}

/**
 * 3D Sculpted Golden Question Mark Icon (for curious reactions).
 */
export function createQuestionMark3D(colorHex = 0xfacc15) {
  const g = new THREE.Group();
  const mat = createToonMaterial(colorHex, { roughness: 0.45, outlineThickness: 0.0026 });

  const hook = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.028, 10, 20, Math.PI * 1.42), mat);
  hook.rotation.z = -Math.PI * 0.22;
  hook.position.set(0, 0.14, 0);
  g.add(hook);

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.022, 0.09, 10), mat);
  stem.position.set(0.005, 0.03, 0);
  g.add(stem);

  const dot = new THREE.Mesh(new THREE.SphereGeometry(0.030, 12, 10), mat);
  dot.position.set(0.005, -0.06, 0);
  g.add(dot);

  enableShadows(g, true, false);
  return g;
}

/**
 * Framed Diegetic Wall Plaque / Chalkboard (wood backing + +0.018 offset front decal per §9).
 */
export function createFramedWallBoard3D(line1, line2 = '', width = 0.98, height = 0.44, opts = {}) {
  const g = new THREE.Group();
  const frameMat = createToonMaterial(0xffffff, {
    map: createWoodTexture('#6b3f1d', '#3e210b', 3),
    roughness: 0.80,
    outlineThickness: 0.0024,
  });
  const faceMat = createFlatMaterial(0xffffff, {
    map: createDiegeticSignTexture(line1, line2, opts),
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  const backing = new THREE.Mesh(new THREE.BoxGeometry(width + 0.09, height + 0.09, 0.055), frameMat);
  g.add(backing);

  const face = new THREE.Mesh(new THREE.PlaneGeometry(width, height), faceMat);
  face.position.set(0, 0, 0.0455); // +0.018 outward from backing front (+0.0275)
  face.userData.noOutline = true;
  face.userData.noShadow = true;
  g.add(face);

  enableShadows(g, true, true);
  return g;
}

/**
 * Compound Brass-Rimmed Mechanical Stopwatch 3D (Act 5: 10-20s timer).
 * Base stand rests cleanly at local y = 0.000.
 */
export function createMechanicalStopwatch3D() {
  const g = new THREE.Group();
  const brassMat = createMetallicMaterial(0xe0b354, { roughness: 0.26, metalness: 0.88, outlineThickness: 0.0022 });
  const darkMetal = createMetallicMaterial(0x334155, { roughness: 0.35, metalness: 0.80, outlineThickness: 0.0020 });
  const woodMat = createToonMaterial(0xffffff, { map: createWoodTexture('#5c3419', '#381e0c', 3), roughness: 0.78 });
  const faceMat = createFlatMaterial(0xffffff, {
    map: createStopwatchFaceTexture(),
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  // Wooden desk cradle
  const stand = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.045, 0.14), woodMat);
  stand.position.y = 0.0225;
  g.add(stand);

  // Brass casing body
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.165, 0.062, 28), brassMat);
  body.rotation.x = Math.PI / 2;
  body.position.set(0, 0.205, 0);
  g.add(body);

  // Top crown button + side pusher + hanging bow ring
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.022, 0.055, 12), brassMat);
  crown.position.set(0, 0.39, 0);
  g.add(crown);
  const bow = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.009, 8, 18), brassMat);
  bow.position.set(0, 0.42, 0);
  g.add(bow);
  const sideBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.04, 10), darkMetal);
  sideBtn.rotation.z = -0.65;
  sideBtn.position.set(0.135, 0.335, 0);
  g.add(sideBtn);

  // Dial face (+0.016 offset from front face z = +0.031 -> z = 0.047)
  const dial = new THREE.Mesh(new THREE.CircleGeometry(0.146, 28), faceMat);
  dial.position.set(0, 0.205, 0.047);
  dial.userData.noOutline = true;
  dial.userData.noShadow = true;
  g.add(dial);

  // Rotating red needle pivot
  const needlePivot = new THREE.Group();
  needlePivot.position.set(0, 0.205, 0.056);
  g.add(needlePivot);
  const needleMat = createFlatMaterial(0xdc2626);
  const needle = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.125, 0.006), needleMat);
  needle.position.y = 0.048;
  needle.userData.noOutline = true;
  needlePivot.add(needle);
  const hub = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 8), darkMetal);
  needlePivot.add(hub);

  enableShadows(g, true, true);
  return { group: g, needlePivot };
}

/**
 * Compound Crinkled Brown Paper Bag 3D (Act 5: breathing into paper bag).
 */
export function createPaperBag3D() {
  const g = new THREE.Group();
  const bagMat = createToonMaterial(0xffffff, {
    map: createPaperBagTexture(),
    roughness: 0.90,
    outlineThickness: 0.0024,
  });
  const rimMat = createToonMaterial(0x9a6b3d, { roughness: 0.90, outlineThickness: 0.0020 });

  // Main crinkled body (scales in X/Z when inflated!)
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.28, 0.14), bagMat);
  body.position.y = 0.14;
  g.add(body);

  // Side gusset folds
  [-0.102, 0.102].forEach((sx) => {
    const fold = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.26, 0.09), rimMat);
    fold.position.set(sx, 0.14, 0);
    g.add(fold);
  });

  // Gathered top cuff neck (where hand holds & mouth breathes in)
  const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.088, 0.065, 14), bagMat);
  cuff.position.y = 0.305;
  g.add(cuff);

  // Folded zigzag rim strips
  const lip = new THREE.Mesh(new THREE.TorusGeometry(0.054, 0.010, 8, 16), rimMat);
  lip.rotation.x = Math.PI / 2;
  lip.position.y = 0.335;
  g.add(lip);

  enableShadows(g, true, true);
  return { group: g, body };
}
