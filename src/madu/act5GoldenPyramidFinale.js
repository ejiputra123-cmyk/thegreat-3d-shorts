import * as THREE from 'three';
import { createToonMaterial, createFlatMaterial } from '../toonMaterials.js';
import { createArticulatedCharacterRig } from '../cabai/cabaiRig.js';
import {
  createWoodCounterTexture,
  createKitchenTileTexture,
} from './maduTextures.js';
import {
  createHoneyGlassJar,
  createHoneyDipper,
  createCompoundBee,
} from './maduProps.js';

function clamp01(x) { return Math.max(0, Math.min(1, x)); }
function smoothstep(a, b, x) { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); }
function lerp(a, b, t) { return a + (b - a) * t; }

/**
 * ACT 5 (74.98s - 89.30s): Golden-Hour Kitchen Finale & Eternal Egyptian Pyramids Silhouette!
 * - Foreground: Warm oak table edge, honey dipper, cute wildflowers, drifting golden light motes.
 * - Midground: Articulated Protagonist inspects crisp "EXP: 2028" label on sealed glass jar (curious),
 *     then places it center-stage on the sunlit table (happy ^_^) as a friendly 3D Toon Bee orbits softly!
 * - Background: Wide golden-hour kitchen window revealing the glowing silhouette of the
 *     Great Pyramids of Giza & golden sunset sunbeams — honey outliving an entire civilization!
 */
