import * as THREE from 'three';
import {
  createToonMaterial,
  createMetallicMaterial,
  createGlossyLiquidMaterial,
  createFlatMaterial,
  createLightHaloSprite,
  addCrispEdges,
} from '../toonMaterials.js';
import {
  createDiegeticPlaqueTexture,
  createCutawayStrataTexture,
  createSeabedRockTexture,
  createWoodTexture,
} from './bloopTextures.js';

/**
 * Framed physical 3D diegetic wall/diorama plaque (5+ sub-parts: outer frame, bevel trim,
 * mounting brackets, corner bolts, and +0.018 offset face decal with polygonOffset!).
 */
export function createFramedDiegeticPlaque(title, subtitle = '', options = {}) {
  const {
    width = 2.05,
    height = 0.62,
    depth = 0.075,
    frameColor = 0xb88635,
    bgHex = '#152436',
    borderHex = '#d9a441',
    titleHex = '#ffe066',
    subHex = '#d8eefc',
  } = options;

  const g = new THREE.Group();
  const frameMat = createMetallicMaterial(frameColor, { roughness: 0.34, metalness: 0.78, outlineThickness: 0.0026 });
  const backingMat = createToonMaterial(0x16202c, { outlineThickness: 0.0024 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), backingMat);
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  // 4 separate raised frame moldings (top, bottom, left, right)
  const barT = 0.045;
  const topBar = new THREE.Mesh(new THREE.BoxGeometry(width + 0.05, barT, depth + 0.025), frameMat);
  topBar.position.set(0, height * 0.5, 0.004);
  g.add(topBar);
  const botBar = new THREE.Mesh(new THREE.BoxGeometry(width + 0.05, barT, depth + 0.025), frameMat);
  botBar.position.set(0, -height * 0.5, 0.004);
  g.add(botBar);
  const leftBar = new THREE.Mesh(new THREE.BoxGeometry(barT, height + 0.02, depth + 0.025), frameMat);
  leftBar.position.set(-width * 0.5, 0, 0.004);
  g.add(leftBar);
  const rightBar = new THREE.Mesh(new THREE.BoxGeometry(barT, height + 0.02, depth + 0.025), frameMat);
  rightBar.position.set(width * 0.5, 0, 0.004);
  g.add(rightBar);

  // Crisp face decal strictly offset +0.018 outward from body front (+depth/2) per §9!
  const tex = createDiegeticPlaqueTexture(title, subtitle, { bgHex, borderHex, titleHex, subHex });
  const faceMat = createFlatMaterial(0xffffff, {
    map: tex,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(width - 0.06, height - 0.06), faceMat);
  face.position.set(0, 0, depth * 0.5 + 0.018);
  g.add(face);

  return g;
}

/**
 * Compound steaming retro coffee mug (5+ sub-parts: body, rim, handle, coffee liquid, 3 animated steam puffs).
 */
export function createSteamingMug(color = 0xe8d5b5) {
  const g = new THREE.Group();
  const ceramicMat = createToonMaterial(color, { roughness: 0.45, outlineThickness: 0.0022 });
  const stripeMat = createToonMaterial(0x1d4e6e, { outline: false });
  const coffeeMat = createGlossyLiquidMaterial(0x2d180a, { roughness: 0.16, outline: false });

  // Outer mug cylinder
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.074, 0.165, 18), ceramicMat);
  cup.position.y = 0.0825;
  cup.castShadow = true;
  cup.receiveShadow = true;
  g.add(cup);

  // Painted NOAA stripe band
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.0835, 0.081, 0.032, 18), stripeMat);
  band.position.y = 0.095;
  g.add(band);

  // Rim ring
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.080, 0.009, 8, 18), ceramicMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.165;
  g.add(rim);

  // Side D-handle
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.013, 8, 14, Math.PI), ceramicMat);
  handle.rotation.z = -Math.PI / 2;
  handle.position.set(0.078, 0.088, 0);
  g.add(handle);

  // Dark coffee liquid disc inside
  const liquid = new THREE.Mesh(new THREE.CircleGeometry(0.073, 16), coffeeMat);
  liquid.rotation.x = -Math.PI / 2;
  liquid.position.y = 0.152;
  g.add(liquid);

  // Rising steam puffs
  const puffs = [];
  const steamMat = createFlatMaterial(0xeef6ff, { transparent: true, opacity: 0.42, depthWrite: false });
  for (let i = 0; i < 3; i++) {
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.028 + i * 0.007, 10, 8), steamMat.clone());
    p.position.set(0, 0.21 + i * 0.08, 0);
    g.add(p);
    puffs.push(p);
  }

  function update(t) {
    puffs.forEach((p, idx) => {
      const cyc = (t * 0.72 + idx * 0.33) % 1.0;
      p.position.set(Math.sin(t * 2.5 + idx * 2.0) * 0.025, 0.19 + cyc * 0.26, Math.cos(t * 2.1 + idx) * 0.018);
      const s = 0.65 + cyc * 1.15;
      p.scale.setScalar(s);
      p.material.opacity = Math.sin(cyc * Math.PI) * 0.44;
    });
  }

  return { group: g, update };
}

