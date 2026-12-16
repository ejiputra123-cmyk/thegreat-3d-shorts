import * as THREE from 'three';
import {
  createToonMaterial,
  createMetallicMaterial,
  createSoftContactShadow,
  createFlatMaterial,
} from '../toonMaterials.js';
import { createArticulatedCharacterRig } from '../cabai/cabaiRig.js';
import {
  createObservatoryWoodWallTexture,
  createWoodDeskTexture,
  createStarryNightSkyTexture,
  createStarMapTexture,
} from './venusTextures.js';
import {
  createBirthdayCake3D,
  createVenusBrassGlobe3D,
  createBrassTelescope3D,
  createObservatoryWallClock3D,
  createBrassObservatoryLamp3D,
  createOpenStarNotebook3D,
  createBirthdayPartyHat3D,
  createDiegeticBrassSign,
} from './venusProps.js';

function clamp01(x) { return Math.max(0, Math.min(1, x)); }
function smoothstep(a, b, x) { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); }
function lerp(a, b, t) { return a + (b - a) * t; }

/**
 * ACT 1 (00:00 - 16.14s): Cozy Wooden Observatory Diorama — Birthday Before the Day Ends!
 * - Foreground: Beveled solid walnut cabinet desk (y=0.880 down to floor y=0.000), open star
 *     notebook, festive confetti tiles, brass bankers desk lamp with warm halo.
 * - Midground: Articulated Protagonist wearing a festive party hat seated cleanly behind solid
 *     desk (z = -0.84 < deskBackZ - 0.18 -> ZERO legs poking out!), celebrating beside glowing
 *     birthday cake (0-7.2s) before camera trucks right to highlight the brass-mounted Venus
 *     Globe & diegetic plaque "VENUS: 1 HARI > 1 TAHUN" (7.2-16.14s).
 * - Background: Flush wooden observatory corner walls, starry night dome window, ticking 3D wall
 *     clock, framed star chart, floor brass telescope.
 */
