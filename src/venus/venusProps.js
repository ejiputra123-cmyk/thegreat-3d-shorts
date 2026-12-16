import * as THREE from 'three';
import {
  createToonMaterial,
  createMetallicMaterial,
  createGlossyLiquidMaterial,
  createSoftContactShadow,
  createLightHaloSprite,
  createFlatMaterial,
} from '../toonMaterials.js';
import { createArticulatedCharacterRig } from '../cabai/cabaiRig.js';
import {
  createWoodDeskTexture,
  createClockDialTexture,
  createVenusSurfaceTexture,
  createEarthSurfaceTexture,
  createBrassPlaqueTexture,
  createPartyHatTexture,
} from './venusTextures.js';

function enableShadows(obj, cast = true, receive = true) {
  obj.traverse((c) => {
    if (c.isMesh) {
      c.castShadow = cast;
      c.receiveShadow = receive;
    }
  });
}

/**
 * Compound Festive Birthday Cake (plate + 2 cake tiers + cream icing ring + 6 dollops + 3 candles + flames + halo).
 */
export function createBirthdayCake3D() {
  const g = new THREE.Group();
  const plateMat = createToonMaterial(0xf8fafc, { roughness: 0.45, outlineThickness: 0.0024 });
  const spongeMat = createToonMaterial(0xf4a261, { roughness: 0.84, outlineThickness: 0.0024 });
  const creamMat = createToonMaterial(0xfff1f2, { roughness: 0.72, outlineThickness: 0.0022 });
  const berryMat = createToonMaterial(0xf43f5e, { roughness: 0.58, outlineThickness: 0.0020 });
  const candleMat = createToonMaterial(0x38bdf8, { roughness: 0.60, outlineThickness: 0.0018 });
  const flameMat = createFlatMaterial(0xffe066);

  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.26, 0.032, 20), plateMat);
  plate.position.y = 0.016;
  g.add(plate);

  const tier1 = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.14, 20), spongeMat);
  tier1.position.y = 0.10;
  g.add(tier1);

  const icing1 = new THREE.Mesh(new THREE.CylinderGeometry(0.246, 0.246, 0.036, 20), creamMat);
  icing1.position.y = 0.175;
  g.add(icing1);

  const tier2 = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.11, 18), creamMat);
  tier2.position.y = 0.24;
  g.add(tier2);

  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const dol = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 8), berryMat);
    dol.position.set(Math.cos(a) * 0.205, 0.198, Math.sin(a) * 0.205);
    g.add(dol);
  }

  const flames = [];
  [[-0.06, 0.02], [0.06, 0.02], [0.0, -0.05]].forEach(([cx, cz]) => {
    const cdl = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.11, 8), candleMat);
    cdl.position.set(cx, 0.345, cz);
    g.add(cdl);
    const fl = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.044, 8), flameMat);
    fl.position.set(cx, 0.422, cz);
    fl.userData.noOutline = true;
    g.add(fl);
    flames.push(fl);
  });

  const halo = createLightHaloSprite(0xffbe4f, 0.56, 0.52);
  halo.position.set(0, 0.44, 0);
  g.add(halo);

  enableShadows(g, true, true);
  return { group: g, flames };
}

/**
 * Compound Brass Desk Globe of Planet Venus (mahogany stepped base + brass meridian arc + tilted Venus sphere).
 */
