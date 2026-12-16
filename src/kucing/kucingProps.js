import * as THREE from 'three';
import {
  createToonMaterial,
  createMetallicMaterial,
  createGlossyLiquidMaterial,
  createLightHaloSprite,
  createFlatMaterial,
} from '../toonMaterials.js';
import { createArticulatedCharacterRig } from '../cabai/cabaiRig.js';
import {
  createOakFloorTexture,
  createChalkboardTexture,
  createDiegeticPlaqueTexture,
} from './kucingTextures.js';

function enableShadows(obj, cast = true, receive = true) {
  obj.traverse((c) => {
    if (c.isMesh) {
      c.castShadow = cast;
      c.receiveShadow = receive;
    }
  });
}

/**
 * Compound Tall Walnut Cabinet (base molding + 4 recessed drawers + brass pulls + beveled crown top at y=1.62).
 */
export function createTallCabinet3D() {
  const g = new THREE.Group();
  const woodDark = createToonMaterial(0xffffff, { map: createOakFloorTexture('#5c3419'), roughness: 0.78, outlineThickness: 0.0024 });
  const woodLight = createToonMaterial(0xffffff, { map: createOakFloorTexture('#7c4a24'), roughness: 0.74, outlineThickness: 0.0022 });
  const brassMat = createMetallicMaterial(0xd4a359, { roughness: 0.28, metalness: 0.85, outlineThickness: 0.0018 });

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.08, 0.62), woodDark);
  plinth.position.y = 0.04;
  g.add(plinth);

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.92, 1.48, 0.56), woodDark);
  body.position.y = 0.82;
  g.add(body);

  [0.26, 0.62, 0.98, 1.34].forEach((dy) => {
    const drawer = new THREE.Mesh(new THREE.BoxGeometry(0.80, 0.28, 0.04), woodLight);
    drawer.position.set(0, dy, 0.285);
    g.add(drawer);

    [-0.18, 0.18].forEach((px) => {
      const pull = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), brassMat);
      pull.position.set(px, dy, 0.315);
      g.add(pull);
    });
  });

  // Top surface sits cleanly at y = 1.620
  const crown = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.06, 0.64), woodLight);
  crown.position.y = 1.59;
  g.add(crown);

  enableShadows(g, true, true);
  return g;
}

/**
 * Compound Plush Living Room Sofa with SOLID floor-length wooden skirt (zero legs poking under!).
 */
export function createLivingRoomSofa3D() {
  const g = new THREE.Group();
  const fabricMat = createToonMaterial(0x0f766e, { roughness: 0.86, outlineThickness: 0.0024 });
  const cushionMat = createToonMaterial(0x14b8a6, { roughness: 0.84, outlineThickness: 0.0022 });
  const trimWood = createToonMaterial(0xffffff, { map: createOakFloorTexture('#4a2c16'), roughness: 0.80, outlineThickness: 0.0022 });

  // Solid base down to y = 0.000
  const base = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.34, 0.84), trimWood);
  base.position.set(0, 0.17, 0);
  g.add(base);

  const seatCushionL = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.16, 0.78), cushionMat);
  seatCushionL.position.set(-0.39, 0.42, 0.04);
  g.add(seatCushionL);

  const seatCushionR = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.16, 0.78), cushionMat);
  seatCushionR.position.set(0.39, 0.42, 0.04);
  g.add(seatCushionR);

  const backrest = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.56, 0.22), fabricMat);
  backrest.position.set(0, 0.72, -0.31);
  g.add(backrest);

  [-0.81, 0.81].forEach((ax) => {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.38, 0.84), fabricMat);
    arm.position.set(ax, 0.52, 0);
    g.add(arm);
  });

  enableShadows(g, true, true);
  return g;
}

/**
 * Compound Brass Gyroscope (stepped wood/brass pedestal + Y-fork + outer gimbal + inner gimbal + spinning brass rotor).
 */
