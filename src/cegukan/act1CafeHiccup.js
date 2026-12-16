import * as THREE from 'three';
import {
  createToonMaterial,
  createMetallicMaterial,
  createFlatMaterial,
  createSoftContactShadow,
  createLightHaloSprite,
} from '../toonMaterials.js';
import {
  createCafeWallTexture,
  createCafeFloorTexture,
  createWoodTexture,
  createCafeMenuTexture,
} from './cegukanTextures.js';
import { createCegukanCharacter } from './cegukanRig.js';
import {
  enableShadows,
  createCafeTable3D,
  createCafeChair3D,
  createFoodPlate3D,
  createSpoon3D,
  createFizzySodaGlass3D,
  createCafePendantLamp3D,
  createPottedPlant3D,
  createComicShockBurst3D,
  createQuestionMark3D,
} from './cegukanProps.js';

function smoothstep(e0, e1, x) {
  const t = THREE.MathUtils.clamp((x - e0) / Math.max(0.0001, e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
}

/**
 * BABAK 1 (0.00s - 13.05s) — Meja Kafe Hangat: Makan Buru-buru & Tiba-tiba "Hik!"
 * Full 3-layer 3D diorama:
 * - Background: Flush-corner warm cafe walls, big sunny window with outdoor greenery, framed menu chalkboard, wooden shelf with coffee canisters & potted plants, warm hanging pendant lamp with PointLight + halo.
 * - Midground: Wooden cafe table, two wooden chairs, Protagonist (eating hurriedly -> grabbing soda -> sudden "HIK!" jolt -> embarrassed blush) & Friend (chatting -> startled "?" reaction), compound food plates & fizzy soda glass.
 * - Foreground: Foreground cafe counter edge + small wooden menu easel + subtle floating warm dust motes.
 */
export function createCegukanAct1Scene() {
  const group = new THREE.Group();
  group.name = 'cegukan_act1_cafe';

  // =========================================================================
  // 1. ARCHITECTURAL SHELL (§9 Monotonic Stacking & Flush Corner Joinery)
  // =========================================================================
  // Floor top surface at EXACT y = 0.000
  const floorMat = createToonMaterial(0xffffff, {
    map: createCafeFloorTexture(),
    roughness: 0.84,
    outline: false,
  });
  const floor = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.12, 7.6), floorMat);
  floor.position.set(0, -0.06, 0.8);
  floor.receiveShadow = true;
  group.add(floor);

  // Subtle woven cafe rug under table: top at y = 0.008 (box h=0.006 centered at 0.005 -> strictly above floor 0.000 & below contact shadows 0.014!)
  const rugMat = createToonMaterial(0x7c3f2c, { roughness: 0.92, outlineThickness: 0.0018 });
  const rug = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.006, 2.05), rugMat);
  rug.position.set(0, 0.005, -0.10);
  rug.receiveShadow = true;
  group.add(rug);

  const wallMat = createToonMaterial(0xffffff, {
    map: createCafeWallTexture(0),
    roughness: 0.86,
    outline: false,
  });
  const trimWoodMat = createToonMaterial(0xffffff, {
    map: createWoodTexture('#5c3419', '#381e0c', 3),
    roughness: 0.80,
    outlineThickness: 0.0022,
  });

  // Back wall: front face at z = -2.15 (thickness 0.16 -> centered at z = -2.23)
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(7.2, 4.6, 0.16), wallMat);
  backWall.position.set(0.4, 2.30, -2.23);
  backWall.receiveShadow = true;
  group.add(backWall);

  // Left side wall: FLUSH edge join starting cleanly at z = -2.15 (spans z = -2.15..+3.85, len = 6.0, center z = 0.85)
  // Inner face at x = -3.12 (thickness 0.16 -> center x = -3.20)
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.16, 4.6, 6.0), wallMat);
  leftWall.position.set(-3.20, 2.30, 0.85);
  leftWall.receiveShadow = true;
  group.add(leftWall);

  // Baseboards along back & left walls (offset cleanly +0.02 from wall faces, bottom at y = 0.000)
  const baseBack = new THREE.Mesh(new THREE.BoxGeometry(7.0, 0.16, 0.04), trimWoodMat);
  baseBack.position.set(0.4, 0.08, -2.13);
  group.add(baseBack);
  const baseLeft = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.16, 5.96), trimWoodMat);
  baseLeft.position.set(-3.10, 0.08, 0.87);
  group.add(baseLeft);

  // Large Warm Cafe Window on Back-Left Wall (frame + sky backdrop + outdoor trees + sun glow + mullions)
  const windowGroup = new THREE.Group();
  windowGroup.position.set(-0.72, 2.24, -2.11);
  group.add(windowGroup);

  const winFrame = new THREE.Mesh(new THREE.BoxGeometry(1.24, 1.24, 0.08), trimWoodMat);
  windowGroup.add(winFrame);

  // Outdoor daylight sky pane (+0.046 outward from frame center, behind mullions)
  const skyPane = new THREE.Mesh(
    new THREE.PlaneGeometry(1.10, 1.10),
    createFlatMaterial(0xfde68a, { polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 })
  );
  skyPane.position.set(0, 0, 0.046);
  skyPane.userData.noOutline = true;
  windowGroup.add(skyPane);

  // Soft outdoor bush silhouettes inside window pane (+0.054)
  const bushMat = createFlatMaterial(0x4ade80);
  [
    [-0.30, -0.32, 0.24],
    [0.04, -0.36, 0.28],
    [0.34, -0.30, 0.22],
  ].forEach(([bx, by, br]) => {
    const b = new THREE.Mesh(new THREE.CircleGeometry(br, 16), bushMat);
    b.position.set(bx, by, 0.054);
    b.userData.noOutline = true;
    windowGroup.add(b);
  });

  // Crisp window mullions (+0.068)
  const mullionV = new THREE.Mesh(new THREE.BoxGeometry(0.045, 1.14, 0.03), trimWoodMat);
  mullionV.position.set(0, 0, 0.068);
  windowGroup.add(mullionV);
  const mullionH = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.045, 0.03), trimWoodMat);
  mullionH.position.set(0, 0.05, 0.068);
  windowGroup.add(mullionH);
  const winSill = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.06, 0.16), trimWoodMat);
  winSill.position.set(0, -0.64, 0.04);
  windowGroup.add(winSill);

  // Small potted plant resting cleanly on window sill (sill top = -0.64 + 0.03 = -0.61)
  const sillPlant = createPottedPlant3D(0.56);
  sillPlant.position.set(-0.36, -0.606, 0.05);
  windowGroup.add(sillPlant);

  // Framed Cafe Menu Chalkboard on Back-Right Wall (cleanly framed in upper background!)
  const menuGroup = new THREE.Group();
  menuGroup.position.set(0.68, 2.28, -2.10);
  group.add(menuGroup);
  const menuBack = new THREE.Mesh(new THREE.BoxGeometry(0.88, 1.06, 0.06), trimWoodMat);
  menuGroup.add(menuBack);
  const menuFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.78, 0.96),
    createFlatMaterial(0xffffff, {
      map: createCafeMenuTexture(),
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  menuFace.position.set(0, 0, 0.048); // +0.018 from backing front (+0.03)
  menuFace.userData.noOutline = true;
  menuGroup.add(menuFace);

  // Back-wall floating wooden shelf with coffee jars & mugs
  const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.055, 0.24), trimWoodMat);
  shelf.position.set(0.66, 1.54, -2.02);
  shelf.castShadow = true;
  shelf.receiveShadow = true;
  group.add(shelf);
  const jarColors = [0xd97706, 0x0f766e, 0xb91c1c];
  jarColors.forEach((col, i) => {
    const jar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.058, 0.058, 0.16, 14),
      createToonMaterial(col, { roughness: 0.60, outlineThickness: 0.0020 })
    );
    jar.position.set(0.32 + i * 0.24, 1.54 + 0.0275 + 0.08 + 0.004, -2.01);
    const lid = new THREE.Mesh(
      new THREE.CylinderGeometry(0.064, 0.064, 0.030, 14),
      createMetallicMaterial(0xd4a359, { outlineThickness: 0.0018 })
    );
    lid.position.y = 0.092;
    jar.add(lid);
    jar.castShadow = true;
    group.add(jar);
  });

  // Floor Potted Plant in Back-Left Corner (feet at y = 0.016, contact shadow at 0.014)
  const cornerPlant = createPottedPlant3D(1.42);
  cornerPlant.position.set(-1.62, 0.016, -1.62);
  group.add(cornerPlant);
  const plantShadow = createSoftContactShadow(0.34, 0.34, 0.45);
  plantShadow.position.set(-1.62, 0.014, -1.62);
  group.add(plantShadow);

  // Hanging Warm Cafe Pendant Lamp directly above table (visible in top hero zone!)
  const pendant = createCafePendantLamp3D(1.05, 0x164e44);
  pendant.position.set(0.0, 2.52, -0.10);
  group.add(pendant);

  const cafeLampLight = new THREE.PointLight(0xffbe55, 11.5, 8.5, 2);
  cafeLampLight.position.set(0.0, 2.34, -0.04);
  group.add(cafeLampLight);

  // =========================================================================
  // 2. MIDGROUND HERO SET: CAFE TABLE, TWO CHAIRS, FOOD, SODA, 2 CHARACTERS
  // =========================================================================
  const FLOOR_PROP_Y = 0.016;
  const TABLE_H = 0.78;
  const TABLE_TOP_Y = FLOOR_PROP_Y + TABLE_H; // 0.796
  const SEAT_TOP_LOCAL = 0.44;

  const table = createCafeTable3D(1.16, 0.88, TABLE_H);
  table.position.set(0.0, FLOOR_PROP_Y, -0.10);
  group.add(table);

  const tableShadow = createSoftContactShadow(0.84, 0.64, 0.44);
  tableShadow.position.set(0.0, 0.014, -0.10);
  group.add(tableShadow);

  // Left Chair (Protagonist) & Right Chair (Friend)
  // Table spans X: -0.58..+0.58. Chairs sit cleanly at X = -0.84 and +0.84 angled 3/4 toward camera!
  const leftChair = createCafeChair3D(0xc85a32);
  leftChair.position.set(-0.84, FLOOR_PROP_Y, -0.12);
  leftChair.rotation.y = Math.PI * 0.38;
  group.add(leftChair);
  const leftChairShadow = createSoftContactShadow(0.40, 0.40, 0.46);
  leftChairShadow.position.set(-0.84, 0.014, -0.12);
  group.add(leftChairShadow);

  const rightChair = createCafeChair3D(0x1f6f78);
  rightChair.position.set(0.84, FLOOR_PROP_Y, -0.16);
  rightChair.rotation.y = -Math.PI * 0.38;
  group.add(rightChair);
  const rightChairShadow = createSoftContactShadow(0.40, 0.40, 0.46);
  rightChairShadow.position.set(0.84, 0.014, -0.16);
  group.add(rightChairShadow);

  // Table Props — exact propBottomY = TABLE_TOP_Y + 0.004 = 0.800, non-overlapping XZ footprints (§9)
  const PROP_Y = TABLE_TOP_Y + 0.004;

  const protagPlate = createFoodPlate3D();
  protagPlate.position.set(-0.30, PROP_Y, 0.06);
  group.add(protagPlate);

  const soda = createFizzySodaGlass3D();
  soda.group.position.set(-0.04, PROP_Y, -0.22);
  group.add(soda.group);

  const friendPlate = createFoodPlate3D();
  friendPlate.position.set(0.30, PROP_Y, -0.02);
  friendPlate.rotation.y = Math.PI * 0.85;
  group.add(friendPlate);

  // Friend's iced coffee mug
  const mugGroup = new THREE.Group();
  const mugMat = createToonMaterial(0xfef3c7, { roughness: 0.50, outlineThickness: 0.0020 });
  const coffeeMat = createToonMaterial(0x451a03, { roughness: 0.30, outline: false });
  const mugBody = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.046, 0.112, 16), mugMat);
  mugBody.position.y = 0.056;
  const mugHandle = new THREE.Mesh(new THREE.TorusGeometry(0.030, 0.009, 8, 14, Math.PI), mugMat);
  mugHandle.rotation.z = -Math.PI / 2;
  mugHandle.position.set(0.054, 0.058, 0);
  const coffeeTop = new THREE.Mesh(new THREE.CircleGeometry(0.046, 16), coffeeMat);
  coffeeTop.rotation.x = -Math.PI / 2;
  coffeeTop.position.y = 0.110;
  mugGroup.add(mugBody, mugHandle, coffeeTop);
  enableShadows(mugGroup, true, true);
  mugGroup.position.set(0.08, PROP_Y, 0.22);
  group.add(mugGroup);

  // Napkin holder at back-right of table
  const caddy = new THREE.Group();
  const caddyWood = createToonMaterial(0x5c3419, { roughness: 0.80, outlineThickness: 0.0018 });
  const napkinMat = createToonMaterial(0xffffff, { roughness: 0.90, outlineThickness: 0.0015 });
  const caddyBase = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.072, 0.075), caddyWood);
  caddyBase.position.y = 0.036;
  const napkin = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.105, 0.038), napkinMat);
  napkin.position.y = 0.072;
  caddy.add(caddyBase, napkin);
  enableShadows(caddy, true, true);
  caddy.position.set(0.24, PROP_Y, -0.32);
  group.add(caddy);

  // =========================================================================
  // 3. ARTICULATED CHARACTERS (Seated cleanly: hipsY === seatTopY, ZERO clipping!)
  // =========================================================================
  const protagonist = createCegukanCharacter({
    archetype: 'protagonist',
    shirtHex: '#1f8f94',
    shirtAccentHex: '#135f64',
    pantsColor: 0x263547,
    hairColor: 0x3b2314,
    clothingStyle: 'polo',
  });
  protagonist.root.position.set(-0.84, FLOOR_PROP_Y, -0.12);
  protagonist.root.rotation.y = Math.PI * 0.38;
  group.add(protagonist.root);

  // Attach spoon strictly to protagonist's rightHandMount (unbroken hierarchy §8!)
  const spoon = createSpoon3D();
  protagonist.rightHandMount.add(spoon);

  const friend = createCegukanCharacter({
    archetype: 'friend',
    shirtHex: '#d97706',
    shirtAccentHex: '#92400e',
    pantsColor: 0x1e293b,
    hairColor: 0x1f1916,
    clothingStyle: 'sweater',
  });
  friend.root.position.set(0.84, FLOOR_PROP_Y, -0.16);
  friend.root.rotation.y = -Math.PI * 0.38;
  group.add(friend.root);

  // =========================================================================
  // 4. 3D COMIC FX IN HERO ZONE (y = 18%-34%, STRICTLY CLEAR OF SUBTITLE & WATERMARK!)
  // =========================================================================
  const hikBurst = createComicShockBurst3D('HIK!', '#FFE055', '#DC2626');
  hikBurst.group.position.set(-0.14, 2.02, 0.22);
  hikBurst.group.visible = false;
  group.add(hikBurst.group);

  const friendQ = createQuestionMark3D(0xfacc15);
  friendQ.position.set(0.56, 2.08, 0.14);
  friendQ.visible = false;
  group.add(friendQ);

  // Subtle curiosity "?" above protagonist during "Sebenarnya, apa sih yang terjadi..." (t = 9.4-12.8s)
  const curiousQ = createQuestionMark3D(0x38bdf8);
  curiousQ.position.set(-0.30, 1.96, 0.16);
  curiousQ.visible = false;
  group.add(curiousQ);

  // =========================================================================
  // 5. FOREGROUND DEPTH ELEMENTS (Layer 1 — frames lower edges cleanly!)
  // =========================================================================
  const fgTableMat = createToonMaterial(0xffffff, {
    map: createWoodTexture('#5c3419', '#381e0c', 3),
    roughness: 0.82,
    outlineThickness: 0.0024,
  });
  const fgRail = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.56, 0.34), fgTableMat);
  fgRail.position.set(-1.38, 0.296, 1.92);
  fgRail.rotation.y = 0.24;
  fgRail.castShadow = true;
  fgRail.receiveShadow = true;
  group.add(fgRail);

  const fgPlant = createPottedPlant3D(0.75);
  fgPlant.position.set(-1.18, 0.580, 1.88);
  group.add(fgPlant);

  // Warm floating cafe dust motes
  const dustMat = createFlatMaterial(0xfff3c4, { transparent: true, opacity: 0.55, depthWrite: false });
  const dustMotes = [];
  for (let i = 0; i < 14; i++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.013, 6, 6), dustMat);
    m.userData.noOutline = true;
    m.userData.noShadow = true;
    group.add(m);
    dustMotes.push({
      mesh: m,
      bx: -1.6 + (i % 5) * 0.78,
      by: 0.85 + Math.floor(i / 5) * 0.68,
      bz: -1.1 + (i % 4) * 0.65,
      ph: i * 1.1,
    });
  }

  // =========================================================================
  // 6. DETERMINISTIC PER-FRAME UPDATE (0.00s -> 13.05s)
  // =========================================================================
  function update(t, camera, lights, whipBlurNode) {
    lights.setMood('livingRoomWarm');
    // Slight warm ambient boost so Frame 0 is thumbnail-bright & crisp
    lights.keyLight.intensity = 1.62;
    lights.hemiLight.intensity = 0.24;

    soda.update(t);

    // Floating dust motes
    dustMotes.forEach((d) => {
      d.mesh.position.set(
        d.bx + Math.sin(t * 0.7 + d.ph) * 0.08,
        d.by + Math.cos(t * 0.9 + d.ph) * 0.07,
        d.bz
      );
    });

    // Camera choreography:
    // 0.00 -> 3.90s: 3/4 establishing cafe shot with gentle slow push-in
    // 3.90 -> 4.80s: punchy slight micro-push + tiny shock shake right at HIK! (4.12s)
    // 4.80 -> 12.80s: subtle smooth orbit/dolly-in emphasizing embarrassment & question
    // 12.80 -> 13.05s: fast horizontal whip-pan right with directional motion blur!
    const push1 = smoothstep(0.0, 4.0, t);
    const push2 = smoothstep(4.6, 12.6, t);
    const hiccupPulse =
      t >= 4.10 && t <= 4.75 ? Math.sin(((t - 4.10) / 0.65) * Math.PI) * Math.exp(-(t - 4.10) * 3.8) : 0;
    const secondHiccup =
      t >= 7.10 && t <= 7.65 ? Math.sin(((t - 7.10) / 0.55) * Math.PI) * Math.exp(-(t - 7.10) * 4.2) * 0.65 : 0;
    const totalJolt = hiccupPulse + secondHiccup;

    let camX = THREE.MathUtils.lerp(1.48, 1.16, push1) - push2 * 0.14;
    let camY = THREE.MathUtils.lerp(2.04, 1.90, push1) - push2 * 0.06;
    let camZ = THREE.MathUtils.lerp(4.78, 4.34, push1) - push2 * 0.18;

    let lookX = THREE.MathUtils.lerp(-0.02, -0.08, push1) - push2 * 0.04;
    let lookY = THREE.MathUtils.lerp(0.94, 0.98, push1);
    let lookZ = -0.12;

    // Subtle camera reaction punch at HIK!
    if (hiccupPulse > 0.01) {
      camY += hiccupPulse * 0.05;
      lookY += hiccupPulse * 0.04;
    }

    // Fast horizontal whip-pan out (12.82s -> 13.05s)
    if (t > 12.80) {
      const wp = smoothstep(12.80, 13.05, t);
      camX += wp * 4.8;
      lookX += wp * 6.4;
      if (whipBlurNode) {
        whipBlurNode.setAttribute('stdDeviation', `${(wp * 34).toFixed(1)} 0`);
      }
    }

    camera.position.set(camX, camY, camZ);
    camera.lookAt(lookX, lookY, lookZ);

    // ---------------------------------------------------------------------
    // PROTAGONIST ACTING & POSING
    // ---------------------------------------------------------------------
    let pExpr = 'happy';
    let pBlush = 0;
    let pRightArmX = -0.78;
    let pRightArmZ = -0.24;
    let pRightElbowX = -0.75;
    let pLeftArmX = -0.62;
    let pLeftArmZ = 0.22;
    let pLeftElbowX = -0.42;
    let pHeadRotX = 0.08;
    let pHeadRotY = 0.12;
    let pHeadRotZ = 0;
    let pBodyTiltX = 0.08;
    let pJoltY = 0;
    let pSquashY = 1.0;

    if (t < 2.25) {
      // Eating hurriedly with spoon!
      const chew = Math.sin(t * 9.5);
      pExpr = 'happy';
      spoon.visible = true;
      pRightArmX = -0.86 - chew * 0.26;
      pRightArmZ = -0.28;
      pRightElbowX = -0.82 - chew * 0.28;
      pHeadRotX = 0.12 + chew * 0.06;
      pHeadRotY = 0.06;
      pBodyTiltX = 0.12;
    } else if (t < 4.10) {
      // Reaching toward the fizzy soda glass ("atau minum soda, tiba-tiba...")
      const reach = smoothstep(2.25, 3.35, t);
      spoon.visible = reach < 0.35;
      pExpr = t < 3.45 ? 'happy' : 'neutral';
      pRightArmX = THREE.MathUtils.lerp(-0.82, -1.08, reach);
      pRightArmZ = THREE.MathUtils.lerp(-0.26, -0.14, reach);
      pRightElbowX = THREE.MathUtils.lerp(-0.78, -0.35, reach);
      pLeftArmX = -0.55;
      pHeadRotY = THREE.MathUtils.lerp(0.08, 0.18, reach);
      pBodyTiltX = 0.10;
    } else if (t < 4.76) {
      // SUDDEN "HIK!" JOLT UPWARD!
      spoon.visible = false;
      pExpr = 'hiccupShock';
      pBlush = 0.32;
      pJoltY = hiccupPulse * 0.16;
      pSquashY = 1.0 + hiccupPulse * 0.14;
      pBodyTiltX = -0.12 * hiccupPulse;
      pRightArmX = -1.42;
      pRightArmZ = -0.58;
      pRightElbowX = -0.65;
      pLeftArmX = -1.35;
      pLeftArmZ = 0.56;
      pLeftElbowX = -0.65;
      pHeadRotX = -0.16 * hiccupPulse;
      pHeadRotY = 0.32;
    } else if (t < 9.38) {
      // Embarrassed blush ("Cegukan datang tanpa permisi dan bikin malu...")
      spoon.visible = false;
      pExpr = secondHiccup > 0.18 ? 'hiccupShock' : 'embarrassed';
      pBlush = 0.44;
      pJoltY = secondHiccup * 0.12;
      pSquashY = 1.0 + secondHiccup * 0.10;
      pBodyTiltX = 0.04;
      // Right hand raised near mouth awkwardly, elbows angled clearly outward (§8)
      pRightArmX = -1.36;
      pRightArmZ = -0.34;
      pRightElbowX = -1.05;
      pLeftArmX = -0.55;
      pLeftArmZ = 0.32;
      pLeftElbowX = -0.45;
      pHeadRotY = 0.24 + Math.sin(t * 2.4) * 0.06;
      pHeadRotZ = 0.08;
    } else {
      // Curious turn toward camera ("Sebenarnya, apa sih yang terjadi di dalam tubuh kita saat cegukan?")
      const turn = smoothstep(9.38, 10.15, t);
      spoon.visible = false;
      pExpr = 'curious';
      pBlush = THREE.MathUtils.lerp(0.42, 0.12, turn);
      pRightArmX = THREE.MathUtils.lerp(-1.30, -1.05, turn);
      pRightArmZ = -0.42;
      pRightElbowX = -0.55;
      pLeftArmX = -0.68;
      pLeftArmZ = 0.38;
      pLeftElbowX = -0.48;
      pHeadRotY = THREE.MathUtils.lerp(0.24, 0.52, turn);
      pHeadRotX = -0.05;
      pHeadRotZ = -0.08;
    }

    protagonist.setExpression(pExpr);
    protagonist.setBlush(pBlush);
    protagonist.updatePose(t, {
      seated: true,
      seatTopY: SEAT_TOP_LOCAL,
      joltY: pJoltY,
      squashY: pSquashY,
      bodyTiltX: pBodyTiltX,
      headRotX: pHeadRotX,
      headRotY: pHeadRotY,
      headRotZ: pHeadRotZ,
      rightArmX: pRightArmX,
      rightArmZ: pRightArmZ,
      rightElbowX: pRightElbowX,
      leftArmX: pLeftArmX,
      leftArmZ: pLeftArmZ,
      leftElbowX: pLeftElbowX,
    });

    // ---------------------------------------------------------------------
    // FRIEND ACTING & REACTION
    // ---------------------------------------------------------------------
    let fExpr = 'happy';
    let fRightArmX = -0.62;
    let fLeftArmX = -0.78 + Math.sin(t * 4.5) * 0.14;
    let fHeadRotY = -0.10;
    let fHeadRotZ = 0;
    let fBodyTiltX = 0.05;

    if (t < 4.15) {
      // Chatting cheerfully across table
      fExpr = 'happy';
      fLeftArmX = -0.82 + Math.sin(t * 5.2) * 0.16;
      fRightArmX = -0.64;
      fHeadRotY = -0.12 + Math.sin(t * 2.6) * 0.06;
    } else if (t < 5.10) {
      // Startled lean back when protagonist hiccups!
      const react = smoothstep(4.15, 4.42, t);
      fExpr = 'curious';
      fBodyTiltX = -0.10 * react;
      fRightArmX = -1.12 * react - 0.3;
      fLeftArmX = -1.05 * react - 0.3;
      fHeadRotY = -0.22;
      fHeadRotZ = 0.10 * react;
    } else {
      // Curious amused lean forward looking at friend
      fExpr = t > 9.6 ? 'curious' : 'skeptical';
      fBodyTiltX = 0.08;
      fRightArmX = -0.74;
      fLeftArmX = -0.88;
      fHeadRotY = -0.18;
      fHeadRotZ = -0.09;
    }

    friend.setExpression(fExpr);
    friend.updatePose(t, {
      seated: true,
      seatTopY: SEAT_TOP_LOCAL,
      bodyTiltX: fBodyTiltX,
      headRotY: fHeadRotY,
      headRotZ: fHeadRotZ,
      rightArmX: fRightArmX,
      rightArmZ: -0.24,
      rightElbowX: -0.58,
      leftArmX: fLeftArmX,
      leftArmZ: 0.24,
      leftElbowX: -0.62,
    });

    // ---------------------------------------------------------------------
    // COMIC 3D FX: "HIK!" BURST & "?" ICONS (Hero Zone y = 18%-34%)
    // ---------------------------------------------------------------------
    const showHik = (t >= 4.08 && t <= 5.45) || (t >= 7.08 && t <= 7.85);
    hikBurst.group.visible = showHik;
    if (showHik) {
      const localAge = t < 6.0 ? t - 4.08 : t - 7.08;
      const pop = localAge < 0.14 ? smoothstep(0, 0.14, localAge) * 1.16 : 1.0 + Math.sin(localAge * 10) * 0.05;
      const fadeOut = t < 6.0 ? 1.0 - smoothstep(5.05, 5.45, t) : 1.0 - smoothstep(7.60, 7.85, t);
      hikBurst.group.scale.setScalar(Math.max(0.001, pop * fadeOut * 0.86));
      hikBurst.group.lookAt(camera.position);
      const ringExpand = 0.7 + Math.min(1.0, localAge * 2.2) * 0.65;
      hikBurst.ring1.scale.setScalar(ringExpand);
      hikBurst.ring2.scale.setScalar(ringExpand * 1.18);
      hikBurst.ring1.material.opacity = Math.max(0, (1.0 - localAge * 0.9) * 0.85);
      hikBurst.ring2.material.opacity = Math.max(0, (1.0 - localAge * 1.1) * 0.65);
    }

    // Friend's "?" icon (t = 4.35 -> 9.2s)
    const showFQ = t >= 4.35 && t <= 9.25;
    friendQ.visible = showFQ;
    if (showFQ) {
      const sc = smoothstep(4.35, 4.62, t) * (1.0 - smoothstep(8.95, 9.25, t));
      friendQ.scale.setScalar(Math.max(0.001, sc * 1.18));
      friendQ.position.y = 2.12 + Math.sin(t * 5.2) * 0.045;
      friendQ.rotation.y = Math.sin(t * 2.4) * 0.22;
    }

    // Protagonist's "?" icon during "Sebenarnya, apa sih yang terjadi..." (t = 9.45 -> 12.82s)
    const showCQ = t >= 9.45 && t <= 12.82;
    curiousQ.visible = showCQ;
    if (showCQ) {
      const sc = smoothstep(9.45, 9.75, t) * (1.0 - smoothstep(12.60, 12.82, t));
      curiousQ.scale.setScalar(Math.max(0.001, sc * 1.25));
      curiousQ.position.y = 2.14 + Math.sin(t * 4.8) * 0.05;
      curiousQ.rotation.y = 0.35 + Math.sin(t * 2.2) * 0.25;
    }

    // Subtle flicker on warm hanging lamp
    cafeLampLight.intensity = 11.0 + Math.sin(t * 4.2) * 0.45 + totalJolt * 1.5;
  }

  return { group, update };
}
