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
  createWoodGrainTexture,
  createWickerTexture,
  createRupiahNoteTexture,
  createRupiahUVGlowTexture,
  createDollarNoteTexture,
  createReceiptTexture,
  createDiegeticPlaqueTexture,
} from './uangTextures.js';

/**
 * Compound 3D Front-Load Washing Machine (12+ sub-parts):
 * - Rubber leveling feet (bottom at local y = 0.000 -> mount machine at y = 0.016!)
 * - Beveled cream-white enamel cabinet + top worktop slab
 * - Recessed control panel with detergent dispenser drawer, rotary knob, LED status lights
 * - Stainless inner drum with rotating paddles, wet denim jeans, glossy water & foam bubbles
 * - Hinged front door bezel + curved translucent glass bowl (`createGlossyLiquidMaterial`)
 */
export function createWashingMachine3D() {
  const root = new THREE.Group();
  root.name = 'compound_washing_machine';

  const bodyMat = createToonMaterial(0xf2f4f7, { roughness: 0.72, outlineThickness: 0.0028 });
  const trimMat = createToonMaterial(0xdbe2ea, { roughness: 0.78, outlineThickness: 0.0024 });
  const darkMat = createToonMaterial(0x1f2937, { roughness: 0.75, outlineThickness: 0.0024 });
  const chromeMat = createMetallicMaterial(0xd1d8e0, { roughness: 0.26, metalness: 0.84 });
  const drumMat = createMetallicMaterial(0x8c9aa8, { roughness: 0.34, metalness: 0.80, side: THREE.DoubleSide });
  const jeansMat = createToonMaterial(0x2d5a88, { roughness: 0.88, outlineThickness: 0.0022 });
  const foamMat = createToonMaterial(0xf8fcff, { roughness: 0.65, outlineThickness: 0.0018 });
  const waterMat = createGlossyLiquidMaterial(0x60c5f1, {
    transparent: true,
    opacity: 0.72,
    outline: false,
  });
  const glassMat = createGlossyLiquidMaterial(0xdff5ff, {
    transparent: true,
    opacity: 0.30,
    roughness: 0.08,
    outline: false,
  });

  // 1. 4 Rubber feet (y = 0.00 -> 0.04)
  [[-0.36, -0.32], [0.36, -0.32], [-0.36, 0.32], [0.36, 0.32]].forEach(([fx, fz]) => {
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.052, 0.04, 12), darkMat);
    foot.position.set(fx, 0.02, fz);
    foot.castShadow = true;
    root.add(foot);
  });

  // 2. Main Enamel Cabinet (height 1.06 -> y = 0.04 to 1.10)
  const cabinet = new THREE.Mesh(new THREE.BoxGeometry(0.92, 1.04, 0.82), bodyMat);
  cabinet.position.set(0, 0.56, 0);
  cabinet.castShadow = true;
  cabinet.receiveShadow = true;
  addCrispEdges(cabinet, 28, 0x161b24, 0.72);
  root.add(cabinet);

  // 3. Beveled Top Slab (y = 1.08 to 1.14)
  const topSlab = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.06, 0.86), trimMat);
  topSlab.position.set(0, 1.11, 0);
  topSlab.castShadow = true;
  topSlab.receiveShadow = true;
  root.add(topSlab);

  // 4. Upper Control Fascia Band (front face z = +0.415)
  const fascia = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.20, 0.03), trimMat);
  fascia.position.set(0, 0.96, 0.415);
  root.add(fascia);

  // Detergent Drawer on left
  const drawer = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.14, 0.035), bodyMat);
  drawer.position.set(-0.27, 0.96, 0.425);
  root.add(drawer);
  const drawerHandle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.025, 0.03), chromeMat);
  drawerHandle.position.set(-0.27, 0.94, 0.445);
  root.add(drawerHandle);

  // Central Rotary Program Dial
  const dialBase = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.072, 0.03, 20), darkMat);
  dialBase.rotation.x = Math.PI / 2;
  dialBase.position.set(0.0, 0.96, 0.435);
  root.add(dialBase);
  const dialKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.056, 0.042, 20), chromeMat);
  dialKnob.rotation.x = Math.PI / 2;
  dialKnob.position.set(0.0, 0.96, 0.452);
  root.add(dialKnob);

  // LED Status Panel + Glowing Indicator Dots
  const ledScreen = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.11, 0.02), darkMat);
  ledScreen.position.set(0.26, 0.96, 0.432);
  root.add(ledScreen);

  const ledDotMat = createFlatMaterial(0x38bdf8);
  const ledDot = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 8), ledDotMat);
  ledDot.position.set(0.20, 0.96, 0.448);
  root.add(ledDot);

  const statusBtnMat = createFlatMaterial(0x4ade80);
  const statusDot = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 8), statusBtnMat);
  statusDot.position.set(0.28, 0.96, 0.448);
  root.add(statusDot);

  // 5. Recessed Drum Interior Cavity (centered at y = 0.49, z = 0.38)
  const drumCenterY = 0.49;
  const drumCavity = new THREE.Mesh(new THREE.CylinderGeometry(0.275, 0.275, 0.34, 24), darkMat);
  drumCavity.rotation.x = Math.PI / 2;
  drumCavity.position.set(0, drumCenterY, 0.25);
  root.add(drumCavity);

  // Rotating Drum Group (jeans + foam + glossy blue water)
  const drumGroup = new THREE.Group();
  drumGroup.position.set(0, drumCenterY, 0.31);
  root.add(drumGroup);

  const innerDrum = new THREE.Mesh(
    new THREE.CylinderGeometry(0.26, 0.26, 0.26, 22, 1, true),
    drumMat
  );
  innerDrum.rotation.x = Math.PI / 2;
  drumGroup.add(innerDrum);

  // 3 Drum Lifter Paddles
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const paddle = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.22), trimMat);
    paddle.position.set(Math.cos(a) * 0.22, Math.sin(a) * 0.22, 0);
    paddle.rotation.z = a;
    drumGroup.add(paddle);
  }

  // Tumbling Denim Jeans Bundle inside Drum (prominently visible through glass!)
  const jeansBundle = new THREE.Group();
  const jeans1 = new THREE.Mesh(new THREE.SphereGeometry(0.135, 14, 12), jeansMat);
  jeans1.scale.set(1.25, 0.90, 0.72);
  jeans1.position.set(0.05, -0.05, 0.05);
  const jeans2 = new THREE.Mesh(new THREE.CapsuleGeometry(0.072, 0.16, 6, 10), jeansMat);
  jeans2.rotation.z = 0.85;
  jeans2.position.set(-0.06, 0.02, 0.06);
  const pocketPatch = new THREE.Mesh(
    new THREE.BoxGeometry(0.07, 0.075, 0.02),
    createToonMaterial(0x1e4068, { outlineThickness: 0.0018 })
  );
  pocketPatch.position.set(0.06, -0.04, 0.12);
  jeansBundle.add(jeans1, jeans2, pocketPatch);
  drumGroup.add(jeansBundle);

  // Glossy Sloshing Water Pool inside bottom of drum
  const waterPool = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.24, 0.14, 18, 1, false, 0, Math.PI),
    waterMat
  );
  waterPool.rotation.set(Math.PI / 2, 0, Math.PI);
  waterPool.position.set(0, -0.04, 0.03);
  drumGroup.add(waterPool);

  // Soap Suds Foam Balls swirling around rim (leaving blue jeans clearly visible!)
  const foamPuffs = [];
  const foamOffsets = [
    [-0.14, 0.09, 0.09, 0.045],
    [0.04, 0.15, 0.09, 0.048],
    [0.15, 0.05, 0.09, 0.042],
    [-0.11, -0.12, 0.09, 0.046],
    [0.11, -0.13, 0.09, 0.040],
  ];
  foamOffsets.forEach(([fx, fy, fz, fr]) => {
    const f = new THREE.Mesh(new THREE.SphereGeometry(fr, 12, 10), foamMat);
    f.position.set(fx, fy, fz);
    drumGroup.add(f);
    foamPuffs.push(f);
  });

  // 6. Hinged Front Door Assembly (pivots cleanly at left hinge x = -0.31, z = 0.42!)
  const doorHinge = new THREE.Group();
  doorHinge.position.set(-0.31, drumCenterY, 0.42);
  root.add(doorHinge);

  const outerRing = new THREE.Mesh(new THREE.TorusGeometry(0.285, 0.048, 14, 30), chromeMat);
  outerRing.position.set(0.31, 0, 0.025);
  outerRing.castShadow = true;
  doorHinge.add(outerRing);

  const innerRing = new THREE.Mesh(new THREE.TorusGeometry(0.235, 0.024, 10, 26), darkMat);
  innerRing.position.set(0.31, 0, 0.025);
  doorHinge.add(innerRing);

  // Curved transparent glass bowl
  const glassDome = new THREE.Mesh(
    new THREE.SphereGeometry(0.235, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.42),
    glassMat
  );
  glassDome.rotation.x = Math.PI / 2;
  glassDome.position.set(0.31, 0, 0.01);
  doorHinge.add(glassDome);

  // Chrome Door Latch Handle on right side of ring
  const latch = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.12, 0.05), darkMat);
  latch.position.set(0.58, 0, 0.04);
  doorHinge.add(latch);

  return {
    root,
    drumGroup,
    doorHinge,
    ledDotMat,
    statusBtnMat,
    foamPuffs,
    jeansBundle,
  };
}

