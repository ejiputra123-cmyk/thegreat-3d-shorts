import * as THREE from 'three';
import {
  createToonMaterial,
  createSoftContactShadow,
} from '../toonMaterials.js';
import {
  createLaundryWallTileTexture,
  createLaundryFloorTileTexture,
  createBathMatTexture,
} from './uangTextures.js';
import {
  createUangCharacterRig,
  createQuestionMark3D,
} from './uangRig.js';
import {
  createWashingMachine3D,
  createLaundryBasket3D,
  createDetergentBottle3D,
  createWallShelf3D,
  createPottedPlant3D,
  createPendantLamp3D,
  createBanknote3D,
  createSoggyPulp3D,
} from './uangProps.js';

function clamp01(x) { return Math.max(0, Math.min(1, x)); }
function smoothstep(a, b, x) { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); }
function lerp(a, b, t) { return a + (b - a) * t; }

/**
 * BABAK 1 (0.00s - 13.30s) — Ruang Laundry Rumah: Misteri Uang di Mesin Cuci
 *
 * 3-Layer Depth Composition:
 * - Foreground: Woven bath mat (y = 0.008), woven rattan laundry basket with denim jeans, ceramic tiles (y = 0.000).
 * - Midground: Compound 12-part front-load washing machine (y = 0.016, rotating drum + suds + opening glass door),
 *              Casual home protagonist (casual t-shirt + relaxed pants, shoe soles at y = 0.016!) holding soggy
 *              receipt pulp (left hand) vs crisp intact Rupiah banknote (right hand) + bouncing 3D `?` icon!
 * - Background: Flush cream ceramic subway tile corner walls, wooden wall shelf with detergent/softener bottles
 *              & folded towels, terracotta potted plant, hanging warm pendant lamp with practical PointLight.
 */