export function createBrassGyroscope3D() {
  const g = new THREE.Group();
  const woodMat = createToonMaterial(0xffffff, { map: createOakFloorTexture('#4a2c16'), roughness: 0.78, outlineThickness: 0.0022 });
  const brassMat = createMetallicMaterial(0xe0b354, { roughness: 0.26, metalness: 0.88, outlineThickness: 0.0020 });
  const darkBrassMat = createMetallicMaterial(0x92400e, { roughness: 0.34, metalness: 0.84, outlineThickness: 0.0018 });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.06, 20), woodMat);
  base.position.y = 0.03;
  g.add(base);

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.042, 0.24, 14), brassMat);
  stem.position.y = 0.18;
  g.add(stem);

  const centerPivot = new THREE.Group();
  centerPivot.position.y = 0.62;
  g.add(centerPivot);

  const outerGimbal = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.022, 10, 32), brassMat);
  centerPivot.add(outerGimbal);

  const innerGimbal = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.018, 10, 28), darkBrassMat);
  innerGimbal.rotation.y = Math.PI / 2;
  centerPivot.add(innerGimbal);

  const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.48, 10), brassMat);
  axle.rotation.z = Math.PI / 2;
  centerPivot.add(axle);

  const rotor = new THREE.Group();
  centerPivot.add(rotor);

  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.045, 20), brassMat);
  disc.rotation.z = Math.PI / 2;
  rotor.add(disc);

  const discRim = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.024, 10, 24), darkBrassMat);
  discRim.rotation.y = Math.PI / 2;
  rotor.add(discRim);

  enableShadows(g, true, true);
  return { group: g, outerGimbal, innerGimbal, rotor };
}

/**
 * Full Articulated Figure Skater Rig for Ice Rink Analogy (skating outfit + silver metal skate blades!).
 */
export function createIceSkaterRig() {
  const rig = createArticulatedCharacterRig({
    archetype: 'protagonist',
    shirtHex: '#0284c7',
    shirtAccentHex: '#38bdf8',
    pantsColor: 0x0f172a,
    shoeColor: 0xf8fafc,
  });

  const bladeMat = createMetallicMaterial(0xe2e8f0, { roughness: 0.18, metalness: 0.92, outlineThickness: 0.0018 });
  const skirtMat = createToonMaterial(0x38bdf8, { roughness: 0.65, outlineThickness: 0.0020 });

  // Stylized skating tunic flare at waist
  const tunic = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.18, 18, 1, true), skirtMat);
  tunic.position.set(0, 0.14, 0);
  rig.bodyPivot.add(tunic);

  // Add metallic skate blades beneath both white boots
  [-1, 1].forEach((side) => {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.042, 0.24), bladeMat);
    blade.position.set(side * 0.11, -0.535, 0.04);
    rig.bodyPivot.add(blade);
  });

  enableShadows(rig.root, true, true);
  return rig;
}

/**
 * Compound Brass Coil Shock Absorber / Damper Prop (base + piston housing + helical spring rings + compressing top cap).
 */
export function createBrassShockAbsorber3D() {
  const g = new THREE.Group();
  const baseMat = createToonMaterial(0xffffff, { map: createOakFloorTexture('#4a2c16'), roughness: 0.78, outlineThickness: 0.0022 });
  const brassMat = createMetallicMaterial(0xe0b354, { roughness: 0.28, metalness: 0.86, outlineThickness: 0.0020 });
  const chromeMat = createMetallicMaterial(0xcbd5e1, { roughness: 0.20, metalness: 0.90, outlineThickness: 0.0018 });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.21, 0.05, 16), baseMat);
  base.position.y = 0.025;
  g.add(base);

  const lowerTube = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.26, 14), chromeMat);
  lowerTube.position.y = 0.18;
  g.add(lowerTube);

  const springGroup = new THREE.Group();
  springGroup.position.y = 0.06;
  g.add(springGroup);

  const coils = [];
  for (let i = 0; i < 6; i++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.016, 8, 18), brassMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = i * 0.068;
    springGroup.add(ring);
    coils.push(ring);
  }

  const topCap = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.05, 16), brassMat);
  topCap.position.y = 0.46;
  g.add(topCap);

  enableShadows(g, true, true);

  function setCompression(c = 0) {
    const comp = Math.max(0, Math.min(1, c));
    const scaleY = 1.0 - comp * 0.46;
    springGroup.scale.y = scaleY;
    topCap.position.y = 0.06 + 0.40 * scaleY;
  }

  return { group: g, setCompression };
}

/**
 * Compound Warm Living-Room Floor Lamp (weighted base + brass pole + pleated fabric shade + inner bulb + halo).
 */
export function createFloorLamp3D() {
  const g = new THREE.Group();
  const brassMat = createMetallicMaterial(0xd4a359, { roughness: 0.30, metalness: 0.85, outlineThickness: 0.0020 });
  const shadeMat = createToonMaterial(0xfef3c7, { roughness: 0.72, outlineThickness: 0.0022 });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.24, 0.05, 16), brassMat);
  base.position.y = 0.025;
  g.add(base);

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.032, 1.72, 12), brassMat);
  pole.position.y = 0.90;
  g.add(pole);

  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 0.34, 18), shadeMat);
  shade.position.y = 1.84;
  g.add(shade);

  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), createFlatMaterial(0xfff3b0));
  bulb.position.y = 1.78;
  bulb.userData.noOutline = true;
  g.add(bulb);

  const halo = createLightHaloSprite('#ffd166', 1.35, 0.60);
  halo.position.set(0, 1.80, 0.14);
  g.add(halo);

  enableShadows(g, true, true);
  return g;
}