/**
 * Compound Woven Laundry Basket filled with colorful folded clothes + dangling wet denim jeans!
 */
export function createLaundryBasket3D() {
  const root = new THREE.Group();
  root.name = 'laundry_basket';

  const wickerMat = createToonMaterial(0xffffff, {
    map: createWickerTexture(),
    roughness: 0.88,
    outlineThickness: 0.0026,
  });
  const rimMat = createToonMaterial(0x9a6b36, { roughness: 0.84, outlineThickness: 0.0026 });

  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.23, 0.48, 20), wickerMat);
  body.position.y = 0.24;
  body.castShadow = true;
  body.receiveShadow = true;
  root.add(body);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.30, 0.028, 10, 22), rimMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.48;
  root.add(rim);

  // Twin side handles
  [-1, 1].forEach((sx) => {
    const h = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.016, 8, 14, Math.PI), rimMat);
    h.position.set(sx * 0.30, 0.48, 0);
    h.rotation.y = Math.PI / 2;
    root.add(h);
  });

  // Colorful piled laundry inside basket (peach towel, mint tee, cream shirt)
  const clothesData = [
    { color: 0xfb7185, pos: [-0.08, 0.50, -0.04], scale: [1.2, 0.72, 1.0] },
    { color: 0x38bdf8, pos: [0.09, 0.52, -0.05], scale: [1.1, 0.68, 1.0] },
    { color: 0xfde047, pos: [0.0, 0.55, 0.06], scale: [1.0, 0.65, 0.9] },
  ];
  clothesData.forEach((c) => {
    const m = new THREE.Mesh(
      new THREE.SphereGeometry(0.13, 14, 12),
      createToonMaterial(c.color, { roughness: 0.90, outlineThickness: 0.0022 })
    );
    m.scale.set(...c.scale);
    m.position.set(...c.pos);
    m.castShadow = true;
    root.add(m);
  });

  // Wet Denim Jeans draped casually over basket edge!
  const denimMat = createToonMaterial(0x2b5785, { roughness: 0.86, outlineThickness: 0.0024 });
  const jeanTop = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.16, 6, 10), denimMat);
  jeanTop.position.set(0.18, 0.48, 0.16);
  jeanTop.rotation.set(0.55, 0.3, -0.45);
  jeanTop.castShadow = true;
  root.add(jeanTop);

  const jeanLeg = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.24, 6, 10), denimMat);
  jeanLeg.position.set(0.24, 0.30, 0.22);
  jeanLeg.rotation.set(0.2, 0.1, -0.18);
  jeanLeg.castShadow = true;
  root.add(jeanLeg);

  return root;
}