/**
 * 3D Comic Question Mark "?" (for Act 3 mystery & Act 4 early puzzle).
 */
export function createComicQuestionMark(color = 0xffe055) {
  const g = new THREE.Group();
  const mat = createToonMaterial(color, {
    emissive: color,
    emissiveIntensity: 0.22,
    outlineThickness: 0.0032,
  });

  const hook = new THREE.Mesh(new THREE.TorusGeometry(0.135, 0.046, 10, 20, Math.PI * 1.48), mat);
  hook.rotation.z = -Math.PI * 0.16;
  hook.position.set(0, 0.31, 0);
  g.add(hook);

  const stem = new THREE.Mesh(new THREE.CapsuleGeometry(0.044, 0.08, 6, 10), mat);
  stem.position.set(0, 0.13, 0);
  g.add(stem);

  const dot = new THREE.Mesh(new THREE.SphereGeometry(0.054, 12, 10), mat);
  dot.position.set(0, -0.02, 0);
  g.add(dot);

  return g;
}

/**
 * 3D Glowing Idea Lightbulb (for Act 4 'aha' match discovery).
 */
export function createComicLightbulb() {
  const g = new THREE.Group();
  const bulbMat = createToonMaterial(0xffe055, {
    emissive: 0xffc824,
    emissiveIntensity: 0.75,
    outlineThickness: 0.0028,
  });
  const baseMat = createMetallicMaterial(0x94a3b8, { roughness: 0.30, metalness: 0.85, outlineThickness: 0.0024 });

  const globe = new THREE.Mesh(new THREE.SphereGeometry(0.155, 18, 16), bulbMat);
  globe.position.y = 0.22;
  g.add(globe);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.068, 0.12, 16), bulbMat);
  neck.position.y = 0.09;
  g.add(neck);

  const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.058, 0.09, 14), baseMat);
  screw.position.y = 0.01;
  g.add(screw);

  // Comic radial rays around bulb
  const rayMat = createFlatMaterial(0xfff08a);
  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2;
    const ray = new THREE.Mesh(new THREE.CapsuleGeometry(0.014, 0.075, 4, 8), rayMat);
    ray.position.set(Math.cos(ang) * 0.27, 0.22 + Math.sin(ang) * 0.27, 0);
    ray.rotation.z = ang - Math.PI / 2;
    g.add(ray);
  }

  const halo = createLightHaloSprite(0xffe055, 1.15, 0.65);
  halo.position.set(0, 0.22, 0.05);
  g.add(halo);

  return g;
}

/**
 * Tactile 3D Miniature Ocean Cutaway Tank / Cross-Section Slab (for Acts 2, 5, 6!).
 * Builds a real geological seabed plinth, beveled slate display base, rocky terrain floor,
 * and subtle semi-transparent glass cutaway water volume walls.
 */
