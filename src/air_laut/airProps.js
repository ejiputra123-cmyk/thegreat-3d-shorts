import * as THREE from 'three';
import {
  createToonMaterial,
  createMetallicMaterial,
  createGlossyLiquidMaterial,
  createFlatMaterial,
} from '../toonMaterials.js';
import {
  createWoodPlankTexture,
  createAirSignTexture,
} from './airTextures.js';

function enableShadows(obj, cast = true, receive = true) {
  obj.traverse((c) => {
    if (c.isMesh) {
      c.castShadow = cast;
      c.receiveShadow = receive;
    }
  });
}

/**
 * Diegetic Wooden Signpost (mounted firmly on ground/soil, NEVER in water!)
 * Enforces +0.018 normal offset + polygonOffset to guarantee ZERO z-fighting!
 */
export function createDiegeticWoodSign(line1, line2 = '', width = 1.15, height = 0.44, postHeight = 1.25, opts = {}) {
  const g = new THREE.Group();
  const woodMat = createToonMaterial(0xffffff, {
    map: createWoodPlankTexture('#85552c'),
    roughness: 0.80,
    outlineThickness: 0.0028,
  });
  const faceMat = createToonMaterial(0xffffff, {
    map: createAirSignTexture(line1, line2, opts),
    roughness: 0.78,
    outlineThickness: 0.0020,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  // Wooden post anchored at y = 0 (bottom sits cleanly at groundTopY!)
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.050, postHeight, 10), woodMat);
  post.position.y = postHeight * 0.5;
  g.add(post);

  const boardY = postHeight;
  const backing = new THREE.Mesh(new THREE.BoxGeometry(width + 0.08, height + 0.08, 0.08), woodMat);
  backing.position.y = boardY;
  g.add(backing);

  // Strict >= +0.016 normal clearance in front of backing front face (0.04 + 0.018 = 0.058)
  const face = new THREE.Mesh(new THREE.PlaneGeometry(width, height), faceMat);
  face.position.set(0, boardY, 0.058);
  face.userData.noOutline = true;
  g.add(face);

  enableShadows(g, true, true);
  return g;
}

/**
 * Compound Tropical Coconut Palm Tree (curved trunk + 8 fronds + 3 coconuts).
 */
export function createCoastalPalmTree3D(height = 3.2) {
  const g = new THREE.Group();
  const trunkMat = createToonMaterial(0xffffff, {
    map: createWoodPlankTexture('#9a6b42'),
    roughness: 0.86,
    outlineThickness: 0.0026,
  });
  const frondMat = createToonMaterial(0x22c55e, { roughness: 0.72, outlineThickness: 0.0024 });
  const cocoMat = createToonMaterial(0x5c3a1e, { roughness: 0.82, outlineThickness: 0.0020 });

  const segs = 8;
  let curX = 0;
  let curY = 0;
  for (let i = 0; i < segs; i++) {
    const sh = height / segs;
    const rBot = 0.14 - i * 0.010;
    const rTop = 0.13 - i * 0.010;
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, sh + 0.04, 10), trunkMat);
    const lean = i * 0.035;
    seg.position.set(curX + Math.sin(lean) * 0.04, curY + sh * 0.5, 0);
    seg.rotation.z = -lean * 0.5;
    g.add(seg);
    curX += Math.sin(lean) * 0.06;
    curY += sh;
  }

  for (let c = 0; c < 3; c++) {
    const ca = (c / 3) * Math.PI * 2;
    const coco = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), cocoMat);
    coco.position.set(curX + Math.cos(ca) * 0.10, curY - 0.06, Math.sin(ca) * 0.10);
    g.add(coco);
  }

  for (let f = 0; f < 8; f++) {
    const fa = (f / 8) * Math.PI * 2 + 0.15;
    const frondPivot = new THREE.Group();
    frondPivot.position.set(curX, curY + 0.02, 0);
    frondPivot.rotation.y = fa;
    frondPivot.rotation.z = -0.32 - (f % 2) * 0.16;
    g.add(frondPivot);

    const blade1 = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.04, 0.25), frondMat);
    blade1.position.set(0.39, 0.02, 0);
    frondPivot.add(blade1);

    const blade2 = new THREE.Mesh(new THREE.BoxGeometry(0.70, 0.035, 0.19), frondMat);
    blade2.position.set(0.98, -0.14, 0);
    blade2.rotation.z = -0.45;
    frondPivot.add(blade2);
  }

  enableShadows(g, true, true);
  return g;
}

