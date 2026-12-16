import * as THREE from 'three';
import { createToonMaterial, createFlatMaterial } from '../toonMaterials.js';
import { createArticulatedCharacterRig } from '../cabai/cabaiRig.js';
import {
  createHieroglyphWallTexture,
  createSandstoneFloorTexture,
  createWoodCounterTexture,
  createKitchenTileTexture,
} from './maduTextures.js';
import {
  createArchaeologistCharacter,
  createEgyptianClayJar,
  createHoneyDipper,
  createWallTorch,
  createPharaohSarcophagus,
  createStoneStele,
  createHoneyGlassJar,
  createMoldyBreadLoaf,
  createSpoiledMilkCarton,
  createDeskCalendar3D,
  createQuestionMark3D,
  createContactShadow,
} from './maduProps.js';

function clamp01(x) { return Math.max(0, Math.min(1, x)); }
function smoothstep(a, b, x) { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); }
function lerp(a, b, t) { return a + (b - a) * t; }

/**
 * ACT 1 (00:00 - 18.60s):
 * - Shot 1A (00:00 - 11.75s, Frame 0 Thumbnail): Egyptian Pharaoh Tomb Diorama (3/4 View)
 *     2 articulated pith-helmet Archaeologists open a 3,000-year-old terracotta honey jar beside
 *     chiseled stone stele "3.000 TAHUN"; warm golden light & dripping golden honey emerge amid
 *     flickering wall torches, hieroglyph walls, and a gleaming golden Pharaoh sarcophagus!
 * - Whip-Pan Transition (11.55s - 11.95s)
 * - Shot 1B (11.75s - 18.60s): Modern Kitchen Counter Diorama (3/4 View)
 *     Flip desk calendar races HARI 1 -> HARI 5 while bread grows fuzzy 3D green mold & milk
 *     emits stink fumes — right beside a sparkling pristine glass jar of "MADU MURNI"
 *     inspected by our curious teal-shirt Protagonist + 3D "?"!
 */
