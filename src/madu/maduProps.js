import * as THREE from 'three';
import {
  createToonMaterial,
  createFlatMaterial,
  createMetallicMaterial,
  createGlossyLiquidMaterial,
  createSoftContactShadow,
  createLightHaloSprite,
} from '../toonMaterials.js';
import { createArticulatedCharacterRig } from '../cabai/cabaiRig.js';
import {
  createTerracottaJarTexture,
  createStoneTabletTexture,
  createDeskCalendarTexture,
  createHoneyLabelTexture,
  createMilkCartonTexture,
  createMaduSignTexture,
} from './maduTextures.js';

function enableShadows(obj, cast = true, receive = true) {
  obj.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = cast;
      child.receiveShadow = receive;
    }
  });
}

export function createContactShadow(rx = 0.55, rz = 0.45, opacity = 0.48) {
  return createSoftContactShadow(rx, rz, opacity);
}

/**
 * Articulated Archaeologist Character wearing a sculpted 3D Safari Pith Helmet + Khaki Field Vest!
 */
export function createArchaeologistCharacter(opts = {}) {
  const rig = createArticulatedCharacterRig({
    archetype: 'protagonist',
    shirtHex: opts.shirtHex || '#c2a472',
    shirtAccentHex: '#8c6d42',
    pantsColor: 0x5c4b37,
    ...opts,
  });

  // Sculpted 3D Safari Pith Helmet (dome + wide sloped brim + leather hatband + top button!)
  const helmetMat = createToonMaterial(0xe5d3ab, { outlineThickness: 0.003 });
  const bandMat = createToonMaterial(0x6e4222, { outlineThickness: 0.0025 });

  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(0.30, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.56),
    helmetMat
  );
  dome.position.set(0, 0.08, 0);
  rig.headGroup.add(dome);

  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.40, 0.06, 20), helmetMat);
  brim.scale.set(1.0, 1.0, 1.15);
  brim.position.set(0, 0.08, 0.02);
  rig.headGroup.add(brim);

  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.305, 0.312, 0.055, 20), bandMat);
  band.position.set(0, 0.125, 0);
  rig.headGroup.add(band);

  const ventBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.04, 10), helmetMat);
  ventBtn.position.set(0, 0.38, 0);
  rig.headGroup.add(ventBtn);

  enableShadows(rig.headGroup, true, true);
  return rig;
}

/**
 * Compound Ancient Egyptian Terracotta Honey Jar (12+ sub-parts):
 * Lathe body with painted terracotta texture, twin curved handles, rope seal,
 * liftable clay lid, glowing golden honey pool inside, and upward warm golden light glow!
 */