/**
 * Compound Detergent / Softener Bottle (5+ sub-parts: body, handle, neck, cap, front label).
 */
export function createDetergentBottle3D(bodyColor = 0x2563eb, capColor = 0xfacc15, labelColor = 0xffffff) {
  const g = new THREE.Group();
  const bodyMat = createToonMaterial(bodyColor, { roughness: 0.62, outlineThickness: 0.0022 });
  const capMat = createToonMaterial(capColor, { roughness: 0.58, outlineThickness: 0.0020 });
  const labelMat = createToonMaterial(labelColor, {
    roughness: 0.82,
    outline: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.28, 0.11), bodyMat);
  body.position.y = 0.14;
  body.castShadow = true;
  g.add(body);

  const shoulder = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.085, 0.06, 12), bodyMat);
  shoulder.position.set(-0.02, 0.30, 0);
  g.add(shoulder);

  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.06, 12), capMat);
  cap.position.set(-0.02, 0.355, 0);
  g.add(cap);

  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.018, 8, 14, Math.PI), bodyMat);
  handle.rotation.z = -Math.PI / 2;
  handle.position.set(0.09, 0.17, 0);
  g.add(handle);

  // Label offset >= +0.014 forward along +Z normal to guarantee ZERO z-fighting (§9!)
  const label = new THREE.Mesh(new THREE.PlaneGeometry(0.13, 0.14), labelMat);
  label.position.set(-0.005, 0.14, 0.070);
  g.add(label);

  return g;
}

