import * as THREE from 'three';
import {
  createToonMaterial,
  createMetallicMaterial,
  createSoftContactShadow,
  createFlatMaterial,
} from '../toonMaterials.js';
import { createArticulatedCharacterRig } from '../cabai/cabaiRig.js';
import {
  createOfficeWallTexture,
  createWoodDeskTexture,
  createGoldenSunsetWindowTexture,
  createBrassPlaqueTexture,
} from './venusTextures.js';
import {
  createBrassObservatoryLamp3D,
  createObservatoryWallClock3D,
  createEarthBrassGlobe3D,
  createSteamingCoffeeMug3D,
  createDiegeticBrassSign,
} from './venusProps.js';

function clamp01(x) { return Math.max(0, Math.min(1, x)); }
function smoothstep(a, b, x) { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); }
function lerp(a, b, t) { return a + (b - a) * t; }

/**
 * ACT 5 (74.06s - 86.70s): Golden-Hour Cozy Office / Study Diorama Finale!
 * - Foreground: Solid oak cabinet desk down to y=0.000 (ZERO legs visible under desk!), compound
 *     open laptop (screen decal "17:00 SORE"), steaming ceramic coffee mug, brass desk lamp.
 * - Midground: Protagonist in clean casual office button-up shirt (NO party hat!) seated cleanly
 *     behind solid desk (z = -0.84), stretching after a long workday (74.06-78.2s) then smiling
 *     gratefully (`happy`) beside the briskly spinning Earth Brass Globe ("BUMI: 24 JAM")!
 * - Background: Flush cream-oak office walls, 5:00 PM wall clock, arched golden twilight window
 *     showing the bright Evening Star (Venus) twinkling in the sunset sky, bookshelf & plant.
 */