/**
 * Compound Beach Umbrella (pole planted cleanly at y=0 + 8 alternating striped canopy panels + finial).
 */
export function createCoastalUmbrella3D() {
  const g = new THREE.Group();
  const poleMat = createMetallicMaterial(0xe2e8f0, { roughness: 0.26, metalness: 0.85 });
  const coralMat = createToonMaterial(0xf43f5e, { roughness: 0.78, outlineThickness: 0.0026 });
  const creamMat = createToonMaterial(0xfff7ed, { roughness: 0.78, outlineThickness: 0.0026 });

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.040, 2.35, 10), poleMat);
  pole.position.y = 1.175;
  g.add(pole);

  for (let i = 0; i < 8; i++) {
    const slice = new THREE.Mesh(
      new THREE.ConeGeometry(1.16, 0.48, 8, 1, false, (i / 8) * Math.PI * 2, (Math.PI * 2) / 8 + 0.02),
      i % 2 === 0 ? coralMat : creamMat
    );
    slice.position.y = 2.18;
    g.add(slice);
  }

  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), poleMat);
  finial.position.y = 2.44;
  g.add(finial);

  enableShadows(g, true, true);
  return g;
}

/**
 * Compound Toy Beach Bucket + Shovel + Sand Pile.
 */
export function createBeachBucketAndShovel() {
  const g = new THREE.Group();
  const bucketMat = createToonMaterial(0xef4444, { roughness: 0.62, outlineThickness: 0.0024 });
  const rimMat = createToonMaterial(0xfacc15, { roughness: 0.62, outlineThickness: 0.0020 });
  const shovelMat = createToonMaterial(0x0ea5e9, { roughness: 0.58, outlineThickness: 0.0020 });
  const handleMat = createMetallicMaterial(0xcbd5e1);

  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.105, 0.24, 16), bucketMat);
  cup.position.y = 0.12;
  g.add(cup);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.142, 0.016, 8, 18), rimMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.235;
  g.add(rim);

  const wire = new THREE.Mesh(new THREE.TorusGeometry(0.135, 0.008, 6, 16, Math.PI), handleMat);
  wire.position.y = 0.22;
  wire.rotation.x = 0.55;
  g.add(wire);

  // Shovel leaning beside bucket
  const shShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.26, 8), shovelMat);
  shShaft.position.set(0.19, 0.14, 0.04);
  shShaft.rotation.z = -0.35;
  g.add(shShaft);

  const shScoop = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.02, 0.11), rimMat);
  shScoop.position.set(0.24, 0.02, 0.04);
  shScoop.rotation.z = -0.20;
  g.add(shScoop);

  enableShadows(g, true, true);
  return g;
}

/**
 * Compound Beach Seashells + Starfish Cluster.
 */
export function createSeashellCluster() {
  const g = new THREE.Group();
  const shellMat = createToonMaterial(0xfecdd3, { roughness: 0.68, outlineThickness: 0.002 });
  const creamMat = createToonMaterial(0xfef3c7, { roughness: 0.68, outlineThickness: 0.002 });
  const starMat = createToonMaterial(0xfb7185, { roughness: 0.72, outlineThickness: 0.002 });

  const s1 = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.14, 10), shellMat);
  s1.rotation.z = Math.PI / 2 - 0.1;
  s1.position.set(-0.08, 0.035, 0.04);
  g.add(s1);

  const s2 = new THREE.Mesh(new THREE.SphereGeometry(0.062, 10, 8), creamMat);
  s2.scale.set(1.2, 0.45, 1.0);
  s2.position.set(0.09, 0.025, 0.02);
  g.add(s2);

  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const arm = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.085, 6), starMat);
    arm.position.set(0.01 + Math.cos(a) * 0.04, 0.018, -0.09 + Math.sin(a) * 0.04);
    arm.rotation.set(Math.PI / 2, 0, -a + Math.PI / 2);
    g.add(arm);
  }

  enableShadows(g, true, true);
  return g;
}

/**
 * Compound Beach Lifebuoy Ring (red/white quarters + rope grip loop).
 */