/**
 * Compound Wooden Wall Shelf with brackets (5+ sub-parts).
 */
export function createWallShelf3D(width = 1.45, depth = 0.28) {
  const g = new THREE.Group();
  const woodMat = createToonMaterial(0xffffff, {
    map: createWoodGrainTexture('#a97442', '#704721'),
    roughness: 0.80,
    outlineThickness: 0.0024,
  });
  const bracketMat = createMetallicMaterial(0x334155, { roughness: 0.38 });

  const plank = new THREE.Mesh(new THREE.BoxGeometry(width, 0.055, depth), woodMat);
  plank.castShadow = true;
  plank.receiveShadow = true;
  g.add(plank);

  [-width * 0.36, width * 0.36].forEach((bx) => {
    const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.18, 0.032), bracketMat);
    vBar.position.set(bx, -0.11, -depth * 0.42);
    const hBar = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.032, depth * 0.82), bracketMat);
    hBar.position.set(bx, -0.04, -0.01);
    const diag = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.16, 0.026), bracketMat);
    diag.position.set(bx, -0.10, -depth * 0.12);
    diag.rotation.x = 0.72;
    g.add(vBar, hBar, diag);
  });

  return g;
}

/**
 * Compound Terracotta Potted Plant (pot, rim, soil, 6 sculpted curving leaves).
 */
export function createPottedPlant3D(scale = 1.0) {
  const g = new THREE.Group();
  const potMat = createToonMaterial(0xc86442, { roughness: 0.82, outlineThickness: 0.0024 });
  const soilMat = createToonMaterial(0x3e2718, { roughness: 0.94, outline: false });
  const leafMat = createToonMaterial(0x2e8b57, { roughness: 0.78, outlineThickness: 0.0022 });

  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.13, 0.28, 16), potMat);
  pot.position.y = 0.14;
  pot.castShadow = true;
  pot.receiveShadow = true;
  g.add(pot);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.024, 10, 18), potMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.275;
  g.add(rim);

  const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.165, 0.03, 14), soilMat);
  soil.position.y = 0.26;
  g.add(soil);

  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    const leafGroup = new THREE.Group();
    leafGroup.position.set(0, 0.27, 0);
    leafGroup.rotation.y = a;

    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.24, 8), leafMat);
    stem.position.set(0.05, 0.11, 0);
    stem.rotation.z = -0.35;
    leafGroup.add(stem);

    const blade = new THREE.Mesh(new THREE.SphereGeometry(0.095, 12, 10), leafMat);
    blade.scale.set(1.25, 0.28, 0.62);
    blade.position.set(0.13, 0.24 + (i % 2) * 0.06, 0);
    blade.rotation.z = -0.55;
    blade.castShadow = true;
    leafGroup.add(blade);

    g.add(leafGroup);
  }

  g.scale.setScalar(scale);
  return g;
}

/**
 * Compound Hanging Warm Pendant Lamp with practical light glow halo!
 */
export function createPendantLamp3D(shadeColor = 0xe8b04b) {
  const g = new THREE.Group();
  const cordMat = createToonMaterial(0x1f2937, { outlineThickness: 0.0018 });
  const shadeMat = createToonMaterial(shadeColor, { roughness: 0.55, outlineThickness: 0.0026 });
  const bulbMat = createFlatMaterial(0xfff4c2);

  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.1, 8), cordMat);
  cord.position.y = 0.58;
  g.add(cord);

  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.068, 0.07, 14), cordMat);
  cap.position.y = 0.11;
  g.add(cap);

  const shade = new THREE.Mesh(
    new THREE.ConeGeometry(0.24, 0.20, 20, 1, true),
    createToonMaterial(shadeColor, { side: THREE.DoubleSide, roughness: 0.55, outlineThickness: 0.0026 })
  );
  shade.position.y = 0.0;
  shade.castShadow = true;
  g.add(shade);

  const shadeTop = new THREE.Mesh(new THREE.SphereGeometry(0.07, 14, 10), shadeMat);
  shadeTop.position.y = 0.09;
  g.add(shadeTop);

  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.068, 14, 12), bulbMat);
  bulb.position.y = -0.05;
  g.add(bulb);

  const halo = createLightHaloSprite(0xffd27a, 1.25, 0.55);
  halo.position.y = -0.06;
  g.add(halo);

  return g;
}

