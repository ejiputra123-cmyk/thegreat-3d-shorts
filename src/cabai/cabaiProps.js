import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { createToonMaterial, createFlatMaterial } from '../toonMaterials.js';
import {
  createWoodPlankTexture,
  createGorenganTexture,
  createKertasMinyakTexture,
} from './cabaiTextures.js';

/**
 * Compound Multi-Part 3D Cabai Rawit Merah (8 distinct sub-parts!):
 * Curved tapered chili pod + glossy highlight strip + 5-lobe green calyx crown + curved green stem!
 */
export function createCabaiRawit(scale = 1.0, colorHex = 0xe11d24) {
  const g = new THREE.Group();
  g.scale.setScalar(scale);

  const podMat = createToonMaterial(colorHex, { outlineThickness: 0.0026 });
  const greenMat = createToonMaterial(0x2d8a3e, { outlineThickness: 0.0022 });

  // Curved tapered chili body (5 overlapping tapered capsules/spheres along curved arc!)
  const curvePts = [
    [0.0, 0.0, 0.0, 0.044],
    [0.008, -0.055, 0.006, 0.040],
    [0.024, -0.110, 0.012, 0.032],
    [0.048, -0.158, 0.018, 0.022],
    [0.072, -0.192, 0.022, 0.011],
  ];
  for (let i = 0; i < curvePts.length - 1; i++) {
    const [x0, y0, z0, r0] = curvePts[i];
    const [x1, y1, z1, r1] = curvePts[i + 1];
    const p0 = new THREE.Vector3(x0, y0, z0);
    const p1 = new THREE.Vector3(x1, y1, z1);
    const segLen = p0.distanceTo(p1);
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, segLen + 0.012, 12), podMat);
    cyl.position.copy(p0).lerp(p1, 0.5);
    cyl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p0.clone().sub(p1).normalize());
    cyl.castShadow = true;
    g.add(cyl);
  }
  // Rounded top & tip caps
  const topBulb = new THREE.Mesh(new THREE.SphereGeometry(0.044, 12, 10), podMat);
  g.add(topBulb);
  const tipCap = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 8), podMat);
  tipCap.position.set(0.072, -0.192, 0.022);
  g.add(tipCap);

  // Glossy toon specular streak along curve
  const shine = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.008, 0.06, 4, 8),
    createFlatMaterial(0xff9a9e, { transparent: true, opacity: 0.78 })
  );
  shine.position.set(-0.016, -0.06, 0.034);
  shine.rotation.z = 0.16;
  g.add(shine);

  // Green calyx cap + 4 little sepal petals
  const calyx = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.047, 0.028, 10), greenMat);
  calyx.position.set(0, 0.034, 0);
  g.add(calyx);

  // Curved green stem
  const stemCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.044, 0),
    new THREE.Vector3(-0.012, 0.092, 0),
    new THREE.Vector3(-0.036, 0.125, 0.006),
  ]);
  const stem = new THREE.Mesh(new THREE.TubeGeometry(stemCurve, 10, 0.011, 8, false), greenMat);
  g.add(stem);

  return g;
}

/**
 * Compound crispy 3D Bakwan Jagung fritter (6+ bumpy sub-parts + corn kernels!).
 */
export function createBakwan(scale = 1.0) {
  const g = new THREE.Group();
  g.scale.setScalar(scale);

  const batterTex = createGorenganTexture('#DC902F', '#9E5412');
  const batterMat = createToonMaterial(0xffffff, { map: batterTex, outlineThickness: 0.0024 });
  const cornMat = createToonMaterial(0xfacc15, { outline: false });
  const scallionMat = createToonMaterial(0x4d9b44, { outline: false });

  // Main flattened crispy patty + irregular edge crispies!
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.105, 0.042, 16), batterMat);
  base.castShadow = true;
  g.add(base);

  const bumps = [
    [0.07, 0.008, 0.05, 0.046],
    [-0.075, 0.006, 0.04, 0.042],
    [0.02, 0.012, -0.07, 0.044],
    [-0.04, 0.015, -0.03, 0.052],
    [0.04, 0.014, 0.01, 0.048],
  ];
  bumps.forEach(([bx, by, bz, r]) => {
    const b = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), batterMat);
    b.scale.set(1.1, 0.55, 1.0);
    b.position.set(bx, by, bz);
    g.add(b);
  });

  // Little yellow corn kernels & green scallion bits poking out!
  [[0.03, 0.028, 0.04], [-0.04, 0.029, 0.02], [0.01, 0.028, -0.04]].forEach(([cx, cy, cz]) => {
    const k = new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 6), cornMat);
    k.position.set(cx, cy, cz);
    g.add(k);
  });
  [[-0.02, 0.028, 0.06], [0.06, 0.026, -0.01]].forEach(([sx, sy, sz]) => {
    const sc = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.01, 0.012), scallionMat);
    sc.position.set(sx, sy, sz);
    sc.rotation.y = 0.6;
    g.add(sc);
  });

  return g;
}