export function createVenusBrassGlobe3D() {
  const g = new THREE.Group();
  const woodMat = createToonMaterial(0xffffff, {
    map: createWoodDeskTexture('#6b3f1f'),
    roughness: 0.78,
    outlineThickness: 0.0024,
  });
  const brassMat = createMetallicMaterial(0xeab308, { roughness: 0.26, metalness: 0.86 });
  const venusMat = createToonMaterial(0xffffff, {
    map: createVenusSurfaceTexture(),
    roughness: 0.68,
    outlineThickness: 0.0028,
  });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.20, 0.055, 18), woodMat);
  base.position.y = 0.028;
  g.add(base);

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.048, 0.15, 12), brassMat);
  stem.position.y = 0.12;
  g.add(stem);

  const arc = new THREE.Mesh(new THREE.TorusGeometry(0.285, 0.018, 8, 24, Math.PI * 1.15), brassMat);
  arc.position.y = 0.43;
  arc.rotation.z = -Math.PI * 0.58;
  g.add(arc);

  const tiltGroup = new THREE.Group();
  tiltGroup.position.y = 0.43;
  tiltGroup.rotation.z = 0.12;
  g.add(tiltGroup);

  const globe = new THREE.Mesh(new THREE.SphereGeometry(0.245, 24, 18), venusMat);
  tiltGroup.add(globe);

  enableShadows(g, true, true);
  return { group: g, globe };
}

/**
 * Compound Brass Observatory Floor Telescope (3 tripod legs anchored cleanly at y=0 + tube + finder).
 */
export function createBrassTelescope3D() {
  const g = new THREE.Group();
  const woodMat = createToonMaterial(0xffffff, {
    map: createWoodDeskTexture('#6b3f1f'),
    roughness: 0.80,
    outlineThickness: 0.0024,
  });
  const brassMat = createMetallicMaterial(0xd99b38, { roughness: 0.28, metalness: 0.85 });
  const lensMat = createFlatMaterial(0xbae6fd);

  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.018, 1.32, 8), woodMat);
    leg.position.set(Math.cos(a) * 0.22, 0.62, Math.sin(a) * 0.22);
    leg.rotation.z = Math.cos(a) * 0.30;
    leg.rotation.x = -Math.sin(a) * 0.30;
    g.add(leg);
  }

  const mount = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 10), brassMat);
  mount.position.y = 1.24;
  g.add(mount);

  const tubeGroup = new THREE.Group();
  tubeGroup.position.y = 1.28;
  tubeGroup.rotation.set(0.38, -0.35, 0);
  g.add(tubeGroup);

  const mainTube = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.055, 0.92, 14), brassMat);
  mainTube.rotation.x = Math.PI / 2;
  tubeGroup.add(mainTube);

  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.02, 14), lensMat);
  lens.rotation.x = Math.PI / 2;
  lens.position.z = 0.465;
  lens.userData.noOutline = true;
  tubeGroup.add(lens);

  const finder = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.020, 0.34, 8), brassMat);
  finder.rotation.x = Math.PI / 2;
  finder.position.set(0, 0.095, -0.05);
  tubeGroup.add(finder);

  enableShadows(g, true, true);
  return g;
}

/**
 * Observatory Wall Clock with +0.018 offset dial & animated 3D hour/minute hands!
 */
export function createObservatoryWallClock3D() {
  const g = new THREE.Group();
  const frameMat = createToonMaterial(0xffffff, {
    map: createWoodDeskTexture('#6b3f1f'),
    roughness: 0.78,
    outlineThickness: 0.0026,
  });
  const dialMat = createToonMaterial(0xffffff, {
    map: createClockDialTexture(),
    roughness: 0.70,
    outlineThickness: 0.0018,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const handMat = createToonMaterial(0x1e293b, { roughness: 0.55, outline: false });
  const brassMat = createMetallicMaterial(0xd99b38);

  const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.07, 24), frameMat);
  rim.rotation.x = Math.PI / 2;
  g.add(rim);

  // Strict >= +0.018 offset in front of rim front face (0.035 + 0.018 = 0.053)
  const dial = new THREE.Mesh(new THREE.CircleGeometry(0.39, 24), dialMat);
  dial.position.z = 0.053;
  dial.userData.noOutline = true;
  g.add(dial);

  const hourPivot = new THREE.Group();
  hourPivot.position.z = 0.068;
  const hourHand = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.18, 0.014), handMat);
  hourHand.position.y = 0.08;
  hourHand.userData.noOutline = true;
  hourPivot.add(hourHand);
  g.add(hourPivot);

  const minPivot = new THREE.Group();
  minPivot.position.z = 0.076;
  const minHand = new THREE.Mesh(new THREE.BoxGeometry(0.020, 0.27, 0.014), handMat);
  minHand.position.y = 0.12;
  minHand.userData.noOutline = true;
  minPivot.add(minHand);
  g.add(minPivot);

  const pin = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 8), brassMat);
  pin.position.z = 0.084;
  g.add(pin);

  enableShadows(g, true, true);
  return { group: g, hourPivot, minPivot };
}