/**
 * Stylized 3D Banknote Prop (Rupiah or Dollar) with gentle organic wave & crisp border!
 */
export function createBanknote3D({ type = 'rupiah', width = 0.44, height = 0.22, showWatermarkGlow = false } = {}) {
  const g = new THREE.Group();
  const tex = type === 'dollar'
    ? createDollarNoteTexture()
    : createRupiahNoteTexture({ showWatermarkGlow });

  const geo = new THREE.PlaneGeometry(width, height, 14, 4);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const wave = Math.sin((x / width) * Math.PI * 1.4) * 0.012;
    pos.setZ(i, wave);
  }
  geo.computeVertexNormals();

  const mat = createToonMaterial(0xffffff, {
    map: tex,
    roughness: 0.78,
    side: THREE.DoubleSide,
    outlineThickness: 0.0022,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  g.add(mesh);

  return { group: g, mesh, mat };
}

/**
 * Soggy Paper Receipt Pulp Clump (Babak 1) — lumpy shredded white wet mush + dripping glossy drops!
 */
export function createSoggyPulp3D() {
  const g = new THREE.Group();
  const pulpMat = createToonMaterial(0xeae6dc, { roughness: 0.94, outlineThickness: 0.0024 });
  const grayInkMat = createToonMaterial(0x9ea8b5, { roughness: 0.94, outlineThickness: 0.0018 });
  const dropMat = createGlossyLiquidMaterial(0x7dd3fc, { transparent: true, opacity: 0.85, outlineThickness: 0.0015 });

  // Multi-lump mushy pulp cluster (7+ sub-parts)
  const lumps = [
    [0, 0, 0, 0.088, pulpMat],
    [-0.065, 0.032, 0.02, 0.064, pulpMat],
    [0.068, 0.022, -0.015, 0.062, grayInkMat],
    [0.015, -0.052, 0.03, 0.056, pulpMat],
    [-0.045, -0.045, -0.02, 0.050, grayInkMat],
    [0.042, 0.062, 0.02, 0.046, pulpMat],
  ];
  lumps.forEach(([x, y, z, r, m]) => {
    const s = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), m);
    s.position.set(x, y, z);
    s.scale.set(1.15, 0.85, 0.95);
    s.castShadow = true;
    g.add(s);
  });

  // Torn shredded soggy paper strips hanging down
  [-0.04, 0.035].forEach((sx, idx) => {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.11, 0.014), idx === 0 ? pulpMat : grayInkMat);
    strip.position.set(sx, -0.095, 0.015);
    strip.rotation.z = idx === 0 ? 0.24 : -0.18;
    g.add(strip);
  });

  // Animated glossy water droplets dripping off soggy receipt
  const drops = [];
  for (let i = 0; i < 3; i++) {
    const d = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), dropMat);
    d.scale.set(0.75, 1.35, 0.75);
    d.position.set((i - 1) * 0.045, -0.13 - i * 0.05, 0.02);
    g.add(d);
    drops.push(d);
  }

  return { group: g, drops };
}

/**
 * Compound Solid-Front Wooden Worktable / Counter (`topY` exact, solid cabinet or clear legs per §8!).
 */