export function createVenusAct5Scene() {
  const group = new THREE.Group();
  group.name = 'venus_act5_office_golden_finale';

  // Oak Floor (y top = 0.000) & Flush Office Corner Walls
  const floorMat = createToonMaterial(0xffffff, {
    map: createWoodDeskTexture('#6b3f1d'),
    roughness: 0.84,
    outlineThickness: 0.0001,
  });
  const floor = new THREE.Mesh(new THREE.BoxGeometry(11, 0.24, 9), floorMat);
  floor.position.set(0, -0.12, 1.0);
  floor.receiveShadow = true;
  floor.userData.noOutline = true;
  group.add(floor);

  const wallMat = createToonMaterial(0xffffff, {
    map: createOfficeWallTexture(),
    roughness: 0.84,
    outlineThickness: 0.0001,
  });
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(10.0, 6.0, 0.30), wallMat);
  backWall.position.set(0, 3.0, -2.25);
  backWall.receiveShadow = true;
  backWall.userData.noOutline = true;
  group.add(backWall);

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.30, 6.0, 7.6), wallMat);
  leftWall.position.set(-2.95, 3.0, 1.70);
  leftWall.receiveShadow = true;
  leftWall.userData.noOutline = true;
  group.add(leftWall);

  const woodFrameMat = createToonMaterial(0xffffff, {
    map: createWoodDeskTexture('#5c3416'),
    roughness: 0.78,
    outlineThickness: 0.0022,
  });
  const brassMat = createMetallicMaterial(0xd4a359, { roughness: 0.28, metalness: 0.86, outlineThickness: 0.0020 });

  // Large Twilight Sunset Window on Back-Left Wall showing Evening Star Venus!
  const winGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(1.48, 1.78),
    createFlatMaterial(0xffffff, {
      map: createGoldenSunsetWindowTexture(),
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  winGlass.position.set(-1.32, 2.18, -2.082);
  winGlass.userData.noOutline = true;
  group.add(winGlass);

  const winFrameTop = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.12, 0.10), woodFrameMat);
  winFrameTop.position.set(-1.32, 3.10, -2.06);
  group.add(winFrameTop);
  const winFrameBot = new THREE.Mesh(new THREE.BoxGeometry(1.70, 0.14, 0.14), woodFrameMat);
  winFrameBot.position.set(-1.32, 1.24, -2.04);
  group.add(winFrameBot);
  [-2.09, -0.55].forEach((wx) => {
    const side = new THREE.Mesh(new THREE.BoxGeometry(0.10, 1.88, 0.10), woodFrameMat);
    side.position.set(wx, 2.18, -2.06);
    group.add(side);
  });
  const mullionV = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.78, 0.06), woodFrameMat);
  mullionV.position.set(-1.32, 2.18, -2.05);
  group.add(mullionV);
  const mullionH = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.05, 0.06), woodFrameMat);
  mullionH.position.set(-1.32, 2.16, -2.05);
  group.add(mullionH);

  // Wall Clock set to ~5:00 PM golden hour
  const wallClock = createObservatoryWallClock3D();
  wallClock.group.position.set(-0.08, 2.28, -2.07);
  group.add(wallClock.group);

  // Background Bookshelf + Potted Plant (far right)
  const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.10, 0.07, 0.34), woodFrameMat);
  shelf.position.set(1.38, 1.98, -1.92);
  group.add(shelf);
  [0xef4444, 0x3b82f6, 0xf59e0b, 0x10b981, 0x6366f1].forEach((col, i) => {
    const bk = new THREE.Mesh(
      new THREE.BoxGeometry(0.11, 0.28 + (i % 2) * 0.06, 0.22),
      createToonMaterial(col, { roughness: 0.72, outlineThickness: 0.0018 })
    );
    bk.position.set(1.02 + i * 0.13, 2.15 + (i % 2) * 0.03, -1.92);
    group.add(bk);
  });

  // =========================================================================
  // SOLID OAK CABINET DESK (y top = 0.880 down to y = 0.000 — ZERO LEGS POKING!)
  // =========================================================================
  const deskMat = createToonMaterial(0xffffff, {
    map: createWoodDeskTexture('#8b5a2b'),
    roughness: 0.74,
    outlineThickness: 0.0024,
  });
  const deskTop = new THREE.Mesh(new THREE.BoxGeometry(3.20, 0.09, 1.12), deskMat);
  deskTop.position.set(-0.14, 0.835, 0.04);
  deskTop.castShadow = true;
  deskTop.receiveShadow = true;
  group.add(deskTop);

  const deskCabinet = new THREE.Mesh(new THREE.BoxGeometry(2.96, 0.79, 0.98), woodFrameMat);
  deskCabinet.position.set(-0.14, 0.395, 0.03);
  deskCabinet.castShadow = true;
  deskCabinet.receiveShadow = true;
  group.add(deskCabinet);

  [-1.08, -0.14, 0.80].forEach((dx) => {
    const drawer = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.24, 0.03), deskMat);
    drawer.position.set(dx, 0.58, 0.53);
    group.add(drawer);
    const pull = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.12, 8), brassMat);
    pull.rotation.z = Math.PI / 2;
    pull.position.set(dx, 0.58, 0.555);
    group.add(pull);
  });

  // =========================================================================
  // ARTICULATED PROTAGONIST IN CASUAL WORK SHIRT (NO PARTY HAT!) BEHIND DESK
  // =========================================================================
  const protagonist = createArticulatedCharacterRig({
    archetype: 'protagonist',
    shirtHex: '#2563eb',
    shirtAccentHex: '#1d4ed8',
    pantsColor: 0x1e293b,
  });
  protagonist.root.position.set(-0.42, 0.0, -0.84);
  protagonist.root.rotation.y = 0.24;
  group.add(protagonist.root);

  // =========================================================================
  // COMPOUND DESKTOP PROPS (y = 0.880 -> shadow 0.888 -> props 0.892)
  // =========================================================================
  // Open Laptop (angled toward protagonist at x = -0.36, z = 0.08)
  const laptopGroup = new THREE.Group();
  laptopGroup.position.set(-0.36, 0.886, 0.08);
  laptopGroup.rotation.y = 0.26;
  group.add(laptopGroup);

  const laptopMat = createMetallicMaterial(0x94a3b8, { roughness: 0.35, metalness: 0.75, outlineThickness: 0.0020 });
  const darkKeyMat = createToonMaterial(0x1e293b, { roughness: 0.78, outlineThickness: 0.0016 });

  const lapBase = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.024, 0.32), laptopMat);
  lapBase.position.y = 0.012;
  laptopGroup.add(lapBase);

  const lapKeys = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.010, 0.18), darkKeyMat);
  lapKeys.position.set(0, 0.025, -0.02);
  laptopGroup.add(lapKeys);

  const lapLidPivot = new THREE.Group();
  lapLidPivot.position.set(0, 0.024, 0.15);
  lapLidPivot.rotation.x = 0.34;
  laptopGroup.add(lapLidPivot);

  const lapLid = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.30, 0.020), laptopMat);
  lapLid.position.set(0, 0.15, 0);
  lapLidPivot.add(lapLid);

  const lapScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.41, 0.25),
    createFlatMaterial(0xffffff, {
      map: createBrassPlaqueTexture('17:00', 'JAM PULANG!', '#0f172a', '#1e293b', '#38bdf8', '#f8fafc', '#fde047'),
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  lapScreen.position.set(0, 0.15, -0.028); // Faces protagonist (-Z), +0.018 from back face
  lapScreen.rotation.y = Math.PI;
  lapScreen.userData.noOutline = true;
  lapLidPivot.add(lapScreen);

  // Brass Desk Lamp
  const lamp = createBrassObservatoryLamp3D();
  lamp.position.set(-1.14, 0.892, -0.14);
  lamp.rotation.y = 0.48;
  group.add(lamp);

  // Steaming Ceramic Coffee Mug
  const mugShadow = createSoftContactShadow(0.14, 0.13, 0.42);
  mugShadow.position.set(0.08, 0.888, 0.24);
  group.add(mugShadow);

  const mug = createSteamingCoffeeMug3D();
  mug.group.position.set(0.08, 0.892, 0.24);
  group.add(mug.group);

  // Spinning Earth Brass Desk Globe on the right
  const earthShadow = createSoftContactShadow(0.28, 0.24, 0.45);
  earthShadow.position.set(0.56, 0.888, 0.08);
  group.add(earthShadow);

  const earthGlobe = createEarthBrassGlobe3D();
  earthGlobe.group.position.set(0.56, 0.892, 0.08);
  group.add(earthGlobe.group);

  // Diegetic Brass Sign on Desk ("BUMI: 24 JAM") cleanly inside y = 16%-32% with wide right margins!
  const earthSign = createDiegeticBrassSign('BUMI:', '1 HARI = 24 JAM', 0.94, 0.36, 1.04, {
    bgTop: '#eff6ff', bgBot: '#bfdbfe', border: '#1d4ed8', text1: '#1e3a8a', text2: '#0284c7',
  });
  earthSign.position.set(0.40, 0.892, -0.46);
  earthSign.rotation.y = -0.14;
  earthSign.visible = false;
  group.add(earthSign);

  // =========================================================================
  // DETERMINISTIC UPDATE (t in [74.06, 86.70])
  // =========================================================================
  function update(t, camera, lightsController, whipBlurNode) {
    lightsController.setMood('officeGoldenHour');
    lightsController.practicalLight.position.set(-0.98, 1.56, -0.05);
    lightsController.practicalLight.intensity = 10.5 + Math.sin(t * 6.0) * 0.35;

    // 5:00 PM clock hands ticking smoothly
    wallClock.hourPivot.rotation.z = -(Math.PI * 5 / 6 + (t - 74.06) * 0.01);
    wallClock.minPivot.rotation.z = -(t - 74.06) * 0.22;

    // Earth globe spins cheerfully & briskly
    earthGlobe.globe.rotation.y = (t - 74.06) * 2.4;

    // Gentle rising coffee steam puffs
    mug.steamPuffs.forEach((p, idx) => {
      const cycle = ((t * 0.55 + p.userData.phase) % 1);
      p.position.y = p.userData.baseY + cycle * 0.22;
      p.position.x = Math.sin(t * 2.5 + idx) * 0.018;
      p.material.opacity = (1 - cycle) * 0.48;
      p.scale.setScalar(0.8 + cycle * 0.75);
    });

    // Protagonist Acting:
    // 74.06 - 78.20s: Slightly tired/bored stretching after long day at work (`bored`)
    // 78.20 - 86.70s: Relieved & grateful smile looking at spinning Earth Globe (`happy`)!
    const brighten = smoothstep(78.10, 79.40, t);
    protagonist.setExpression(t >= 78.25 ? 'happy' : 'bored');
    protagonist.updatePose(t, {
      seated: true,
      headRotY: lerp(0.08, -0.32, brighten),
      headRotX: lerp(0.10, 0.02, brighten),
      bodyTiltX: lerp(0.05, 0.01, brighten),
      rightArmX: lerp(-0.56, -0.44, brighten),
      rightArmZ: lerp(-0.34, -0.24, brighten),
      rightElbowX: lerp(-0.95, -0.78, brighten),
      leftArmX: lerp(-0.46, -0.94, brighten),
      leftArmY: lerp(0.10, -0.44, brighten),
      leftArmZ: lerp(0.32, 0.36, brighten),
      leftElbowX: lerp(-0.88, -0.50, brighten),
    });

    if (t >= 78.40) {
      earthSign.visible = true;
      earthSign.scale.setScalar(Math.max(0.001, smoothstep(78.40, 78.85, t)));
    } else {
      earthSign.visible = false;
    }

    // Whip-pan entry at 74.06 - 74.28s
    const whipIn = t < 74.28 ? 1 - smoothstep(74.06, 74.28, t) : 0;
    if (whipBlurNode) {
      whipBlurNode.setAttribute('stdDeviation', `${(whipIn * 26).toFixed(1)} 0`);
    }

    // Sealed 3/4 Golden-Hour Camera gently pushing in toward Protagonist + spinning Earth Globe
    const push = smoothstep(74.2, 85.8, t);
    const camX = lerp(1.34, 1.08, push) - whipIn * 2.1;
    const camY = lerp(1.98, 1.88, push);
    const camZ = lerp(4.28, 3.86, push);
    camera.position.set(camX, camY, camZ);
    camera.lookAt(lerp(-0.10, 0.12, push) - whipIn * 0.7, lerp(1.32, 1.34, push), -0.14);
  }

  return { group, update };
}