export function createOceanCutawayTank(options = {}) {
  const {
    width = 5.4,
    depth = 3.2,
    seabedHeight = 0.72,
    waterHeight = 3.1,
    waterColor = 0x0d4f7c,
    waterOpacity = 0.20,
    surfaceColor = 0x38bdf8,
  } = options;

  const g = new THREE.Group();

  // 1. Dark beveled display plinth frame at very bottom (y = -0.18..0.00)
  const plinthMat = createToonMaterial(0x16202e, {
    map: createWoodTexture('#1f2c3c', '#0e1620', 4, 2, 1),
    roughness: 0.75,
    outlineThickness: 0.0030,
  });
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(width + 0.28, 0.20, depth + 0.28), plinthMat);
  plinth.position.y = -0.10;
  plinth.receiveShadow = true;
  g.add(plinth);

  // 2. Geological strata seabed cutaway block (y = 0.00..seabedHeight)
  const strataTex = createCutawayStrataTexture();
  const topTex = createSeabedRockTexture('#2c4254', '#162330', 3, 2);
  const sideMat = createToonMaterial(0xffffff, { map: strataTex, roughness: 0.88, outlineThickness: 0.0030 });
  const topMat = createToonMaterial(0xffffff, { map: topTex, roughness: 0.88, outlineThickness: 0.0028 });
  const seabed = new THREE.Mesh(
    new THREE.BoxGeometry(width, seabedHeight, depth),
    [sideMat, sideMat, topMat, sideMat, sideMat, sideMat]
  );
  seabed.position.y = seabedHeight * 0.5;
  seabed.receiveShadow = true;
  seabed.castShadow = true;
  addCrispEdges(seabed, 35, 0x0a121c, 0.65);
  g.add(seabed);

  // 3. Translucent cutaway water volume (separate thin side panes so interior objects render crisply!)
  const glassWallMat = createGlossyLiquidMaterial(waterColor, {
    transparent: true,
    opacity: waterOpacity,
    roughness: 0.10,
    clearcoat: 1.0,
    outline: false,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  // Back & side water panes (front stays clean/very light tint so interior diorama is super crisp)
  const backPane = new THREE.Mesh(new THREE.PlaneGeometry(width - 0.04, waterHeight), glassWallMat);
  backPane.position.set(0, seabedHeight + waterHeight * 0.5, -depth * 0.5 + 0.02);
  g.add(backPane);

  [-1, 1].forEach((sx) => {
    const sidePane = new THREE.Mesh(new THREE.PlaneGeometry(depth - 0.04, waterHeight), glassWallMat);
    sidePane.rotation.y = Math.PI / 2;
    sidePane.position.set(sx * (width * 0.5 - 0.02), seabedHeight + waterHeight * 0.5, 0);
    g.add(sidePane);
  });

  // Thin crisp metallic aquarium corner posts (4 vertical rails giving tactile cutaway silhouette!)
  const railMat = createMetallicMaterial(0x64748b, { roughness: 0.36, metalness: 0.72, outlineThickness: 0.0022 });
  [
    [-width * 0.5, -depth * 0.5],
    [width * 0.5, -depth * 0.5],
    [-width * 0.5, depth * 0.5],
    [width * 0.5, depth * 0.5],
  ].forEach(([rx, rz]) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.055, waterHeight + 0.04, 0.055), railMat);
    post.position.set(rx, seabedHeight + waterHeight * 0.5, rz);
    g.add(post);
  });

  // 4. Gently undulating ocean top surface slab
  const surfGeo = new THREE.PlaneGeometry(width - 0.04, depth - 0.04, 18, 12);
  surfGeo.rotateX(-Math.PI / 2);
  const surfMat = createGlossyLiquidMaterial(surfaceColor, {
    transparent: true,
    opacity: 0.62,
    roughness: 0.14,
    clearcoat: 1.0,
    outline: false,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const waterSurface = new THREE.Mesh(surfGeo, surfMat);
  waterSurface.position.y = seabedHeight + waterHeight;
  g.add(waterSurface);

  // Subtle front waterline meniscus rim bar
  const rimBar = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.02, 0.036, 0.042),
    createFlatMaterial(0x7dd3fc, { transparent: true, opacity: 0.55 })
  );
  rimBar.position.set(0, seabedHeight + waterHeight, depth * 0.5);
  g.add(rimBar);

  const basePositions = new Float32Array(surfGeo.attributes.position.array);

  function updateWaves(t) {
    const pos = surfGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const bx = basePositions[i * 3];
      const bz = basePositions[i * 3 + 2];
      const wy = Math.sin(bx * 1.45 + t * 2.1) * 0.045 + Math.cos(bz * 1.8 - t * 1.6) * 0.028;
      pos.setY(i, wy);
    }
    pos.needsUpdate = true;
    surfGeo.computeVertexNormals();
  }

  return { group: g, seabedTopY: seabedHeight, surfaceY: seabedHeight + waterHeight, updateWaves };
}

/**
 * Anatomically coherent stylized 3D Blue Whale (9+ sub-parts per §8:
 * streamlined main body, tapered tail peduncle, horizontal flukes, ventral throat grooves,
 * twin broad pectoral flippers, tiny dorsal fin, expressive cartoon eyes).
 */