export function createWoodenTable3D({
  width = 2.4,
  depth = 1.1,
  height = 0.86,
  solidFront = true,
  topHex = '#a66d3b',
  baseHex = '#59361a',
} = {}) {
  const g = new THREE.Group();
  const topMat = createToonMaterial(0xffffff, {
    map: createWoodGrainTexture(topHex, baseHex),
    roughness: 0.78,
    outlineThickness: 0.0026,
  });
  const baseMat = createToonMaterial(new THREE.Color(baseHex).getHex(), {
    roughness: 0.84,
    outlineThickness: 0.0024,
  });
  const brassMat = createMetallicMaterial(0xd4a346, { roughness: 0.30 });

  // Beveled Tabletop
  const topThick = 0.08;
  const tabletop = new THREE.Mesh(new THREE.BoxGeometry(width + 0.08, topThick, depth + 0.08), topMat);
  tabletop.position.y = height - topThick * 0.5;
  tabletop.castShadow = true;
  tabletop.receiveShadow = true;
  addCrispEdges(tabletop, 28, 0x1a120a, 0.55);
  g.add(tabletop);

  if (solidFront) {
    // Solid cabinet body down to y = 0.016 so standing characters behind never poke legs through (§8!)
    const cabH = height - topThick - 0.016;
    const cab = new THREE.Mesh(new THREE.BoxGeometry(width - 0.06, cabH, depth - 0.06), baseMat);
    cab.position.y = 0.016 + cabH * 0.5;
    cab.castShadow = true;
    cab.receiveShadow = true;
    g.add(cab);

    // 2 Front Drawer Faces + Brass Pull Handles (offset >= +0.016 forward on +Z!)
    const drawerW = (width - 0.32) * 0.5;
    [-width * 0.24, width * 0.24].forEach((dx) => {
      const df = new THREE.Mesh(new THREE.BoxGeometry(drawerW, 0.22, 0.03), topMat);
      df.position.set(dx, height - 0.24, (depth - 0.06) * 0.5 + 0.016);
      g.add(df);
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.14, 10), brassMat);
      handle.rotation.z = Math.PI / 2;
      handle.position.set(dx, height - 0.24, (depth - 0.06) * 0.5 + 0.048);
      g.add(handle);
    });
  } else {
    // Sturdy 4-leg cafe table with apron rail
    const apron = new THREE.Mesh(new THREE.BoxGeometry(width - 0.14, 0.12, depth - 0.14), baseMat);
    apron.position.y = height - topThick - 0.06;
    g.add(apron);

    const legH = height - topThick - 0.016;
    [
      [-width * 0.44, -depth * 0.42],
      [width * 0.44, -depth * 0.42],
      [-width * 0.44, depth * 0.42],
      [width * 0.44, depth * 0.42],
    ].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.085, legH, 0.085), baseMat);
      leg.position.set(lx, 0.016 + legH * 0.5, lz);
      leg.castShadow = true;
      g.add(leg);
    });
  }

  return { group: g, topY: height };
}

/**
 * Compound Diegetic 3D Framed Wall Plaque / Chalkboard (zero z-fighting decal offset +0.018!).
 */
export function createFramedWallPlaque3D(line1, line2 = '', width = 1.48, height = 0.54, opts = {}) {
  const g = new THREE.Group();
  const frameMat = createToonMaterial(opts.frameColor || 0x7c4d25, {
    roughness: 0.78,
    outlineThickness: 0.0026,
  });

  const backing = new THREE.Mesh(new THREE.BoxGeometry(width + 0.08, height + 0.08, 0.055), frameMat);
  backing.castShadow = true;
  backing.receiveShadow = true;
  g.add(backing);

  const tex = createDiegeticPlaqueTexture(line1, line2, opts);
  const faceMat = createToonMaterial(0xffffff, {
    map: tex,
    roughness: 0.85,
    outline: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  // Strictly offset +0.018 outward from backing front (+0.0275) -> z = +0.0455!
  const face = new THREE.Mesh(new THREE.PlaneGeometry(width, height), faceMat);
  face.position.z = 0.046;
  g.add(face);

  // Brass corner rivets
  const rivetMat = createMetallicMaterial(0xe5b950, { outline: false });
  [
    [-width * 0.47, height * 0.44],
    [width * 0.47, height * 0.44],
    [-width * 0.47, -height * 0.44],
    [width * 0.47, -height * 0.44],
  ].forEach(([rx, ry]) => {
    const r = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 8), rivetMat);
    r.position.set(rx, ry, 0.042);
    g.add(r);
  });

  return g;
}

/**
 * Compound Brass 3D Lab Microscope (Babak 2) — horseshoe base, stage, arm, brass tube, eyepiece, focus knobs!
 */