export function createBeachLifebuoy() {
  const g = new THREE.Group();
  const whiteMat = createToonMaterial(0xf8fafc, { roughness: 0.62, outlineThickness: 0.0024 });
  const redMat = createToonMaterial(0xef4444, { roughness: 0.62, outlineThickness: 0.0024 });
  const ropeMat = createToonMaterial(0xd6b078, { roughness: 0.85, outlineThickness: 0.0018 });

  const torus = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.075, 12, 24), whiteMat);
  g.add(torus);

  for (let i = 0; i < 4; i++) {
    const band = new THREE.Mesh(
      new THREE.TorusGeometry(0.24, 0.079, 10, 12, Math.PI * 0.24),
      redMat
    );
    band.rotation.z = (i * Math.PI) / 2 - Math.PI * 0.12;
    g.add(band);
  }

  const rope = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.012, 6, 20), ropeMat);
  g.add(rope);

  enableShadows(g, true, true);
  return g;
}

/**
 * Articulated 3D Seagull with body, head, yellow beak, tail, and 2 hinged flapping wings!
 */
export function createSeagull3D() {
  const g = new THREE.Group();
  const whiteMat = createToonMaterial(0xf8fafc, { roughness: 0.72, outlineThickness: 0.0024 });
  const tipMat = createToonMaterial(0x334155, { roughness: 0.75, outlineThickness: 0.0022 });
  const beakMat = createToonMaterial(0xf59e0b, { roughness: 0.62, outlineThickness: 0.002 });

  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.16, 6, 10), whiteMat);
  body.rotation.x = Math.PI / 2;
  g.add(body);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), whiteMat);
  head.position.set(0, 0.03, 0.13);
  g.add(head);

  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.08, 8), beakMat);
  beak.rotation.x = Math.PI / 2;
  beak.position.set(0, 0.022, 0.20);
  g.add(beak);

  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.018, 0.10), tipMat);
  tail.position.set(0, 0.01, -0.14);
  g.add(tail);

  function buildWing(sideSign) {
    const pivot = new THREE.Group();
    pivot.position.set(sideSign * 0.04, 0.02, 0.02);
    const inner = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.022, 0.11), whiteMat);
    inner.position.set(sideSign * 0.12, 0, 0);
    pivot.add(inner);
    const outer = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.018, 0.08), tipMat);
    outer.position.set(sideSign * 0.30, -0.01, -0.02);
    outer.rotation.y = -sideSign * 0.22;
    pivot.add(outer);
    g.add(pivot);
    return pivot;
  }

  const leftWing = buildWing(1);
  const rightWing = buildWing(-1);
  enableShadows(g, true, false);
  return { group: g, leftWing, rightWing };
}

/**
 * Multi-puff 3D Fluffy Cloud Cluster (6 overlapping spheres).
 */
export function createCloudCluster3D(color = 0xffffff, scale = 1.0) {
  const g = new THREE.Group();
  g.scale.setScalar(scale);
  const mat = createToonMaterial(color, { roughness: 0.88, outlineThickness: 0.0022 });
  [
    [0, 0, 0, 0.36],
    [-0.30, -0.05, 0.04, 0.27],
    [0.32, -0.04, 0.03, 0.28],
    [-0.14, 0.16, -0.04, 0.25],
    [0.16, 0.14, -0.02, 0.24],
    [0.02, -0.08, 0.12, 0.22],
  ].forEach(([cx, cy, cz, r]) => {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), mat);
    puff.position.set(cx, cy, cz);
    g.add(puff);
  });
  return g;
}

/**
 * Compound Wooden River Footbridge spanning across riverbanks cleanly (deck top at y = 0.68!).
 */
export function createWoodenRiverBridge() {
  const g = new THREE.Group();
  const woodMat = createToonMaterial(0xffffff, {
    map: createWoodPlankTexture('#8c5b32'),
    roughness: 0.82,
    outlineThickness: 0.0026,
  });
  const postMat = createToonMaterial(0xffffff, {
    map: createWoodPlankTexture('#664020'),
    roughness: 0.84,
    outlineThickness: 0.0026,
  });

  // 2 Solid side stringers spanning x = -1.08 .. +1.08 at deck height
  [-0.36, 0.36].forEach((sz) => {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(2.22, 0.09, 0.09), postMat);
    beam.position.set(0, 0.59, sz);
    g.add(beam);
  });

  // 11 individual wooden deck planks (top surface === 0.63 + 0.05/2 = 0.655? Let's make exact top === 0.680!)
  // Plank centered at y = 0.650, height = 0.060 -> exact top = 0.680!
  for (let i = 0; i < 11; i++) {
    const px = -0.95 + i * 0.19;
    const plank = new THREE.Mesh(new THREE.BoxGeometry(0.165, 0.06, 0.86), woodMat);
    plank.position.set(px, 0.65, 0);
    g.add(plank);
  }

  // 8 Vertical handrail posts anchored into riverbanks / stringers + 2 top rails
  [-0.95, -0.32, 0.32, 0.95].forEach((px) => {
    [-0.39, 0.39].forEach((pz) => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.62, 0.075), postMat);
      post.position.set(px, 0.82, pz);
      g.add(post);
    });
  });

  [-0.39, 0.39].forEach((rz) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.06, 0.07), woodMat);
    rail.position.set(0, 1.11, rz);
    g.add(rail);
  });

  enableShadows(g, true, true);
  return g;
}