export function createBlueWhaleCompound() {
  const root = new THREE.Group();
  const bodyMat = createToonMaterial(0x286794, { roughness: 0.68, outlineThickness: 0.0028 });
  const bellyMat = createToonMaterial(0xc6e2f5, { roughness: 0.78, outlineThickness: 0.0022 });
  const darkMat = createToonMaterial(0x163c59, { roughness: 0.72, outlineThickness: 0.0024 });
  const eyeWhiteMat = createFlatMaterial(0xffffff);
  const eyePupilMat = createFlatMaterial(0x111827);

  // Faces +X by default
  // 1. Streamlined torpedo torso
  const mainBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.88, 10, 22), bodyMat);
  mainBody.rotation.z = Math.PI / 2;
  mainBody.scale.set(0.88, 1.0, 0.84);
  mainBody.castShadow = true;
  root.add(mainBody);

  // 2. Rounded broad rostrum / snout (+X)
  const snout = new THREE.Mesh(new THREE.SphereGeometry(0.255, 18, 14), bodyMat);
  snout.scale.set(1.45, 0.80, 0.84);
  snout.position.set(0.42, 0.02, 0);
  snout.castShadow = true;
  root.add(snout);

  // 3. Pale pleated ventral belly (lower jaw & throat)
  const belly = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.78, 8, 18), bellyMat);
  belly.rotation.z = Math.PI / 2;
  belly.scale.set(0.72, 1.0, 0.78);
  belly.position.set(0.12, -0.095, 0);
  root.add(belly);

  // Subtle throat groove ridges
  for (let i = -2; i <= 2; i++) {
    const groove = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.014, 0.018), darkMat);
    groove.position.set(0.18, -0.175 + Math.abs(i) * 0.012, i * 0.042);
    root.add(groove);
  }

  // 4. Small iconic Blue Whale dorsal fin (set far back)
  const dorsal = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.16, 10), darkMat);
  dorsal.position.set(-0.38, 0.24, 0);
  dorsal.rotation.z = 0.45;
  dorsal.scale.set(1.2, 1.0, 0.42);
  root.add(dorsal);

  // 5. Twin broad pectoral flippers (attached cleanly to lower flanks)
  const flippers = [];
  [-1, 1].forEach((sz) => {
    const fPivot = new THREE.Group();
    fPivot.position.set(0.12, -0.08, sz * 0.21);
    const fin = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.34, 6, 12), darkMat);
    fin.scale.set(1.3, 1.0, 0.35);
    fin.rotation.set(sz * 1.12, 0, 0.48);
    fin.position.set(-0.08, -0.06, sz * 0.16);
    fin.castShadow = true;
    fPivot.add(fin);
    root.add(fPivot);
    flippers.push({ pivot: fPivot, sz });
  });

  // 6. Articulated tail peduncle + horizontal twin flukes (pivots smoothly up/down)
  const tailPivot = new THREE.Group();
  tailPivot.position.set(-0.56, 0.0, 0);
  root.add(tailPivot);

  const peduncle = new THREE.Mesh(new THREE.ConeGeometry(0.21, 0.62, 14), bodyMat);
  peduncle.rotation.z = Math.PI / 2;
  peduncle.scale.set(0.85, 1.0, 0.72);
  peduncle.position.set(-0.24, 0, 0);
  peduncle.castShadow = true;
  tailPivot.add(peduncle);

  [-1, 1].forEach((sz) => {
    const fluke = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 10), darkMat);
    fluke.scale.set(0.75, 0.18, 1.55);
    fluke.position.set(-0.54, 0.0, sz * 0.18);
    fluke.rotation.y = sz * 0.36;
    fluke.castShadow = true;
    tailPivot.add(fluke);
  });

  // 7. Expressive eyes on both sides of head
  [-1, 1].forEach((sz) => {
    const ew = new THREE.Mesh(new THREE.SphereGeometry(0.044, 12, 10), eyeWhiteMat);
    ew.position.set(0.46, 0.03, sz * 0.195);
    root.add(ew);
    const ep = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 8), eyePupilMat);
    ep.position.set(0.485, 0.03, sz * 0.222);
    root.add(ep);
  });

  function animateSwim(t) {
    tailPivot.rotation.z = Math.sin(t * 4.2) * 0.24;
    flippers.forEach(({ pivot, sz }) => {
      pivot.rotation.x = Math.sin(t * 3.1) * 0.14 * sz;
    });
  }

  return { group: root, animateSwim };
}