export function createBrassMicroscope3D() {
  const g = new THREE.Group();
  const darkBaseMat = createToonMaterial(0x1f2937, { roughness: 0.65, outlineThickness: 0.0024 });
  const brassMat = createMetallicMaterial(0xdcb04c, { roughness: 0.28, metalness: 0.86 });
  const lensMat = createGlossyLiquidMaterial(0x93c5fd, { transparent: true, opacity: 0.78, outline: false });

  // Heavy horseshoe pedestal base
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.05, 0.36), darkBaseMat);
  base.position.y = 0.025;
  base.castShadow = true;
  g.add(base);

  // Rear pillar & curved C-arm
  const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.046, 0.36, 12), brassMat);
  pillar.position.set(0, 0.22, -0.11);
  pillar.castShadow = true;
  g.add(pillar);

  const arm = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.028, 10, 18, Math.PI * 0.9), brassMat);
  arm.rotation.y = Math.PI / 2;
  arm.rotation.z = -Math.PI * 0.45;
  arm.position.set(0, 0.38, -0.02);
  g.add(arm);

  // Specimen stage plate
  const stage = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.024, 0.24), darkBaseMat);
  stage.position.set(0, 0.26, 0.02);
  stage.castShadow = true;
  g.add(stage);

  // Angled brass optical barrel + objective + eyepiece
  const barrelGroup = new THREE.Group();
  barrelGroup.position.set(0, 0.45, 0.04);
  barrelGroup.rotation.x = 0.18;
  g.add(barrelGroup);

  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.045, 0.30, 16), brassMat);
  barrel.castShadow = true;
  barrelGroup.add(barrel);

  const eyepiece = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.042, 0.06, 16), darkBaseMat);
  eyepiece.position.y = 0.17;
  barrelGroup.add(eyepiece);

  const objective = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.022, 0.08, 14), brassMat);
  objective.position.y = -0.17;
  barrelGroup.add(objective);

  const lens = new THREE.Mesh(new THREE.SphereGeometry(0.020, 10, 8), lensMat);
  lens.position.y = -0.21;
  barrelGroup.add(lens);

  // Twin side focus knobs
  [-0.08, 0.08].forEach((kx) => {
    const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.026, 14), brassMat);
    knob.rotation.z = Math.PI / 2;
    knob.position.set(kx, 0.40, -0.09);
    g.add(knob);
  });

  return g;
}

/**
 * Compound Leather Wallet (Babak 2 & Babak 6) with stitching + banknote slot!
 */
export function createLeatherWallet3D() {
  const g = new THREE.Group();
  const leatherMat = createToonMaterial(0x6b3e26, { roughness: 0.80, outlineThickness: 0.0024 });
  const innerMat = createToonMaterial(0x4a2918, { roughness: 0.86, outlineThickness: 0.0018 });
  const stitchMat = createToonMaterial(0xe9c46a, { outline: false });
  const cardMat = createToonMaterial(0x0ea5e9, { roughness: 0.60, outlineThickness: 0.0018 });

  const backFlap = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.20, 0.03), leatherMat);
  backFlap.castShadow = true;
  g.add(backFlap);

  const frontFlap = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.19, 0.03), leatherMat);
  frontFlap.position.set(0, -0.005, 0.055);
  frontFlap.rotation.x = 0.12;
  frontFlap.castShadow = true;
  g.add(frontFlap);

  const bottomSpine = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.03, 0.075), innerMat);
  bottomSpine.position.set(0, -0.095, 0.026);
  g.add(bottomSpine);

  const strap = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.04, 0.095), stitchMat);
  strap.position.set(0, 0.085, 0.03);
  g.add(strap);

  const cardPeek = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.07, 0.012), cardMat);
  cardPeek.position.set(-0.07, 0.09, 0.025);
  cardPeek.rotation.z = 0.08;
  g.add(cardPeek);

  return g;
}

/**
 * Compound 3D Cotton Boll (Multi-puff white fluffy cotton spheres + dried brown calyx petals!).
 */
export function createCottonBoll3D(scale = 1.0) {
  const g = new THREE.Group();
  const puffMat = createToonMaterial(0xfefcf5, { roughness: 0.92, outlineThickness: 0.0024 });
  const calyxMat = createToonMaterial(0x6b4423, { roughness: 0.88, outlineThickness: 0.0022 });
  const stemMat = createToonMaterial(0x4b3621, { roughness: 0.90, outlineThickness: 0.0020 });

  // Stem
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.022, 0.14, 8), stemMat);
  stem.position.y = -0.06;
  g.add(stem);

  // 4 Calyx pointed dried leaves cupping the cotton puffs
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    const petal = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.13, 6), calyxMat);
    petal.position.set(Math.cos(a) * 0.075, 0.02, Math.sin(a) * 0.075);
    petal.rotation.set(Math.sin(a) * 0.72, 0, -Math.cos(a) * 0.72);
    petal.castShadow = true;
    g.add(petal);
  }

  // 5 Fluffy overlapping cotton puffs
  const puffPos = [
    [0, 0.11, 0, 0.085],
    [0.068, 0.08, 0.04, 0.074],
    [-0.068, 0.08, 0.04, 0.074],
    [0.045, 0.085, -0.06, 0.072],
    [-0.045, 0.085, -0.06, 0.072],
  ];
  puffPos.forEach(([px, py, pz, pr]) => {
    const p = new THREE.Mesh(new THREE.SphereGeometry(pr, 14, 12), puffMat);
    p.position.set(px, py, pz);
    p.castShadow = true;
    g.add(p);
  });

  g.scale.setScalar(scale);
  return g;
}