/**
 * Yarn Ball Toy with wrapped band loops + Cat Food Bowl.
 */
export function createYarnBall3D(colorHex = 0xf43f5e) {
  const g = new THREE.Group();
  const mat = createToonMaterial(colorHex, { roughness: 0.84, outlineThickness: 0.0020 });
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.095, 16, 14), mat);
  g.add(core);
  [0.4, -0.5, 1.1].forEach((ang, idx) => {
    const wrap = new THREE.Mesh(new THREE.TorusGeometry(0.094, 0.012, 8, 18), mat);
    wrap.rotation.set(ang, idx * 0.9, 0.3);
    g.add(wrap);
  });
  enableShadows(g, true, true);
  return g;
}

export function createCatBowl3D() {
  const g = new THREE.Group();
  const bowlMat = createToonMaterial(0x38bdf8, { roughness: 0.45, outlineThickness: 0.0020 });
  const kibbleMat = createToonMaterial(0x78350f, { roughness: 0.85, outlineThickness: 0.0014 });

  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.17, 0.08, 18), bowlMat);
  body.position.y = 0.04;
  g.add(body);

  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const pellet = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), kibbleMat);
    pellet.position.set(Math.cos(a) * 0.048, 0.082, Math.sin(a) * 0.048);
    g.add(pellet);
  }
  enableShadows(g, true, true);
  return g;
}

export function createCurvedSpinArrow3D(radius = 0.36, colorHex = 0x38bdf8, clockwise = false) {
  const g = new THREE.Group();
  const mat = createToonMaterial(colorHex, { roughness: 0.42, outlineThickness: 0.0020 });
  const sign = clockwise ? -1 : 1;

  const arcSpan = Math.PI * 1.25;
  const tube = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.025, 10, 28, arcSpan), mat);
  if (clockwise) tube.scale.x = -1;
  g.add(tube);

  const tx = sign * Math.cos(arcSpan) * radius;
  const ty = Math.sin(arcSpan) * radius;
  const head = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.15, 12), mat);
  head.position.set(tx, ty, 0);
  const dirX = -sign * Math.sin(arcSpan);
  const dirY = Math.cos(arcSpan);
  head.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dirX, dirY, 0).normalize());
  g.add(head);

  enableShadows(g, true, false);
  return g;
}

export function createDiegeticStandSign3D(line1, line2 = '', width = 0.92, height = 0.34, standHeight = 1.24, opts = {}) {
  const g = new THREE.Group();
  const woodMat = createToonMaterial(0xffffff, { map: createOakFloorTexture('#4a2c16'), roughness: 0.78, outlineThickness: 0.0022 });
  const brassMat = createMetallicMaterial(0xd4a359, { roughness: 0.28, metalness: 0.85, outlineThickness: 0.0018 });
  const faceMat = createToonMaterial(0xffffff, {
    map: createDiegeticPlaqueTexture(line1, line2, opts),
    roughness: 0.74,
    outlineThickness: 0.0020,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.16, 0.045, 16), woodMat);
  base.position.y = 0.022;
  g.add(base);

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, standHeight, 10), brassMat);
  stem.position.y = standHeight * 0.5;
  g.add(stem);

  const backing = new THREE.Mesh(new THREE.BoxGeometry(width + 0.07, height + 0.07, 0.07), woodMat);
  backing.position.y = standHeight;
  g.add(backing);

  const face = new THREE.Mesh(new THREE.PlaneGeometry(width, height), faceMat);
  face.position.set(0, standHeight, 0.053); // +0.018 offset from backing front (+0.035)
  face.userData.noOutline = true;
  g.add(face);

  enableShadows(g, true, true);
  return g;
}

export function createWallChalkboard3D(line1, line2 = '', width = 0.96, height = 0.48, opts = {}) {
  const g = new THREE.Group();
  const frameMat = createToonMaterial(0xffffff, { map: createOakFloorTexture('#6b3f1d'), roughness: 0.78, outlineThickness: 0.0024 });
  const boardMat = createFlatMaterial(0xffffff, {
    map: createChalkboardTexture(line1, line2, opts),
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  const backing = new THREE.Mesh(new THREE.BoxGeometry(width + 0.10, height + 0.10, 0.06), frameMat);
  g.add(backing);

  const face = new THREE.Mesh(new THREE.PlaneGeometry(width, height), boardMat);
  face.position.set(0, 0, 0.048); // +0.018 offset from backing front (+0.030)
  face.userData.noOutline = true;
  g.add(face);

  enableShadows(g, true, true);
  return g;
}