export function createUangAct1Scene() {
  const group = new THREE.Group();
  group.name = 'uang_act1_laundry_mystery';

  // 1. Floor (y top = 0.000) & Flush Corner Tile Walls (ZERO coplanar overlap per §9!)
  const floorMat = createToonMaterial(0xffffff, {
    map: createLaundryFloorTileTexture(),
    roughness: 0.78,
    outlineThickness: 0.0001,
  });
  const floor = new THREE.Mesh(new THREE.BoxGeometry(10.0, 0.30, 8.0), floorMat);
  floor.position.set(0, -0.15, 0.8);
  floor.receiveShadow = true;
  floor.userData.noOutline = true;
  group.add(floor);

  const wallMat = createToonMaterial(0xffffff, {
    map: createLaundryWallTileTexture(),
    roughness: 0.74,
    outlineThickness: 0.0001,
  });
  // Back wall spans x = [-2.65, +3.50], inner front face at z = -1.70
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(6.40, 5.4, 0.30), wallMat);
  backWall.position.set(0.55, 2.70, -1.85);
  backWall.receiveShadow = true;
  backWall.userData.noOutline = true;
  group.add(backWall);

  // Left wall butts cleanly flush against back wall at z = -1.70 (NO intersecting box corner!)
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.30, 5.4, 6.2), wallMat);
  leftWall.position.set(-2.50, 2.70, 1.40);
  leftWall.receiveShadow = true;
  leftWall.userData.noOutline = true;
  group.add(leftWall);

  // Clean Baseboard Molding flush along inner wall faces
  const baseboardMat = createToonMaterial(0xf7f2e8, { roughness: 0.76, outlineThickness: 0.0014 });
  const backBase = new THREE.Mesh(new THREE.BoxGeometry(6.1, 0.14, 0.04), baseboardMat);
  backBase.position.set(0.55, 0.07, -1.68);
  const leftBase = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.14, 5.8), baseboardMat);
  leftBase.position.set(-2.33, 0.07, 1.25);
  group.add(backBase, leftBase);

  // 2. Woven Bath Mat (strict monotonic floor stack: top surface y = 0.008!)
  const bathMat = new THREE.Mesh(
    new THREE.BoxGeometry(1.52, 0.008, 0.96),
    createToonMaterial(0xffffff, { map: createBathMatTexture(), roughness: 0.94, outlineThickness: 0.0016 })
  );
  bathMat.position.set(0.30, 0.004, 0.34);
  bathMat.receiveShadow = true;
  group.add(bathMat);

  // 3. Compound Front-Load Washing Machine on left-midground (bottom at y = 0.016!)
  const washer = createWashingMachine3D();
  washer.root.position.set(-0.62, 0.016, -0.78);
  washer.root.rotation.y = 0.28;
  group.add(washer.root);

  const washerShadow = createSoftContactShadow(0.64, 0.54, 0.48);
  washerShadow.position.set(-0.62, 0.014, -0.78);
  group.add(washerShadow);

  // Folded towels neatly stacked atop washing machine (topSlab top = 0.016 + 1.14 = 1.156)
  const towel1 = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.07, 0.32),
    createToonMaterial(0xf59e0b, { roughness: 0.92, outlineThickness: 0.0022 })
  );
  towel1.position.set(-0.78, 1.195, -0.82);
  towel1.rotation.y = 0.24;
  towel1.castShadow = true;
  const towel2 = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 0.065, 0.28),
    createToonMaterial(0xfffbeb, { roughness: 0.92, outlineThickness: 0.0022 })
  );
  towel2.position.set(-0.77, 1.263, -0.82);
  towel2.rotation.y = 0.34;
  towel2.castShadow = true;
  group.add(towel1, towel2);

  // 4. Wall Shelf above washer with Detergent & Softener Bottles (Background depth!)
  const shelf = createWallShelf3D(1.55, 0.28);
  shelf.position.set(-0.22, 2.02, -1.52);
  group.add(shelf);

  const detBlue = createDetergentBottle3D(0x2563eb, 0xfacc15, 0xfef9c3);
  detBlue.position.set(-0.66, 2.052, -1.52);
  detBlue.rotation.y = 0.14;
  group.add(detBlue);

  const detPink = createDetergentBottle3D(0xec4899, 0xffffff, 0xfce7f3);
  detPink.scale.setScalar(0.88);
  detPink.position.set(-0.34, 2.052, -1.51);
  detPink.rotation.y = -0.10;
  group.add(detPink);

  const detTeal = createDetergentBottle3D(0x14b8a6, 0xf97316, 0xecfeff);
  detTeal.scale.setScalar(0.92);
  detTeal.position.set(-0.02, 2.052, -1.52);
  detTeal.rotation.y = 0.08;
  group.add(detTeal);

  // Folded cream bath towel stack on right end of shelf
  const shelfTowel = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.13, 0.22),
    createToonMaterial(0xfef3c7, { roughness: 0.92, outlineThickness: 0.0020 })
  );
  shelfTowel.position.set(0.32, 2.118, -1.51);
  shelfTowel.castShadow = true;
  group.add(shelfTowel);

  // 5. Potted Plant in back-right corner (non-overlapping XZ clearance!)
  const plant = createPottedPlant3D(1.08);
  plant.position.set(0.98, 0.016, -1.16);
  group.add(plant);
  const plantShadow = createSoftContactShadow(0.28, 0.28, 0.42);
  plantShadow.position.set(0.98, 0.014, -1.16);
  group.add(plantShadow);

  // 6. Woven Laundry Basket with Wet Jeans in Foreground-Left
  const basket = createLaundryBasket3D();
  basket.position.set(-0.68, 0.016, 0.56);
  basket.rotation.y = 0.52;
  group.add(basket);
  const basketShadow = createSoftContactShadow(0.36, 0.36, 0.44);
  basketShadow.position.set(-0.68, 0.014, 0.56);
  group.add(basketShadow);

  // 7. Hanging Warm Pendant Lamp (visible framing accent in upper header zone!)
  const pendant = createPendantLamp3D(0xeb9b46);
  pendant.position.set(0.42, 2.48, -0.58);
  group.add(pendant);

  // 8. Protagonist in CASUAL HOME T-SHIRT + RELAXED PANTS (§8 contextual!)
  // Standing cleanly on dry tiles/bath mat at x = 0.44, z = -0.18 (clear of washer door swing!)
  const protagonist = createUangCharacterRig({
    archetype: 'casual',
    shirtHex: '#2a9d8f',
    shirtTrimHex: '#1b6b63',
    pantsColor: 0x3b4a5e,
  });
  protagonist.root.position.set(0.44, 0.0, -0.18);
  protagonist.root.rotation.y = -0.34;
  group.add(protagonist.root);

  const charShadow = createSoftContactShadow(0.42, 0.36, 0.46);
  charShadow.position.set(0.44, 0.014, -0.18);
  group.add(charShadow);

  // World-oriented Hand Props attached cleanly via hand world coordinates so Banknote & Pulp
  // ALWAYS face the camera crisply (never edge-on, droplets always drip straight down -Y!)
  const soggyPulp = createSoggyPulp3D();
  soggyPulp.group.visible = false;
  group.add(soggyPulp.group);

  const crispNote = createBanknote3D({ type: 'rupiah', width: 0.46, height: 0.23 });
  crispNote.group.visible = false;
  group.add(crispNote.group);

  // Bouncing 3D Comic `?` Icon floating cleanly beside head inside safe hero zone!
  const qMark = createQuestionMark3D();
  qMark.visible = false;
  group.add(qMark);

  const _handWorldPos = new THREE.Vector3();

  // =========================================================================
  // DETERMINISTIC UPDATE (t in [0.00, 13.30])
  // =========================================================================
  function update(t, camera, lightsController, whipBlurNode) {
    lightsController.setMood('kitchenBright');
    lightsController.practicalLight.color.setHex(0xffd280);
    lightsController.practicalLight.position.set(0.18, 2.52, -0.46);
    lightsController.practicalLight.intensity = 9.2;

    // --- 1. Washing Machine Spin -> Stop -> Door Open ---
    if (t < 5.05) {
      // Rapid wash cycle spin + subtle chassis vibration!
      const spinSpeed = t < 4.3 ? 8.5 : lerp(8.5, 0.0, smoothstep(4.3, 5.05, t));
      washer.drumGroup.rotation.z = -t * spinSpeed;
      const vib = t < 4.5 ? Math.sin(t * 48) * 0.007 : 0;
      washer.root.position.x = -0.62 + vib;
      washer.doorHinge.rotation.y = 0;
      washer.ledDotMat.color.setHex(0x38bdf8);
      washer.statusBtnMat.color.setHex(Math.sin(t * 8) > 0 ? 0xf59e0b : 0x4ade80);
    } else {
      washer.root.position.x = -0.62;
      washer.drumGroup.rotation.z = -5.05 * 4.2;
      // Door swings smoothly open between 5.20s and 6.15s!
      const openP = smoothstep(5.20, 6.15, t);
      washer.doorHinge.rotation.y = -openP * 1.48;
      washer.ledDotMat.color.setHex(0x4ade80);
      washer.statusBtnMat.color.setHex(0x4ade80);
    }

    // --- 2. Protagonist Acting, Expressions & Props ---
    if (t < 5.10) {
      // PANICKED: Sees jeans + money spinning inside washer!
      protagonist.setExpression('panicked');
      soggyPulp.group.visible = false;
      crispNote.group.visible = false;
      qMark.visible = false;

      const panicBob = Math.sin(t * 14) * 0.06;
      protagonist.root.position.set(0.46, 0.0, -0.18);
      protagonist.root.rotation.y = -0.52; // Turned 3/4 toward washing machine!
      protagonist.updatePose(t, {
        bodyTiltX: 0.06,
        bodyTiltZ: -0.05 + panicBob * 0.4,
        headRotY: -0.22,
        headRotX: 0.10,
        // Right arm pointing anxiously toward spinning drum, left hand raised near cheek!
        rightArmX: -1.15 + panicBob,
        rightArmY: 0.25,
        rightArmZ: -0.35,
        rightElbowX: -0.35,
        leftArmX: -1.65 - panicBob,
        leftArmY: -0.20,
        leftArmZ: 0.42,
        leftElbowX: -0.95,
      });
    } else if (t < 6.45) {
      // CURIOUS: Washer finished, door opens, reaches/looks curiously at laundry
      const p = smoothstep(5.10, 6.45, t);
      protagonist.setExpression('curious');
      soggyPulp.group.visible = p > 0.72;
      crispNote.group.visible = p > 0.72;
      qMark.visible = false;

      protagonist.root.position.set(lerp(0.46, 0.34, p), 0.0, lerp(-0.18, -0.10, p));
      protagonist.root.rotation.y = lerp(-0.52, -0.20, p);
      protagonist.updatePose(t, {
        bodyTiltX: lerp(0.10, 0.0, p),
        headRotY: lerp(-0.25, 0.02, p),
        rightArmX: lerp(-1.05, -1.25, p),
        rightArmZ: lerp(-0.32, -0.46, p),
        rightElbowX: lerp(-0.45, -0.62, p),
        leftArmX: lerp(-1.20, -1.25, p),
        leftArmZ: lerp(0.36, 0.46, p),
        leftElbowX: lerp(-0.55, -0.62, p),
      });
    } else {
      // REVEAL & COMPARE (6.45s - 13.30s):
      // Left hand holds soggy receipt pulp (highlighted 6.9-9.9s)
      // Right hand holds crisp intact Rupiah note (highlighted 10.1-13.3s)
      // Elbows angled outward cleanly so zero torso clipping (§8)!
      const focusPulp = smoothstep(6.80, 7.45, t) * (1 - smoothstep(9.65, 10.25, t));
      const focusNote = smoothstep(10.00, 10.65, t);
      const isKokBisa = t >= 12.15;

      protagonist.setExpression(isKokBisa ? 'curious' : (focusNote > 0.4 ? 'aha' : 'curious'));
      soggyPulp.group.visible = true;
      crispNote.group.visible = true;

      // Animate dripping water droplets on soggy receipt pulp
      soggyPulp.drops.forEach((d, idx) => {
        const cyc = (t * 1.4 + idx * 0.33) % 1.0;
        d.position.y = -0.11 - cyc * 0.24;
        d.scale.setScalar(0.85 * (1 - cyc * 0.4));
      });

      // Gentle proud shimmer wiggle on intact Rupiah banknote
      crispNote.group.rotation.z = 0.08 + Math.sin(t * 4.2) * 0.06;
      crispNote.group.scale.setScalar(1.0 + focusNote * 0.16);
      soggyPulp.group.scale.setScalar(1.18 + focusPulp * 0.16);

      protagonist.root.position.set(0.32, 0.0, -0.08);
      protagonist.root.rotation.y = -0.16;
      protagonist.updatePose(t, {
        bodyTiltZ: focusPulp * 0.05 - focusNote * 0.05,
        headRotY: focusPulp * 0.24 - focusNote * 0.22,
        headRotZ: isKokBisa ? 0.12 : 0,
        // Right arm (holds intact Rupiah note on viewer's left) — angled outward cleanly!
        rightArmX: -1.32 - focusNote * 0.22,
        rightArmY: 0.16,
        rightArmZ: -0.52 - focusNote * 0.06,
        rightElbowX: -0.52,
        rightElbowZ: -0.16,
        // Left arm (holds soggy receipt pulp on viewer's right) — angled outward cleanly!
        leftArmX: -1.32 - focusPulp * 0.22,
        leftArmY: -0.16,
        leftArmZ: 0.52 + focusPulp * 0.06,
        leftElbowX: -0.52,
        leftElbowZ: 0.16,
      });

      // 3D Floating `?` Icon pops in cleanly at "Kok bisa?" (12.10s+) in hero zone!
      if (t >= 12.05) {
        const popP = smoothstep(12.05, 12.42, t);
        const overshoot = popP < 0.7 ? (popP / 0.7) * 1.15 : 1.15 - ((popP - 0.7) / 0.3) * 0.15;
        qMark.visible = true;
        qMark.scale.setScalar(Math.max(0.001, overshoot * 1.05));
        qMark.position.set(0.72, 1.88 + Math.sin(t * 6.0) * 0.035, 0.02);
        qMark.rotation.set(0, -0.22 + Math.sin(t * 3.5) * 0.2, 0);
      } else {
        qMark.visible = false;
      }
    }

    // Sync world-oriented crisp Rupiah Banknote & Soggy Pulp directly onto articulated palms!
    protagonist.root.updateMatrixWorld(true);
    if (crispNote.group.visible) {
      protagonist.rightHandMount.getWorldPosition(_handWorldPos);
      crispNote.group.position.set(_handWorldPos.x + 0.04, _handWorldPos.y + 0.09, _handWorldPos.z + 0.05);
      // Front face angled directly toward 3/4 camera so Rupiah graphic is 100% readable!
      crispNote.group.rotation.set(-0.08, 0.24, 0.10 + Math.sin(t * 4.2) * 0.05);
    }
    if (soggyPulp.group.visible) {
      protagonist.leftHandMount.getWorldPosition(_handWorldPos);
      soggyPulp.group.position.set(_handWorldPos.x + 0.02, _handWorldPos.y + 0.05, _handWorldPos.z + 0.03);
      soggyPulp.group.rotation.set(0, 0.20, 0);
    }
    charShadow.position.set(protagonist.root.position.x, 0.014, protagonist.root.position.z);

    // --- 3. 3/4 Diorama Camera + Slow Dolly-In + Whip-Pan Out ---
    // Frame 0 is already full, bright, and thumbnail-ready!
    const dollyP = smoothstep(5.40, 10.60, t);
    let camX = lerp(1.12, 0.92, dollyP);
    let camY = lerp(1.70, 1.56, dollyP);
    let camZ = lerp(3.78, 3.04, dollyP);
    let lookX = lerp(-0.04, 0.18, dollyP);
    let lookY = lerp(1.04, 1.18, dollyP);
    let lookZ = lerp(-0.36, -0.14, dollyP);

    // Fast horizontal whip-pan out at 13.06s - 13.30s
    if (t >= 13.06) {
      const wp = smoothstep(13.06, 13.30, t);
      camX += wp * 4.8;
      lookX += wp * 5.6;
      if (whipBlurNode) {
        const blur = Math.sin(wp * Math.PI) * 34;
        whipBlurNode.setAttribute('stdDeviation', `${blur.toFixed(1)} 0`);
      }
    }

    camera.position.set(camX, camY, camZ);
    camera.lookAt(lookX, lookY, lookZ);
  }

  return { group, update };
}