export function createEgyptianClayJar(scale = 1.0) {
  const root = new THREE.Group();
  root.scale.setScalar(scale);

  const clayMat = createToonMaterial(0xffffff, {
    map: createTerracottaJarTexture(),
    outlineThickness: 0.0032,
  });
  const plainClayMat = createToonMaterial(0xb86239, { outlineThickness: 0.003 });
  const ropeMat = createToonMaterial(0xd9be8a, { outlineThickness: 0.0024 });
  const honeyMat = createFlatMaterial(0xfbbf24);

  const shadow = createContactShadow(0.46, 0.46, 0.38);
  shadow.position.y = 0.012;
  root.add(shadow);

  // Curved LatheGeometry amphora silhouette
  const pts = [
    new THREE.Vector2(0.001, 0.0),
    new THREE.Vector2(0.24, 0.0),
    new THREE.Vector2(0.39, 0.24),
    new THREE.Vector2(0.43, 0.50),
    new THREE.Vector2(0.36, 0.72),
    new THREE.Vector2(0.24, 0.86),
    new THREE.Vector2(0.29, 0.94),
    new THREE.Vector2(0.23, 0.96),
  ];
  const body = new THREE.Mesh(new THREE.LatheGeometry(pts, 24), clayMat);
  body.castShadow = true;
  body.receiveShadow = true;
  root.add(body);

  // Twin curved clay side handles
  [-1, 1].forEach((side) => {
    const h = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.036, 8, 16, Math.PI * 1.15), plainClayMat);
    h.position.set(side * 0.34, 0.68, 0);
    h.rotation.z = side < 0 ? Math.PI * 0.55 : -Math.PI * 0.55;
    h.castShadow = true;
    root.add(h);
  });

  // Braided rope seal wrapped around jar neck
  const rope = new THREE.Mesh(new THREE.TorusGeometry(0.255, 0.026, 8, 20), ropeMat);
  rope.rotation.x = Math.PI / 2;
  rope.position.y = 0.84;
  root.add(rope);

  // Gleaming golden honey surface inside mouth
  const honeySurface = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.23, 0.06, 18), honeyMat);
  honeySurface.position.y = 0.86;
  root.add(honeySurface);

  // Dramatic warm golden light shaft beaming upward when lid is opened!
  const glowMat = new THREE.MeshBasicMaterial({
    color: 0xffd75e,
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const glowCone = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.22, 1.35, 18, 1, true), glowMat);
  glowCone.position.y = 1.52;
  glowCone.userData.noOutline = true;
  root.add(glowCone);

  // Separate liftable clay stopper lid + top knob
  const lidGroup = new THREE.Group();
  lidGroup.position.set(0, 0.96, 0);
  const lidDisk = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.25, 0.09, 20), plainClayMat);
  lidDisk.position.y = 0.04;
  lidDisk.castShadow = true;
  lidGroup.add(lidDisk);
  const lidKnob = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 10), plainClayMat);
  lidKnob.position.y = 0.13;
  lidGroup.add(lidKnob);
  root.add(lidGroup);

  enableShadows(root, true, true);
  return { root, lidGroup, glowMat };
}

/**
 * Compound Turned Wooden Honey Dipper (stick + 5 grooved rings + glossy golden honey drip!).
 */
export function createHoneyDipper(scale = 1.0) {
  const g = new THREE.Group();
  g.scale.setScalar(scale);

  const woodMat = createToonMaterial(0xc8955c, { outlineThickness: 0.0024, roughness: 0.72 });
  const honeyMat = createGlossyLiquidMaterial(0xf59e0b, {
    outlineThickness: 0.0024,
    emissive: 0xd97706,
    emissiveIntensity: 0.22,
  });
  const hiHoneyMat = createGlossyLiquidMaterial(0xfbbf24, {
    outline: false,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.35,
  });

  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.62, 10), woodMat);
  stick.position.y = 0.31;
  g.add(stick);

  // 5 grooved wooden honey dipper rings at tip
  for (let i = 0; i < 5; i++) {
    const r = 0.045 + Math.sin((i / 4) * Math.PI) * 0.024;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.015, 8, 14), honeyMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.60 + i * 0.028;
    g.add(ring);
  }

  // Glossy golden honey drip hanging from dipper tip
  const drip = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 8), hiHoneyMat);
  drip.scale.set(0.75, 1.65, 0.75);
  drip.position.set(0, 0.50, 0.04);
  g.add(drip);

  enableShadows(g, true, true);
  return { group: g, drip };
}

/**
 * Egyptian Wall Torch with bronze bracket, wooden staff, fire bowl & multi-layer flickering toon flame!
 */
