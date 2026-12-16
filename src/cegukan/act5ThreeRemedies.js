import * as THREE from 'three';
import {
  createToonMaterial,
  createMetallicMaterial,
  createFlatMaterial,
  createSoftContactShadow,
  createLightHaloSprite,
} from '../toonMaterials.js';
import {
  createKitchenWallTexture,
  createWoodTexture,
  createCafeFloorTexture,
  createDiegeticSignTexture,
} from './cegukanTextures.js';
import { createCegukanCharacter } from './cegukanRig.js';
import {
  enableShadows,
  createMechanicalStopwatch3D,
  createColdWaterGlass3D,
  createPaperBag3D,
  createPottedPlant3D,
} from './cegukanProps.js';

function smoothstep(e0, e1, x) {
  const t = THREE.MathUtils.clamp((x - e0) / Math.max(0.0001, e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
}

/**
 * BABAK 5 (62.24s - 81.07s) — Dapur / Ruang Santai: 3 Cara Ilmiah Menghentikan Cegukan
 * - Bright sunlit kitchen 3-layer diorama: subway tile wall, mug rack, window, clock, potted herb,
 *   solid butcher-block wooden kitchen counter extending to floor y = 0.016 (§8 hides lower legs cleanly!).
 * - Protagonist (same teal polo) stands behind counter (z = -0.94 < counterBackZ - 0.18) and demonstrates:
 *   1. (62.24 - 69.25s) Hold Breath 10-20s: puffed cheeks + brass mechanical stopwatch ticking + gentle exhale puffs!
 *   2. (69.25 - 76.15s) Sip Cold Water Slowly: cold glass strictly parented to rightHandMount + soothing blue throat aura rings!
 *   3. (76.15 - 81.07s) Breathe into Brown Paper Bag + Ice Water: paper bag strictly parented to rightHandMount inflating/deflating!
 */
export function createCegukanAct5Scene() {
  const group = new THREE.Group();
  group.name = 'cegukan_act5_kitchen_remedies';

  // =========================================================================
  // 1. BRIGHT KITCHEN ARCHITECTURE (§9 Monotonic Stacking & Flush Corners)
  // =========================================================================
  const floorMat = createToonMaterial(0xffffff, {
    map: createWoodTexture('#b07d4f', '#784c26', 6, 2, 2),
    roughness: 0.82,
    outline: false,
  });
  const floor = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.12, 7.6), floorMat);
  floor.position.set(0, -0.06, 0.8);
  floor.receiveShadow = true;
  group.add(floor);

  // Woven sage kitchen runner mat (top at y = 0.008)
  const runner = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 0.006, 1.5),
    createToonMaterial(0x4d7c6f, { roughness: 0.92, outlineThickness: 0.0018 })
  );
  runner.position.set(0, 0.005, -0.30);
  runner.receiveShadow = true;
  group.add(runner);

  const wallMat = createToonMaterial(0xffffff, {
    map: createKitchenWallTexture(),
    roughness: 0.84,
    outline: false,
  });
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(7.2, 4.6, 0.16), wallMat);
  backWall.position.set(0.3, 2.30, -2.14);
  backWall.receiveShadow = true;
  group.add(backWall);

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.16, 4.6, 6.0), wallMat);
  leftWall.position.set(-2.60, 2.30, 0.86);
  leftWall.receiveShadow = true;
  group.add(leftWall);

  const woodTrim = createToonMaterial(0xffffff, {
    map: createWoodTexture('#7c4a24', '#4d2b12', 3),
    roughness: 0.78,
    outlineThickness: 0.0022,
  });
  const brassMat = createMetallicMaterial(0xd4a359, { roughness: 0.28, metalness: 0.86, outlineThickness: 0.0018 });

  // Dynamic Framed Kitchen Wall Sign (Hero Zone y = 14%-25%, NEVER overlapping subtitle!)
  const signFrame = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.48, 0.055), woodTrim);
  signFrame.position.set(0.0, 2.48, -2.04);
  group.add(signFrame);

  const signStep1 = createDiegeticSignTexture('CARA 1: TAHAN NAPAS', '10 - 20 DETIK', {
    bgTop: '#14532d', bgBot: '#052e16', border: '#facc15', text1: '#fef08a', text2: '#ffffff',
  });
  const signStep2 = createDiegeticSignTexture('CARA 2: AIR DINGIN', 'MINUM PELAN-PELAN', {
    bgTop: '#0c4a6e', bgBot: '#082f49', border: '#38bdf8', text1: '#7dd3fc', text2: '#ffffff',
  });
  const signStep3 = createDiegeticSignTexture('CARA 3: KANTONG KERTAS', 'ATAU KUMUR AIR ES', {
    bgTop: '#451a03', bgBot: '#78350f', border: '#fbbf24', text1: '#fde68a', text2: '#ffffff',
  });

  const signFaceMat = createFlatMaterial(0xffffff, {
    map: signStep1,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const signFace = new THREE.Mesh(new THREE.PlaneGeometry(1.22, 0.39), signFaceMat);
  signFace.position.set(0.0, 2.48, -1.994); // +0.0185 outward from frame front (-2.0125)
  signFace.userData.noOutline = true;
  signFace.userData.noShadow = true;
  group.add(signFace);

  // Kitchen wall shelf with colorful ceramic mugs & spice jars (left & right background!)
  const mugShelf = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.048, 0.22), woodTrim);
  mugShelf.position.set(-1.12, 1.88, -1.95);
  mugShelf.castShadow = true;
  group.add(mugShelf);
  [0xef4444, 0xfacc15, 0x38bdf8].forEach((col, i) => {
    const m = new THREE.Mesh(
      new THREE.CylinderGeometry(0.052, 0.046, 0.11, 14),
      createToonMaterial(col, { roughness: 0.50, outlineThickness: 0.0018 })
    );
    m.position.set(-1.40 + i * 0.28, 1.963, -1.95);
    m.castShadow = true;
    group.add(m);
  });

  // Round Kitchen Wall Clock on back-right wall
  const clockGroup = new THREE.Group();
  clockGroup.position.set(1.18, 2.10, -2.02);
  group.add(clockGroup);
  const clockRim = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.05, 22), woodTrim);
  clockRim.rotation.x = Math.PI / 2;
  const clockFace = new THREE.Mesh(new THREE.CircleGeometry(0.185, 22), createFlatMaterial(0xfffbeb));
  clockFace.position.z = 0.042;
  clockFace.userData.noOutline = true;
  const cHand1 = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.12, 0.008), createFlatMaterial(0x1e293b));
  cHand1.position.set(0, 0.04, 0.050);
  cHand1.userData.noOutline = true;
  const cHand2 = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.012, 0.008), createFlatMaterial(0xdc2626));
  cHand2.position.set(0.04, 0, 0.052);
  cHand2.userData.noOutline = true;
  clockGroup.add(clockRim, clockFace, cHand1, cHand2);

  // Back-left herb plant on stool/floor
  const herbPlant = createPottedPlant3D(1.18);
  herbPlant.position.set(-1.68, 0.016, -1.52);
  group.add(herbPlant);

  // =========================================================================
  // 2. SOLID WOODEN KITCHEN COUNTER / ISLAND (Solid cabinet to y = 0.016 §8!)
  // =========================================================================
  const FLOOR_Y = 0.016;
  const COUNTER_H = 0.84;
  const COUNTER_TOP_Y = FLOOR_Y + COUNTER_H; // 0.856
  const PROP_Y = COUNTER_TOP_Y + 0.004; // 0.860
  const COUNTER_Z = -0.32; // spans z = -0.72 .. +0.08 (counterBackZ = -0.72)

  const island = new THREE.Group();
  island.position.set(0, FLOOR_Y, COUNTER_Z);
  group.add(island);

  const cabCream = createToonMaterial(0xfef3c7, { roughness: 0.78, outlineThickness: 0.0024 });
  const cabSage = createToonMaterial(0x649488, { roughness: 0.80, outlineThickness: 0.0022 });
  const butcherTop = createToonMaterial(0xffffff, {
    map: createWoodTexture('#b87943', '#7c4a1d', 5),
    roughness: 0.74,
    outlineThickness: 0.0026,
  });

  const kick = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.08, 0.70), woodTrim);
  kick.position.y = 0.04;
  island.add(kick);

  const cabMain = new THREE.Mesh(new THREE.BoxGeometry(2.22, 0.70, 0.76), cabCream);
  cabMain.position.y = 0.43;
  island.add(cabMain);

  // Recessed sage cabinet doors + brass knobs
  [-0.68, 0.0, 0.68].forEach((dx) => {
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.54, 0.03), cabSage);
    door.position.set(dx, 0.43, 0.392);
    island.add(door);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), brassMat);
    knob.position.set(dx + 0.20, 0.46, 0.42);
    island.add(knob);
  });

  const topSlab = new THREE.Mesh(new THREE.BoxGeometry(2.34, 0.06, 0.84), butcherTop);
  topSlab.position.y = 0.81;
  island.add(topSlab);
  enableShadows(island, true, true);

  const islandShadow = createSoftContactShadow(1.38, 0.60, 0.42);
  islandShadow.position.set(0, 0.014, COUNTER_Z);
  group.add(islandShadow);

  // =========================================================================
  // 3. PROTAGONIST STANDING CLEANLY BEHIND SOLID ISLAND (z = -0.96 < -0.90 §8!)
  // =========================================================================
  const protagonist = createCegukanCharacter({
    archetype: 'protagonist',
    shirtHex: '#1f8f94',
    shirtAccentHex: '#135f64',
    pantsColor: 0x263547,
    hairColor: 0x3b2314,
    clothingStyle: 'polo',
  });
  protagonist.root.position.set(-0.08, FLOOR_Y, -0.96);
  protagonist.root.rotation.y = 0.14;
  group.add(protagonist.root);

  // Props strictly mounted in protagonist's rightHandMount when active (ZERO floating props/hands §8!)
  const handWaterGlass = createColdWaterGlass3D();
  handWaterGlass.position.set(0.02, -0.04, 0.08);
  handWaterGlass.rotation.x = 0.22;
  handWaterGlass.scale.setScalar(1.12);
  handWaterGlass.visible = false;
  protagonist.rightHandMount.add(handWaterGlass);

  const handPaperBag = createPaperBag3D();
  handPaperBag.group.position.set(0.02, -0.08, 0.06);
  handPaperBag.group.rotation.x = 0.14;
  handPaperBag.group.scale.setScalar(1.15);
  handPaperBag.group.visible = false;
  protagonist.rightHandMount.add(handPaperBag.group);

  // =========================================================================
  // 4. COUNTER PROPS (Non-overlapping XZ footprints, propBottomY = 0.860 §9!)
  // =========================================================================
  // 1) Brass Mechanical Stopwatch on right side of counter (x = +0.56, z = -0.18)
  const stopwatch = createMechanicalStopwatch3D();
  stopwatch.group.position.set(0.56, PROP_Y, -0.18);
  stopwatch.group.rotation.y = -0.26;
  stopwatch.group.scale.setScalar(1.18);
  group.add(stopwatch.group);

  // 2) Table Cold Water Glass (visible when resting before/after Method 2 & during Method 3 "berkumur air es")
  const tableWaterGlass = createColdWaterGlass3D();
  tableWaterGlass.position.set(-0.56, PROP_Y, -0.14);
  tableWaterGlass.scale.setScalar(1.18);
  group.add(tableWaterGlass);

  // 3) Resting Brown Paper Bag tucked neatly to the far left (never blocking torso!)
  const tablePaperBag = createPaperBag3D();
  tablePaperBag.group.position.set(-0.84, PROP_Y, -0.22);
  tablePaperBag.group.rotation.y = 0.35;
  group.add(tablePaperBag.group);

  // =========================================================================
  // 5. VISUAL REMEDY FX: EXHALE PUFFS & COOL BLUE SOOTHING THROAT RINGS
  // =========================================================================
  const puffMat = createFlatMaterial(0xf8fafc, { transparent: true, opacity: 0.78, depthWrite: false });
  const breathPuffs = [];
  for (let i = 0; i < 6; i++) {
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.052 + (i % 3) * 0.015, 10, 8), puffMat.clone());
    p.visible = false;
    p.userData.noOutline = true;
    p.userData.noShadow = true;
    group.add(p);
    breathPuffs.push({ mesh: p, phase: i * 0.18, spreadX: ((i % 3) - 1) * 0.08 });
  }

  // Cool cyan soothing rings gliding smoothly downward around throat area during Method 2!
  const calmRings = [];
  for (let i = 0; i < 3; i++) {
    const r = new THREE.Mesh(
      new THREE.TorusGeometry(0.24, 0.014, 8, 24),
      createFlatMaterial(0x38bdf8, { transparent: true, opacity: 0.80, depthWrite: false })
    );
    r.rotation.x = Math.PI / 2;
    r.visible = false;
    r.userData.noOutline = true;
    r.userData.noShadow = true;
    group.add(r);
    calmRings.push(r);
  }

  // =========================================================================
  // 6. DETERMINISTIC PER-FRAME UPDATE (62.24s -> 81.07s)
  // =========================================================================
  function update(t, camera, lights, whipBlurNode) {
    lights.setMood('kitchenBright');
    lights.keyLight.intensity = 1.60;
    lights.hemiLight.intensity = 0.28;

    const localT = Math.max(0, t - 62.24);

    // Determine active remedy step:
    // Step 1: 62.24 -> 69.25s (Hold Breath 10-20s + exhale)
    // Step 2: 69.25 -> 76.15s (Sip Cold Water slowly)
    // Step 3: 76.15 -> 81.07s (Breathe into Paper Bag + ice water)
    const isStep1 = t < 69.25;
    const isStep2 = t >= 69.25 && t < 76.15;
    const isStep3 = t >= 76.15;

    // Swap kitchen wall header sign cleanly
    const targetTex = isStep1 ? signStep1 : isStep2 ? signStep2 : signStep3;
    if (signFaceMat.map !== targetTex) {
      signFaceMat.map = targetTex;
      signFaceMat.needsUpdate = true;
    }

    // Stopwatch sweeps clockwise across 0 -> 20s during Step 1!
    if (isStep1) {
      const sweep = smoothstep(63.0, 66.2, t);
      stopwatch.needlePivot.rotation.z = -sweep * (Math.PI * 2 * (18 / 60));
    } else {
      stopwatch.needlePivot.rotation.z = -(Math.PI * 2 * (18 / 60));
    }

    let expr = 'neutral';
    let puffAmount = 0;
    let rArmX = -0.55;
    let rArmZ = -0.26;
    let rElbowX = -0.45;
    let lArmX = -0.55;
    let lArmZ = 0.26;
    let lElbowX = -0.45;
    let headRotX = 0;
    let headRotY = 0.08;

    handWaterGlass.visible = false;
    handPaperBag.group.visible = false;
    tableWaterGlass.visible = true;
    tablePaperBag.group.visible = true;

    if (isStep1) {
      const exhaling = t >= 65.85;
      if (!exhaling) {
        // Holding breath with puffed cheeks!
        const holdIn = smoothstep(62.9, 63.4, t);
        expr = 'holdingBreath';
        puffAmount = holdIn;
        // Both hands lightly resting on chest/waist, elbows clearly outward
        rArmX = -0.92;
        rArmZ = -0.36;
        rElbowX = -0.82;
        lArmX = -0.92;
        lArmZ = 0.36;
        lElbowX = -0.82;
        headRotY = 0.14;
      } else {
        // Gentle slow exhale!
        const ex = smoothstep(65.85, 66.45, t);
        expr = 'relieved';
        puffAmount = 1.0 - ex;
        rArmX = -0.58;
        rArmZ = -0.32;
        rElbowX = -0.42;
        lArmX = -0.58;
        lArmZ = 0.32;
        lElbowX = -0.42;
      }
      // Show soft white exhale puffs during 65.9 -> 68.9s
      const showExhale = t >= 65.90 && t <= 69.0;
      breathPuffs.forEach((bp) => {
        bp.mesh.visible = showExhale;
        if (!showExhale) return;
        const cyc = ((t - 65.90) * 0.95 + bp.phase) % 1.0;
        bp.mesh.position.set(-0.04 + bp.spreadX * cyc, 1.46 - cyc * 0.06, -0.60 + cyc * 0.62);
        bp.mesh.scale.setScalar(0.45 + cyc * 1.15);
        bp.mesh.material.opacity = (1.0 - cyc) * 0.72;
      });
    } else {
      breathPuffs.forEach((bp) => { bp.mesh.visible = false; });
    }

    if (isStep2) {
      // Sipping cold water glass slowly (right hand brings glass cleanly up to mouth!)
      const lift = smoothstep(69.4, 70.3, t) * (1.0 - smoothstep(75.5, 76.1, t));
      expr = lift > 0.45 ? 'sipping' : 'happy';
      handWaterGlass.visible = true;
      tableWaterGlass.visible = false;
      rArmX = THREE.MathUtils.lerp(-0.65, -1.62, lift);
      rArmZ = -0.22;
      rElbowX = THREE.MathUtils.lerp(-0.45, -1.24, lift);
      lArmX = -0.60;
      lArmZ = 0.30;
      headRotX = -0.10 * lift;
      headRotY = 0.10;
    }

    // Cool blue soothing throat rings during Method 2 (70.5 -> 75.8s)
    const showCalm = t >= 70.5 && t <= 75.9;
    calmRings.forEach((r, i) => {
      r.visible = showCalm;
      if (!showCalm) return;
      const cyc = ((t - 70.5) * 0.75 + i * 0.33) % 1.0;
      r.position.set(-0.08, THREE.MathUtils.lerp(1.42, 0.96, cyc), -0.94);
      r.scale.setScalar(0.85 + Math.sin(cyc * Math.PI) * 0.32);
      r.material.opacity = Math.sin(cyc * Math.PI) * 0.80;
    });

    if (isStep3) {
      // Breathing gently into brown paper bag (bag inflates & deflates rhythmically!)
      const lift = smoothstep(76.3, 77.0, t);
      expr = 'sipping';
      handPaperBag.group.visible = true;
      tablePaperBag.group.visible = false;
      tableWaterGlass.visible = true; // Ice water glass clearly visible on counter for "berkumur air es"!

      const bagBreath = 0.5 + 0.5 * Math.sin((t - 76.8) * 3.8);
      handPaperBag.body.scale.set(0.88 + bagBreath * 0.32, 1.0, 0.84 + bagBreath * 0.36);

      rArmX = THREE.MathUtils.lerp(-0.65, -1.60, lift);
      rArmZ = -0.22;
      rElbowX = THREE.MathUtils.lerp(-0.45, -1.20, lift);
      lArmX = -0.68;
      lArmZ = 0.34;
      lElbowX = -0.52;
      headRotY = 0.12;
    }

    protagonist.setExpression(expr);
    protagonist.setPuffedCheeks(puffAmount);
    protagonist.updatePose(t, {
      seated: false,
      bodyTiltX: 0.03,
      headRotX,
      headRotY,
      rightArmX: rArmX,
      rightArmZ: rArmZ,
      rightElbowX: rElbowX,
      leftArmX: lArmX,
      leftArmZ: lArmZ,
      leftElbowX: lElbowX,
    });

    // Camera choreography: 3/4 bright kitchen shot shifting smoothly across the 3 props
    const focus2 = smoothstep(69.0, 70.2, t);
    const focus3 = smoothstep(75.9, 77.0, t);

    let camX = 1.24 - focus2 * 0.34 + focus3 * 0.18;
    let camY = 1.90 - focus2 * 0.06;
    let camZ = 3.88 - focus2 * 0.22 + focus3 * 0.12;

    let lookX = 0.06 - focus2 * 0.12;
    let lookY = 1.30;
    let lookZ = -0.44;

    if (localT < 0.25) {
      const wpIn = 1.0 - smoothstep(0.0, 0.25, localT);
      camX -= wpIn * 4.2;
      lookX -= wpIn * 5.6;
      if (whipBlurNode) whipBlurNode.setAttribute('stdDeviation', `${(wpIn * 30).toFixed(1)} 0`);
    } else if (t > 80.84) {
      const wpOut = smoothstep(80.84, 81.07, t);
      camX += wpOut * 4.8;
      lookX += wpOut * 6.4;
      if (whipBlurNode) whipBlurNode.setAttribute('stdDeviation', `${(wpOut * 34).toFixed(1)} 0`);
    }

    camera.position.set(camX, camY, camZ);
    camera.lookAt(lookX, lookY, lookZ);
  }

  return { group, update };
}
