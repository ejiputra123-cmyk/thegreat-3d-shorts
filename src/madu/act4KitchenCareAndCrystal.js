import * as THREE from 'three';
import { createToonMaterial, createFlatMaterial } from '../toonMaterials.js';
import { createArticulatedCharacterRig } from '../cabai/cabaiRig.js';
import {
  createWoodCounterTexture,
  createKitchenTileTexture,
  createCrystallizedHoneyTexture,
} from './maduTextures.js';
import {
  createHoneyGlassJar,
  createDiegeticHiveSign,
} from './maduProps.js';

function clamp01(x) { return Math.max(0, Math.min(1, x)); }
function smoothstep(a, b, x) { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); }
function lerp(a, b, t) { return a + (b - a) * t; }

/**
 * ACT 4 (57.20s - 74.98s): Modern Kitchen Care Rules & Crystallized Honey Melting!
 * - Shot 4A (57.20s - 67.80s): Tight Lid vs. Open Lid + Wet Spoon Mold!
 *     Left jar ("TUTUP RAPAT!"): Protagonist twists lid tight -> blue humidity droplets bounce right off!
 *     Right jar (OPEN lid): wet metal spoon drips blue water straight inside + ambient moisture sucked in ->
 *     3D green fuzzy mold dome ("JAMUR!") sprouts on top while Protagonist gasps panicked!
 * - Shot 4B (67.80s - 74.98s): Smooth 3/4 pan right to steaming warm water bowl ("KRISTAL ≠ BASI")!
 *     Half-solidified cloudy crystallized honey jar lowers into warm steaming ceramic bowl ->
 *     granular pale crystals melt smoothly from bottom up back into crystal-clear liquid gold (happy ^_^)!
 */