export function createVenusAct1Scene() {
  const group = new THREE.Group();
  group.name = 'venus_act1_observatory_birthday';

  // Wood Floor (y top = 0.000) + Flush Corner Walls (NO coplanar overlap!)
  const floorMat = createToonMaterial(0xffffff, {
    map: createWoodDeskTexture('#4a2c16'),
    roughness: 0.85,
    outlineThickness: 0.0001,
  });
  const floor = new THREE.Mesh(new THREE.BoxGeometry(11, 0.24, 9), floorMat);
  floor.position.set(0, -0.12, 1.0);
  floor.receiveShadow = true;
  floor.userData.noOutline = true;
  group.add(floor);

  const wallMat = createToonMaterial(0xffffff, {
    map: createObservatoryWoodWallTexture(),
    roughness: 0.82,
    outlineThickness: 0.0001,
  });
  // Back wall front face at z = -2.10
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(10.0, 6.0, 0.30), wallMat);
  backWall.position.set(0, 3.0, -2.25);
  backWall.receiveShadow = true;
  backWall.userData.noOutline = true;
  group.add(backWall);

  // Left wall starts flush at z = -2.10 (zero overlap with backWall!)
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.30, 6.0, 7.6), wallMat);
  leftWall.position.set(-2.95, 3.0, 1.70);
  leftWall.receiveShadow = true;
  leftWall.userData.noOutline = true;
  group.add(leftWall);

  // Background Starry Night Window (+0.018 offset from backWall z = -2.10)
  const woodFrameMat = createToonMaterial(0xffffff, {
    map: createWoodDeskTexture('#5c3419'),
    roughness: 0.78,
    outlineThickness: 0.0024,
  });
  const winGroup = new THREE.Group();
  winGroup.position.set(-1.12, 2.38, -2.06);
  group.add(winGroup);

  const winFrame = new THREE.Mesh(new THREE.BoxGeometry(1.12, 1.24, 0.06), woodFrameMat);
  winGroup.add(winFrame);
  const winSky = new THREE.Mesh(
    new THREE.PlaneGeometry(0.96, 1.08),
    createFlatMaterial(0xffffff, { map: createStarryNightSkyTexture() })
  );
  winSky.position.z = 0.048; // +0.018 offset!
  winSky.userData.noOutline = true;
  winGroup.add(winSky);
  const mullionV = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.10, 0.03), woodFrameMat);
  mullionV.position.z = 0.056;
  const mullionH = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.04, 0.03), woodFrameMat);
  mullionH.position.z = 0.056;
  winGroup.add(mullionV, mullionH);

  // Observatory Wall Clock (mounted cleanly at center-back wall)
  const wallClock = createObservatoryWallClock3D();
  wallClock.group.position.set(0.02, 2.52, -2.05);
  group.add(wallClock.group);

  // Framed Star Map Poster on Right Back Wall (+0.018 offset)
  const mapGroup = new THREE.Group();
  mapGroup.position.set(1.18, 2.38, -2.06);
  group.add(mapGroup);
  const mapBacking = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.78, 0.06), woodFrameMat);
  mapGroup.add(mapBacking);
  const mapFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.90, 0.66),
    createToonMaterial(0xffffff, {
      map: createStarMapTexture(),
      roughness: 0.78,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
      outlineThickness: 0.0018,
    })
  );
  mapFace.position.z = 0.048;
  mapFace.userData.noOutline = true;
  mapGroup.add(mapFace);

  // Brass Floor Telescope standing solidly at y = 0.002 on right side
  const telescope = createBrassTelescope3D();
  telescope.position.set(1.38, 0.002, -1.25);
  telescope.rotation.y = -0.35;
  group.add(telescope);

  // =========================================================================
  // SOLID WALNUT CABINET DESK (y: 0.000 -> 0.880, z: -0.53 -> +0.47)
  // =========================================================================
  const deskWoodMat = createToonMaterial(0xffffff, {
    map: createWoodDeskTexture('#7a4b2a'),
    roughness: 0.78,
    outlineThickness: 0.0028,
  });
  const brassMat = createMetallicMaterial(0xd99b38);

  const deskCabinet = new THREE.Mesh(new THREE.BoxGeometry(3.10, 0.82, 0.96), deskWoodMat);
  deskCabinet.position.set(0.0, 0.41, -0.05); // Front +0.43, Back -0.53, fully solid to floor!
  deskCabinet.castShadow = true;
  deskCabinet.receiveShadow = true;
  group.add(deskCabinet);

  const deskTop = new THREE.Mesh(new THREE.BoxGeometry(3.22, 0.06, 1.06), woodFrameMat);
  deskTop.position.set(0.0, 0.85, -0.03); // Top surface === 0.880!
  deskTop.castShadow = true;
  deskTop.receiveShadow = true;
  group.add(deskTop);

  // Solid front decorative drawer panels + brass handles (clean front silhouette!)
  [-0.85, 0.0, 0.85].forEach((dx) => {
    const panel = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.56, 0.03), woodFrameMat);
    panel.position.set(dx, 0.44, 0.445);
    group.add(panel);
    const pull = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.14, 8), brassMat);
    pull.rotation.z = Math.PI / 2;
    pull.position.set(dx, 0.56, 0.47);
    group.add(pull);
  });

  // =========================================================================
  // ARTICULATED PROTAGONIST SEATED CLEANLY BEHIND SOLID DESK (z = -0.84!)
  // =========================================================================
  const protagonist = createArticulatedCharacterRig({
    archetype: 'protagonist',
    shirtHex: '#24949B',
    shirtAccentHex: '#17676D',
    pantsColor: 0x1e3a8a,
  });
  protagonist.root.position.set(-0.46, 0.0, -0.84); // Strictly behind deskBackZ (-0.53) - 0.18!
  protagonist.root.rotation.y = 0.22;
  group.add(protagonist.root);

  // Festive Striped Party Cone Hat Mounted Atop Protagonist's Head!
  const partyHat = createBirthdayPartyHat3D();
  partyHat.position.set(0.02, 0.30, -0.02);
  partyHat.rotation.z = -0.10;
  protagonist.headGroup.add(partyHat);

  // =========================================================================
  // MONOTONIC TABLETOP PROPS (desk 0.880 -> mat 0.888 -> shadow 0.892 -> props 0.894)
  // =========================================================================
  const notebook = createOpenStarNotebook3D();
  notebook.position.set(0.06, 0.882, 0.12);
  notebook.rotation.y = 0.12;
  group.add(notebook);

  // Festive colorful confetti tiles scattered safely on tabletop (y = 0.884)
  const confettiColors = [0xf43f5e, 0xfacc15, 0x38bdf8, 0x34d399];
  [
    [-0.78, 0.26], [-0.62, -0.05], [-0.22, -0.14], [-0.14, 0.04],
    [0.18, -0.18], [0.28, 0.32], [-0.88, 0.06], [-0.36, 0.36],
  ].forEach(([cx, cz], idx) => {
    const cf = new THREE.Mesh(
      new THREE.BoxGeometry(0.042, 0.006, 0.026),
      createToonMaterial(confettiColors[idx % 4], { roughness: 0.72, outline: false })
    );
    cf.position.set(cx, 0.884, cz);
    cf.rotation.y = idx * 0.85;
    cf.userData.noOutline = true;
    group.add(cf);
  });

  const cakeShadow = createSoftContactShadow(0.38, 0.34, 0.45);
  cakeShadow.position.set(-0.46, 0.892, 0.14);
  group.add(cakeShadow);

  const cake = createBirthdayCake3D();
  cake.group.position.set(-0.46, 0.894, 0.14);
  group.add(cake.group);

  const lamp = createBrassObservatoryLamp3D();
  lamp.position.set(-1.18, 0.894, -0.16);
  lamp.rotation.y = 0.48;
  group.add(lamp);

  const globeShadow = createSoftContactShadow(0.28, 0.24, 0.45);
  globeShadow.position.set(0.58, 0.892, 0.10);
  group.add(globeShadow);

  const venusGlobe = createVenusBrassGlobe3D();
  venusGlobe.group.position.set(0.58, 0.894, 0.10);
  group.add(venusGlobe.group);

  // Diegetic Brass Plaque on Desk Stand ("VENUS: 1 HARI > 1 TAHUN") cleanly inside y = 16%-32% with wide right margin!
  const venusSign = createDiegeticBrassSign('VENUS:', '1 HARI > 1 TAHUN', 0.94, 0.36, 1.04, {
    bgTop: '#fefce8', bgBot: '#fde047', border: '#854d0e', text1: '#713f12', text2: '#b91c1c',
  });
  venusSign.position.set(0.42, 0.894, -0.46);
  venusSign.rotation.y = -0.14;
  venusSign.visible = false;
  group.add(venusSign);

  // =========================================================================
  // DETERMINISTIC UPDATE (t in [0, 16.14])
  // =========================================================================
  function update(t, camera, lightsController, whipBlurNode) {
    lightsController.setMood('observatoryWarm');

    // Warm flickering birthday candle glow
    cake.flames.forEach((fl, idx) => {
      const f = 0.88 + Math.sin(t * 14.0 + idx * 1.9) * 0.14;
      fl.scale.set(f, 0.92 + Math.cos(t * 12.0 + idx) * 0.14, f);
    });
    lightsController.practicalLight.intensity = 9.0 + Math.sin(t * 12.5) * 0.75;

    // Wall clock hands crawl subtly while birthday is celebrated!
    wallClock.minPivot.rotation.z = -(t * 0.14);
    wallClock.hourPivot.rotation.z = -(1.4 + t * 0.012);

    // Venus Globe rotates VERY slowly backward (retrograde!)
    venusGlobe.globe.rotation.y = 0.35 - t * 0.16;

    // Protagonist Acting:
    // 0.00 - 3.60s: Cheerful birthday celebration over cake (`happy`)
    // 3.60 - 10.60s: Glances curiously toward wall clock & birthday cake (`curious`)
    // 10.60 - 16.14s: Looks toward Brass Venus Globe with amazed realization (`aha`)!
    const lookVenus = smoothstep(7.2, 8.8, t);
    const expr = t >= 10.6 ? 'aha' : t >= 3.5 ? 'curious' : 'happy';
    protagonist.setExpression(expr);
    protagonist.updatePose(t, {
      seated: true,
      headRotY: lerp(0.06, -0.34, lookVenus),
      headRotX: lerp(0.08, 0.02, lookVenus),
      bodyTiltX: lerp(0.04, 0.02, lookVenus),
      // Right arm waves happily beside cake, then rests comfortably on desk
      rightArmX: lerp(-0.78, -0.46, lookVenus),
      rightArmZ: lerp(-0.46, -0.26, lookVenus),
      rightElbowX: lerp(-1.26, -0.78, lookVenus),
      // Left arm celebrates happily above desk, then gestures openly toward Brass Venus Globe!
      leftArmX: lerp(-0.82, -0.92, lookVenus),
      leftArmY: lerp(0.14, -0.42, lookVenus),
      leftArmZ: lerp(0.48, 0.34, lookVenus),
      leftElbowX: lerp(-1.22, -0.54, lookVenus),
    });

    // Brass Plaque pops cleanly at t = 7.4s+ when focusing on Venus Globe!
    if (t >= 7.4) {
      venusSign.visible = true;
      const pop = smoothstep(7.4, 7.85, t);
      venusSign.scale.setScalar(Math.max(0.001, pop));
    } else {
      venusSign.visible = false;
    }

    // Horizontal whip-pan exit blur at 15.92 - 16.14s
    const whipPeak = t >= 15.92 ? smoothstep(15.92, 16.14, t) : 0;
    if (whipBlurNode) {
      whipBlurNode.setAttribute('stdDeviation', `${(whipPeak * 26).toFixed(1)} 0`);
    }

    // Sealed 3/4 Camera: Warm Birthday Shot -> Truck Right & Push toward Brass Venus Globe with clean margins!
    const pushCake = smoothstep(0.0, 6.8, t);
    const toVenus = smoothstep(7.2, 10.2, t);
    const camX = lerp(lerp(1.42, 1.18, pushCake), 1.44, toVenus) + whipPeak * 2.2;
    const camY = lerp(lerp(2.02, 1.90, pushCake), 1.94, toVenus);
    const camZ = lerp(lerp(4.42, 4.02, pushCake), 3.98, toVenus);
    camera.position.set(camX, camY, camZ);
    camera.lookAt(
      lerp(lerp(-0.18, -0.22, pushCake), 0.22, toVenus) + whipPeak * 0.8,
      lerp(lerp(1.36, 1.38, pushCake), 1.38, toVenus),
      lerp(-0.18, -0.10, toVenus)
    );
  }

  return { group, update };
}