export function createWallTorch() {
  const g = new THREE.Group();
  const bronzeMat = createMetallicMaterial(0x9a7034, { outlineThickness: 0.0026 });
  const woodMat = createToonMaterial(0x5c3a1e, { outlineThickness: 0.0026 });
  const flameOuterMat = createFlatMaterial(0xff741c);
  const flameInnerMat = createFlatMaterial(0xfff59d);

  const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.24, 0.22), bronzeMat);
  g.add(bracket);

  const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.036, 0.78, 10), woodMat);
  staff.position.set(0, 0.16, 0.24);
  staff.rotation.x = 0.34;
  g.add(staff);

  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.08, 0.14, 12), bronzeMat);
  bowl.position.set(0, 0.52, 0.36);
  g.add(bowl);

  const flameGroup = new THREE.Group();
  flameGroup.position.set(0, 0.62, 0.36);
  const outer = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.38, 10), flameOuterMat);
  outer.position.y = 0.18;
  outer.userData.noOutline = true;
  flameGroup.add(outer);

  const inner = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.24, 10), flameInnerMat);
  inner.position.y = 0.12;
  inner.userData.noOutline = true;
  flameGroup.add(inner);

  const halo = createLightHaloSprite(0xff8c1a, 1.45, 0.76);
  halo.position.y = 0.22;
  flameGroup.add(halo);

  const flamePointLight = new THREE.PointLight(0xff7e1a, 7.5, 8.5, 2);
  flamePointLight.position.set(0, 0.24, 0.25);
  flameGroup.add(flamePointLight);
  g.add(flameGroup);

  return { group: g, flameGroup, flamePointLight };
}

/**
 * Iconic Standing Golden & Lapis-Blue Egyptian Pharaoh Sarcophagus (background Tomb centerpiece!).
 */
export function createPharaohSarcophagus(scale = 1.0) {
  const g = new THREE.Group();
  g.scale.setScalar(scale);
  const goldMat = createMetallicMaterial(0xf5c028, { outlineThickness: 0.0028, roughness: 0.28, metalness: 0.85 });
  const lapisMat = createToonMaterial(0x1d4ed8, { outlineThickness: 0.0026, roughness: 0.42, metalness: 0.16 });
  const stoneMat = createToonMaterial(0xb08b57, { outlineThickness: 0.0028 });

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.28, 0.85), stoneMat);
  plinth.position.y = 0.14;
  g.add(plinth);

  const coffin = new THREE.Mesh(new THREE.BoxGeometry(0.86, 2.05, 0.54), goldMat);
  coffin.position.set(0, 1.30, 0);
  g.add(coffin);

  // Nemes headdress shoulder wings
  const nemes = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.72, 0.48), lapisMat);
  nemes.position.set(0, 2.02, 0.04);
  g.add(nemes);
  for (let i = 0; i < 4; i++) {
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.06, 0.50), goldMat);
    stripe.position.set(0, 1.82 + i * 0.14, 0.04);
    g.add(stripe);
  }

  // Sculpted golden royal face mask + ceremonial beard
  const mask = new THREE.Mesh(new THREE.SphereGeometry(0.27, 16, 14), goldMat);
  mask.scale.set(0.92, 1.12, 0.82);
  mask.position.set(0, 2.05, 0.24);
  g.add(mask);

  const beard = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.035, 0.24, 8), lapisMat);
  beard.position.set(0, 1.72, 0.34);
  g.add(beard);

  // Decorative lapis collar bands across chest
  [1.48, 1.32, 1.16].forEach((cy) => {
    const band = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.08, 0.08), lapisMat);
    band.position.set(0, cy, 0.28);
    g.add(band);
  });

  enableShadows(g, true, true);
  return g;
}

/**
 * Diegetic Carved Sandstone Stele Plaque ("3.000 TAHUN") standing physically in the tomb!
 */
export function createStoneStele(line1 = '3.000', line2 = 'TAHUN') {
  const g = new THREE.Group();
  const stoneMat = createToonMaterial(0xb8925c, { outlineThickness: 0.003 });
  const faceMat = createToonMaterial(0xffffff, {
    map: createStoneTabletTexture(line1, line2),
    outlineThickness: 0.0026,
  });

  const base = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.22, 0.42), stoneMat);
  base.position.y = 0.11;
  g.add(base);

  const slab = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.78, 0.18), stoneMat);
  slab.position.y = 0.58;
  g.add(slab);

  const face = new THREE.Mesh(new THREE.PlaneGeometry(1.20, 0.72), faceMat);
  face.position.set(0, 0.58, 0.095);
  face.userData.noOutline = true;
  g.add(face);

  enableShadows(g, true, true);
  return g;
}