/**
 * Compound Lush Coastal Tree (trunk + 5 layered foliage spheres).
 */
export function createCoastalTree3D(scale = 1.0) {
  const g = new THREE.Group();
  g.scale.setScalar(scale);
  const trunkMat = createToonMaterial(0xffffff, {
    map: createWoodPlankTexture('#784c2a'),
    roughness: 0.85,
    outlineThickness: 0.0026,
  });
  const leafMat = createToonMaterial(0x2e8b47, { roughness: 0.78, outlineThickness: 0.0024 });

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.13, 0.95, 10), trunkMat);
  trunk.position.y = 0.475;
  g.add(trunk);

  [
    [0, 1.12, 0, 0.42],
    [-0.24, 0.98, 0.12, 0.30],
    [0.24, 1.00, 0.10, 0.30],
    [0, 1.02, -0.22, 0.28],
    [0.04, 1.38, 0.02, 0.28],
  ].forEach(([cx, cy, cz, r]) => {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), leafMat);
    puff.position.set(cx, cy, cz);
    g.add(puff);
  });

  enableShadows(g, true, true);
  return g;
}

/**
 * Chunky 3D Yellow Question Mark Icon ("?") for curious beats.
 */
export function createQuestionMark3D() {
  const g = new THREE.Group();
  const mat = createToonMaterial(0xfacc15, {
    emissive: 0xca8a04,
    emissiveIntensity: 0.22,
    outlineThickness: 0.0028,
  });
  const hook = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.036, 8, 16, Math.PI * 1.38), mat);
  hook.rotation.z = -0.35;
  hook.position.y = 0.14;
  g.add(hook);

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.09, 8), mat);
  stem.position.y = 0.03;
  g.add(stem);

  const dot = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 8), mat);
  dot.position.y = -0.08;
  g.add(dot);

  enableShadows(g, true, false);
  return g;
}

/**
 * Floating 3D CO2 Molecule Cluster + Clean Diegetic Plaque ("CO2") with +0.018 offset.
 */
export function createCO2Marker3D() {
  const g = new THREE.Group();
  const cMat = createToonMaterial(0x334155, { roughness: 0.60, outlineThickness: 0.0022 });
  const oMat = createToonMaterial(0xef4444, { roughness: 0.58, outlineThickness: 0.0022 });

  const carbon = new THREE.Mesh(new THREE.SphereGeometry(0.072, 12, 10), cMat);
  g.add(carbon);
  [-0.125, 0.125].forEach((ox) => {
    const oxAtom = new THREE.Mesh(new THREE.SphereGeometry(0.056, 10, 8), oMat);
    oxAtom.position.x = ox;
    g.add(oxAtom);
  });

  const badgeMat = createToonMaterial(0xffffff, {
    map: createAirSignTexture('CO₂', '', {
      bgTop: '#f1f5f9', bgBot: '#cbd5e1', border: '#334155', text1: '#0f172a',
    }),
    roughness: 0.72,
    outlineThickness: 0.0018,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const backing = new THREE.Mesh(
    new THREE.BoxGeometry(0.38, 0.18, 0.04),
    createToonMaterial(0x334155, { roughness: 0.72, outlineThickness: 0.002 })
  );
  backing.position.set(0, 0.17, 0);
  g.add(backing);

  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.15), badgeMat);
  face.position.set(0, 0.17, 0.038); // +0.018 in front of backing front face!
  face.userData.noOutline = true;
  g.add(face);

  enableShadows(g, true, false);
  return g;
}

/**
 * Articulated Deep-Sea Fish (body + dorsal/pectoral fins + hinged tail + eyes) for Act 5A.
 */