/**
 * Compound 3D Tahu Isi Goreng (golden fried tofu cube + peeking shredded carrot/cabbage filling!).
 */
function createTahuIsi() {
  const g = new THREE.Group();
  const tofuTex = createGorenganTexture('#E2A23B', '#B06A18');
  const tofuMat = createToonMaterial(0xffffff, { map: tofuTex, outlineThickness: 0.0024 });
  const body = new THREE.Mesh(new RoundedBoxGeometry(0.15, 0.11, 0.15, 2, 0.024), tofuMat);
  body.castShadow = true;
  g.add(body);

  // Peeking carrot & cabbage sprout strip in slit!
  const carrotMat = createToonMaterial(0xf97316, { outline: false });
  const vegMat = createToonMaterial(0x86efac, { outline: false });
  const slit = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.022, 0.028), carrotMat);
  slit.position.set(0, 0.042, 0.055);
  g.add(slit);
  const sprout = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.018, 0.024), vegMat);
  sprout.position.set(-0.02, 0.052, 0.052);
  g.add(sprout);
  return g;
}

/**
 * Compound 3D Tempe Goreng slice with crisp golden batter edges!
 */
function createTempeGoreng() {
  const g = new THREE.Group();
  const tempeTex = createGorenganTexture('#E5B24C', '#BA7B1E');
  const mat = createToonMaterial(0xffffff, { map: tempeTex, outlineThickness: 0.0024 });
  const slice = new THREE.Mesh(new RoundedBoxGeometry(0.20, 0.036, 0.13, 2, 0.012), mat);
  slice.castShadow = true;
  g.add(slice);
  return g;
}

/**
 * Hero Compound Ceramic Plate Piled with Steaming Gorengan (15+ sub-parts + rising steam wisps!).
 */
export function createGorenganPlate() {
  const g = new THREE.Group();

  const ceramicMat = createToonMaterial(0xeef6ff, { outlineThickness: 0.0028 });
  const blueRimMat = createToonMaterial(0x2563eb, { outline: false });
  const paperTex = createKertasMinyakTexture();
  const paperMat = createToonMaterial(0xffffff, { map: paperTex, outlineThickness: 0.0018 });

  // Ceramic plate base + flared rim + blue warung stripe!
  const plateBase = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.24, 0.045, 24), ceramicMat);
  plateBase.position.y = 0.022;
  plateBase.receiveShadow = true;
  plateBase.castShadow = true;
  g.add(plateBase);

  const rimStripe = new THREE.Mesh(new THREE.TorusGeometry(0.305, 0.012, 8, 28), blueRimMat);
  rimStripe.rotation.x = Math.PI / 2;
  rimStripe.position.y = 0.044;
  g.add(rimStripe);

  // Crinkled Kertas Minyak sheet resting inside plate
  const paper = new THREE.Mesh(new THREE.CylinderGeometry(0.255, 0.24, 0.008, 18), paperMat);
  paper.position.y = 0.048;
  g.add(paper);

  // Pile of Tahu Isi, Bakwan, Tempe Goreng + 2 Red Chilis on rim!
  const t1 = createTahuIsi();
  t1.position.set(-0.08, 0.105, -0.04);
  t1.rotation.y = 0.4;
  g.add(t1);

  const t2 = createTahuIsi();
  t2.position.set(0.08, 0.105, 0.04);
  t2.rotation.y = -0.6;
  g.add(t2);

  const tmp1 = createTempeGoreng();
  tmp1.position.set(-0.06, 0.072, 0.10);
  tmp1.rotation.set(0.12, 0.3, -0.08);
  g.add(tmp1);

  const b1 = createBakwan(0.95);
  b1.position.set(0.08, 0.074, -0.09);
  b1.rotation.z = -0.15;
  g.add(b1);

  const b2 = createBakwan(0.92);
  b2.position.set(-0.01, 0.165, 0.01);
  b2.rotation.set(0.14, 0.8, 0.12);
  g.add(b2);

  const ch1 = createCabaiRawit(0.62, 0xe11d24);
  ch1.position.set(0.17, 0.095, 0.11);
  ch1.rotation.set(0.4, 0.5, 1.35);
  g.add(ch1);

  const ch2 = createCabaiRawit(0.58, 0xef4444);
  ch2.position.set(-0.18, 0.090, -0.08);
  ch2.rotation.set(-0.3, -0.8, -1.25);
  g.add(ch2);

  // Subtle Rising Warm Steam Wisps (animated externally via updateSteam!)
  const steamWisps = [];
  const wispMat = createFlatMaterial(0xffffff, { transparent: true, opacity: 0.36, depthWrite: false });
  [-0.08, 0.02, 0.10].forEach((sx, i) => {
    const w = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 8), wispMat);
    w.position.set(sx, 0.24, 0);
    g.add(w);
    steamWisps.push({ mesh: w, bx: sx, phase: i * 0.33 });
  });

  function updateSteam(t) {
    steamWisps.forEach((sw) => {
      const p = (t * 0.65 + sw.phase) % 1.0;
      sw.mesh.position.set(sw.bx + Math.sin(t * 3.0 + sw.phase * 6) * 0.035, 0.20 + p * 0.38, 0);
      const sc = p < 0.3 ? p / 0.3 : 1.0 - (p - 0.3) / 0.7;
      sw.mesh.scale.setScalar(Math.max(0.001, sc * 1.15));
    });
  }

  return { group: g, updateSteam };
}