/**
 * Compound Transparent Glass Honey Jar (10+ sub-parts: beveled glass vessel, shimmering golden honey,
 * wood/brass screw lid, curved parchment label "MADU MURNI", contact shadow!).
 */
export function createHoneyGlassJar(opts = {}) {
  const { label1 = 'MADU', label2 = 'MURNI', scale = 1.0, lidOpen = false } = opts;
  const root = new THREE.Group();
  root.scale.setScalar(scale);

  const shadow = createContactShadow(0.32, 0.32, 0.26);
  shadow.position.y = 0.008;
  root.add(shadow);

  const glassMat = createToonMaterial(0xe0f2fe, {
    transparent: true,
    opacity: 0.36,
    outlineThickness: 0.003,
  });
  const honeyMat = createToonMaterial(0xf59e0b, { outlineThickness: 0.0022 });
  const honeyTopMat = createFlatMaterial(0xfcd34d);
  const lidMat = createToonMaterial(0xb45309, { outlineThickness: 0.0028 });
  const labelMat = createToonMaterial(0xffffff, {
    map: createHoneyLabelTexture(label1, label2),
    outlineThickness: 0.0018,
  });

  // Inner gleaming golden honey core
  const honeyCore = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.46, 20), honeyMat);
  honeyCore.position.y = 0.26;
  root.add(honeyCore);

  const honeyTop = new THREE.Mesh(new THREE.CylinderGeometry(0.235, 0.235, 0.04, 20), honeyTopMat);
  honeyTop.position.y = 0.49;
  root.add(honeyTop);

  // Outer beveled glass jar shell
  const glassBody = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.56, 20), glassMat);
  glassBody.position.y = 0.29;
  root.add(glassBody);

  const glassNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.10, 18), glassMat);
  glassNeck.position.y = 0.61;
  root.add(glassNeck);

  // Curved front parchment paper label ("MADU MURNI")
  const labelCyl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.286, 0.286, 0.24, 18, 1, true, -Math.PI * 0.36, Math.PI * 0.72),
    labelMat
  );
  labelCyl.position.y = 0.28;
  labelCyl.userData.noOutline = true;
  root.add(labelCyl);

  // Screw-top ribbed lid (separable for Act 4!)
  const lidGroup = new THREE.Group();
  lidGroup.position.set(0, lidOpen ? 0.85 : 0.69, 0);
  const lidCap = new THREE.Mesh(new THREE.CylinderGeometry(0.245, 0.245, 0.11, 20), lidMat);
  lidGroup.add(lidCap);
  const lidRim = new THREE.Mesh(new THREE.TorusGeometry(0.245, 0.018, 8, 20), lidMat);
  lidRim.rotation.x = Math.PI / 2;
  lidRim.position.y = -0.04;
  lidGroup.add(lidRim);
  root.add(lidGroup);

  // Sparkling star glints around pristine jar
  const sparkMat = createFlatMaterial(0xfff9b8);
  const stars = [];
  [[-0.36, 0.58, 0.16], [0.34, 0.42, 0.18], [0.22, 0.78, 0.12]].forEach(([x, y, z]) => {
    const s = new THREE.Mesh(new THREE.OctahedronGeometry(0.055, 0), sparkMat);
    s.position.set(x, y, z);
    s.userData.noOutline = true;
    root.add(s);
    stars.push(s);
  });

  enableShadows(root, true, true);
  return { root, lidGroup, honeyCore, stars };
}

/**
 * Sliced Bread Loaf on Wooden Board with animated growing 3D Fuzzy Green Mold Blobs!
 */