/**
 * Compound Linen Yarn Spool (wooden flanges + wound natural beige linen fibers).
 */
export function createLinenSpool3D(scale = 1.0) {
  const g = new THREE.Group();
  const woodMat = createToonMaterial(0x9a6537, { roughness: 0.82, outlineThickness: 0.0022 });
  const yarnMat = createToonMaterial(0xe5d3b3, { roughness: 0.92, outlineThickness: 0.0022 });
  const ringMat = createToonMaterial(0xd4bc94, { roughness: 0.94, outline: false });

  const botFlange = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.028, 18), woodMat);
  botFlange.position.y = 0.014;
  botFlange.castShadow = true;
  g.add(botFlange);

  const topFlange = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.028, 18), woodMat);
  topFlange.position.y = 0.256;
  topFlange.castShadow = true;
  g.add(topFlange);

  const yarnCore = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.088, 0.214, 18), yarnMat);
  yarnCore.position.y = 0.135;
  yarnCore.castShadow = true;
  g.add(yarnCore);

  // Wound thread ribs
  for (let i = 0; i < 6; i++) {
    const rib = new THREE.Mesh(new THREE.TorusGeometry(0.089, 0.011, 6, 18), ringMat);
    rib.rotation.x = Math.PI / 2;
    rib.position.y = 0.048 + i * 0.035;
    g.add(rib);
  }

  g.scale.setScalar(scale);
  return g;
}

/**
 * Compound Cafe Ceramic Coffee Mug with rising steam puffs (Babak 6).
 */
export function createCoffeeCup3D() {
  const g = new THREE.Group();
  const cupMat = createToonMaterial(0xfef3c7, { roughness: 0.55, outlineThickness: 0.0022 });
  const coffeeMat = createGlossyLiquidMaterial(0x3b1f0e, { roughness: 0.15, outline: false });
  const saucerMat = createToonMaterial(0xfde68a, { roughness: 0.62, outlineThickness: 0.0022 });
  const steamMat = createToonMaterial(0xffffff, { transparent: true, opacity: 0.55, outline: false });

  const saucer = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.022, 18), saucerMat);
  saucer.position.y = 0.011;
  saucer.castShadow = true;
  g.add(saucer);

  const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.088, 0.17, 18), cupMat);
  mug.position.y = 0.105;
  mug.castShadow = true;
  g.add(mug);

  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.015, 8, 14, Math.PI * 1.4), cupMat);
  handle.position.set(0.105, 0.11, 0);
  handle.rotation.z = -Math.PI * 0.7;
  g.add(handle);

  const liquid = new THREE.Mesh(new THREE.CylinderGeometry(0.094, 0.094, 0.015, 16), coffeeMat);
  liquid.position.y = 0.178;
  g.add(liquid);

  const steamPuffs = [];
  for (let i = 0; i < 4; i++) {
    const sp = new THREE.Mesh(new THREE.SphereGeometry(0.032 + i * 0.008, 10, 8), steamMat);
    sp.position.set(0, 0.24 + i * 0.08, 0);
    g.add(sp);
    steamPuffs.push(sp);
  }

  return { group: g, steamPuffs };
}

/**
 * Paper Shopping Receipt Mesh (flat curled slip on lab table in Babak 2).
 */
export function createPaperReceiptProp3D() {
  const g = new THREE.Group();
  const geo = new THREE.PlaneGeometry(0.24, 0.44, 6, 12);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    pos.setZ(i, Math.sin(y * 8.0) * 0.012);
  }
  geo.computeVertexNormals();
  const mat = createToonMaterial(0xffffff, {
    map: createReceiptTexture(),
    roughness: 0.88,
    side: THREE.DoubleSide,
    outlineThickness: 0.0020,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.022;
  mesh.castShadow = true;
  g.add(mesh);
  return g;
}

/**
 * UV Glow Overlay Plane matching createBanknote3D geometry for Babak 5 Beat 4!
 */
export function createBanknoteUVLayer3D(width = 0.72, height = 0.36) {
  const mat = createFlatMaterial(0xffffff, {
    map: createRupiahUVGlowTexture(),
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, height), mat);
  mesh.renderOrder = 8;
  return { mesh, mat };
}
