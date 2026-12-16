import * as THREE from 'three';
import { createToonMaterial, createFlatMaterial } from '../toonMaterials.js';
import { createArticulatedCharacterRig } from '../cabai/cabaiRig.js';
import {
  createAsphaltRoadTexture,
  createPavingSidewalkTexture,
  createCurbStripeTexture,
  createCobblestone1910Texture,
} from './banTextures.js';
import {
  createModernCar,
  createModernMotorbike,
  createVintage1910Car,
  createCompoundTree,
  createIndonesianRuko,
  createVintageBuilding,
  createStreetLamp,
  createCloudCluster,
  createPottedShrub,
  createDiegeticWoodSignpost,
} from './banProps.js';

function clamp01(x) {
  return Math.max(0, Math.min(1, x));
}
function smoothstep(a, b, x) {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
}
function lerp(a, b, t) {
  return a + (b - a) * t;
}
function wrapRange(v, minV, maxV) {
  const span = maxV - minV;
  return ((((v - minV) % span) + span) % span) + minV;
}

/**
 * ACT 1 (00:00 - 19.40s):
 * - Shot 1A (00:00 - 10.65s): Bustling 3-Layer Indonesian Street Diorama (3/4 View)
 *     Protagonist pointing at Red Car, Blue Motorbike, White Car & Bright Yellow Car — all on BLACK tires!
 *     Low 3/4 dolly-in at 07.60s-10.65s focusing on the uniform spinning black tires.
 * - Shot 1B (10.65 - 14.25s): Mud Puddle Splash + Diegetic Wood Sign "BIAR GAK KOTOR?" slammed with 3D Red "X"!
 * - Whip-Pan Transition (14.15 - 14.55s)
 * - Shot 1C (14.40 - 19.40s): Time-Shift 1910 Sepia Cobblestone Street Diorama
 *     Antique brass-era touring car cruising proudly on 4 PURE WHITE RUBBER TIRES beside wooden "1910" sign & gas lamp!
 */