/**
 * Brass Observatory Bankers Desk Lamp with Practical PointLight + Warm Halo Sprite.
 */
export function createBrassObservatoryLamp3D() {
  const g = new THREE.Group();
  const brassMat = createMetallicMaterial(0xeab308, { roughness: 0.26, metalness: 0.86 });
  const shadeMat = createToonMaterial(0x166534, { roughness: 0.56, outlineThickness: 0.0024 });
  const bulbMat = createFlatMaterial(0xfff4c2);

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.038, 16), brassMat);
  base.position.y = 0.019;
  g.add(base);

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.020, 0.34, 10), brassMat);
  stem.position.y = 0.19;
  g.add(stem);

  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.22, 12), shadeMat);
  shade.rotation.z = Math.PI / 2;
  shade.position.set(0.05, 0.36, 0);
  g.add(shade);

  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 8), bulbMat);
  bulb.position.set(0.05, 0.31, 0);
  bulb.userData.noOutline = true;
  g.add(bulb);

  const halo = createLightHaloSprite(0xffd27d, 0.45, 0.44);
  halo.position.set(0.05, 0.31, 0.03);
  g.add(halo);

  enableShadows(g, true, true);
  return g;
}

/**
 * Open Astronomy Notebook + Brass Fountain Pen resting flush on desk.
 */
export function createOpenStarNotebook3D() {
  const g = new THREE.Group();
  const coverMat = createToonMaterial(0x1e3a8a, { roughness: 0.80, outlineThickness: 0.0022 });
  const pageMat = createToonMaterial(0xfffbeb, { roughness: 0.88, outlineThickness: 0.0018 });
  const penMat = createMetallicMaterial(0xd97706);

  const cover = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.014, 0.30), coverMat);
  cover.position.y = 0.007;
  g.add(cover);

  [-0.095, 0.095].forEach((px) => {
    const page = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.018, 0.27), pageMat);
    page.position.set(px, 0.018, 0);
    g.add(page);
  });

  const pen = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.008, 0.22, 8), penMat);
  pen.rotation.set(Math.PI / 2, 0, -0.35);
  pen.position.set(0.12, 0.034, 0.02);
  g.add(pen);

  enableShadows(g, true, true);
  return g;
}

/**
 * Festive Birthday Cone Party Hat with Pom-Pom mounted atop Protagonist's head!
 */
export function createBirthdayPartyHat3D() {
  const g = new THREE.Group();
  const coneMat = createToonMaterial(0xffffff, {
    map: createPartyHatTexture(),
    roughness: 0.72,
    outlineThickness: 0.0024,
  });
  const pomMat = createToonMaterial(0xfacc15, { roughness: 0.82, outlineThickness: 0.0022 });

  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.145, 0.32, 16), coneMat);
  cone.position.y = 0.16;
  g.add(cone);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.142, 0.018, 8, 18), pomMat);
  rim.rotation.x = Math.PI / 2;
  g.add(rim);

  const pom = new THREE.Mesh(new THREE.SphereGeometry(0.044, 10, 8), pomMat);
  pom.position.y = 0.33;
  g.add(pom);

  enableShadows(g, true, true);
  return g;
}