export function createMoldyBreadLoaf() {
  const g = new THREE.Group();
  const boardMat = createToonMaterial(0xb07c4a, { outlineThickness: 0.0026 });
  const crustMat = createToonMaterial(0xb56d2c, { outlineThickness: 0.0026 });
  const crumbMat = createToonMaterial(0xf5e6c8, { outlineThickness: 0.0022 });
  const moldMat = createToonMaterial(0x4d9942, { outlineThickness: 0.0022 });
  const moldDarkMat = createToonMaterial(0x2f6b29, { outlineThickness: 0.002 });

  const board = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.05, 0.46), boardMat);
  board.position.y = 0.025;
  g.add(board);

  // Main bread loaf + front leaning slice
  const loafBase = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.24, 0.26), crustMat);
  loafBase.position.set(-0.06, 0.17, -0.02);
  g.add(loafBase);
  const loafTop = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.38, 14), crustMat);
  loafTop.rotation.z = Math.PI / 2;
  loafTop.position.set(-0.06, 0.29, -0.02);
  g.add(loafTop);

  // Front face crumb slice
  const slice = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.28, 0.25), crumbMat);
  slice.position.set(0.18, 0.19, 0.05);
  slice.rotation.z = -0.18;
  g.add(slice);

  // 8 animated 3D green mold blobs growing over the bread!
  const molds = [];
  const specs = [
    [0.21, 0.24, 0.08, 0.052, moldMat],
    [0.20, 0.15, 0.01, 0.044, moldDarkMat],
    [0.22, 0.21, -0.04, 0.038, moldMat],
    [-0.08, 0.38, 0.06, 0.062, moldMat],
    [-0.18, 0.34, -0.05, 0.055, moldDarkMat],
    [0.04, 0.36, 0.08, 0.048, moldMat],
    [-0.02, 0.24, 0.12, 0.050, moldDarkMat],
    [-0.16, 0.18, 0.11, 0.045, moldMat],
  ];
  specs.forEach(([x, y, z, r, m]) => {
    const b = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 8), m);
    b.position.set(x, y, z);
    b.scale.setScalar(0.001);
    g.add(b);
    molds.push(b);
  });

  enableShadows(g, true, true);
  return {
    group: g,
    setMoldProgress(p01) {
      molds.forEach((m, idx) => {
        const local = Math.max(0, Math.min(1, (p01 - idx * 0.07) * 2.2));
        m.scale.setScalar(Math.max(0.001, local));
      });
    },
  };
}

/**
 * Gable-Top Milk Carton ("SUSU") with rising 3D wavy greenish stink fumes!
 */
export function createSpoiledMilkCarton() {
  const g = new THREE.Group();
  const faceMat = createToonMaterial(0xffffff, {
    map: createMilkCartonTexture(),
    outlineThickness: 0.0028,
  });
  const sideMat = createToonMaterial(0xf1f5f9, { outlineThickness: 0.0028 });
  const blueTopMat = createToonMaterial(0x2563eb, { outlineThickness: 0.0026 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.44, 0.28), [
    sideMat, sideMat, blueTopMat, sideMat, faceMat, sideMat,
  ]);
  body.position.y = 0.22;
  g.add(body);

  const gable = new THREE.Mesh(new THREE.ConeGeometry(0.198, 0.16, 4), blueTopMat);
  gable.rotation.y = Math.PI / 4;
  gable.position.y = 0.52;
  g.add(gable);

  const seam = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.05, 0.03), sideMat);
  seam.position.y = 0.61;
  g.add(seam);

  // Rising green spoiled stink wisps
  const fumeMat = createToonMaterial(0x84cc16, { transparent: true, opacity: 0.72, outlineThickness: 0.0018 });
  const fumes = [];
  for (let i = 0; i < 4; i++) {
    const f = new THREE.Mesh(new THREE.SphereGeometry(0.068, 8, 8), fumeMat);
    f.visible = false;
    g.add(f);
    fumes.push(f);
  }

  enableShadows(g, true, true);
  return {
    group: g,
    updateFumes(t, intensity) {
      fumes.forEach((f, idx) => {
        if (intensity <= 0.05) {
          f.visible = false;
        } else {
          f.visible = true;
          const ph = (t * 0.95 + idx / 4) % 1.0;
          f.position.set(Math.sin(ph * Math.PI * 2 + idx) * 0.08, 0.66 + ph * 0.56, Math.cos(idx) * 0.05);
          f.scale.setScalar(Math.sin(ph * Math.PI) * intensity * 1.15);
        }
      });
    },
  };
}