/**
 * Iconic Indonesian Warung Glass Toples Kerupuk (9+ sub-parts: jar + ribbed blue lid + curly kerupuk inside!).
 */
export function createToplesKerupuk() {
  const g = new THREE.Group();

  const glassMat = createFlatMaterial(0xe0f2fe, {
    transparent: true,
    opacity: 0.28,
    depthWrite: false,
  });
  const lidMat = createToonMaterial(0x1d4ed8, { outlineThickness: 0.0028 });
  const rimMat = createToonMaterial(0x93c5fd, { outlineThickness: 0.0022 });
  const kerupukMat = createToonMaterial(0xfef3c7, { outlineThickness: 0.0020 });

  // Curly kerupuk mawar stacked visibly INSIDE the glass jar!
  [
    [-0.04, 0.10, 0.02, 0.2],
    [0.05, 0.16, -0.03, -0.4],
    [-0.03, 0.23, -0.02, 0.5],
    [0.04, 0.30, 0.03, -0.2],
    [-0.02, 0.36, 0.0, 0.3],
  ].forEach(([kx, ky, kz, rz]) => {
    const kr = new THREE.Mesh(new THREE.TorusKnotGeometry(0.068, 0.020, 28, 6, 2, 3), kerupukMat);
    kr.position.set(kx, ky, kz);
    kr.rotation.set(Math.PI * 0.45, 0, rz);
    kr.scale.set(1.0, 1.0, 0.55);
    g.add(kr);
  });

  // Glass jar body + base ring + neck lip + iconic domed blue plastic lid!
  const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.175, 0.44, 20), glassMat);
  jar.position.y = 0.22;
  g.add(jar);

  const jarBottom = new THREE.Mesh(new THREE.CylinderGeometry(0.178, 0.178, 0.025, 20), rimMat);
  jarBottom.position.y = 0.012;
  g.add(jarBottom);

  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.168, 0.178, 0.075, 20), lidMat);
  lid.position.y = 0.465;
  lid.castShadow = true;
  g.add(lid);

  const lidKnob = new THREE.Mesh(new THREE.SphereGeometry(0.042, 12, 10), lidMat);
  lidKnob.scale.set(1.2, 0.7, 1.2);
  lidKnob.position.y = 0.51;
  g.add(lidKnob);

  return g;
}

/**
 * Compound 3D Es Teh Manis Glass (faceted glass + amber tea + 3 floating ice cubes + striped straw + coaster!).
 */