export function createMaduAct5Scene() {
  const group = new THREE.Group();
  group.name = 'madu_act5_golden_pyramid_finale';

  // Warm Golden-Hour Kitchen Back Wall with Wide Cutout Window framing the Pyramids!
  const wallMat = createToonMaterial(0xffffff, {
    map: createKitchenTileTexture(),
    outlineThickness: 0.0001,
  });
  // Build wall around a real open window aperture (x in [-1.55, +1.55], y in [1.75, 4.15])!
  const wallBot = new THREE.Mesh(new THREE.BoxGeometry(12, 1.85, 0.28), wallMat);
  wallBot.position.set(0, 0.92, -2.35);
  wallBot.userData.noOutline = true;
  group.add(wallBot);
  const wallTop = new THREE.Mesh(new THREE.BoxGeometry(12, 2.2, 0.28), wallMat);
  wallTop.position.set(0, 5.2, -2.35);
  wallTop.userData.noOutline = true;
  group.add(wallTop);
  const wallLeft = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.5, 0.28), wallMat);
  wallLeft.position.set(-3.75, 2.95, -2.35);
  wallLeft.userData.noOutline = true;
  group.add(wallLeft);
  const wallRight = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.5, 0.28), wallMat);
  wallRight.position.set(3.75, 2.95, -2.35);
  wallRight.userData.noOutline = true;
  group.add(wallRight);

  // Wooden window sill & frame
  const woodFrameMat = createToonMaterial(0x9a6537, { outlineThickness: 0.0028 });
  const winSill = new THREE.Mesh(new THREE.BoxGeometry(3.38, 0.14, 0.42), woodFrameMat);
  winSill.position.set(0, 1.78, -2.28);
  group.add(winSill);
  const winHeader = new THREE.Mesh(new THREE.BoxGeometry(3.38, 0.14, 0.36), woodFrameMat);
  winHeader.position.set(0, 4.12, -2.30);
  group.add(winHeader);
  [-1.58, 1.58].forEach((wx) => {
    const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.42, 0.36), woodFrameMat);
    jamb.position.set(wx, 2.95, -2.30);
    group.add(jamb);
  });

  // =========================================================================
  // POETIC GOLDEN-HOUR EGYPTIAN PYRAMIDS HORIZON OUTSIDE THE WINDOW!
  // =========================================================================
  const horizonGroup = new THREE.Group();
  horizonGroup.position.set(0, 0, -6.5);
  group.add(horizonGroup);

  // Warm sunset sky dome panel & glowing golden setting sun
  const skyPanel = new THREE.Mesh(new THREE.PlaneGeometry(14, 8), createFlatMaterial(0xf59e42));
  skyPanel.position.set(0, 3.6, -2.5);
  skyPanel.userData.noOutline = true;
  horizonGroup.add(skyPanel);

  const sunDisk = new THREE.Mesh(new THREE.CircleGeometry(1.15, 28), createFlatMaterial(0xffe999));
  sunDisk.position.set(0.05, 3.05, -2.2);
  sunDisk.userData.noOutline = true;
  horizonGroup.add(sunDisk);

  // Golden desert dune band
  const duneMat = createToonMaterial(0xb4692c, { outlineThickness: 0.0001 });
  const dune = new THREE.Mesh(new THREE.BoxGeometry(14, 2.4, 2.0), duneMat);
  dune.position.set(0, 1.0, -0.8);
  dune.userData.noOutline = true;
  horizonGroup.add(dune);

  // Three Iconic Golden-Hour Silhouettes of the Great Pyramids of Giza!
  const pyrMat = createToonMaterial(0x7c4318, { outlineThickness: 0.0024 });
  const pyrBig = new THREE.Mesh(new THREE.ConeGeometry(1.45, 1.75, 4), pyrMat);
  pyrBig.position.set(-0.25, 2.85, -1.2);
  pyrBig.rotation.y = Math.PI / 4 + 0.15;
  horizonGroup.add(pyrBig);

  const pyrMid = new THREE.Mesh(new THREE.ConeGeometry(1.15, 1.38, 4), pyrMat);
  pyrMid.position.set(1.18, 2.68, -1.5);
  pyrMid.rotation.y = Math.PI / 4 - 0.12;
  horizonGroup.add(pyrMid);

  const pyrSmall = new THREE.Mesh(new THREE.ConeGeometry(0.75, 0.92, 4), pyrMat);
  pyrSmall.position.set(-1.35, 2.45, -1.0);
  pyrSmall.rotation.y = Math.PI / 4 + 0.08;
  horizonGroup.add(pyrSmall);

  // Diagonal Golden-Hour Sunbeam Shafts pouring through window onto the Honey Jar!
  const sunbeamMat = new THREE.MeshBasicMaterial({
    color: 0xffdf7e,
    transparent: true,
    opacity: 0.15,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  [-0.55, 0.45].forEach((sx) => {
    const bm = new THREE.Mesh(new THREE.ConeGeometry(1.05, 6.2, 16, 1, true), sunbeamMat);
    bm.position.set(sx, 2.75, -1.2);
    bm.rotation.z = -0.26;
    bm.userData.noOutline = true;
    group.add(bm);
  });

  // =========================================================================
  // FOREGROUND & MIDGROUND: SUNLIT OAK TABLE + "EXP: 2028" HONEY JAR + BEE!
  // =========================================================================
  const counterMat = createToonMaterial(0xffffff, {
    map: createWoodCounterTexture(),
    outlineThickness: 0.0028,
  });
  const tableTop = new THREE.Mesh(new THREE.BoxGeometry(6.5, 0.18, 2.5), counterMat);
  tableTop.position.set(0, 0.96, 0.20);
  tableTop.castShadow = true;
  tableTop.receiveShadow = true;
  group.add(tableTop);

  // Foreground wooden honey dipper & tiny cheerful wildflowers (Layer 1 depth!)
  const fgDipper = createHoneyDipper(0.85);
  fgDipper.group.position.set(-0.78, 1.08, 0.92);
  fgDipper.group.rotation.z = Math.PI / 2;
  fgDipper.group.rotation.y = -0.35;
  group.add(fgDipper.group);

  const flowerStemMat = createToonMaterial(0x3f9948, { outlineThickness: 0.002 });
  const petalMat = createToonMaterial(0xfef08a, { outlineThickness: 0.002 });
  [[0.85, 0.95], [1.02, 0.84]].forEach(([fx, fz]) => {
    const fl = new THREE.Group();
    fl.position.set(fx, 1.06, fz);
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.18, 6), flowerStemMat);
    st.rotation.z = 1.2;
    fl.add(st);
    const bl = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), petalMat);
    bl.position.set(-0.09, 0.04, 0);
    fl.add(bl);
    group.add(fl);
  });

  // HERO SEALED HONEY JAR WITH CRISP "EXP: 2028" PAPER LABEL!
  const heroJar = createHoneyGlassJar({ label1: 'EXP:', label2: '2028', scale: 1.12, lidOpen: false });
  heroJar.root.position.set(0.18, 1.05, 0.25);
  group.add(heroJar.root);

  // Articulated Protagonist standing warmly beside the sunlit Honey Jar!
  const protag = createArticulatedCharacterRig({
    archetype: 'protagonist',
    shirtHex: '#24949B',
    shirtAccentHex: '#17676D',
    pantsColor: 0x2c3b4d,
  });
  protag.root.position.set(-0.82, 0.62, -0.82);
  protag.root.rotation.y = 0.34;
  group.add(protag.root);

  // Friendly 3D Toon Honey Bee orbiting gracefully around the eternal honey jar!
  const finaleBee = createCompoundBee({ scale: 0.85 });
  group.add(finaleBee.root);

  // Floating Golden Light Motes
  const moteMat = createFlatMaterial(0xfff3b0);
  const motes = [];
  for (let i = 0; i < 14; i++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.024, 6, 6), moteMat);
    m.userData.noOutline = true;
    group.add(m);
    motes.push({
      mesh: m,
      x: ((i * 1.41) % 2.8) - 1.4,
      y: 1.3 + ((i * 0.77) % 2.1),
      z: ((i * 1.13) % 1.8) - 0.8,
      ph: i * 0.8,
    });
  }

  // =========================================================================
  // DETERMINISTIC UPDATE (t in [74.98, 89.30])
  // =========================================================================
  function update(t, camera, lightsController) {
    lightsController.setMood('goldenFinale');
    const ft = t - 74.98; // 0 .. 14.32s

    // 0..4.8s: Protagonist inspects "EXP: 2028" label curiously -> 4.8s+: smiles happily ^_^ as jar shines center-stage!
    const setDown = smoothstep(4.2, 5.6, ft);
    heroJar.root.position.set(lerp(-0.18, 0.16, setDown), lerp(1.32, 1.05, setDown), lerp(0.12, 0.28, setDown));
    heroJar.root.rotation.y = lerp(0.18, -0.16, setDown) + Math.sin(ft * 0.6) * 0.05;

    heroJar.stars.forEach((s, idx) => {
      s.scale.setScalar((0.6 + 0.45 * Math.sin(ft * 5.5 + idx * 2.1)) * (0.4 + setDown * 0.8));
      s.rotation.z = ft * 2.4 + idx;
    });

    protag.setExpression(setDown > 0.5 ? 'happy' : 'curious');
    protag.updatePose(t, {
      seated: false,
      headRotY: lerp(0.32, 0.24, setDown),
      headRotX: lerp(0.10, -0.02, setDown),
      rightArmX: lerp(-1.12, -0.72, setDown),
      rightArmZ: -0.22,
      rightElbowX: lerp(-0.68, -0.45, setDown),
      leftArmX: -0.42,
      leftElbowX: -0.48,
    });

    // Friendly 3D Bee arcs gracefully in the golden sunbeam above-right of the honey jar (NEVER blocking face or EXP label!)
    finaleBee.setFlap(ft * 42.0);
    const beeAng = ft * 0.85;
    finaleBee.root.position.set(
      0.42 + Math.cos(beeAng) * 0.42,
      2.46 + Math.sin(ft * 2.4) * 0.14,
      -0.20 + Math.sin(beeAng) * 0.28
    );
    finaleBee.root.rotation.y = -beeAng - Math.PI / 2;

    // Gentle golden dust motes drift
    motes.forEach((m) => {
      m.mesh.position.set(
        m.x + Math.sin(ft * 0.6 + m.ph) * 0.12,
        m.y + Math.cos(ft * 0.45 + m.ph) * 0.10,
        m.z
      );
    });

    // Golden-hour sunbeam intensifies poetically as pyramids glow in the window!
    sunbeamMat.opacity = lerp(0.10, 0.20, smoothstep(5.5, 9.5, ft));

    // Sealed 3/4 Hero Finale Camera gliding gently closer to the glowing jar + Pyramids window silhouette!
    const p = smoothstep(0.0, 13.5, ft);
    camera.position.set(lerp(1.48, 1.08, p), lerp(2.12, 1.98, p), lerp(4.78, 4.18, p));
    camera.lookAt(lerp(-0.08, 0.02, p), lerp(1.62, 1.66, p), lerp(-0.25, -0.35, p));
  }

  return { group, update };
}