/**
 * Diegetic Mahogany & Brass Tabletop Sign Plaque (+0.018 decal offset + polygonOffset).
 */
export function createDiegeticBrassSign(line1, line2 = '', width = 1.06, height = 0.42, standHeight = 0.96, opts = {}) {
  const g = new THREE.Group();
  const woodMat = createToonMaterial(0xffffff, {
    map: createWoodDeskTexture('#5c3419'),
    roughness: 0.78,
    outlineThickness: 0.0026,
  });
  const brassMat = createMetallicMaterial(0xd99b38, { roughness: 0.26, metalness: 0.86 });
  const faceMat = createToonMaterial(0xffffff, {
    map: createBrassPlaqueTexture(line1, line2, opts),
    roughness: 0.74,
    outlineThickness: 0.0020,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.17, 0.045, 16), woodMat);
  base.position.y = 0.022;
  g.add(base);

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.030, standHeight, 10), brassMat);
  stem.position.y = standHeight * 0.5;
  g.add(stem);

  const boardY = standHeight;
  const backing = new THREE.Mesh(new THREE.BoxGeometry(width + 0.08, height + 0.08, 0.08), woodMat);
  backing.position.y = boardY;
  g.add(backing);

  const face = new THREE.Mesh(new THREE.PlaneGeometry(width, height), faceMat);
  face.position.set(0, boardY, 0.058); // +0.018 in front of backing front face!
  face.userData.noOutline = true;
  g.add(face);

  enableShadows(g, true, true);
  return g;
}

/**
 * Compound Mechanical Brass Gear (toothed rim + recessed inner web + hub + spokes + center axle pin).
 */
export function createBrassGear3D(radius = 0.26, teeth = 14, thickness = 0.04, colorHex = 0xd4a359) {
  const g = new THREE.Group();
  const brassMat = createMetallicMaterial(colorHex, { roughness: 0.30, metalness: 0.85, outlineThickness: 0.0020 });
  const darkBrassMat = createMetallicMaterial(0x854d0e, { roughness: 0.38, metalness: 0.82, outlineThickness: 0.0018 });

  const rim = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, thickness, 24), brassMat);
  g.add(rim);

  const core = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.72, radius * 0.72, thickness * 0.72, 18), darkBrassMat);
  g.add(core);

  const hub = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.26, radius * 0.26, thickness * 1.45, 14), brassMat);
  g.add(hub);

  const pin = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.11, radius * 0.11, thickness * 1.9, 10), darkBrassMat);
  g.add(pin);

  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * Math.PI * 2;
    const tooth = new THREE.Mesh(
      new THREE.BoxGeometry(radius * 0.16, thickness * 0.92, radius * 0.18),
      brassMat
    );
    tooth.position.set(Math.cos(a) * (radius + radius * 0.055), 0, Math.sin(a) * (radius + radius * 0.055));
    tooth.rotation.y = -a;
    g.add(tooth);
  }

  for (let s = 0; s < 4; s++) {
    const a = (s / 4) * Math.PI;
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(radius * 1.42, thickness * 0.95, radius * 0.11), brassMat);
    spoke.rotation.y = a;
    g.add(spoke);
  }

  enableShadows(g, true, true);
  return g;
}

/**
 * Compound Earth Brass Desk Globe (stepped base + pillar + brass C-arc + 23.4° tilted Earth sphere).
 */