export function createMaduAct4Scene() {
  const group = new THREE.Group();
  group.name = 'madu_act4_kitchen_care_and_crystal';

  // Cream-Glazed Kitchen Subway Tile Wall
  const kWallMat = createToonMaterial(0xffffff, {
    map: createKitchenTileTexture(),
    outlineThickness: 0.0001,
  });
  const kBack = new THREE.Mesh(new THREE.BoxGeometry(18, 7.2, 0.3), kWallMat);
  kBack.position.set(1.8, 3.6, -2.55);
  kBack.receiveShadow = true;
  kBack.userData.noOutline = true;
  group.add(kBack);

  // Hanging Wood Spice Shelf & Sunny Window Background (Layer 3 depth!)
  const woodMat = createToonMaterial(0xb07c4a, { outlineThickness: 0.0026 });
  const cabinetMat = createToonMaterial(0xf8fafc, { outlineThickness: 0.0028 });

  const shelf = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.10, 0.38), woodMat);
  shelf.position.set(-0.6, 2.85, -2.22);
  group.add(shelf);
  [0xe63946, 0xf59e0b, 0x22c55e, 0x3b82f6].forEach((col, idx) => {
    const sj = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.24, 12), createToonMaterial(col));
    sj.position.set(-1.4 + idx * 0.5, 3.02, -2.22);
    group.add(sj);
  });

  // Wide Sunny Window behind Right Warm-Water Zone
  const winFrame = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.75, 0.14), cabinetMat);
  winFrame.position.set(3.8, 3.05, -2.38);
  group.add(winFrame);
  const winSky = new THREE.Mesh(new THREE.PlaneGeometry(1.78, 1.52), createFlatMaterial(0x9bdaf7));
  winSky.position.set(3.8, 3.05, -2.30);
  winSky.userData.noOutline = true;
  group.add(winSky);

  // Long Oak Butcher-Block Kitchen Countertop
  const counterMat = createToonMaterial(0xffffff, {
    map: createWoodCounterTexture(),
    outlineThickness: 0.0028,
  });
  const counterTop = new THREE.Mesh(new THREE.BoxGeometry(11.0, 0.18, 2.35), counterMat);
  counterTop.position.set(1.8, 0.96, 0.10);
  counterTop.castShadow = true;
  counterTop.receiveShadow = true;
  group.add(counterTop);

  const counterBase = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.92, 2.15), cabinetMat);
  counterBase.position.set(1.8, 0.46, 0.05);
  group.add(counterBase);

  // =========================================================================
  // LEFT ZONE (Shot 4A, x ~ 0): SEALED JAR ("TUTUP RAPAT!") vs OPEN JAR + WET SPOON!
  // =========================================================================
  const sealedJar = createHoneyGlassJar({ label1: 'MADU', label2: 'MURNI', scale: 0.92, lidOpen: false });
  sealedJar.root.position.set(-0.68, 1.05, 0.22);
  sealedJar.root.rotation.y = 0.22;
  group.add(sealedJar.root);

  const tightSign = createDiegeticHiveSign('TUTUP', 'RAPAT!', 0.96, 0.40, {
    bgTop: '#dcfce7', bgBot: '#86efac', border: '#15803d', text1: '#14532d', text2: '#166534',
  });
  tightSign.position.set(-0.56, 2.66, -0.35);
  tightSign.rotation.y = 0.12;
  group.add(tightSign);

  // Ambient Blue Humidity Droplets bouncing harmlessly off sealed lid!
  const waterMat = createToonMaterial(0x38bdf8, { transparent: true, opacity: 0.88, outlineThickness: 0.002 });
  const bounceDrops = [];
  for (let i = 0; i < 4; i++) {
    const bd = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 8), waterMat);
    group.add(bd);
    bounceDrops.push(bd);
  }

  // Right Open Jar + Tilted Wet Metal Spoon dripping water + Sprouting Green Mold Dome!
  const openJar = createHoneyGlassJar({ label1: 'TERBUKA', label2: '', scale: 0.92, lidOpen: true });
  openJar.root.position.set(0.76, 1.05, 0.22);
  openJar.root.rotation.y = -0.22;
  openJar.lidGroup.position.set(0.46, 0.06, 0.28); // Lid resting off to the side on counter!
  openJar.lidGroup.rotation.z = 0.12;
  openJar.stars.forEach((s) => { s.visible = false; });
  group.add(openJar.root);

  // Gleaming Wet Metal Spoon hovering above open jar dripping blue water droplets!
  const steelMat = createToonMaterial(0xdbe3ec, { outlineThickness: 0.0026 });
  const spoonGroup = new THREE.Group();
  spoonGroup.position.set(0.95, 1.98, 0.22);
  spoonGroup.rotation.z = 0.58;
  const sHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.52, 8), steelMat);
  sHandle.position.y = 0.26;
  spoonGroup.add(sHandle);
  const sBowl = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), steelMat);
  sBowl.scale.set(0.85, 0.42, 1.25);
  sBowl.position.y = -0.02;
  spoonGroup.add(sBowl);
  group.add(spoonGroup);

  const spoonDrops = [];
  for (let i = 0; i < 4; i++) {
    const sd = new THREE.Mesh(new THREE.SphereGeometry(0.044, 8, 8), waterMat);
    group.add(sd);
    spoonDrops.push(sd);
  }

  // Sprouting 3D Green Fuzzy Mold Dome inside open jar + "JAMUR!" warning sign!
  const moldGroup = new THREE.Group();
  moldGroup.position.set(0.76, 1.54, 0.22);
  const moldMat = createToonMaterial(0x4d9942, { outlineThickness: 0.0022 });
  [[0, 0, 0, 0.14], [-0.09, 0.04, 0.06, 0.09], [0.09, 0.05, -0.04, 0.095], [0.02, 0.10, 0.02, 0.08]].forEach(([x, y, z, r]) => {
    const b = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 8), moldMat);
    b.position.set(x, y, z);
    moldGroup.add(b);
  });
  moldGroup.scale.setScalar(0.001);
  group.add(moldGroup);

  const moldSign = createDiegeticHiveSign('JAMUR!', '', 0.92, 0.36, {
    bgTop: '#fee2e2', bgBot: '#fca5a5', border: '#dc2626', text1: '#991b1b',
  });
  moldSign.position.set(0.60, 2.66, -0.35);
  moldSign.rotation.y = -0.12;
  moldSign.visible = false;
  group.add(moldSign);

  // Kitchen Protagonist standing cleanly between Left & Right Jars!
  const protagA = createArticulatedCharacterRig({
    archetype: 'protagonist',
    shirtHex: '#24949B',
    shirtAccentHex: '#17676D',
    pantsColor: 0x2c3b4d,
  });
  protagA.root.position.set(0.04, 0.62, -1.12);
  group.add(protagA.root);

  // =========================================================================
  // RIGHT ZONE (Shot 4B, x ~ 3.85): WARM WATER BATH MELTING CRYSTALLIZED HONEY!
  // =========================================================================
  const rx = 3.85;

  // Ceramic Warm Water Bowl (compound bowl + warm translucent water surface + rising steam curls!)
  const bowlMat = createToonMaterial(0xf8fafc, { outlineThickness: 0.003 });
  const bowlStripeMat = createToonMaterial(0x2563eb, { outlineThickness: 0.0022 });
  const warmWaterMat = createToonMaterial(0x7dd3fc, { transparent: true, opacity: 0.68, outlineThickness: 0.002 });

  const bowlGroup = new THREE.Group();
  bowlGroup.position.set(rx, 1.05, 0.25);
  group.add(bowlGroup);

  const bowlBody = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.46, 0.44, 24), bowlMat);
  bowlBody.position.y = 0.22;
  bowlBody.castShadow = true;
  bowlGroup.add(bowlBody);

  const bowlRim = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.036, 8, 24), bowlStripeMat);
  bowlRim.rotation.x = Math.PI / 2;
  bowlRim.position.y = 0.43;
  bowlGroup.add(bowlRim);

  const waterDisk = new THREE.Mesh(new THREE.CylinderGeometry(0.64, 0.64, 0.04, 22), warmWaterMat);
  waterDisk.position.y = 0.36;
  bowlGroup.add(waterDisk);

  // Rising soft 3D white warm-water steam curls!
  const steamMat = createToonMaterial(0xffffff, { transparent: true, opacity: 0.72, outlineThickness: 0.0018 });
  const steamWisps = [];
  for (let i = 0; i < 6; i++) {
    const sw = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 8), steamMat);
    bowlGroup.add(sw);
    steamWisps.push(sw);
  }

  // Crystallized Honey Jar that dips into warm water and melts from pale cloudy -> gleaming golden liquid!
  const crystalJar = createHoneyGlassJar({ label1: 'MADU', label2: 'MURNI', scale: 0.96, lidOpen: false });
  crystalJar.root.position.set(rx, 1.65, 0.25);
  group.add(crystalJar.root);

  const crystalMat = createToonMaterial(0xffffff, {
    map: createCrystallizedHoneyTexture(),
    outlineThickness: 0.0022,
  });
  const liquidGoldMat = createToonMaterial(0xf59e0b, { outlineThickness: 0.0022 });
  crystalJar.honeyCore.material = crystalMat;

  // Diegetic Wood Sign: "KRISTAL BUKAN BASI!" raised cleanly above Protagonist's head (y = 16%-30%)!
  const crysSign = createDiegeticHiveSign('KRISTAL', 'BUKAN BASI!', 1.38, 0.50, {
    bgTop: '#fef3c7', bgBot: '#fcd34d', border: '#b45309', text1: '#78350f', text2: '#15803d',
  });
  crysSign.position.set(rx + 0.14, 2.74, -0.60);
  crysSign.rotation.y = -0.14;
  group.add(crysSign);

  // Relieved Happy Protagonist standing beside the Warm Water Bath!
  const protagB = createArticulatedCharacterRig({
    archetype: 'protagonist',
    shirtHex: '#24949B',
    shirtAccentHex: '#17676D',
    pantsColor: 0x2c3b4d,
  });
  protagB.root.position.set(rx - 0.85, 0.62, -1.05);
  protagB.root.rotation.y = 0.26;
  group.add(protagB.root);

  // =========================================================================
  // DETERMINISTIC UPDATE (t in [57.20, 74.98])
  // =========================================================================
  const crystalCol = new THREE.Color(0xf6e3a8);
  const clearGoldCol = new THREE.Color(0xf59e0b);

  function update(t, camera, lightsController) {
    lightsController.setMood('kitchenBright');
    const kt = t - 57.20; // 0 .. 17.78s

    // Pan smoothly from Left Tight/Open Care Zone (0..10.4s) -> Right Warm Water Bath (10.4..17.78s)!
    const panRight = smoothstep(10.0, 11.4, kt);

    // --- SHOT 4A: Tight Lid Twist + Bouncing Humidity vs Open Jar Wet Spoon + Mold ---
    const twistP = smoothstep(0.6, 2.8, kt);
    sealedJar.lidGroup.rotation.y = twistP * Math.PI * 2.5;
    sealedJar.stars.forEach((s, idx) => {
      s.scale.setScalar(0.6 + 0.4 * Math.sin(kt * 6 + idx));
    });

    bounceDrops.forEach((bd, idx) => {
      const ph = (kt * 1.15 + idx / 4) % 1.0;
      const sx = idx % 2 === 0 ? -1 : 1;
      bd.position.set(
        -0.68 + sx * (0.12 + ph * 0.45),
        1.78 + Math.sin(ph * Math.PI) * 0.36,
        0.22 + (idx - 1.5) * 0.06
      );
    });

    // Open jar wet spoon drips water (kt >= 4.2s) -> green mold dome blooms (kt >= 6.4s)!
    const wetActive = kt >= 4.0;
    spoonDrops.forEach((sd, idx) => {
      if (!wetActive) {
        sd.visible = false;
      } else {
        sd.visible = true;
        const ph = ((kt - 4.0) * 1.45 + idx / 4) % 1.0;
        sd.position.set(0.76 + (idx % 2 - 0.5) * 0.06, lerp(1.90, 1.50, ph * ph), 0.22);
      }
    });

    const moldP = smoothstep(6.2, 8.8, kt);
    moldGroup.scale.setScalar(Math.max(0.001, moldP));
    moldSign.visible = moldP > 0.25;
    if (moldSign.visible) {
      moldSign.scale.setScalar(smoothstep(0.25, 0.55, moldP));
    }

    protagA.setExpression(moldP > 0.2 ? 'panicked' : 'happy');
    protagA.updatePose(t, {
      seated: false,
      headRotY: lerp(-0.24, 0.26, smoothstep(3.8, 4.6, kt)),
      rightArmX: moldP > 0.2 ? -1.45 : -0.78,
      rightElbowX: -0.58,
      leftArmX: moldP > 0.2 ? -1.45 : -0.62,
      leftElbowX: -0.58,
    });

    // --- SHOT 4B: Warm Water Bath Melting Crystallized Honey! ---
    const ct = Math.max(0, kt - 10.6); // 0 .. 7.18s
    const dipIn = smoothstep(0.6, 2.2, ct);
    const meltP = smoothstep(2.4, 5.6, ct);

    crystalJar.root.position.y = lerp(1.62, 1.18, dipIn);
    crystalJar.honeyCore.material = meltP > 0.65 ? liquidGoldMat : crystalMat;
    if (meltP <= 0.65) {
      crystalMat.color.copy(crystalCol).lerp(clearGoldCol, meltP / 0.65);
    }
    crystalJar.stars.forEach((s, idx) => {
      s.visible = meltP > 0.55;
      s.scale.setScalar(Math.max(0.001, (meltP - 0.55) * 2.2) * (0.7 + 0.3 * Math.sin(ct * 8 + idx)));
    });

    steamWisps.forEach((sw, idx) => {
      const ph = (kt * 0.95 + idx / 6) % 1.0;
      const ang = (idx / 6) * Math.PI * 2;
      sw.position.set(Math.cos(ang) * 0.44, 0.44 + ph * 0.88, Math.sin(ang) * 0.44);
      sw.scale.setScalar(Math.sin(ph * Math.PI) * 1.05);
    });

    protagB.setExpression(meltP > 0.55 ? 'happy' : 'curious');
    protagB.updatePose(t, {
      seated: false,
      headRotY: 0.24,
      rightArmX: lerp(-0.95, -0.72, meltP),
      rightElbowX: -0.58,
      leftArmX: -0.52,
      leftElbowX: -0.48,
    });

    // Sealed 3/4 Kitchen Camera panning cleanly from Care Zone (x = 0) -> Warm Water Bath (x = 3.85)
    camera.position.set(lerp(1.18, rx + 1.12, panRight), 2.34, lerp(5.15, 4.78, panRight));
    camera.lookAt(lerp(0.04, rx - 0.14, panRight), 1.48, -0.05);
  }

  return { group, update };
}