/**
 * Spiral-Ring Tabletop Desk Flip Calendar ("HARI 1" .. "HARI 5")!
 */
export function createDeskCalendar3D() {
  const g = new THREE.Group();
  const standMat = createToonMaterial(0x334155, { outlineThickness: 0.0026 });
  const ringMat = createToonMaterial(0xcbd5e1, { outlineThickness: 0.002 });

  const pageMat = createToonMaterial(0xffffff, {
    map: createDeskCalendarTexture(1),
    outlineThickness: 0.0024,
  });

  // A-frame tent stand
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.68, 0.05), standMat);
  back.position.set(0, 0.34, -0.10);
  back.rotation.x = -0.22;
  g.add(back);

  const frontBoard = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.68, 0.06), standMat);
  frontBoard.position.set(0, 0.34, 0.06);
  frontBoard.rotation.x = 0.22;
  g.add(frontBoard);

  const pageMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.62), pageMat);
  pageMesh.position.set(0, 0.34, 0.095);
  pageMesh.rotation.x = 0.22;
  pageMesh.userData.noOutline = true;
  g.add(pageMesh);

  // Spiral binding rings along top spine
  [-0.22, -0.07, 0.07, 0.22].forEach((rx) => {
    const r = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.012, 6, 12), ringMat);
    r.rotation.y = Math.PI / 2;
    r.position.set(rx, 0.68, -0.02);
    g.add(r);
  });

  enableShadows(g, true, true);
  let lastDay = 1;
  return {
    group: g,
    setDay(dayNum) {
      const clamped = Math.max(1, Math.min(5, Math.floor(dayNum)));
      if (clamped !== lastDay) {
        lastDay = clamped;
        pageMat.map = createDeskCalendarTexture(clamped);
        pageMat.needsUpdate = true;
      }
    },
  };
}

/**
 * Floating 3D Golden-Yellow Question Mark ("?") for curious beats!
 */
export function createQuestionMark3D() {
  const g = new THREE.Group();
  const mat = createToonMaterial(0xfacc15, { outlineThickness: 0.003 });
  const hook = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.042, 8, 16, Math.PI * 1.4), mat);
  hook.position.set(0, 0.24, 0);
  hook.rotation.z = -Math.PI * 0.15;
  g.add(hook);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.12, 8), mat);
  stem.position.set(0, 0.11, 0);
  g.add(stem);
  const dot = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 8), mat);
  dot.position.set(0, 0.0, 0);
  g.add(dot);
  return g;
}

/**
 * Compound Stylized 3D Toon Honey Bee (14+ sub-parts):
 * Striped golden-and-black capsule abdomen, thorax, round head with cute eyes & antennae,
 * stinger tip, tiny legs, optional mini round scientist glasses, and TWO rapid-flapping translucent wings!
 */