export function createEarthBrassGlobe3D() {
  const g = new THREE.Group();
  const woodMat = createToonMaterial(0xffffff, { map: createWoodDeskTexture('#4a2c16'), roughness: 0.78, outlineThickness: 0.0022 });
  const brassMat = createMetallicMaterial(0xe0b354, { roughness: 0.28, metalness: 0.88, outlineThickness: 0.0020 });
  const earthMat = createToonMaterial(0xffffff, { map: createEarthSurfaceTexture(), roughness: 0.65, outlineThickness: 0.0024 });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.05, 18), woodMat);
  base.position.y = 0.025;
  g.add(base);

  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.13, 0.04, 16), brassMat);
  collar.position.y = 0.068;
  g.add(collar);

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.032, 0.14, 12), brassMat);
  stem.position.y = 0.15;
  g.add(stem);

  const tiltGroup = new THREE.Group();
  tiltGroup.position.set(0, 0.42, 0);
  tiltGroup.rotation.z = -0.32;
  g.add(tiltGroup);

  const meridian = new THREE.Mesh(new THREE.TorusGeometry(0.245, 0.014, 10, 28, Math.PI * 1.18), brassMat);
  meridian.rotation.z = -Math.PI * 0.59;
  tiltGroup.add(meridian);

  const northCap = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.05, 10), brassMat);
  northCap.position.set(0, 0.23, 0);
  tiltGroup.add(northCap);

  const southCap = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.05, 10), brassMat);
  southCap.position.set(0, -0.23, 0);
  tiltGroup.add(southCap);

  const globe = new THREE.Mesh(new THREE.SphereGeometry(0.21, 24, 18), earthMat);
  tiltGroup.add(globe);

  enableShadows(g, true, true);
  return { group: g, globe };
}

/**
 * Full Articulated Astronaut Character Rig for Venus Surface (white/gold spacesuit + life-support backpack
 * + helmet shell + glossy reflective glass visor + articulated joints, ZERO bare skin exposed!).
 */
