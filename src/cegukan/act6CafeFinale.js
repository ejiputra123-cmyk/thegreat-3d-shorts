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
  createColdWaterGlass3D,
  createCafePendantLamp3D,
  createPottedPlant3D,
  createComicShockBurst3D,
} from './cegukanProps.js';

function smoothstep(e0, e1, x) {
  const t = THREE.MathUtils.clamp((x - e0) / Math.max(0.0001, e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
}

/**
 * BABAK 6 (81.07s - 93.00s) — Penutup: Kembali Tenang di Kafe Sore (Golden Hour), Cegukan Hilang!
 * - Callback to Babak 1 Cafe Diorama drenched in warm golden-hour sunset rays!
 * - Protagonist sits serenely at the left cafe chair with cold ice-water on the table (no more soda!).
 * - Comedic beat: Friend sneaks up behind-right to jump-scare ("gak perlu nunggu dikagetin teman"),
 *   then freezes sheepishly and grins when protagonist smiles calmly & gives a relaxed wave!
 * - Hero Zone (y = 18%-38%) floating emerald-green calm diaphragm dome + green checkmark badge;
 *   brief tiny red "HIK!" vanishes cleanly into green sparkles at t = 90.6s ("langsung hilang!").
 * - Slow elegant dolly-out through 93.00s.
 */
export function createCegukanAct6Scene() {
  const group = new THREE.Group();
  group.name = 'cegukan_act6_cafe_finale';

  // =========================================================================
  // 1. GOLDEN HOUR CAFE SHELL (§9 Monotonic Stacking & Flush Corners)
  // =========================================================================
  const floorMat = createToonMaterial(0xffffff, {
    map: createCafeFloorTexture(),
    roughness: 0.84,
    outline: false,
  });
  const floor = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.12, 7.6), floorMat);
  floor.position.set(0, -0.06, 0.8);
  floor.receiveShadow = true;
  group.add(floor);

  const rug = new THREE.Mesh(
    new THREE.BoxGeometry(2.85, 0.006, 2.05),
    createToonMaterial(0x7c3f2c, { roughness: 0.92, outlineThickness: 0.0018 })
  );
  rug.position.set(0, 0.005, -0.10);
  rug.receiveShadow = true;
  group.add(rug);

  const wallMat = createToonMaterial(0xffffff, {
    map: createCafeWallTexture(1),
    roughness: 0.86,
    outline: false,
  });
  const trimWoodMat = createToonMaterial(0xffffff, {
    map: createWoodTexture('#5c3419', '#381e0c', 3),
    roughness: 0.80,
    outlineThickness: 0.0022,
  });

  const backWall = new THREE.Mesh(new THREE.BoxGeometry(7.2, 4.6, 0.16), wallMat);
  backWall.position.set(0.4, 2.30, -2.23);
  backWall.receiveShadow = true;
  group.add(backWall);

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.16, 4.6, 6.0), wallMat);
  leftWall.position.set(-3.20, 2.30, 0.85);
  leftWall.receiveShadow = true;
  group.add(leftWall);

  // Golden sunset window on back-left wall!
  const windowGroup = new THREE.Group();
  windowGroup.position.set(-0.72, 2.24, -2.11);
  group.add(windowGroup);
  const winFrame = new THREE.Mesh(new THREE.BoxGeometry(1.24, 1.24, 0.08), trimWoodMat);
  windowGroup.add(winFrame);
  const sunsetSky = new THREE.Mesh(
    new THREE.PlaneGeometry(1.10, 1.10),
    createFlatMaterial(0xfb923c, { polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 })
  );
  sunsetSky.position.set(0, 0, 0.046);
  sunsetSky.userData.noOutline = true;
  windowGroup.add(sunsetSky);
  const sunsetSun = new THREE.Mesh(new THREE.CircleGeometry(0.24, 20), createFlatMaterial(0xfef08a));
  sunsetSun.position.set(-0.18, 0.04, 0.052);
  sunsetSun.userData.noOutline = true;
  windowGroup.add(sunsetSun);
  const mullionV = new THREE.Mesh(new THREE.BoxGeometry(0.045, 1.14, 0.03), trimWoodMat);
  mullionV.position.set(0, 0, 0.068);
  const mullionH = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.045, 0.03), trimWoodMat);
  mullionH.position.set(0, 0.05, 0.068);
  const winSill = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.06, 0.16), trimWoodMat);
  winSill.position.set(0, -0.64, 0.04);
  windowGroup.add(mullionV, mullionH, winSill);

  // Framed Cafe Menu Chalkboard on Back-Right Wall
  const menuGroup = new THREE.Group();
  menuGroup.position.set(0.68, 2.28, -2.10);
  group.add(menuGroup);
  const menuBack = new THREE.Mesh(new THREE.BoxGeometry(0.88, 1.06, 0.06), trimWoodMat);
  const menuFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.78, 0.96),
    createFlatMaterial(0xffffff, {
      map: createCafeMenuTexture(),
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  menuFace.position.set(0, 0, 0.048);
  menuFace.userData.noOutline = true;
  menuGroup.add(menuBack, menuFace);

  const cornerPlant = createPottedPlant3D(1.42);
  cornerPlant.position.set(-1.62, 0.016, -1.62);
  group.add(cornerPlant);

  const pendant = createCafePendantLamp3D(1.05, 0x164e44);
  pendant.position.set(0.0, 2.52, -0.10);
  group.add(pendant);

  const goldenLight = new THREE.PointLight(0xffb347, 13.5, 9.0, 2);
  goldenLight.position.set(-0.55, 2.30, -0.25);
  group.add(goldenLight);

  // =========================================================================
  // 2. CAFE TABLE, CHAIRS & COLD WATER GLASS
  // =========================================================================
  const FLOOR_Y = 0.016;
  const TABLE_H = 0.78;
  const PROP_Y = FLOOR_Y + TABLE_H + 0.004; // 0.800
  const SEAT_TOP_LOCAL = 0.44;

  const table = createCafeTable3D(1.16, 0.88, TABLE_H);
  table.position.set(0.0, FLOOR_Y, -0.10);
  group.add(table);
  const tableShadow = createSoftContactShadow(0.84, 0.64, 0.44);
  tableShadow.position.set(0.0, 0.014, -0.10);
  group.add(tableShadow);

  const leftChair = createCafeChair3D(0xc85a32);
  leftChair.position.set(-0.82, FLOOR_Y, -0.10);
  leftChair.rotation.y = Math.PI * 0.36;
  group.add(leftChair);

  const rightChair = createCafeChair3D(0x1f6f78);
  rightChair.position.set(0.86, FLOOR_Y, -0.14);
  rightChair.rotation.y = -Math.PI * 0.36;
  group.add(rightChair);

  // Refreshing cold ice-water glass on table (no fizzy soda!)
  const coldGlass = createColdWaterGlass3D();
  coldGlass.position.set(-0.24, PROP_Y, -0.02);
  coldGlass.scale.setScalar(1.16);
  group.add(coldGlass);

  // =========================================================================
  // 3. CHARACTERS: CALM PROTAGONIST (SEATED) & SNEAKY FRIEND (STANDING BEHIND!)
  // =========================================================================
  const protagonist = createCegukanCharacter({
    archetype: 'protagonist',
    shirtHex: '#1f8f94',
    shirtAccentHex: '#135f64',
    pantsColor: 0x263547,
    hairColor: 0x3b2314,
    clothingStyle: 'polo',
  });
  protagonist.root.position.set(-0.82, FLOOR_Y, -0.10);
  protagonist.root.rotation.y = Math.PI * 0.36;
  group.add(protagonist.root);

  // Friend sneaking up from behind-right to try to scare protagonist ("nunggu dikagetin teman")!
  const friend = createCegukanCharacter({
    archetype: 'friend',
    shirtHex: '#d97706',
    shirtAccentHex: '#92400e',
    pantsColor: 0x1e293b,
    hairColor: 0x1f1916,
    clothingStyle: 'sweater',
  });
  friend.root.position.set(0.58, FLOOR_Y, -0.92);
  friend.root.rotation.y = -0.52;
  group.add(friend.root);
  const friendShadow = createSoftContactShadow(0.36, 0.36, 0.42);
  friendShadow.position.set(0.58, 0.014, -0.92);
  group.add(friendShadow);

  // =========================================================================
  // 4. HERO ZONE FLOATING CALM GREEN DIAPHRAGM + CHECKMARK (y = 18%-38%)
  // =========================================================================
  const calmBadgeGroup = new THREE.Group();
  calmBadgeGroup.position.set(-0.22, 2.02, 0.14);
  calmBadgeGroup.visible = false;
  group.add(calmBadgeGroup);

  const calmMat = createToonMaterial(0x22c55e, {
    roughness: 0.45,
    emissive: 0x15803d,
    emissiveIntensity: 0.45,
    outlineThickness: 0.0028,
  });
  // Miniature calm green diaphragm dome
  const miniDome = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.48),
    calmMat
  );
  miniDome.scale.set(1.05, 0.68, 0.88);
  miniDome.position.y = -0.06;
  calmBadgeGroup.add(miniDome);

  const miniRim = new THREE.Mesh(new THREE.TorusGeometry(0.215, 0.022, 10, 24), calmMat);
  miniRim.rotation.x = Math.PI / 2;
  miniRim.scale.set(1.05, 0.88, 1.0);
  miniRim.position.y = -0.045;
  calmBadgeGroup.add(miniRim);

  // Crisp 3D white/gold checkmark badge perched right above the green dome
  const checkGroup = new THREE.Group();
  checkGroup.position.set(0.24, 0.16, 0.08);
  calmBadgeGroup.add(checkGroup);
  const checkDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.115, 0.115, 0.032, 20),
    createToonMaterial(0x16a34a, { roughness: 0.42, outlineThickness: 0.0022 })
  );
  checkDisc.rotation.x = Math.PI / 2;
  const checkMat = createFlatMaterial(0xffffff);
  const ck1 = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.072, 0.012), checkMat);
  ck1.position.set(-0.026, -0.012, 0.024);
  ck1.rotation.z = 0.72;
  ck1.userData.noOutline = true;
  const ck2 = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.128, 0.012), checkMat);
  ck2.position.set(0.024, 0.008, 0.024);
  ck2.rotation.z = -0.78;
  ck2.userData.noOutline = true;
  checkGroup.add(checkDisc, ck1, ck2);

  const calmHalo = createLightHaloSprite(0x4ade80, 1.25, 0.56);
  calmHalo.position.set(0, 0.02, -0.05);
  calmBadgeGroup.add(calmHalo);

  // Vanishing miniature HIK! burst at t = 90.5s ("dan suara hik itu bakal langsung hilang!")
  const miniHik = createComicShockBurst3D('HIK!', '#FECACA', '#DC2626');
  miniHik.group.position.set(0.22, 2.06, 0.24);
  miniHik.group.visible = false;
  group.add(miniHik.group);

  // Sparkle stars when HIK vanishes!
  const starMat = createFlatMaterial(0xfef08a);
  const stars = [];
  for (let i = 0; i < 8; i++) {
    const s = new THREE.Mesh(new THREE.OctahedronGeometry(0.035, 0), starMat);
    s.visible = false;
    s.userData.noOutline = true;
    s.userData.noShadow = true;
    group.add(s);
    stars.push({ mesh: s, ang: (i / 8) * Math.PI * 2 });
  }

  enableShadows(calmBadgeGroup, true, false);

  // =========================================================================
  // 5. DETERMINISTIC PER-FRAME UPDATE (81.07s -> 93.00s)
  // =========================================================================
  function update(t, camera, lights, whipBlurNode) {
    lights.setMood('livingRoomGolden');
    lights.keyLight.intensity = 1.66;
    lights.hemiLight.intensity = 0.24;

    const localT = Math.max(0, t - 81.07);

    // 1) Protagonist sits relaxed & smiling calmly -> proud grin!
    const calmWave = t > 85.2;
    protagonist.setExpression(calmWave ? 'proud' : 'happy');
    protagonist.updatePose(t, {
      seated: true,
      seatTopY: SEAT_TOP_LOCAL,
      bodyTiltX: 0.02,
      headRotY: calmWave ? 0.34 : 0.16,
      rightArmX: calmWave ? -1.32 + Math.sin(t * 5.0) * 0.12 : -0.68,
      rightArmZ: -0.32,
      rightElbowX: calmWave ? -0.45 : -0.58,
      leftArmX: -0.65,
      leftArmZ: 0.26,
      leftElbowX: -0.52,
    });

    // 2) Friend comedic sneak-scare ("nunggu dikagetin teman") -> sheepish stop & grin!
    const sneak = smoothstep(82.4, 84.8, t);
    const giveUp = smoothstep(85.2, 86.4, t);
    friend.root.position.x = THREE.MathUtils.lerp(0.68, 0.28, sneak);
    friend.root.position.z = THREE.MathUtils.lerp(-0.96, -0.78, sneak);
    friendShadow.position.set(friend.root.position.x, 0.014, friend.root.position.z);

    if (giveUp < 0.5) {
      // Mischievous tiptoe sneak with both hands raised like "BOO!" claws!
      friend.setExpression('aha');
      friend.updatePose(t, {
        seated: false,
        bodyTiltX: 0.16,
        headRotY: -0.26,
        rightArmX: -1.48,
        rightArmZ: -0.44,
        rightElbowX: -0.78,
        leftArmX: -1.48,
        leftArmZ: 0.44,
        leftElbowX: -0.78,
        walkPhase: t * 6.0,
        walkAmp: (1.0 - giveUp) * 0.45,
      });
    } else {
      // Sheepishly drops hands & smiles warmly!
      friend.setExpression(t > 88.0 ? 'happy' : 'embarrassed');
      friend.setBlush(t > 88.0 ? 0.0 : 0.25);
      friend.updatePose(t, {
        seated: false,
        bodyTiltX: 0.02,
        headRotY: 0.14,
        rightArmX: -0.35,
        rightArmZ: -0.26,
        rightElbowX: -0.32,
        leftArmX: -1.18 + Math.sin(t * 4.5) * 0.10,
        leftArmZ: 0.34,
        leftElbowX: -0.42,
      });
    }

    // 3) Floating calm green diaphragm + checkmark (t = 87.0 -> 93.0s)
    const showCalm = t >= 87.0;
    calmBadgeGroup.visible = showCalm;
    if (showCalm) {
      const pop = smoothstep(87.0, 87.5, t);
      calmBadgeGroup.scale.setScalar(Math.max(0.001, pop * 1.05));
      calmBadgeGroup.position.y = 2.02 + Math.sin(t * 2.8) * 0.04;
      calmBadgeGroup.rotation.y = Math.sin(t * 1.2) * 0.16;
      const gentleBreath = 0.5 + 0.5 * Math.sin(t * 2.6);
      miniDome.scale.set(1.05 + gentleBreath * 0.04, 0.70 - gentleBreath * 0.16, 0.88 + gentleBreath * 0.04);
    }

    // 4) Miniature HIK! pops at 90.45s and vanishes cleanly into green/gold sparkles by 91.2s!
    const showMiniHik = t >= 90.45 && t <= 91.25;
    miniHik.group.visible = showMiniHik;
    if (showMiniHik) {
      const p = (t - 90.45) / 0.80;
      const sc = p < 0.25 ? (p / 0.25) * 0.62 : (1.0 - (p - 0.25) / 0.75) * 0.62;
      miniHik.group.scale.setScalar(Math.max(0.001, sc));
      miniHik.group.lookAt(camera.position);
      miniHik.group.rotation.z = p * 0.9;
    }

    const showStars = t >= 90.85 && t <= 92.60;
    stars.forEach((st, i) => {
      st.mesh.visible = showStars;
      if (!showStars) return;
      const p = Math.min(1.0, (t - 90.85) / 1.45);
      const rad = 0.10 + p * 0.42;
      st.mesh.position.set(
        0.22 + Math.cos(st.ang + p * 1.4) * rad,
        2.06 + Math.sin(st.ang + p * 1.4) * rad,
        0.24
      );
      st.mesh.scale.setScalar(Math.max(0.001, (1.0 - p) * 1.1));
      st.mesh.rotation.z = t * 5.0 + i;
    });

    // 5) Camera choreography: whip-pan settle in -> elegant slow dolly-out through 93.00s!
    const dollyOut = smoothstep(1.2, 11.8, localT);
    let camX = THREE.MathUtils.lerp(1.16, 1.56, dollyOut);
    let camY = THREE.MathUtils.lerp(1.88, 2.08, dollyOut);
    let camZ = THREE.MathUtils.lerp(4.24, 4.92, dollyOut);

    let lookX = THREE.MathUtils.lerp(-0.04, 0.0, dollyOut);
    let lookY = THREE.MathUtils.lerp(1.02, 1.00, dollyOut);
    let lookZ = -0.14;

    if (localT < 0.25) {
      const wpIn = 1.0 - smoothstep(0.0, 0.25, localT);
      camX -= wpIn * 4.2;
      lookX -= wpIn * 5.6;
      if (whipBlurNode) whipBlurNode.setAttribute('stdDeviation', `${(wpIn * 30).toFixed(1)} 0`);
    }

    camera.position.set(camX, camY, camZ);
    camera.lookAt(lookX, lookY, lookZ);
  }

  return { group, update };
}