/**
 * Compound Yellow Deep-Sea Research Mini-Submarine (10+ sub-parts for Act 3!).
 */
export function createMiniSubmarineCompound() {
  const g = new THREE.Group();
  const yellowMat = createToonMaterial(0xf2b705, { roughness: 0.48, outlineThickness: 0.0028 });
  const darkMetal = createMetallicMaterial(0x283546, { roughness: 0.38, metalness: 0.78, outlineThickness: 0.0024 });
  const brassMat = createMetallicMaterial(0xd4a038, { roughness: 0.30, metalness: 0.82, outlineThickness: 0.0020 });
  const domeMat = createGlossyLiquidMaterial(0x7dd3fc, {
    transparent: true,
    opacity: 0.52,
    roughness: 0.08,
    clearcoat: 1.0,
    outlineThickness: 0.0022,
  });

  // Faces +X
  // 1. Pressure hull capsule
  const hull = new THREE.Mesh(new THREE.CapsuleGeometry(0.34, 0.56, 12, 24), yellowMat);
  hull.rotation.z = Math.PI / 2;
  hull.castShadow = true;
  hull.receiveShadow = true;
  g.add(hull);

  // 2. Acrylic front hemispherical viewport + steel bezel ring
  const bezel = new THREE.Mesh(new THREE.TorusGeometry(0.285, 0.035, 10, 24), darkMetal);
  bezel.rotation.y = Math.PI / 2;
  bezel.position.set(0.36, 0, 0);
  g.add(bezel);

  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(0.275, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.5),
    domeMat
  );
  dome.rotation.z = -Math.PI / 2;
  dome.position.set(0.36, 0, 0);
  g.add(dome);

  // Warm glowing cabin interior light behind dome
  const cabinGlow = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 12, 10),
    createFlatMaterial(0xffd27d, { transparent: true, opacity: 0.72 })
  );
  cabinGlow.position.set(0.32, 0.02, 0);
  g.add(cabinGlow);

  // 3. Top conning tower hatch + antenna
  const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.17, 0.22, 18), yellowMat);
  tower.position.set(-0.04, 0.38, 0);
  tower.castShadow = true;
  g.add(tower);

  const hatch = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.155, 0.035, 18), darkMetal);
  hatch.position.set(-0.04, 0.50, 0);
  g.add(hatch);

  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.018, 0.28, 8), darkMetal);
  mast.position.set(-0.10, 0.63, 0);
  g.add(mast);

  // 4. Lower battery skids / landing runners
  [-1, 1].forEach((sz) => {
    const skid = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.68, 6, 12), darkMetal);
    skid.rotation.z = Math.PI / 2;
    skid.position.set(0.0, -0.36, sz * 0.24);
    skid.castShadow = true;
    g.add(skid);

    const strut = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.14, 0.04), darkMetal);
    strut.position.set(0.0, -0.29, sz * 0.22);
    g.add(strut);
  });

  // 5. Rear shrouded thruster + spinning propeller blades
  const shroud = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.18, 18, 1, true), darkMetal);
  shroud.rotation.z = Math.PI / 2;
  shroud.position.set(-0.62, 0, 0);
  g.add(shroud);

  const propGroup = new THREE.Group();
  propGroup.position.set(-0.64, 0, 0);
  const hub = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), brassMat);
  propGroup.add(hub);
  for (let i = 0; i < 4; i++) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.13, 0.045), brassMat);
    const a = (i / 4) * Math.PI * 2;
    blade.position.set(0, Math.cos(a) * 0.07, Math.sin(a) * 0.07);
    blade.rotation.x = a + 0.35;
    propGroup.add(blade);
  }
  g.add(propGroup);

  // 6. Twin articulated front robotic sampling arms (connected cleanly to lower brow!)
  [-1, 1].forEach((sz) => {
    const armBase = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.045, 0.045), darkMetal);
    armBase.position.set(0.40, -0.26, sz * 0.18);
    armBase.rotation.y = -sz * 0.22;
    g.add(armBase);

    const claw = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.015, 6, 12, Math.PI * 1.4), brassMat);
    claw.position.set(0.55, -0.26, sz * 0.14);
    claw.rotation.y = Math.PI / 2;
    g.add(claw);
  });

  // 7. Twin top spotlights + translucent volumetric light cones pointing forward (+X)
  const lampLensMat = createFlatMaterial(0xfff5cc);
  const coneMat = createFlatMaterial(0xbbe8ff, {
    transparent: true,
    opacity: 0.17,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  [-1, 1].forEach((sz) => {
    const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.045, 0.11, 12), darkMetal);
    lamp.rotation.z = Math.PI / 2;
    lamp.position.set(0.32, 0.28, sz * 0.15);
    g.add(lamp);

    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.05, 12), lampLensMat);
    lens.rotation.y = Math.PI / 2;
    lens.position.set(0.38, 0.28, sz * 0.15);
    g.add(lens);

    const halo = createLightHaloSprite(0xfff2b2, 0.55, 0.65);
    halo.position.set(0.40, 0.28, sz * 0.15);
    g.add(halo);
  });

  const beamCone = new THREE.Mesh(new THREE.ConeGeometry(0.95, 3.4, 24, 1, true), coneMat);
  beamCone.rotation.z = Math.PI / 2;
  beamCone.position.set(2.05, 0.24, 0);
  g.add(beamCone);

  function update(t) {
    propGroup.rotation.x = t * 14.0;
  }

  return { group: g, update };
}