export function createAstronautCharacterRig() {
  const rig = createArticulatedCharacterRig({
    archetype: 'protagonist',
    shirtHex: '#f8fafc',
    shirtAccentHex: '#f59e0b',
    pantsColor: 0xf1f5f9,
    skinColor: 0xf8fafc, // White pressurized suit arms & gloves!
    shoeColor: 0x334155,
  });

  const suitWhiteMat = createToonMaterial(0xf8fafc, { roughness: 0.70, outlineThickness: 0.0022 });
  const suitGoldMat = createMetallicMaterial(0xf59e0b, { roughness: 0.30, metalness: 0.82, outlineThickness: 0.0020 });
  const darkTrimMat = createToonMaterial(0x334155, { roughness: 0.72, outlineThickness: 0.0018 });

  // Restore warm peach skin tone ONLY on headMesh & ears inside the helmet
  if (rig.headGroup.children[0]?.material) {
    rig.headGroup.children[0].material.color.setHex(0xf5c8a2);
  }

  // Wrap torso with clean white spacesuit shell (hiding casual shirt collar/buttons/pocket)
  const torsoShell = new THREE.Mesh(new THREE.CapsuleGeometry(0.242, 0.32, 10, 20), suitWhiteMat);
  torsoShell.position.set(0, 0.36, 0);
  rig.bodyPivot.add(torsoShell);

  // Chest life-support control unit + waist belt aligned to bodyPivot coordinates (torso center y=0.36)
  const chestBox = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 0.10), suitWhiteMat);
  chestBox.position.set(0, 0.43, 0.22);
  rig.bodyPivot.add(chestBox);

  const chestPanel = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 0.025), darkTrimMat);
  chestPanel.position.set(0, 0.44, 0.268);
  rig.bodyPivot.add(chestPanel);

  [0xef4444, 0x22c55e, 0x38bdf8].forEach((col, i) => {
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.015, 8, 8), createFlatMaterial(col));
    led.position.set(-0.05 + i * 0.05, 0.44, 0.282);
    led.userData.noOutline = true;
    rig.bodyPivot.add(led);
  });

  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.246, 0.246, 0.055, 18), suitGoldMat);
  belt.position.set(0, 0.17, 0);
  rig.bodyPivot.add(belt);

  // Oxygen backpack behind torso
  const backpack = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.42, 0.18), suitWhiteMat);
  backpack.position.set(0, 0.38, -0.25);
  rig.bodyPivot.add(backpack);

  const tankL = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.36, 12), suitGoldMat);
  tankL.position.set(-0.08, 0.39, -0.33);
  rig.bodyPivot.add(tankL);

  const tankR = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.36, 12), suitGoldMat);
  tankR.position.set(0.08, 0.39, -0.33);
  rig.bodyPivot.add(tankR);

  const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.012, 0.28, 8), suitGoldMat);
  antenna.position.set(0.12, 0.70, -0.27);
  rig.bodyPivot.add(antenna);

  // Hide casual spiky hair meshes inside headGroup so nothing pokes through the sealed helmet!
  rig.headGroup.children.forEach((child, idx) => {
    if (idx > 0 && child.isMesh && child.renderOrder !== 6) {
      child.visible = false;
    }
  });

  // Gold neck ring + sealed full-coverage astronaut helmet dome & depthWrite-safe tinted glass visor!
  const neckRing = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.036, 10, 22), suitGoldMat);
  neckRing.rotation.x = Math.PI / 2;
  neckRing.position.set(0, -0.25, 0);
  rig.headGroup.add(neckRing);

  const helmetShell = new THREE.Mesh(
    new THREE.SphereGeometry(0.425, 24, 20, 0, Math.PI * 2, 0, Math.PI * 0.70),
    suitWhiteMat
  );
  helmetShell.rotation.x = -Math.PI / 2;
  helmetShell.position.set(0, 0.02, -0.02);
  rig.headGroup.add(helmetShell);

  const visorClearMat = createGlossyLiquidMaterial(0xfef08a, {
    transparent: true,
    opacity: 0.16,
    depthWrite: false,
    roughness: 0.05,
    clearcoat: 1.0,
    metalness: 0.08,
  });
  const visor = new THREE.Mesh(
    new THREE.SphereGeometry(0.415, 22, 16, 0, Math.PI * 2, Math.PI * 0.70, Math.PI * 0.30),
    visorClearMat
  );
  visor.rotation.x = -Math.PI / 2;
  visor.position.set(0, 0.02, -0.02);
  visor.renderOrder = 7;
  visor.userData.noOutline = true;
  rig.headGroup.add(visor);

  const visorRim = new THREE.Mesh(new THREE.TorusGeometry(0.340, 0.024, 10, 24), suitGoldMat);
  visorRim.position.set(0, 0.02, 0.230);
  rig.headGroup.add(visorRim);

  enableShadows(rig.root, true, true);
  return rig;
}

/**
 * Diegetic Metal Compass Direction Post planted firmly into Venus rock ("◄ BARAT | TIMUR ►").
 */