export function createMaduAct1Scene() {
  const group = new THREE.Group();
  group.name = 'madu_act1_tomb_and_kitchen';

  // =========================================================================
  // SUB-SET 1A: EGYPTIAN PHARAOH TOMB DIORAMA (00:00 - 11.75s)
  // =========================================================================
  const tombGroup = new THREE.Group();
  group.add(tombGroup);

  // Cracked Sandstone Flagstone Floor
  const floorMat = createToonMaterial(0xffffff, {
    map: createSandstoneFloorTexture(),
    outlineThickness: 0.0001,
  });
  const tombFloor = new THREE.Mesh(new THREE.BoxGeometry(14, 0.24, 12), floorMat);
  tombFloor.position.set(0, -0.12, 0);
  tombFloor.receiveShadow = true;
  tombFloor.userData.noOutline = true;
  tombGroup.add(tombFloor);

  // Hieroglyph-Carved Corner Sandstone Walls (3/4 chamber depth!)
  const wallMat = createToonMaterial(0xffffff, {
    map: createHieroglyphWallTexture(),
    outlineThickness: 0.0001,
  });
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(12, 6.2, 0.3), wallMat);
  backWall.position.set(0, 3.1, -3.15);
  backWall.receiveShadow = true;
  backWall.userData.noOutline = true;
  tombGroup.add(backWall);

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.3, 6.2, 10), wallMat);
  leftWall.position.set(-3.45, 3.1, 0.8);
  leftWall.receiveShadow = true;
  leftWall.userData.noOutline = true;
  tombGroup.add(leftWall);

  // Background Centerpiece: Gleaming Golden Pharaoh Sarcophagus & Twin Wall Torches!
  const sarcophagus = createPharaohSarcophagus(1.05);
  sarcophagus.position.set(-1.35, 0, -2.25);
  sarcophagus.rotation.y = 0.34;
  tombGroup.add(sarcophagus);

  const torchLeft = createWallTorch();
  torchLeft.group.position.set(-2.35, 2.55, -2.95);
  tombGroup.add(torchLeft.group);

  const torchRight = createWallTorch();
  torchRight.group.position.set(1.65, 2.55, -2.95);
  tombGroup.add(torchRight.group);

  // Warm golden honey-jar/chamber PointLight (calibrated physical candela units, decay 2!)
  const torchLight = new THREE.PointLight(0xffae38, 16, 10, 2);
  torchLight.position.set(0.05, 1.95, 0.18);
  tombGroup.add(torchLight);

  // Carved Sandstone Offering Pedestal & HERO Ancient Egyptian Clay Honey Jar!
  const pedMat = createToonMaterial(0xc49c64, { outlineThickness: 0.003 });
  const pedestal = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.62, 1.05), pedMat);
  pedestal.position.set(0.02, 0.31, -0.08);
  pedestal.castShadow = true;
  pedestal.receiveShadow = true;
  tombGroup.add(pedestal);
  const pedTrim = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.10, 1.14), createToonMaterial(0xd9b57a));
  pedTrim.position.set(0.02, 0.64, -0.08);
  tombGroup.add(pedTrim);

  const clayJar = createEgyptianClayJar(0.95);
  clayJar.root.position.set(0.02, 0.69, -0.08);
  tombGroup.add(clayJar.root);

  // Diegetic Chiseled Stone Stele: "3.000 TAHUN" centered high above jar (100% unclipped inside y = 16%-34%!)
  const stele = createStoneStele('3.000', 'TAHUN');
  stele.position.set(0.18, 1.98, -2.15);
  stele.rotation.y = -0.10;
  stele.scale.setScalar(0.88);
  tombGroup.add(stele);
  const stelePillar = new THREE.Mesh(new THREE.BoxGeometry(0.48, 1.98, 0.30), pedMat);
  stelePillar.position.set(0.18, 0.99, -2.15);
  stelePillar.castShadow = true;
  tombGroup.add(stelePillar);

  // TWO ARTICULATED SAFARI PITH-HELMET ARCHAEOLOGISTS FLANKING THE HONEY JAR!
  const archLeft = createArchaeologistCharacter({ shirtHex: '#c8a974' });
  archLeft.root.position.set(-0.96, 0, 0.18);
  archLeft.root.rotation.y = 0.48;
  tombGroup.add(archLeft.root);
  const aLeftShadow = createContactShadow(0.38, 0.32, 0.32);
  aLeftShadow.position.set(-0.96, 0.014, 0.18);
  tombGroup.add(aLeftShadow);

  // Hero Wooden Honey Dipper rising visibly above the clay jar mouth with gleaming golden honey drip!
  const dipper = createHoneyDipper(1.18);
  dipper.group.position.set(-0.02, 1.72, -0.02);
  dipper.group.rotation.z = -0.42;
  dipper.group.visible = false;
  tombGroup.add(dipper.group);

  // Golden honey strand stretching from dipper tip back down into the open jar!
  const strandMat = createFlatMaterial(0xfbbf24);
  const honeyStrand = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.028, 0.56, 8), strandMat);
  honeyStrand.position.set(0.04, 1.74, -0.02);
  honeyStrand.visible = false;
  honeyStrand.userData.noOutline = true;
  tombGroup.add(honeyStrand);

  const archRight = createArchaeologistCharacter({ shirtHex: '#a9895b' });
  archRight.root.position.set(1.00, 0, 0.12);
  archRight.root.rotation.y = -0.52;
  tombGroup.add(archRight.root);
  const aRightShadow = createContactShadow(0.38, 0.32, 0.32);
  aRightShadow.position.set(1.00, 0.014, 0.12);
  tombGroup.add(aRightShadow);

  // Foreground Layer 1 Clutter: Wooden Archaeologist Crate, Hand Brush, Small Broken Pot & Floating Golden Dust Motes!
  const crateMat = createToonMaterial(0x825530, { outlineThickness: 0.0028 });
  const crate = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.42, 0.46), crateMat);
  crate.position.set(-1.35, 0.21, 1.48);
  crate.rotation.y = 0.34;
  crate.castShadow = true;
  tombGroup.add(crate);

  const smallPot = new THREE.Mesh(new THREE.SphereGeometry(0.20, 12, 10), createToonMaterial(0xb35f36));
  smallPot.scale.set(1.0, 1.25, 1.0);
  smallPot.position.set(1.25, 0.22, 1.42);
  smallPot.castShadow = true;
  tombGroup.add(smallPot);

  const dustMat = createFlatMaterial(0xffe599);
  const dustMotes = [];
  for (let i = 0; i < 16; i++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.022 + (i % 3) * 0.008, 6, 6), dustMat);
    m.userData.noOutline = true;
    tombGroup.add(m);
    dustMotes.push({
      mesh: m,
      x: ((i * 1.73) % 3.2) - 1.6,
      y: 0.6 + ((i * 0.91) % 2.4),
      z: ((i * 1.37) % 2.4) - 1.0,
      ph: i * 0.7,
    });
  }

  // =========================================================================
  // SUB-SET 1B: MODERN KITCHEN COUNTER DIORAMA (11.75s - 18.60s)
  // =========================================================================
  const kitchenGroup = new THREE.Group();
  kitchenGroup.visible = false;
  group.add(kitchenGroup);

  // Glazed Cream Subway Tile Kitchen Walls
  const kWallMat = createToonMaterial(0xffffff, {
    map: createKitchenTileTexture(),
    outlineThickness: 0.0001,
  });
  const kBack = new THREE.Mesh(new THREE.BoxGeometry(14, 7.0, 0.3), kWallMat);
  kBack.position.set(0, 3.5, -2.55);
  kBack.receiveShadow = true;
  kBack.userData.noOutline = true;
  kitchenGroup.add(kBack);

  const kLeft = new THREE.Mesh(new THREE.BoxGeometry(0.3, 7.0, 10), kWallMat);
  kLeft.position.set(-3.8, 3.5, 1.0);
  kLeft.userData.noOutline = true;
  kitchenGroup.add(kLeft);

  // Background Kitchen Fixtures: Hanging Spice Rack, Upper Cabinet & Bright Sunny Window!
  const woodMat = createToonMaterial(0xb07c4a, { outlineThickness: 0.0026 });
  const cabinetMat = createToonMaterial(0xf8fafc, { outlineThickness: 0.0028 });

  const shelf = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.10, 0.38), woodMat);
  shelf.position.set(-1.15, 2.65, -2.22);
  shelf.castShadow = true;
  kitchenGroup.add(shelf);
  // Colorful spice jars on shelf
  [0xe63946, 0xf59e0b, 0x22c55e, 0x3b82f6].forEach((col, idx) => {
    const sj = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.24, 12), createToonMaterial(col));
    sj.position.set(-1.82 + idx * 0.42, 2.82, -2.22);
    kitchenGroup.add(sj);
  });

  // Sunny Kitchen Window on back-right
  const winFrame = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.65, 0.14), cabinetMat);
  winFrame.position.set(1.25, 3.05, -2.38);
  kitchenGroup.add(winFrame);
  const winSky = new THREE.Mesh(new THREE.PlaneGeometry(1.52, 1.42), createFlatMaterial(0x9bdaf7));
  winSky.position.set(1.25, 3.05, -2.30);
  winSky.userData.noOutline = true;
  kitchenGroup.add(winSky);
  const winCrossH = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.06, 0.06), cabinetMat);
  winCrossH.position.set(1.25, 3.05, -2.29);
  kitchenGroup.add(winCrossH);
  const winCrossV = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.44, 0.06), cabinetMat);
  winCrossV.position.set(1.25, 3.05, -2.29);
  kitchenGroup.add(winCrossV);

  // Oak Butcher-Block Kitchen Countertop (Midground Hero Stage!)
  const counterMat = createToonMaterial(0xffffff, {
    map: createWoodCounterTexture(),
    outlineThickness: 0.0028,
  });
  const counterTop = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.18, 2.35), counterMat);
  counterTop.position.set(0, 0.96, 0.10);
  counterTop.castShadow = true;
  counterTop.receiveShadow = true;
  kitchenGroup.add(counterTop);

  const counterBase = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.92, 2.15), cabinetMat);
  counterBase.position.set(0, 0.46, 0.05);
  counterBase.receiveShadow = true;
  kitchenGroup.add(counterBase);

  // LEFT SIDE OF COUNTER: Moldy Bread Loaf + Spoiled Milk Carton + Tabletop Flip Calendar ("HARI 1 -> HARI 5")!
  // Tucked cleanly inside left-center frame so ALL items sit comfortably inside the 9:16 safe margins!
  const moldyBread = createMoldyBreadLoaf();
  moldyBread.group.position.set(-0.52, 1.05, 0.34);
  moldyBread.group.rotation.y = 0.26;
  moldyBread.group.scale.setScalar(0.95);
  kitchenGroup.add(moldyBread.group);

  const spoiledMilk = createSpoiledMilkCarton();
  spoiledMilk.group.position.set(-0.96, 1.05, -0.04);
  spoiledMilk.group.rotation.y = 0.30;
  spoiledMilk.group.scale.setScalar(0.96);
  kitchenGroup.add(spoiledMilk.group);

  const deskCalendar = createDeskCalendar3D();
  deskCalendar.group.position.set(-0.74, 1.05, -0.66);
  deskCalendar.group.rotation.y = 0.18;
  deskCalendar.group.scale.setScalar(0.84);
  kitchenGroup.add(deskCalendar.group);

  // RIGHT SIDE OF COUNTER: Gleaming Pristine Glass Jar of "MADU MURNI" on wooden coaster!
  const coaster = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.34, 0.04, 18), woodMat);
  coaster.position.set(0.76, 1.07, 0.24);
  kitchenGroup.add(coaster);

  const honeyJar = createHoneyGlassJar({ label1: 'MADU', label2: 'MURNI', scale: 0.94 });
  honeyJar.root.position.set(0.76, 1.09, 0.24);
  honeyJar.root.rotation.y = -0.24;
  kitchenGroup.add(honeyJar.root);

  // Articulated Teal-Shirt Kitchen Protagonist standing cleanly centered BETWEEN spoiled food (left) & Honey Jar (right)!
  // Head & torso sit 100% unobstructed in y = 26%-52%!
  const kitchenProtag = createArticulatedCharacterRig({
    archetype: 'protagonist',
    shirtHex: '#24949B',
    shirtAccentHex: '#17676D',
    pantsColor: 0x2c3b4d,
  });
  kitchenProtag.root.position.set(0.06, 0.62, -1.18);
  kitchenProtag.root.rotation.y = 0.12;
  kitchenGroup.add(kitchenProtag.root);

  // Floating 3D "?" Icon cleanly beside Protagonist's head (100% inside right margin!)
  const qMark = createQuestionMark3D();
  qMark.position.set(0.56, 2.58, -1.05);
  qMark.visible = false;
  kitchenGroup.add(qMark);

  // Foreground Framing Clutter on Front Counter Edge (wooden spoon + napkin block)
  const fgSpoon = createHoneyDipper(0.78);
  fgSpoon.group.position.set(0.05, 1.08, 0.92);
  fgSpoon.group.rotation.z = Math.PI / 2;
  fgSpoon.group.rotation.y = 0.45;
  kitchenGroup.add(fgSpoon.group);

  // =========================================================================
  // DETERMINISTIC UPDATE (t in [0, 18.60])
  // =========================================================================
  function update(t, camera, lightsController, whipBlurNode) {
    // Crisp horizontal whip-pan between Tomb (1A) and Kitchen (1B) at 11.55s - 11.95s
    const whipPeak = t >= 11.55 && t <= 11.95
      ? Math.sin(clamp01((t - 11.55) / 0.40) * Math.PI)
      : 0;
    if (whipBlurNode) {
      whipBlurNode.setAttribute('stdDeviation', `${(whipPeak * 28).toFixed(1)} 0`);
    }

    const isKitchen = t >= 11.75;
    tombGroup.visible = !isKitchen;
    kitchenGroup.visible = isKitchen;

    if (!isKitchen) {
      // -----------------------------------------------------------------
      // SHOT 1A (00:00 - 11.75s): PHARAOH TOMB & 3,000-YEAR-OLD GOLDEN HONEY!
      // -----------------------------------------------------------------
      lightsController.setMood('tombTorch');

      // Flickering torch flames & calibrated physical candela warm golden pulse
      const flick1 = 0.92 + Math.sin(t * 17.3) * 0.08 + Math.sin(t * 29.1) * 0.05;
      const flick2 = 0.92 + Math.cos(t * 15.7) * 0.08 + Math.sin(t * 24.4) * 0.05;
      torchLeft.flameGroup.scale.set(1, flick1, 1);
      torchRight.flameGroup.scale.set(1, flick2, 1);
      if (torchLeft.flamePointLight) torchLeft.flamePointLight.intensity = 7.5 * flick1;
      if (torchRight.flamePointLight) torchRight.flamePointLight.intensity = 7.5 * flick2;
      const openProgLight = smoothstep(1.5, 3.8, t);
      torchLight.intensity = 3.5 + openProgLight * 9.5 + Math.sin(t * 14) * 1.4;

      // Floating ancient golden dust motes
      dustMotes.forEach((d) => {
        d.mesh.position.set(
          d.x + Math.sin(t * 0.7 + d.ph) * 0.14,
          d.y + Math.cos(t * 0.5 + d.ph) * 0.12,
          d.z
        );
      });

      // Jar lid lifts open & settles cleanly onto front-right pedestal corner (never blocking "3.000 TAHUN" stele!)
      const openProg = smoothstep(1.5, 3.8, t);
      clayJar.lidGroup.position.set(
        lerp(0, 0.44, openProg),
        lerp(0.96, 0.04, openProg) + Math.sin(openProg * Math.PI) * 0.48,
        lerp(0, 0.34, openProg)
      );
      clayJar.lidGroup.rotation.z = lerp(0, -0.18, openProg);
      clayJar.glowMat.opacity = openProg * (0.24 + Math.sin(t * 5.2) * 0.05);

      // Golden Honey Dipper lifts prominently out of the open jar mouth with glistening golden honey strand!
      const dipLift = smoothstep(4.6, 6.8, t);
      const amaze = t >= 7.6;
      dipper.group.visible = t >= 4.4;
      honeyStrand.visible = t >= 5.2;
      if (dipper.group.visible) {
        dipper.group.position.set(-0.26, lerp(1.38, 1.88, dipLift), 0.02);
        dipper.group.rotation.z = lerp(-0.18, -0.58, dipLift);
        dipper.drip.position.y = 0.50 - ((t * 0.55) % 0.12);
      }
      if (honeyStrand.visible) {
        const sLen = lerp(0.18, 0.62, dipLift);
        honeyStrand.scale.set(1, sLen / 0.56, 1);
        honeyStrand.position.set(0.06, 1.56 + sLen * 0.46, 0.02);
      }

      archLeft.setExpression(amaze ? 'happy' : t >= 4.0 ? 'aha' : 'curious');
      archLeft.updatePose(t, {
        seated: false,
        headRotY: 0.22,
        headRotX: lerp(0.10, -0.05, dipLift),
        bodyTiltX: lerp(0.08, 0.02, dipLift),
        rightArmX: lerp(-0.72, -1.22, dipLift),
        rightArmZ: -0.28,
        rightElbowX: lerp(-0.55, -0.45, dipLift),
        leftArmX: -0.35,
        leftElbowX: -0.52,
      });

      archRight.setExpression(amaze ? 'aha' : t >= 3.2 ? 'happy' : 'curious');
      archRight.updatePose(t, {
        seated: false,
        headRotY: -0.24,
        bodyTiltX: lerp(0.10, 0.02, openProg),
        leftArmX: lerp(-0.85, -1.05, openProg),
        leftArmZ: 0.25,
        leftElbowX: -0.52,
        rightArmX: amaze ? -1.15 : -0.42,
        rightElbowX: -0.55,
      });

      // Sealed 3/4 Tomb Camera: BOTH Archaeologists, BOTH torches, Sarcophagus & centered "3.000 TAHUN" stele 100% unclipped!
      const push = smoothstep(0.0, 11.2, t);
      const whipOut = smoothstep(11.55, 11.75, t) * 2.4;
      camera.position.set(lerp(1.62, 1.32, push) + whipOut, lerp(2.24, 2.02, push), lerp(5.98, 5.28, push));
      camera.lookAt(lerp(0.0, 0.02, push) + whipOut * 0.4, lerp(1.26, 1.24, push), lerp(-0.22, -0.18, push));
    } else {
      // -----------------------------------------------------------------
      // SHOT 1B (11.75s - 18.60s): MODERN KITCHEN — MOLDY BREAD/MILK vs PRISTINE HONEY!
      // -----------------------------------------------------------------
      lightsController.setMood('kitchenBright');
      const kt = t - 11.75; // 0 .. 6.85s

      const whipIn = (1 - smoothstep(11.75, 12.02, t)) * -2.2;

      // Desk calendar flips rapidly HARI 1 -> HARI 5 across kt = 0.2s .. 3.4s!
      const dayVal = 1 + Math.floor(clamp01((kt - 0.15) / 3.1) * 4.99);
      deskCalendar.setDay(dayVal);

      // Mold blooms over bread & green stink fumes rise off milk carton as days pass!
      const rotProg = smoothstep(0.4, 3.6, kt);
      moldyBread.setMoldProgress(rotProg);
      spoiledMilk.updateFumes(kt, rotProg);

      // Pristine golden honey jar sparkles cheerfully!
      honeyJar.stars.forEach((s, idx) => {
        const sc = 0.65 + 0.45 * Math.sin(kt * 6.5 + idx * 2.1);
        s.scale.setScalar(sc);
        s.rotation.z = kt * 2.8 + idx;
      });

      // Curious Kitchen Protagonist looks at spoiled food -> shifts gaze curiously to pristine Honey Jar + 3D "?"!
      const askHoney = kt >= 3.6;
      kitchenProtag.setExpression(askHoney ? 'curious' : 'panicked');
      kitchenProtag.updatePose(t, {
        seated: false,
        headRotY: lerp(-0.26, 0.24, smoothstep(3.1, 3.8, kt)),
        headRotX: 0.12,
        bodyTiltX: 0.08,
        rightArmX: askHoney ? -0.95 : -0.68,
        rightArmZ: -0.24,
        rightElbowX: -0.65,
        leftArmX: askHoney ? -0.45 : -0.82,
        leftElbowX: -0.58,
      });

      qMark.visible = askHoney;
      if (askHoney) {
        const qPop = smoothstep(3.6, 3.95, kt);
        qMark.scale.setScalar(Math.max(0.001, qPop));
        qMark.position.y = 2.62 + Math.sin(kt * 5.0) * 0.06;
        qMark.rotation.y = Math.sin(kt * 2.5) * 0.22;
      }

      // Sealed 3/4 Kitchen Counter framing ALL FOUR (Moldy Bread + Stink Milk + Calendar + Pristine Honey + Protagonist + ?)
      const p = smoothstep(0.2, 6.4, kt);
      camera.position.set(lerp(1.32, 1.12, p) + whipIn, lerp(2.42, 2.24, p), lerp(5.38, 4.78, p));
      camera.lookAt(lerp(-0.10, 0.02, p) + whipIn * 0.4, lerp(1.48, 1.46, p), lerp(-0.10, -0.05, p));
    }
  }

  return { group, update };
}