export function createBanAct1Scene() {
  const group = new THREE.Group();
  group.name = 'ban_act1_road_and_1910';

  // =========================================================================
  // SUB-SET A: MODERN INDONESIAN STREET DIORAMA (00:00 - 14.35s)
  // =========================================================================
  const modernGroup = new THREE.Group();
  group.add(modernGroup);

  // Textured Asphalt Road Plane
  const asphaltTex = createAsphaltRoadTexture();
  const roadMat = createToonMaterial(0xffffff, { map: asphaltTex, outlineThickness: 0.0001 });
  const roadMesh = new THREE.Mesh(new THREE.BoxGeometry(24, 0.24, 5.2), roadMat);
  roadMesh.position.set(0, -0.12, 0.15);
  roadMesh.receiveShadow = true;
  roadMesh.userData.noOutline = true;
  modernGroup.add(roadMesh);

  // Foreground Sidewalk (paving tiles + yellow-black Indonesian painted curb!)
  const pavingTex = createPavingSidewalkTexture();
  const sidewalkMat = createToonMaterial(0xffffff, { map: pavingTex, outlineThickness: 0.002 });
  const curbMat = createToonMaterial(0xffffff, { map: createCurbStripeTexture(), outlineThickness: 0.0024 });

  const fgWalk = new THREE.Mesh(new THREE.BoxGeometry(24, 0.22, 2.8), sidewalkMat);
  fgWalk.position.set(0, 0.01, 4.15);
  fgWalk.receiveShadow = true;
  modernGroup.add(fgWalk);

  const fgCurb = new THREE.Mesh(new THREE.BoxGeometry(24, 0.24, 0.24), curbMat);
  fgCurb.position.set(0, 0.02, 2.74);
  fgCurb.castShadow = true;
  fgCurb.receiveShadow = true;
  modernGroup.add(fgCurb);

  // Background Sidewalk & Curb
  const bgWalk = new THREE.Mesh(new THREE.BoxGeometry(24, 0.22, 3.0), sidewalkMat);
  bgWalk.position.set(0, 0.01, -3.95);
  bgWalk.receiveShadow = true;
  modernGroup.add(bgWalk);

  const bgCurb = new THREE.Mesh(new THREE.BoxGeometry(24, 0.24, 0.24), curbMat);
  bgCurb.position.set(0, 0.02, -2.44);
  bgCurb.receiveShadow = true;
  modernGroup.add(bgCurb);

  // Background Architecture: Pastel Indonesian Ruko Row
  const rukos = [
    createIndonesianRuko('#f7e4c6', '#e05347', 'TOKO ROTI', 2.5, 3.3),
    createIndonesianRuko('#d4ecf7', '#2b7bb9', 'WARUNG KOPI', 2.6, 3.6),
    createIndonesianRuko('#fae8c8', '#e69f24', 'BENGKEL BAN', 2.6, 3.4),
    createIndonesianRuko('#dcefd8', '#3c9658', 'APOTEK', 2.5, 3.5),
    createIndonesianRuko('#f6d9e0', '#c94c72', 'MINIMART', 2.5, 3.2),
  ];
  rukos.forEach((r, idx) => {
    r.position.set(-5.6 + idx * 2.8, 0.12, -5.05);
    modernGroup.add(r);
  });

  // Distant green rolling hills & sky backdrop depth
  const hillMat = createToonMaterial(0x7ac478, { outlineThickness: 0.002 });
  [
    [-5.5, -10.5, 4.8, 2.2],
    [1.8, -11.5, 6.2, 2.8],
    [7.8, -10.2, 4.4, 2.1],
  ].forEach(([x, z, rx, ry]) => {
    const h = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), hillMat);
    h.scale.set(rx, ry, 2.4);
    h.position.set(x, -0.4, z);
    h.userData.noOutline = true;
    modernGroup.add(h);
  });

  // Trees & streetlamps along background sidewalk
  [-4.4, -0.3, 3.9].forEach((tx, idx) => {
    const tr = createCompoundTree(0.92 + (idx % 2) * 0.14, false);
    tr.position.set(tx, 0.12, -3.25);
    modernGroup.add(tr);
  });
  [-2.6, 1.9, 6.0].forEach((lx) => {
    const lamp = createStreetLamp('modern');
    lamp.position.set(lx, 0.12, -2.75);
    lamp.rotation.y = Math.PI / 2;
    modernGroup.add(lamp);
  });

  // Multi-puff 3D clouds drifting in bright sky (framed inside upper hero sky!)
  const clouds = [
    createCloudCluster(0.95),
    createCloudCluster(0.78),
    createCloudCluster(0.88),
  ];
  clouds[0].position.set(-2.6, 4.45, -7.8);
  clouds[1].position.set(1.2, 4.95, -8.5);
  clouds[2].position.set(4.0, 4.35, -7.5);
  clouds.forEach((c) => modernGroup.add(c));

  // Foreground Framing Clutter: Potted shrubs & sidewalk pebbles
  const potLeft = createPottedShrub(0.92);
  potLeft.position.set(-2.35, 0.12, 3.05);
  modernGroup.add(potLeft);

  const potRight = createPottedShrub(0.88);
  potRight.position.set(2.35, 0.12, 3.05);
  modernGroup.add(potRight);

  const pebbleMat = createToonMaterial(0x888d94, { outlineThickness: 0.0018 });
  [
    [-0.95, 0.15, 2.95, 0.06],
    [-0.78, 0.14, 3.08, 0.04],
    [1.18, 0.15, 2.92, 0.05],
    [1.42, 0.14, 3.12, 0.06],
  ].forEach(([x, y, z, r]) => {
    const p = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), pebbleMat);
    p.position.set(x, y, z);
    p.scale.set(1.3, 0.65, 1.0);
    modernGroup.add(p);
  });

  // Articulated Protagonist standing prominently on background-left sidewalk facing 3/4 toward traffic & camera!
  // Placing at z = -2.42 keeps his full articulated torso, curious face & raised pointing arm crystal clear in y = 26%-52%!
  const protagonist = createArticulatedCharacterRig({
    archetype: 'protagonist',
    shirtHex: '#24949B',
    shirtAccentHex: '#17676D',
    pantsColor: 0x2c3b4d,
  });
  protagonist.root.position.set(-1.38, 0.12, -2.55);
  protagonist.root.rotation.y = 0.42; // 3/4 angled toward the road & camera!
  protagonist.root.scale.setScalar(1.06);
  modernGroup.add(protagonist.root);

  // 4 HERO COLORFUL COMPOUND VEHICLES — ALL WITH BLACK TREADED TIRES!
  const redCar = createModernCar(0xe63946, { plate: 'B 1945 RI', scale: 0.96, withMudFront: true });
  const blueMotor = createModernMotorbike(0x2563eb, 1.04);
  const whiteCar = createModernCar(0xf8fafc, { plate: 'D 2026 ID', scale: 0.94 });
  const yellowCar = createModernCar(0xfacc15, { plate: 'L 8899 OK', scale: 0.96 });

  modernGroup.add(redCar.root);
  modernGroup.add(blueMotor.root);
  modernGroup.add(whiteCar.root);
  modernGroup.add(yellowCar.root);

  // =========================================================================
  // SHOT 1B PROPS: 3D MUD PUDDLE + SPLASH DROPLETS + "BIAR GAK KOTOR?" SIGN
  // =========================================================================
  const mudPuddleGroup = new THREE.Group();
  mudPuddleGroup.position.set(0.52, 0.015, 1.38);
  const puddleMat = createToonMaterial(0x6e4726, { outlineThickness: 0.0024 });
  const puddleRimMat = createToonMaterial(0x52341a, { outlineThickness: 0.002 });

  const puddleMain = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.78, 0.035, 18), puddleMat);
  puddleMain.scale.set(1.38, 1, 0.82);
  mudPuddleGroup.add(puddleMain);
  const puddleLobe = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.46, 0.035, 14), puddleRimMat);
  puddleLobe.position.set(-0.56, -0.002, 0.16);
  mudPuddleGroup.add(puddleLobe);

  // Dynamic 3D brown mud splash droplets arcing up from wheel contact
  const splashDrops = [];
  const splashSpecs = [
    { vx: -0.68, vy: 1.65, vz: 0.35, r: 0.074 },
    { vx: -0.32, vy: 2.02, vz: 0.22, r: 0.064 },
    { vx: -0.98, vy: 1.32, vz: 0.48, r: 0.058 },
    { vx: 0.42, vy: 1.56, vz: 0.42, r: 0.066 },
    { vx: -0.14, vy: 1.78, vz: 0.55, r: 0.054 },
    { vx: -0.82, vy: 1.05, vz: 0.28, r: 0.052 },
    { vx: 0.22, vy: 1.28, vz: 0.28, r: 0.056 },
    { vx: -0.48, vy: 1.42, vz: 0.16, r: 0.068 },
  ];
  splashSpecs.forEach((sp) => {
    const drop = new THREE.Mesh(new THREE.SphereGeometry(sp.r, 8, 8), puddleMat);
    drop.visible = false;
    mudPuddleGroup.add(drop);
    splashDrops.push({ mesh: drop, ...sp });
  });
  modernGroup.add(mudPuddleGroup);

  // Physical Diegetic Wooden Signpost: "BIAR GAK KOTOR?" + slammable 3D Red Cross ("X")!
  // Sized & positioned cleanly inside y = 18% - 42% (zero edge clip, zero subtitle overlap!)
  const mythSign = createDiegeticWoodSignpost('BIAR GAK', 'KOTOR?', {
    width: 1.24,
    height: 0.66,
    postHeight: 1.12,
    withRedCross: true,
    vintage: false,
  });
  mythSign.root.position.set(0.18, 0.10, -0.55);
  mythSign.root.rotation.y = 0.24;
  mythSign.root.visible = false;
  modernGroup.add(mythSign.root);

  // =========================================================================
  // SUB-SET B: 1910 SEPIA COBBLESTONE STREET DIORAMA (14.35s - 19.40s)
  // =========================================================================
  const vintageGroup = new THREE.Group();
  vintageGroup.visible = false;
  group.add(vintageGroup);

  // Cobblestone road
  const cobbleTex = createCobblestone1910Texture();
  const cobbleMat = createToonMaterial(0xffffff, { map: cobbleTex, outlineThickness: 0.0001 });
  const cobbleRoad = new THREE.Mesh(new THREE.BoxGeometry(24, 0.24, 5.8), cobbleMat);
  cobbleRoad.position.set(0, -0.12, 0.25);
  cobbleRoad.receiveShadow = true;
  cobbleRoad.userData.noOutline = true;
  vintageGroup.add(cobbleRoad);

  // Aged stone curbs & sidewalks
  const oldStoneMat = createToonMaterial(0xb09d84, { outlineThickness: 0.0024 });
  const fgStoneWalk = new THREE.Mesh(new THREE.BoxGeometry(24, 0.22, 2.8), oldStoneMat);
  fgStoneWalk.position.set(0, 0.01, 4.4);
  fgStoneWalk.receiveShadow = true;
  vintageGroup.add(fgStoneWalk);

  const bgStoneWalk = new THREE.Mesh(new THREE.BoxGeometry(24, 0.22, 3.2), oldStoneMat);
  bgStoneWalk.position.set(0, 0.01, -4.1);
  bgStoneWalk.receiveShadow = true;
  vintageGroup.add(bgStoneWalk);

  // Vintage 1910 Brick Shopfronts
  const vBuildings = [
    createVintageBuilding('#9e684e', 2.8, 3.6),
    createVintageBuilding('#b5875f', 2.7, 3.9),
    createVintageBuilding('#8c5942', 2.8, 3.5),
    createVintageBuilding('#a87954', 2.7, 3.7),
  ];
  vBuildings.forEach((b, idx) => {
    b.position.set(-4.6 + idx * 3.05, 0.12, -5.15);
    vintageGroup.add(b);
  });

  // Autumn/Sepia vintage trees & wrought-iron gas streetlamps
  [-3.2, 2.8].forEach((tx) => {
    const tr = createCompoundTree(0.96, true);
    tr.position.set(tx, 0.12, -3.25);
    vintageGroup.add(tr);
  });
  [-1.55, 2.25].forEach((lx) => {
    const gasLamp = createStreetLamp('gas1910');
    gasLamp.position.set(lx, 0.12, -2.55);
    vintageGroup.add(gasLamp);
  });

  // Foreground vintage wrought-iron bollards (layer 1 framing depth)
  const ironMat = createToonMaterial(0x2d2824, { outlineThickness: 0.0026 });
  [-1.85, 1.95].forEach((bx) => {
    const bollard = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.68, 10), ironMat);
    bollard.position.set(bx, 0.44, 3.15);
    bollard.castShadow = true;
    vintageGroup.add(bollard);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.10, 10, 8), ironMat);
    ball.position.set(bx, 0.80, 3.15);
    vintageGroup.add(ball);
  });

  // Sepia warm clouds & angled golden sunbeam shafts
  const vCloud1 = createCloudCluster(1.0, 0xf7e6c4);
  vCloud1.position.set(-2.4, 5.2, -9.0);
  vintageGroup.add(vCloud1);
  const vCloud2 = createCloudCluster(0.88, 0xf2dbb2);
  vCloud2.position.set(2.8, 5.5, -9.8);
  vintageGroup.add(vCloud2);

  const sunbeamMat = new THREE.MeshBasicMaterial({
    color: 0xffe4a3,
    transparent: true,
    opacity: 0.12,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  [-1.2, 1.4].forEach((sx) => {
    const beam = new THREE.Mesh(new THREE.ConeGeometry(1.15, 7.2, 16, 1, true), sunbeamMat);
    beam.position.set(sx, 3.2, -1.8);
    beam.rotation.z = -0.32;
    beam.userData.noOutline = true;
    vintageGroup.add(beam);
  });

  // Diegetic Wooden Vintage Street Signpost: "1910" (centered high above windshield -> 0% clip, 0% overlap!)
  const sign1910 = createDiegeticWoodSignpost('1910', '', {
    width: 1.16,
    height: 0.58,
    postHeight: 1.92,
    vintage: true,
  });
  sign1910.root.position.set(-0.28, 0.12, -1.85);
  sign1910.root.rotation.y = 0.24;
  vintageGroup.add(sign1910.root);

  // HERO 1910 VINTAGE CAR WITH 4 PURE WHITE RUBBER TIRES!
  const vintageCar = createVintage1910Car(1.04);
  vintageCar.root.position.set(0.05, 0.0, 0.45);
  vintageGroup.add(vintageCar.root);

  // =========================================================================
  // DETERMINISTIC UPDATE (t in [0, 19.40])
  // =========================================================================
  function update(t, camera, lightsController, whipBlurNode) {
    // Horizontal whip-pan blur right around 14.15s - 14.55s
    const whipPeak = t >= 14.12 && t <= 14.58
      ? Math.sin(clamp01((t - 14.12) / 0.46) * Math.PI)
      : 0;
    if (whipBlurNode) {
      whipBlurNode.setAttribute('stdDeviation', `${(whipPeak * 28).toFixed(1)} 0`);
    }

    const is1910 = t >= 14.35;
    modernGroup.visible = !is1910;
    vintageGroup.visible = is1910;

    if (!is1910) {
      lightsController.setMood('streetBright');

      // Gentle cloud drift
      clouds[0].position.x = -3.4 + t * 0.06;
      clouds[1].position.x = 1.6 + t * 0.04;
      clouds[2].position.x = 5.2 + t * 0.05;

      // Protagonist articulated pointing animation (no stiff A-pose!)
      protagonist.setExpression(t < 7.5 ? 'curious' : t < 10.65 ? 'aha' : 'skeptical');
      const wave = Math.sin(t * 4.2) * 0.08;
      protagonist.updatePose(t, {
        seated: false,
        headRotY: -0.35 + Math.sin(t * 1.4) * 0.10,
        headRotX: -0.05,
        bodyTiltX: 0.06,
        leftArmX: -0.32,
        leftArmZ: 0.28,
        leftElbowX: -0.58,
        rightArmX: -1.18 + wave, // Raised pointing arm toward the colorful cars!
        rightArmZ: -0.34,
        rightElbowX: -0.45,
      });

      if (t < 10.65) {
        // -----------------------------------------------------------------
        // SHOT 1A (00:00 - 10.65s): STATIC ROAD + 4 VEHICLES GENUINELY DRIVING!
        // -----------------------------------------------------------------
        mythSign.root.visible = false;
        mudPuddleGroup.visible = false;
        redCar.setMudVisible(false);
        protagonist.root.visible = true;

        // Road texture stays 100% STATIONARY — ONLY vehicles move!
        asphaltTex.offset.x = 0;

        // Near lane (+X direction, left -> right) & Far lane (-X direction, right -> left)
        // Tighter 7.6m staggered loop guarantees 2-4 colorful vehicles are ALWAYS cruising across the static road!
        const redSpeed = 0.86; // m/s along +X
        const redTravel = t * redSpeed;
        const redX = t < 6.8
          ? wrapRange(0.25 + redTravel, -3.7, 3.9)
          : lerp(-1.25, 0.95, clamp01((t - 6.8) / 3.85));
        const redSpin = t < 6.8 ? redTravel / 0.26 : (6.8 * redSpeed + (redX + 1.25)) / 0.26;

        redCar.root.position.set(redX, 0, 1.35);
        redCar.root.rotation.y = 0;
        redCar.chassis.position.y = Math.sin(t * 16) * 0.010;
        redCar.setSpin(redSpin);

        // Blue Motorbike (near lane +X, staggered behind/ahead of red car -> continuous near-lane flow!)
        const motorSpeed = 0.96;
        const motorTravel = t * motorSpeed;
        const motorX = wrapRange(-1.15 + motorTravel, -3.7, 3.9);
        blueMotor.root.position.set(motorX, 0, 0.72);
        blueMotor.root.rotation.y = 0;
        blueMotor.frame.position.y = Math.sin(t * 18 + 1) * 0.010;
        blueMotor.setSpin(motorTravel / 0.22);

        // White Car (far lane -X, staggered 3.8m from Yellow Car -> continuous far-lane flow!)
        const whiteSpeed = 0.80;
        const whiteTravel = t * whiteSpeed;
        const whiteX = wrapRange(-0.45 - whiteTravel, -3.9, 3.7);
        whiteCar.root.position.set(whiteX, 0, -0.82);
        whiteCar.root.rotation.y = Math.PI;
        whiteCar.chassis.position.y = Math.sin(t * 15 + 2) * 0.010;
        whiteCar.setSpin(whiteTravel / 0.26);

        // Bright Yellow Car (far lane -X, steady right -> left cruise!)
        const yellowSpeed = 0.80;
        const yellowTravel = t * yellowSpeed;
        const yellowX = wrapRange(1.55 - yellowTravel, -3.9, 3.7);
        yellowCar.root.position.set(yellowX, 0, -0.82);
        yellowCar.root.rotation.y = Math.PI;
        yellowCar.chassis.position.y = Math.sin(t * 17 + 0.8) * 0.010;
        yellowCar.setSpin(yellowTravel / 0.26);

        // Sealed 3/4 Camera:
        // 0.00s - 7.50s: Wide-3/4 Indonesian street watching vehicles genuinely drive across fixed asphalt!
        // 7.50s - 10.65s: Low 3/4 dolly tracking the Red Car's spinning BLACK tires rolling over static road!
        const dolly = smoothstep(7.40, 9.40, t);
        const gentlePan = smoothstep(0.0, 7.40, t);
        const trackX = redX * 0.75;
        const camX = lerp(2.58 - gentlePan * 0.35, 1.80 + trackX, dolly);
        const camY = lerp(2.38 - gentlePan * 0.14, 1.02, dolly);
        const camZ = lerp(7.85 - gentlePan * 0.35, 4.88, dolly);
        camera.position.set(camX, camY, camZ);
        camera.lookAt(
          lerp(-0.10, trackX + 0.05, dolly),
          lerp(0.95, 0.30, dolly),
          lerp(0.18, 0.72, dolly)
        );
      } else {
        // -----------------------------------------------------------------
        // SHOT 1B (10.65 - 14.35s): MUD PUDDLE SPLASH + "BIAR GAK KOTOR?" X SLAM!
        // -----------------------------------------------------------------
        const lt = t - 10.65; // 0 .. 3.70s
        asphaltTex.offset.x = 0;
        mudPuddleGroup.visible = true;
        mythSign.root.visible = true;
        protagonist.root.visible = false;

        blueMotor.root.position.set(-2.55, 0, -0.75);
        whiteCar.root.position.set(-2.25, 0, -1.15);
        yellowCar.root.position.set(2.55, 0, -1.05);

        // Red car drives genuinely forward into the stationary mud puddle -> splashes!
        const rollIn = smoothstep(0.0, 1.05, lt);
        const curX = lerp(-1.18, -0.10, rollIn);
        redCar.root.position.set(curX, 0, 1.15);
        redCar.root.rotation.y = 0;
        redCar.setSpin((curX + 1.18) / 0.26);
        redCar.chassis.position.y = Math.sin(lt * 20) * 0.01 * (1 - rollIn);

        // Mud droplets burst up once front wheel hits puddle (lt >= 0.55s)
        const splashT = lt - 0.55;
        redCar.setMudVisible(splashT > 0.10);
        splashDrops.forEach((d) => {
          if (splashT <= 0 || splashT > 1.50) {
            d.mesh.visible = false;
          } else {
            d.mesh.visible = true;
            const st = Math.min(splashT, 0.92);
            d.mesh.position.set(
              d.vx * st,
              Math.max(0.04, d.vy * st - 1.85 * st * st),
              d.vz * st
            );
            const sc = splashT > 0.95 ? clamp01(1 - (splashT - 0.95) / 0.50) : 1.0;
            d.mesh.scale.setScalar(sc);
          }
        });

        // Diegetic wooden sign "BIAR GAK KOTOR?" pops up cleanly at lt = 0.20s
        const popT = smoothstep(0.18, 0.58, lt);
        mythSign.root.scale.setScalar(Math.max(0.001, popT));

        // 3D Red Cross ("X") slams onto the wooden sign at t = 13.25s (lt = 2.60s)!
        const slamT = lt - 2.60;
        if (slamT > 0) {
          mythSign.crossGroup.visible = true;
          const sProg = smoothstep(0, 0.16, slamT);
          mythSign.crossGroup.scale.setScalar(lerp(2.0, 1.0, sProg));
          mythSign.crossGroup.position.z = lerp(0.50, 0.11, sProg);
          const shake = Math.exp(-slamT * 12) * Math.sin(slamT * 52) * 0.08;
          mythSign.boardGroup.rotation.z = shake;
        } else {
          mythSign.crossGroup.visible = false;
          mythSign.boardGroup.rotation.z = 0;
        }

        const whipShift = smoothstep(14.12, 14.35, t) * 2.8;

        // Balanced 3/4 framing: wooden sign cleanly in y = 18%-36%, Red Car wheel + mud splash in y = 40%-60%,
        // sterile puddle/asphalt below in y = 64%-76% for subtitles!
        camera.position.set(1.62 + whipShift, 1.56, 4.92);
        camera.lookAt(0.14 + whipShift * 0.5, 0.44, 0.35);
      }
    } else {
      // =====================================================================
      // SHOT 1C (14.35s - 19.40s): TIME-SHIFT 1910 STATIC COBBLESTONE + DRIVING CAR!
      // =====================================================================
      lightsController.setMood('vintage1910');
      const vt = t - 14.35; // 0 .. 5.05s

      const whipIn = (1 - smoothstep(14.35, 14.62, t)) * -2.6;

      // Cobblestone road stays 100% STATIONARY — ONLY the 1910 vintage car drives across it!
      cobbleTex.offset.x = 0;
      const vStartX = -1.25;
      const vEndX = 0.95;
      const vCarX = lerp(vStartX, vEndX, clamp01(vt / 5.05));
      vintageCar.root.position.set(vCarX, 0, 0.52);
      vintageCar.chassis.position.y = Math.sin(vt * 14) * 0.014;
      vintageCar.setSpin((vCarX - vStartX) / 0.33); // Exact zero-slip physical wheel rotation!

      vCloud1.position.x = -2.4 + vt * 0.05;
      vCloud2.position.x = 2.8 + vt * 0.04;

      // Smooth 3/4 camera tracking the vintage car rolling over the stationary cobblestones
      // while keeping the stationary wooden "1910" sign clearly visible!
      const arc = smoothstep(0.15, 4.90, vt);
      const camX = lerp(1.55, 2.15, arc) + whipIn;
      const camY = lerp(1.66, 1.38, arc);
      const camZ = lerp(5.75, 5.18, arc);
      camera.position.set(camX, camY, camZ);
      camera.lookAt(
        lerp(-0.48, 0.42, arc) + whipIn * 0.4,
        lerp(0.68, 0.58, arc),
        lerp(0.18, 0.34, arc)
      );
    }
  }

  return { group, update };
}