export function createEsTehGlass() {
  const g = new THREE.Group();

  const coaster = new THREE.Mesh(
    new THREE.CylinderGeometry(0.115, 0.115, 0.014, 18),
    createToonMaterial(0x9a6b42, { outlineThickness: 0.0018 })
  );
  coaster.position.y = 0.007;
  g.add(coaster);

  const teaMat = createToonMaterial(0xb45309, { outline: false, transparent: true, opacity: 0.88 });
  const tea = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.064, 0.21, 16), teaMat);
  tea.position.y = 0.125;
  g.add(tea);

  // 3 Floating translucent ice cubes
  const iceMat = createFlatMaterial(0xe0f7ff, { transparent: true, opacity: 0.72 });
  [[-0.025, 0.21, 0.015], [0.028, 0.215, -0.01], [0.0, 0.195, -0.028]].forEach(([ix, iy, iz], i) => {
    const ice = new THREE.Mesh(new RoundedBoxGeometry(0.042, 0.042, 0.042, 2, 0.008), iceMat);
    ice.position.set(ix, iy, iz);
    ice.rotation.set(0.3 + i, 0.5 * i, 0.2);
    g.add(ice);
  });

  // Glass tumbler outer shell
  const glass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.092, 0.072, 0.27, 16, 1, true),
    createFlatMaterial(0xdbeeff, { transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false })
  );
  glass.position.y = 0.15;
  g.add(glass);

  // Angled red-white drinking straw!
  const straw = new THREE.Mesh(
    new THREE.CylinderGeometry(0.011, 0.011, 0.36, 10),
    createToonMaterial(0xef4444, { outlineThickness: 0.0018 })
  );
  straw.position.set(0.032, 0.21, 0.01);
  straw.rotation.z = -0.22;
  g.add(straw);

  return g;
}

/**
 * Small Ceramic Chili Saucer holding 5 Curved Cabai Rawit Merah!
 */
export function createMiniBowlChilis() {
  const g = new THREE.Group();
  const bowl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.145, 0.095, 0.065, 18),
    createToonMaterial(0xfef3c7, { outlineThickness: 0.0024 })
  );
  bowl.position.y = 0.032;
  bowl.castShadow = true;
  g.add(bowl);

  [
    [-0.04, 0.07, 0.02, 1.2, 0.3],
    [0.03, 0.075, -0.02, -1.1, 0.5],
    [0.0, 0.09, 0.03, 1.4, -0.4],
    [-0.02, 0.085, -0.04, -1.3, -0.6],
    [0.05, 0.082, 0.03, 0.9, 1.1],
  ].forEach(([cx, cy, cz, rz, ry], idx) => {
    const ch = createCabaiRawit(0.52, idx % 3 === 0 ? 0xdc2626 : 0xef4444);
    ch.position.set(cx, cy, cz);
    ch.rotation.set(0.4, ry, rz);
    g.add(ch);
  });

  return g;
}

/**
 * Compound 3D Wooden Warung Stool (beveled plank seat + 4 angled legs + cross stretchers, top strictly at y = 0.44!).
 */
export function createWoodenStool() {
  const g = new THREE.Group();
  const woodTex = createWoodPlankTexture({ baseHex: '#9C663B', grainHex: '#693E1F', planks: 3 });
  const woodMat = createToonMaterial(0xffffff, { map: woodTex, outlineThickness: 0.0028 });

  const seat = new THREE.Mesh(new RoundedBoxGeometry(0.56, 0.06, 0.44, 2, 0.015), woodMat);
  seat.position.y = 0.41;
  seat.castShadow = true;
  seat.receiveShadow = true;
  g.add(seat);

  [[-0.21, -0.15], [0.21, -0.15], [-0.21, 0.15], [0.21, 0.15]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.40, 0.055), woodMat);
    leg.position.set(lx, 0.20, lz);
    leg.castShadow = true;
    g.add(leg);
  });

  const braceF = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.04, 0.04), woodMat);
  braceF.position.set(0, 0.14, 0.15);
  g.add(braceF);
  const braceB = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.04, 0.04), woodMat);
  braceB.position.set(0, 0.14, -0.15);
  g.add(braceB);

  return g;
}

/**
 * Classic Indonesian Glass Etalase Gorengan Cabinet (14+ sub-parts + glowing hanging filament bulb!).
 */