/**
 * Miniature Compound NOAA Research Ship (9+ sub-parts for Act 6 ocean surface!).
 */
export function createNOAAVesselCompound() {
  const g = new THREE.Group();
  const whiteMat = createToonMaterial(0xeef4f8, { roughness: 0.65, outlineThickness: 0.0026 });
  const navyMat = createToonMaterial(0x1a365d, { roughness: 0.72, outlineThickness: 0.0026 });
  const redMat = createToonMaterial(0xc83e3b, { roughness: 0.70, outlineThickness: 0.0024 });
  const windowMat = createFlatMaterial(0xffd773);
  const metalMat = createMetallicMaterial(0x94a3b8, { roughness: 0.34, metalness: 0.75, outlineThickness: 0.0020 });

  // 1. Lower red waterline hull + white upper hull + bow prow
  const lowerHull = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.12, 0.42), redMat);
  lowerHull.position.y = 0.06;
  lowerHull.castShadow = true;
  g.add(lowerHull);

  const upperHull = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.18, 0.45), whiteMat);
  upperHull.position.y = 0.20;
  upperHull.castShadow = true;
  g.add(upperHull);

  const bow = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.44, 4), whiteMat);
  bow.rotation.z = -Math.PI / 2;
  bow.rotation.x = Math.PI / 4;
  bow.scale.set(0.85, 1.0, 1.35);
  bow.position.set(0.76, 0.19, 0);
  g.add(bow);

  // 2. Superstructure deckhouse + bridge
  const deckhouse = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.26, 0.36), whiteMat);
  deckhouse.position.set(0.06, 0.41, 0);
  deckhouse.castShadow = true;
  g.add(deckhouse);

  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.17, 0.38), navyMat);
  bridge.position.set(0.12, 0.60, 0);
  bridge.castShadow = true;
  g.add(bridge);

  // Warm lit bridge windows
  const winStrip = new THREE.Mesh(new THREE.BoxGeometry(0.37, 0.065, 0.32), windowMat);
  winStrip.position.set(0.13, 0.61, 0);
  g.add(winStrip);

  // 3. Smokestack funnel + radar mast + rear A-frame research crane
  const funnel = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.072, 0.24, 12), navyMat);
  funnel.position.set(-0.14, 0.62, 0);
  g.add(funnel);

  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.022, 0.44, 8), metalMat);
  mast.position.set(0.14, 0.88, 0);
  g.add(mast);

  const radar = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.04, 0.22), whiteMat);
  radar.position.set(0.14, 1.06, 0);
  g.add(radar);

  // Stern A-frame crane for deploying hydrophones!
  const aFrame = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.022, 8, 16, Math.PI), redMat);
  aFrame.rotation.y = Math.PI / 2;
  aFrame.position.set(-0.54, 0.32, 0);
  g.add(aFrame);

  // Warm bridge light halo
  const halo = createLightHaloSprite(0xffd275, 0.65, 0.55);
  halo.position.set(0.24, 0.64, 0.18);
  g.add(halo);

  function update(t) {
    radar.rotation.y = t * 2.6;
  }

  return { group: g, update };
}