export function createVenusCompassPost3D() {
  const g = new THREE.Group();
  const metalMat = createMetallicMaterial(0x94a3b8, { roughness: 0.35, metalness: 0.85, outlineThickness: 0.0020 });
  const goldMat = createMetallicMaterial(0xfbbf24, { roughness: 0.28, metalness: 0.88, outlineThickness: 0.0018 });
  const boardMat = createToonMaterial(0x451a03, { roughness: 0.80, outlineThickness: 0.0022 });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.17, 0.08, 12), metalMat);
  base.position.y = 0.04;
  g.add(base);

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.044, 1.38, 12), metalMat);
  pole.position.y = 0.71;
  g.add(pole);

  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 10), goldMat);
  finial.position.y = 1.43;
  g.add(finial);

  // Upper arrow board pointing LEFT (West / Barat)
  const westBacking = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.24, 0.055), boardMat);
  westBacking.position.set(-0.08, 1.24, 0.035);
  g.add(westBacking);

  const westFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.78, 0.20),
    createFlatMaterial(0xffffff, {
      map: createBrassPlaqueTexture('◄ BARAT', 'MATAHARI TERBIT!', '#fef3c7', '#fde047', '#92400e', '#78350f', '#dc2626'),
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  westFace.position.set(-0.08, 1.24, 0.081); // +0.018 clear of backing front (+0.0625)
  westFace.userData.noOutline = true;
  g.add(westFace);

  // Lower board pointing RIGHT (East / Timur)
  const eastBacking = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.19, 0.050), boardMat);
  eastBacking.position.set(0.10, 0.96, 0.032);
  g.add(eastBacking);

  const eastFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.60, 0.16),
    createFlatMaterial(0xffffff, {
      map: createBrassPlaqueTexture('TIMUR ►', '', '#e2e8f0', '#cbd5e1', '#475569', '#1e293b', '#1e293b'),
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  eastFace.position.set(0.10, 0.96, 0.076);
  eastFace.userData.noOutline = true;
  g.add(eastFace);

  enableShadows(g, true, true);
  return g;
}

/**
 * Compound 3D Curved Directional Spin Arrow (arc tube + conical arrowhead + end collar).
 */
export function createCurvedSpinArrow3D(radius = 0.38, colorHex = 0x38bdf8, clockwise = false) {
  const g = new THREE.Group();
  const mat = createToonMaterial(colorHex, { roughness: 0.42, outlineThickness: 0.0020 });
  const sign = clockwise ? -1 : 1;

  const arcSpan = Math.PI * 1.28;
  const tube = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.028, 10, 28, arcSpan), mat);
  tube.rotation.x = Math.PI / 2;
  if (clockwise) {
    tube.scale.x = -1;
  }
  g.add(tube);

  const tipAngle = arcSpan;
  const tx = sign * Math.cos(tipAngle) * radius;
  const tz = -Math.sin(tipAngle) * radius;
  const head = new THREE.Mesh(new THREE.ConeGeometry(0.072, 0.16, 12), mat);
  head.position.set(tx, 0, tz);
  // Tangent direction along XZ circle
  const dirX = -sign * Math.sin(tipAngle);
  const dirZ = -Math.cos(tipAngle);
  head.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dirX, 0, dirZ).normalize());
  g.add(head);

  enableShadows(g, true, false);
  return g;
}

/**
 * Compound Steaming Ceramic Coffee Mug (cylindrical mug + D-handle + dark coffee meniscus + rising steam puffs).
 */
export function createSteamingCoffeeMug3D() {
  const g = new THREE.Group();
  const mugMat = createToonMaterial(0xfef3c7, { roughness: 0.45, outlineThickness: 0.0022 });
  const trimMat = createToonMaterial(0xd97706, { roughness: 0.55, outlineThickness: 0.0018 });
  const coffeeMat = createGlossyLiquidMaterial(0x3e1f0d, { roughness: 0.12, clearcoat: 1.0 });
  const steamMat = createFlatMaterial(0xffffff, { transparent: true, opacity: 0.55 });

  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.078, 0.17, 16), mugMat);
  body.position.y = 0.085;
  g.add(body);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.011, 8, 18), trimMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.17;
  g.add(rim);

  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.013, 8, 16, Math.PI), mugMat);
  handle.rotation.z = -Math.PI / 2;
  handle.position.set(0.085, 0.085, 0);
  g.add(handle);

  const liquid = new THREE.Mesh(new THREE.CylinderGeometry(0.076, 0.076, 0.012, 16), coffeeMat);
  liquid.position.y = 0.152;
  liquid.userData.noOutline = true;
  g.add(liquid);

  const steamPuffs = [];
  for (let i = 0; i < 4; i++) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.024 + i * 0.005, 8, 8), steamMat.clone());
    puff.position.set((i % 2 === 0 ? -0.018 : 0.018), 0.22 + i * 0.065, 0);
    puff.userData.noOutline = true;
    puff.userData.baseY = 0.21;
    puff.userData.phase = i * 0.25;
    g.add(puff);
    steamPuffs.push(puff);
  }

  enableShadows(g, true, true);
  return { group: g, steamPuffs };
}