export function createDeepSeaFish3D(color = 0x38bdf8) {
  const g = new THREE.Group();
  const bodyMat = createToonMaterial(color, { roughness: 0.60, outlineThickness: 0.0024 });
  const finMat = createToonMaterial(0xfef08a, { roughness: 0.65, outlineThickness: 0.0020 });
  const eyeMat = createFlatMaterial(0xffffff);
  const pupilMat = createFlatMaterial(0x0f172a);

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 12), bodyMat);
  body.scale.set(1.55, 0.85, 0.62);
  g.add(body);

  const dorsal = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.11, 6), finMat);
  dorsal.position.set(-0.02, 0.10, 0);
  dorsal.rotation.z = 0.45;
  g.add(dorsal);

  const tailPivot = new THREE.Group();
  tailPivot.position.set(-0.16, 0, 0);
  g.add(tailPivot);
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.14, 6), finMat);
  tail.rotation.z = -Math.PI / 2;
  tail.position.x = -0.06;
  tailPivot.add(tail);

  [-1, 1].forEach((side) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 8), eyeMat);
    eye.position.set(0.11, 0.025, side * 0.052);
    eye.userData.noOutline = true;
    g.add(eye);
    const pup = new THREE.Mesh(new THREE.SphereGeometry(0.013, 6, 6), pupilMat);
    pup.position.set(0.125, 0.025, side * 0.062);
    pup.userData.noOutline = true;
    g.add(pup);
  });

  return { group: g, tailPivot };
}

/**
 * Compound Miniature City Car (body + cabin + 4 wheels + headlights) for Act 5B skyscraper scale!
 */
export function createMiniCityCar3D(color = 0xef4444) {
  const g = new THREE.Group();
  const bodyMat = createToonMaterial(color, { roughness: 0.55, outlineThickness: 0.0022 });
  const glassMat = createGlossyLiquidMaterial(0xbae6fd, { clearcoat: 1.0, roughness: 0.10, outlineThickness: 0.0018 });
  const tireMat = createToonMaterial(0x1e293b, { roughness: 0.80, outlineThickness: 0.0018 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.10, 0.16), bodyMat);
  body.position.y = 0.07;
  g.add(body);

  const cabin = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 0.14), glassMat);
  cabin.position.set(-0.01, 0.15, 0);
  g.add(cabin);

  [[-0.095, -0.08], [0.095, -0.08], [-0.095, 0.08], [0.095, 0.08]].forEach(([wx, wz]) => {
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.028, 12), tireMat);
    wheel.rotation.x = Math.PI / 2;
    wheel.position.set(wx, 0.038, wz);
    g.add(wheel);
  });

  enableShadows(g, true, true);
  return g;
}

/**
 * Compound Glass Seawater Vial (clearcoat bottle + cork + glowing ocean blue liquid + tiny salt cubes) for Act 6!
 */
export function createSeawaterVial3D() {
  const g = new THREE.Group();
  const glassMat = createGlossyLiquidMaterial(0xe0f2fe, {
    transparent: true,
    opacity: 0.50,
    clearcoat: 1.0,
    roughness: 0.06,
    outlineThickness: 0.0020,
  });
  const waterMat = createGlossyLiquidMaterial(0x0ea5e9, {
    transparent: true,
    opacity: 0.78,
    clearcoat: 1.0,
    outline: false,
  });
  const corkMat = createToonMaterial(0xb47b48, { roughness: 0.88, outlineThickness: 0.0020 });
  const saltMat = createToonMaterial(0xffffff, { roughness: 0.35, outlineThickness: 0.0014 });

  const bottle = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.24, 16), glassMat);
  bottle.position.y = 0.12;
  g.add(bottle);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.064, 0.06, 14), glassMat);
  neck.position.y = 0.26;
  g.add(neck);

  const cork = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.038, 0.06, 12), corkMat);
  cork.position.y = 0.305;
  g.add(cork);

  const liq = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.14, 14), waterMat);
  liq.position.y = 0.095;
  liq.userData.noOutline = true;
  g.add(liq);

  [[-0.025, 0.05, 0.02], [0.022, 0.06, -0.015], [0.0, 0.09, 0.01]].forEach(([sx, sy, sz]) => {
    const cube = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.022, 0.022), saltMat);
    cube.position.set(sx, sy, sz);
    cube.rotation.set(0.4, 0.6, 0.3);
    g.add(cube);
  });

  enableShadows(g, true, true);
  return g;
}