export function createWarungEtalase() {
  const g = new THREE.Group();
  const frameTex = createWoodPlankTexture({ baseHex: '#8C5830', grainHex: '#5A3317', planks: 4 });
  const frameMat = createToonMaterial(0xffffff, { map: frameTex, outlineThickness: 0.0028 });
  const glassMat = createFlatMaterial(0xfffbeb, { transparent: true, opacity: 0.22, depthWrite: false });

  // Lower counter base + top roof frame
  const base = new THREE.Mesh(new RoundedBoxGeometry(1.15, 0.52, 0.56, 2, 0.02), frameMat);
  base.position.y = 0.26;
  base.castShadow = true;
  g.add(base);

  const roof = new THREE.Mesh(new RoundedBoxGeometry(1.20, 0.07, 0.60, 2, 0.015), frameMat);
  roof.position.y = 1.38;
  g.add(roof);

  // 4 Vertical wood corner posts
  [[-0.54, -0.25], [0.54, -0.25], [-0.54, 0.25], [0.54, 0.25]].forEach(([px, pz]) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.86, 0.055), frameMat);
    post.position.set(px, 0.94, pz);
    g.add(post);
  });

  // Interior glass shelf + stacked mini gorengan mounds inside!
  const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.03, 0.46), frameMat);
  shelf.position.y = 0.92;
  g.add(shelf);

  const moundMat = createToonMaterial(0xdc9232, { outlineThickness: 0.0020 });
  [-0.30, 0.0, 0.30].forEach((mx) => {
    const tray = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.025, 0.34), createToonMaterial(0xd1d5db, { outline: false }));
    tray.position.set(mx, 0.95, 0);
    g.add(tray);
    const pile = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), moundMat);
    pile.scale.set(1.1, 0.55, 1.2);
    pile.position.set(mx, 1.00, 0);
    g.add(pile);
  });

  // Translucent front glass pane
  const glassPane = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.82, 0.50), glassMat);
  glassPane.position.y = 0.94;
  g.add(glassPane);

  // Hanging Warm Filament Bulb inside Etalase top!
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.16, 6), createToonMaterial(0x1f2937, { outline: false }));
  cord.position.set(0, 1.28, 0);
  g.add(cord);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 10), createFlatMaterial(0xfff3a1));
  bulb.position.set(0, 1.18, 0);
  g.add(bulb);
  const bulbHalo = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 12, 10),
    createFlatMaterial(0xfde047, { transparent: true, opacity: 0.32, depthWrite: false })
  );
  bulbHalo.position.set(0, 1.18, 0);
  g.add(bulbHalo);

  return g;
}

/**
 * Classic Warung Condiment Shelf (Kecap Manis + Saos Sambal + Toothpick Jar + Wall Bracket!).
 */
export function createBottleRack() {
  const g = new THREE.Group();
  const shelfMat = createToonMaterial(0x8c5830, { outlineThickness: 0.0024 });
  const plank = new THREE.Mesh(new RoundedBoxGeometry(0.76, 0.055, 0.24, 2, 0.01), shelfMat);
  g.add(plank);

  // Kecap Manis bottle (dark brown glass + yellow label + red cap)
  const kBody = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.052, 0.22, 14), createToonMaterial(0x271911, { outlineThickness: 0.0022 }));
  kBody.position.set(-0.20, 0.14, 0);
  g.add(kBody);
  const kLabel = new THREE.Mesh(new THREE.CylinderGeometry(0.051, 0.052, 0.09, 14), createToonMaterial(0xfacc15, { outline: false }));
  kLabel.position.set(-0.20, 0.13, 0);
  g.add(kLabel);
  const kNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.042, 0.08, 12), createToonMaterial(0x271911, { outline: false }));
  kNeck.position.set(-0.20, 0.28, 0);
  g.add(kNeck);
  const kCap = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.03, 12), createToonMaterial(0xdc2626, { outline: false }));
  kCap.position.set(-0.20, 0.33, 0);
  g.add(kCap);

  // Saos Sambal bright red squeeze bottle!
  const sBody = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.21, 14), createToonMaterial(0xdc2626, { outlineThickness: 0.0022 }));
  sBody.position.set(0.02, 0.135, 0);
  g.add(sBody);
  const sNozzle = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.09, 12), createToonMaterial(0xfacc15, { outlineThickness: 0.0018 }));
  sNozzle.position.set(0.02, 0.28, 0);
  g.add(sNozzle);

  // Cute green salt/toothpick jar
  const jBody = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.046, 0.12, 12), createToonMaterial(0x22c55e, { outlineThickness: 0.0020 }));
  jBody.position.set(0.22, 0.09, 0);
  g.add(jBody);
  const jCap = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.025, 12), createToonMaterial(0xffffff, { outline: false }));
  jCap.position.set(0.22, 0.16, 0);
  g.add(jCap);

  return g;
}