export function createCompoundBee(opts = {}) {
  const { scale = 1.0, withGlasses = false } = opts;
  const root = new THREE.Group();
  root.scale.setScalar(scale);

  const yellowMat = createToonMaterial(0xfacc15, { outlineThickness: 0.0028 });
  const blackMat = createToonMaterial(0x1f242c, { outlineThickness: 0.0028 });
  const wingMat = createToonMaterial(0xe0f2fe, { transparent: true, opacity: 0.62, outlineThickness: 0.002 });
  const whiteMat = createFlatMaterial(0xffffff);

  // Plump oval abdomen + 3 black stripe rings
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.24, 8, 14), yellowMat);
  body.rotation.z = Math.PI / 2;
  root.add(body);

  [-0.08, 0.03, 0.13].forEach((sx, idx) => {
    const r = idx === 1 ? 0.165 : 0.155;
    const stripe = new THREE.Mesh(new THREE.TorusGeometry(r, 0.024, 8, 16), blackMat);
    stripe.rotation.y = Math.PI / 2;
    stripe.position.x = sx;
    root.add(stripe);
  });

  // Cute pointed tail stinger
  const stinger = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.10, 8), blackMat);
  stinger.rotation.z = Math.PI / 2;
  stinger.position.x = -0.32;
  root.add(stinger);

  // Round head + eyes + antennae (facing +X)
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.145, 14, 12), yellowMat);
  head.position.set(0.28, 0.03, 0);
  root.add(head);

  [-0.06, 0.06].forEach((ez) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 8), whiteMat);
    eye.position.set(0.39, 0.07, ez);
    root.add(eye);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), blackMat);
    pupil.position.set(0.425, 0.07, ez);
    root.add(pupil);

    const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.14, 6), blackMat);
    ant.position.set(0.32, 0.20, ez * 0.9);
    ant.rotation.z = -0.35;
    ant.rotation.x = ez * 3.0;
    root.add(ant);
    const antTip = new THREE.Mesh(new THREE.SphereGeometry(0.02, 6, 6), blackMat);
    antTip.position.set(0.35, 0.26, ez * 1.2);
    root.add(antTip);
  });

  if (withGlasses) {
    const rimMat = createToonMaterial(0x1e293b, { outlineThickness: 0.002 });
    [-0.06, 0.06].forEach((gz) => {
      const lens = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.012, 6, 14), rimMat);
      lens.rotation.y = Math.PI / 2;
      lens.position.set(0.42, 0.07, gz);
      root.add(lens);
    });
  }

  // Two pivoting translucent wings!
  const leftWing = new THREE.Group();
  leftWing.position.set(0.06, 0.16, 0.06);
  const lwMesh = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), wingMat);
  lwMesh.scale.set(0.75, 0.16, 1.45);
  lwMesh.position.set(-0.04, 0.02, 0.16);
  leftWing.add(lwMesh);
  root.add(leftWing);

  const rightWing = new THREE.Group();
  rightWing.position.set(0.06, 0.16, -0.06);
  const rwMesh = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), wingMat);
  rwMesh.scale.set(0.75, 0.16, 1.45);
  rwMesh.position.set(-0.04, 0.02, -0.16);
  rightWing.add(rwMesh);
  root.add(rightWing);

  // 4 cute little bee legs
  [-0.08, 0.08].forEach((lx) => {
    [-0.10, 0.10].forEach((lz) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.012, 0.12, 6), blackMat);
      leg.position.set(lx, -0.17, lz);
      root.add(leg);
    });
  });

  enableShadows(root, true, true);
  return {
    root,
    setFlap(phase) {
      const a = Math.sin(phase) * 0.65;
      leftWing.rotation.x = 0.28 + a;
      rightWing.rotation.x = -0.28 - a;
    },
  };
}

/**
 * Expressive 3D Cartoon Green Bacterium (pill body + raised germ bumps + wiggly tail flagella +
 * eyes that can switch from mischievous alive -> dizzy X_X dried raisin!).
 */
export function createCartoonBacterium(scale = 1.0) {
  const root = new THREE.Group();
  root.scale.setScalar(scale);

  const bodyMat = createToonMaterial(0x65c94d, { outlineThickness: 0.003 });
  const spotMat = createToonMaterial(0x3a8f29, { outlineThickness: 0.0022 });
  const whiteMat = createFlatMaterial(0xffffff);
  const blackMat = createFlatMaterial(0x14171f);
  const redXMat = createFlatMaterial(0xef4444);

  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const pill = new THREE.Mesh(new THREE.CapsuleGeometry(0.20, 0.24, 10, 16), bodyMat);
  pill.rotation.z = Math.PI / 2;
  bodyGroup.add(pill);

  // Cute cartoon bumpy spots
  [[-0.14, 0.16, 0.08], [0.16, 0.15, -0.06], [0.02, -0.17, 0.10], [-0.18, -0.08, -0.12]].forEach(([x, y, z]) => {
    const sp = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), spotMat);
    sp.position.set(x, y, z);
    bodyGroup.add(sp);
  });

  // Alive eyes group (facing +Z)
  const aliveEyes = new THREE.Group();
  [-0.08, 0.08].forEach((ex) => {
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.062, 10, 8), whiteMat);
    e.position.set(ex, 0.06, 0.18);
    aliveEyes.add(e);
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), blackMat);
    p.position.set(ex, 0.06, 0.235);
    aliveEyes.add(p);
  });
  bodyGroup.add(aliveEyes);

  // Dead X_X eyes group (shown when shriveled by honey osmosis!)
  const deadEyes = new THREE.Group();
  [-0.08, 0.08].forEach((ex) => {
    const b1 = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.022, 0.02), redXMat);
    b1.position.set(ex, 0.06, 0.21);
    b1.rotation.z = 0.78;
    deadEyes.add(b1);
    const b2 = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.022, 0.02), redXMat);
    b2.position.set(ex, 0.06, 0.21);
    b2.rotation.z = -0.78;
    deadEyes.add(b2);
  });
  deadEyes.visible = false;
  bodyGroup.add(deadEyes);

  // 2 wiggly tail flagella
  const tails = [];
  [-0.06, 0.06].forEach((ty) => {
    const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.010, 0.34, 8), spotMat);
    tail.rotation.z = Math.PI / 2;
    tail.position.set(-0.42, ty, 0);
    bodyGroup.add(tail);
    tails.push(tail);
  });

  enableShadows(root, true, true);
  const freshCol = new THREE.Color(0x65c94d);
  const driedCol = new THREE.Color(0x826a3b);

  return {
    root,
    bodyGroup,
    setWiggle(t) {
      tails.forEach((tl, idx) => {
        tl.rotation.y = Math.sin(t * 14 + idx * 1.5) * 0.38;
      });
    },
    setShrivel(p01) {
      // p01 = 0 -> plump green germ; p01 = 1 -> shriveled dry olive raisin with X_X eyes!
      bodyMat.color.copy(freshCol).lerp(driedCol, p01);
      bodyGroup.scale.set(1 - p01 * 0.42, 1 - p01 * 0.54, 1 - p01 * 0.46);
      aliveEyes.visible = p01 < 0.55;
      deadEyes.visible = p01 >= 0.55;
    },
  };
}

/**
 * Diegetic Physical Wood/Brass Sign Board (for Hive & Kitchen labels inside y = 16%-36%).
 */
export function createDiegeticHiveSign(line1, line2 = '', width = 1.62, height = 0.56, opts = {}) {
  const g = new THREE.Group();
  const frameMat = createToonMaterial(0x5c340c, { outlineThickness: 0.0028 });
  const faceMat = createToonMaterial(0xffffff, {
    map: createMaduSignTexture(line1, line2, opts),
    outlineThickness: 0.0024,
  });

  const backing = new THREE.Mesh(new THREE.BoxGeometry(width + 0.08, height + 0.08, 0.08), frameMat);
  g.add(backing);

  const face = new THREE.Mesh(new THREE.PlaneGeometry(width, height), faceMat);
  face.position.z = 0.044;
  face.userData.noOutline = true;
  g.add(face);

  enableShadows(g, true, true);
  return g;
}
