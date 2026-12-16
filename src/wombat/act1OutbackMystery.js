import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { createToonMaterial, createFlatMaterial } from '../toonMaterials.js';
import { createCharacterRig } from '../characterRig.js';
import { createWombatRig } from './wombatRig.js';
import {
  createWombatCubeMesh,
  createAustraliaBadgeTexture,
  createCubeCounterController,
  createSparkleStarTexture,
  createBadgePlane,
} from './wombatDecals.js';

function easeOutBack(x) {
  const t = Math.max(0, Math.min(1, x));
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

function easeInOutCubic(x) {
  const t = Math.max(0, Math.min(1, x));
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/**
 * BABAK 1 (0.00s - 18.60s) — "Pembuka: Misteri Balok Dadu dari Australia"
 *
 * Shot 1A (0.00 - 8.50s): Frame 0 bright Australian outback diorama! Terracotta ground,
 *   sage hills, eucalyptus shrubs, flat sandstone boulder in center with ONE super-clean
 *   matte toy-dice cube + twinkling golden stars. Slow push-in. At 5.60s ("wombat"),
 *   adorable 3D toon Wombat trots out cheerfully (happy ^_^) + AUSTRALIA badge pops!
 * Shot 1B (8.50 - 15.65s): Day transitions smoothly to cozy starry night + crescent moon!
 *   Wombat waddles playfully while 24 miniature matte brown cubes pop-pop-pop! into a
 *   flush toy-block tower on the flat boulder + animated counter climbs 1 -> 100 KUBUS!
 * Shot 1C (15.65 - 18.60s): Hero floating spinning cube close-up + Scientist capsule rig
 *   (white lab coat, glasses, curious expression + 3D golden '?'), ending in fast whip-pan!
 */
export function createWombatAct1Scene() {
  const group = new THREE.Group();
  group.name = 'wombat_act1_outback';

  // =========================================================================
  // 1. AUSTRALIAN OUTBACK MINIATURE DIORAMA (Shots 1A & 1B)
  // =========================================================================
  const outbackGroup = new THREE.Group();
  group.add(outbackGroup);

  // Warm terracotta outback floor (top strictly at y = 0.00)
  const groundMat = createToonMaterial(0xd98757, { outline: false });
  const ground = new THREE.Mesh(new THREE.CylinderGeometry(8.5, 8.8, 0.4, 36), groundMat);
  ground.position.set(0, -0.2, 0);
  ground.receiveShadow = true;
  outbackGroup.add(ground);

  // Subtle dusty ochre oval patch around central boulder
  const patchMat = createToonMaterial(0xe3a06f, { outline: false });
  const patch = new THREE.Mesh(new THREE.CylinderGeometry(2.15, 2.25, 0.02, 28), patchMat);
  patch.position.set(0, 0.004, 0.15);
  patch.receiveShadow = true;
  outbackGroup.add(patch);

  // Rolling sage-green & warm ochre outback hills in background
  const hillGreenMat = createToonMaterial(0x7ca25a, { outlineThickness: 0.0024 });
  const hillOchreMat = createToonMaterial(0xc97447, { outlineThickness: 0.0024 });
  [
    { x: -2.4, y: -0.3, z: -4.2, sx: 2.8, sy: 1.45, sz: 1.6, mat: hillGreenMat },
    { x: 2.3, y: -0.2, z: -4.6, sx: 3.1, sy: 1.65, sz: 1.7, mat: hillOchreMat },
    { x: 0.0, y: -0.45, z: -5.4, sx: 4.0, sy: 1.5, sz: 1.5, mat: hillGreenMat },
  ].forEach((h) => {
    const hill = new THREE.Mesh(new THREE.SphereGeometry(1.0, 22, 16), h.mat);
    hill.position.set(h.x, h.y, h.z);
    hill.scale.set(h.sx, h.sy, h.sz);
    hill.receiveShadow = true;
    outbackGroup.add(hill);
  });

  // Stylized Australian Eucalyptus Bushes & Tufted Grass
  const bushMat = createToonMaterial(0x5d8b47, { outlineThickness: 0.0026 });
  const trunkMat = createToonMaterial(0x8e6b4f, { outlineThickness: 0.0024 });
  function addBush(x, z, s = 1.0) {
    const b = new THREE.Group();
    b.position.set(x, 0, z);
    b.scale.setScalar(s);
    [
      [0, 0.24, 0, 0.28],
      [-0.20, 0.18, 0.05, 0.21],
      [0.21, 0.19, -0.04, 0.22],
      [0.04, 0.36, -0.05, 0.20],
    ].forEach(([px, py, pz, r]) => {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 12), bushMat);
      puff.position.set(px, py, pz);
      puff.castShadow = true;
      b.add(puff);
    });
    outbackGroup.add(b);
  }
  addBush(-1.75, -1.55, 1.15);
  addBush(1.72, -1.65, 1.25);
  addBush(-1.95, 0.65, 0.72);
  addBush(1.88, 0.55, 0.78);

  // Stylized Mini Eucalyptus Tree on far right background
  const tree = new THREE.Group();
  tree.position.set(1.65, 0, -2.55);
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.13, 1.45, 10), trunkMat);
  trunk.position.y = 0.72;
  trunk.rotation.z = -0.08;
  tree.add(trunk);
  [
    [0.08, 1.52, 0, 0.52],
    [-0.28, 1.34, 0.12, 0.38],
    [0.36, 1.38, -0.08, 0.36],
  ].forEach(([cx, cy, cz, r]) => {
    const canopy = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), bushMat);
    canopy.position.set(cx, cy, cz);
    canopy.scale.set(1.15, 0.85, 1.0);
    tree.add(canopy);
  });
  outbackGroup.add(tree);

  // Cute Fluffy Daytime Clouds (positioned cleanly clear of top-left "TheGreat" watermark!)
  const cloudMat = createToonMaterial(0xfffdf8, { outlineThickness: 0.0020, transparent: true, opacity: 1.0 });
  const cloudsGroup = new THREE.Group();
  [
    { x: -0.35, y: 2.92, z: -4.2, s: 0.82 },
    { x: 1.18, y: 2.68, z: -4.4, s: 0.74 },
  ].forEach((cl) => {
    const cg = new THREE.Group();
    cg.position.set(cl.x, cl.y, cl.z);
    cg.scale.setScalar(cl.s);
    [
      [0, 0, 0, 0.34],
      [-0.30, -0.06, 0, 0.25],
      [0.32, -0.05, 0, 0.26],
    ].forEach(([px, py, pz, r]) => {
      const p = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 12), cloudMat);
      p.position.set(px, py, pz);
      cg.add(p);
    });
    cloudsGroup.add(cg);
  });
  outbackGroup.add(cloudsGroup);

  // Nighttime Crescent Moon + Twinkling Stars (rise smoothly in Shot 1B!)
  const nightSkyGroup = new THREE.Group();
  nightSkyGroup.visible = false;
  outbackGroup.add(nightSkyGroup);

  // Stylized plump 3D Crescent Moon built cleanly from closed non-self-intersecting crescent Shape!
  const moonShape = new THREE.Shape();
  moonShape.absarc(0, 0, 0.36, 0.55, Math.PI * 2 - 0.55, false);
  moonShape.absarc(0.16, 0.0, 0.28, Math.PI * 2 - 0.75, 0.75, true);
  moonShape.closePath();
  const moonGeo = new THREE.ExtrudeGeometry(moonShape, {
    depth: 0.09,
    bevelEnabled: true,
    bevelSize: 0.015,
    bevelThickness: 0.015,
    bevelSegments: 2,
  });
  moonGeo.center();
  const moonMat = createToonMaterial(0xffe97d, { outlineThickness: 0.0026 });
  const moonMesh = new THREE.Mesh(moonGeo, moonMat);
  moonMesh.position.set(1.18, 3.25, -3.5);
  moonMesh.rotation.z = 0.28;
  nightSkyGroup.add(moonMesh);

  // Twinkling background stars
  const starTex = createSparkleStarTexture('#FFF4A8');
  const nightStars = [];
  const starCoords = [
    [-1.4, 3.25, -3.6, 0.18],
    [-0.65, 3.55, -3.8, 0.14],
    [0.25, 3.40, -3.7, 0.16],
    [-1.15, 2.55, -3.5, 0.13],
    [0.52, 2.65, -3.6, 0.12],
    [1.62, 2.42, -3.5, 0.15],
    [-0.18, 2.88, -3.6, 0.13],
  ];
  starCoords.forEach(([sx, sy, sz, ss], idx) => {
    const sm = createBadgePlane(starTex, ss, ss);
    sm.position.set(sx, sy, sz);
    nightSkyGroup.add(sm);
    nightStars.push({ mesh: sm, phase: idx * 1.3, baseS: ss });
  });

  // =========================================================================
  // 2. CENTRAL FLAT-TOPPED AUSTRALIAN SANDSTONE BOULDER (Top surface = y = 0.68!)
  // =========================================================================
  const ROCK_TOP_Y = 0.68;
  const rockMat = createToonMaterial(0xb7997f, { outlineThickness: 0.0034 });
  const rockDarkMat = createToonMaterial(0x9b7f67, { outlineThickness: 0.0028 });

  // Main wide flat-topped boulder (height 0.68 -> sits cleanly on y=0.00 with flat top at y=0.68!)
  const rockMain = new THREE.Mesh(new RoundedBoxGeometry(1.78, ROCK_TOP_Y, 1.36, 4, 0.14), rockMat);
  rockMain.position.set(0.0, ROCK_TOP_Y / 2, 0.05);
  rockMain.castShadow = true;
  rockMain.receiveShadow = true;
  outbackGroup.add(rockMain);

  // Decorative side stone accents flush on the ground
  const sideRockL = new THREE.Mesh(new RoundedBoxGeometry(0.54, 0.34, 0.56, 3, 0.10), rockDarkMat);
  sideRockL.position.set(-0.92, 0.17, -0.15);
  sideRockL.rotation.y = 0.25;
  outbackGroup.add(sideRockL);

  const sideRockR = new THREE.Mesh(new RoundedBoxGeometry(0.48, 0.28, 0.48, 3, 0.09), rockDarkMat);
  sideRockR.position.set(0.95, 0.14, 0.25);
  sideRockR.rotation.y = -0.35;
  outbackGroup.add(sideRockR);

  // =========================================================================
  // 3. SHOT 1A HERO CUBE (Frame 0 Thumbnail Star!) + 4 Twinkling Dice Sparkles
  // =========================================================================
  const HERO_CUBE_SIZE = 0.42;
  const heroCubeGroup = new THREE.Group();
  // Exact flush bottom on ROCK_TOP_Y (0.68 + 0.42/2 = 0.89)!
  heroCubeGroup.position.set(0.0, ROCK_TOP_Y + HERO_CUBE_SIZE / 2, 0.10);
  outbackGroup.add(heroCubeGroup);

  const heroCube = createWombatCubeMesh(HERO_CUBE_SIZE, 0x7c5338, 0.0036);
  heroCube.rotation.y = 0.48;
  heroCubeGroup.add(heroCube);

  // 4 cute twinkling star sparkles around the hero dice cube!
  const heroSparkles = [];
  [
    [-0.36, 0.26, 0.18, 0.18],
    [0.38, 0.20, 0.14, 0.15],
    [0.24, -0.16, 0.28, 0.13],
    [-0.30, -0.14, 0.24, 0.12],
  ].forEach(([sx, sy, sz, ss], i) => {
    const sp = createBadgePlane(starTex, ss, ss);
    sp.position.set(sx, sy, sz);
    heroCubeGroup.add(sp);
    heroSparkles.push({ mesh: sp, phase: i * 1.55 });
  });

  // =========================================================================
  // 4. SHOT 1B NEAT TOY-BLOCK PYRAMID TOWER OF 24 MINIATURE MATTE CUBES!
  //    Mathematically flush layers: zero clipping, zero gaps!
  // =========================================================================
  const MINI_S = 0.21;
  const GAP = 0.228;
  const stackGroup = new THREE.Group();
  stackGroup.visible = false;
  outbackGroup.add(stackGroup);

  const cubePalette = [0x7d5439, 0x8a5e40, 0x714b32, 0x85593c];
  const stackCubes = [];

  // Layer 0: 3x3 = 9 cubes; Layer 1: 3x2 + 2 = 8 cubes; Layer 2: 2x2 = 4 cubes; Layer 3: 2 cubes; Layer 4: 1 cap cube = 24 cubes!
  const layerSpecs = [
    // Layer 0 (9 cubes, 3x3 grid)
    [-1, -1, 0], [0, -1, 0], [1, -1, 0],
    [-1, 0, 0], [0, 0, 0], [1, 0, 0],
    [-1, 1, 0], [0, 1, 0], [1, 1, 0],
    // Layer 1 (6 cubes, 3x2)
    [-0.92, -0.5, 1], [0, -0.5, 1], [0.92, -0.5, 1],
    [-0.92, 0.5, 1], [0, 0.5, 1], [0.92, 0.5, 1],
    // Layer 2 (4 cubes, 2x2)
    [-0.5, -0.5, 2], [0.5, -0.5, 2],
    [-0.5, 0.5, 2], [0.5, 0.5, 2],
    // Layer 3 (3 cubes)
    [-0.52, 0, 3], [0.52, 0, 3], [0, -0.45, 3],
    // Layer 4 (2 cubes top!)
    [0, 0.08, 4], [0, 0.08, 5],
  ];

  layerSpecs.forEach(([gx, gz, layer], idx) => {
    const c = createWombatCubeMesh(MINI_S, cubePalette[idx % cubePalette.length], 0.0028);
    const tx = gx * GAP;
    const ty = ROCK_TOP_Y + MINI_S * 0.5 + layer * MINI_S; // Exact flush vertical stacking!
    const tz = 0.08 + gz * GAP;
    c.position.set(tx, ty, tz);
    c.rotation.y = ((idx * 37) % 10 - 5) * 0.032; // Tiny charming toy-block handmade variance!
    c.scale.setScalar(0.001);
    stackGroup.add(c);
    stackCubes.push({
      mesh: c,
      tx,
      ty,
      tz,
      appearTime: 8.85 + idx * 0.215, // Pops cleanly across 8.85s -> 13.8s!
    });
  });

  // =========================================================================
  // 5. ADORABLE 3D TOON WOMBAT + "AUSTRALIA" & "100 KUBUS" BADGES
  // =========================================================================
  const wombat = createWombatRig({ scale: 0.94 });
  wombat.root.position.set(-1.35, 0.0, 0.92);
  wombat.root.rotation.y = 0.42;
  outbackGroup.add(wombat.root);

  // "AUSTRALIA" badge (centered cleanly with generous left/right margins & clear of "TheGreat"!)
  const ausBadge = createBadgePlane(createAustraliaBadgeTexture(), 1.16, 0.33);
  ausBadge.position.set(0.0, 1.98, 0.12);
  ausBadge.scale.setScalar(0.001);
  outbackGroup.add(ausBadge);

  // Animated "100 KUBUS / SETIAP MALAM" counter board (sleek & centered well below watermark & moon!)
  const counterCtrl = createCubeCounterController();
  const counterBoard = createBadgePlane(counterCtrl.texture, 1.12, 0.39);
  counterBoard.position.set(0.0, 2.24, 0.10);
  counterBoard.scale.setScalar(0.001);
  outbackGroup.add(counterBoard);

  // =========================================================================
  // 6. SHOT 1C: MYSTERY FLOATING CUBE + CURIOUS SCIENTIST + 3D "?"
  // =========================================================================
  const mysteryGroup = new THREE.Group();
  mysteryGroup.visible = false;
  group.add(mysteryGroup);

  // Clean subtle studio backdrop & plinth glow disc
  const studioDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(2.6, 2.6, 0.12, 32),
    createToonMaterial(0x2a3b57, { outline: false })
  );
  studioDisc.position.set(0, -0.06, 0);
  studioDisc.receiveShadow = true;
  mysteryGroup.add(studioDisc);

  // Floating Hero Mystery Cube (centered left with clean viewport margin!)
  const floatCubePivot = new THREE.Group();
  floatCubePivot.position.set(-0.46, 1.42, 0.12);
  mysteryGroup.add(floatCubePivot);
  const floatCube = createWombatCubeMesh(0.56, 0x82573b, 0.0034);
  floatCubePivot.add(floatCube);

  // Subtle orbit ring around floating cube
  const haloRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.52, 0.016, 10, 40),
    createFlatMaterial(0xffe055, { transparent: true, opacity: 0.78 })
  );
  haloRing.rotation.x = Math.PI * 0.42;
  floatCubePivot.add(haloRing);

  // @MimpibasahWNI Scientist Capsule Character (white lab coat + glasses + curious face!)
  const scientist = createCharacterRig({
    archetype: 'scientist',
    shirtColor: 0xf4f7fb,
    pantsColor: 0x2c3b4d,
    hairColor: 0x3b281c,
  });
  scientist.root.position.set(0.52, 0.0, 0.10);
  scientist.root.rotation.y = -0.28;
  mysteryGroup.add(scientist.root);

  // Bold 3D Golden Question Mark "?" above Scientist's head!
  const qGroup = new THREE.Group();
  qGroup.position.set(0.52, 2.22, 0.12);
  mysteryGroup.add(qGroup);

  const qMat = createToonMaterial(0xffe055, { outlineThickness: 0.0034 });
  const qCurve = new THREE.TorusGeometry(0.145, 0.052, 12, 22, Math.PI * 1.48);
  const qTop = new THREE.Mesh(qCurve, qMat);
  qTop.position.set(0, 0.18, 0);
  qTop.rotation.z = -0.25;
  qGroup.add(qTop);

  const qStem = new THREE.Mesh(new THREE.CapsuleGeometry(0.048, 0.10, 6, 12), qMat);
  qStem.position.set(0.0, 0.01, 0);
  qGroup.add(qStem);

  const qDot = new THREE.Mesh(new THREE.SphereGeometry(0.058, 14, 12), qMat);
  qDot.position.set(0.0, -0.16, 0);
  qGroup.add(qDot);

  // =========================================================================
  // DETERMINISTIC UPDATE (t in [0.00, 18.60])
  // =========================================================================
  function update(t, camera, lights, setWhipBlur) {
    // -----------------------------------------------------------------------
    // SHOT 1A (0.00 - 8.50s): Bright Sunny Outback + Hero Cube + Wombat Reveal
    // -----------------------------------------------------------------------
    if (t < 8.50) {
      outbackGroup.visible = true;
      mysteryGroup.visible = false;
      heroCubeGroup.visible = true;
      stackGroup.visible = false;
      nightSkyGroup.visible = false;
      cloudsGroup.visible = true;
      cloudMat.opacity = 1.0;
      counterBoard.scale.setScalar(0.001);

      lights.setMood('outbackDay', 1.0);
      setWhipBlur(0);

      // Single sealed camera move: smooth cinematic push-in framed cleanly for Wombat + Rock + Badge!
      const p = easeInOutCubic(t / 8.50);
      camera.position.set(
        THREE.MathUtils.lerp(0.0, -0.04, p),
        THREE.MathUtils.lerp(1.58, 1.54, p),
        THREE.MathUtils.lerp(4.95, 4.65, p)
      );
      camera.lookAt(0.0, 0.90, 0.12);

      // Hero cube sits proudly on flat boulder with gentle sparkle gleam
      heroCube.rotation.y = 0.48 + Math.sin(t * 0.9) * 0.16;
      const cubePop = t < 0.25 ? 0.95 + 0.05 * easeOutBack(t / 0.25) : 1.0;
      heroCubeGroup.scale.setScalar(cubePop);

      heroSparkles.forEach((sp) => {
        const tw = 0.55 + 0.45 * Math.sin(t * 5.2 + sp.phase);
        sp.mesh.scale.setScalar(tw);
        sp.mesh.rotation.z = t * 0.8 + sp.phase;
      });

      // Wombat trots cheerfully in from left side and stands 100% INSIDE frame beside boulder!
      if (t < 5.35) {
        wombat.root.visible = false;
      } else {
        wombat.root.visible = true;
        const wx = THREE.MathUtils.lerp(-2.25, -0.48, Math.min(1, (t - 5.35) / 0.82));
        wombat.root.position.set(wx, 0.0, 0.98);
        wombat.root.rotation.y = THREE.MathUtils.lerp(1.05, 0.28, Math.min(1, (t - 5.35) / 0.85));
        const isWalking = t < 6.22;
        wombat.setPose({
          time: t,
          walkPhase: (t - 5.35) * 14.0,
          walkAmp: isWalking ? 1.0 : 0.0,
          bob: isWalking ? 0 : Math.abs(Math.sin((t - 6.22) * 4.5)) * 0.035,
          headYaw: Math.sin(t * 2.8) * 0.12,
          headPitch: -0.05,
          expression: 'happy',
        });
      }

      // "AUSTRALIA" badge pops cleanly centered right on "asal Australia" (6.80s+)
      if (t >= 6.80) {
        const bp = easeOutBack((t - 6.80) / 0.42);
        ausBadge.scale.setScalar(bp);
        ausBadge.position.y = 1.98 + Math.sin(t * 3.0) * 0.02;
      } else {
        ausBadge.scale.setScalar(0.001);
      }
      return;
    }

    // -----------------------------------------------------------------------
    // SHOT 1B (8.50 - 15.65s): Cozy Starry Night + 100 Cubes Tower Stacking!
    // -----------------------------------------------------------------------
    if (t < 15.65) {
      outbackGroup.visible = true;
      mysteryGroup.visible = false;
      heroCubeGroup.visible = false;
      stackGroup.visible = true;
      ausBadge.scale.setScalar(0.001);

      // Smooth day -> starry warm indigo night transition (8.50s -> 9.65s)
      const nightBlend = easeInOutCubic((t - 8.50) / 1.15);
      lights.setMood('outbackNight', nightBlend);
      setWhipBlur(0);

      cloudsGroup.visible = nightBlend < 0.95;
      cloudMat.opacity = Math.max(0, 1 - nightBlend * 1.1);

      nightSkyGroup.visible = nightBlend > 0.15;
      moonMesh.position.set(1.18, THREE.MathUtils.lerp(2.45, 3.22, nightBlend), -3.5);
      moonMesh.scale.setScalar(0.5 + 0.5 * nightBlend);
      nightStars.forEach((st) => {
        const tw = (0.65 + 0.35 * Math.sin(t * 5.0 + st.phase)) * nightBlend;
        st.mesh.scale.setScalar(Math.max(0.001, tw));
      });

      // Single sealed camera move: gentle crane back & rise to frame moon + counter + tower + wombat with zero overlap!
      const cp = easeInOutCubic((t - 8.50) / 7.15);
      camera.position.set(
        THREE.MathUtils.lerp(-0.04, 0.08, cp),
        THREE.MathUtils.lerp(1.68, 1.98, cp),
        THREE.MathUtils.lerp(5.10, 5.55, cp)
      );
      camera.lookAt(0.0, 1.24, 0.08);

      // Wombat cheerfully waddles left-to-right cleanly INSIDE frame in front of boulder!
      wombat.root.visible = true;
      const walkT = (t - 8.50) / 7.15;
      const patrolX = Math.sin(walkT * Math.PI * 1.25 - 0.5) * 0.54;
      const patrolDir = Math.cos(walkT * Math.PI * 1.25 - 0.5) >= 0 ? 1 : -1;
      wombat.root.position.set(patrolX, 0.0, 1.05);
      wombat.root.rotation.y = patrolDir > 0 ? 0.52 : -0.52;
      wombat.setPose({
        time: t,
        walkPhase: t * 11.5,
        walkAmp: 0.95,
        headYaw: -patrolDir * 0.25,
        headPitch: -0.08,
        expression: t > 13.0 ? 'proud' : 'happy',
      });

      // Pop-pop-pop! 24 miniature toy cubes drop & settle flush onto the flat boulder!
      stackCubes.forEach((sc) => {
        if (t < sc.appearTime) {
          sc.mesh.visible = false;
        } else {
          sc.mesh.visible = true;
          const lp = Math.min(1, (t - sc.appearTime) / 0.26);
          const s = easeOutBack(lp);
          sc.mesh.scale.setScalar(s);
          // Slight drop from above settling cleanly onto exact flush y = sc.ty!
          sc.mesh.position.set(sc.tx, sc.ty + (1 - easeInOutCubic(lp)) * 0.34, sc.tz);
        }
      });

      // Counter climbs smoothly 1 -> 100 KUBUS synced to "hingga 100 kubus kecil"!
      if (t >= 9.35) {
        const bp = easeOutBack(Math.min(1, (t - 9.35) / 0.38));
        counterBoard.scale.setScalar(bp);
        const countP = Math.max(0, Math.min(1, (t - 9.50) / 3.85));
        const countVal = Math.round(1 + 99 * Math.pow(countP, 0.85));
        counterCtrl.update(countVal);
      } else {
        counterBoard.scale.setScalar(0.001);
      }
      return;
    }

    // -----------------------------------------------------------------------
    // SHOT 1C (15.65 - 18.60s): Floating Mystery Cube + Curious Scientist + Whip-Pan!
    // -----------------------------------------------------------------------
    outbackGroup.visible = false;
    mysteryGroup.visible = true;
    lights.setMood('mysteryNight', 1.0);

    const localT = t - 15.65;
    // Fast horizontal whip-pan in final 0.38s (18.22s - 18.60s)!
    const whipStart = 18.22;
    let whipX = 0;
    if (t >= whipStart) {
      const wp = easeInOutCubic((t - whipStart) / 0.38);
      whipX = wp * 5.8;
      setWhipBlur(Math.sin(wp * Math.PI) * 38);
    } else {
      setWhipBlur(0);
    }

    // Sealed subtle push-in framed cleanly so BOTH floating cube AND Scientist have crisp margins!
    const pushP = easeInOutCubic(Math.min(1, localT / 2.55));
    camera.position.set(whipX, 1.34, THREE.MathUtils.lerp(5.05, 4.62, pushP));
    camera.lookAt(whipX * 0.72 + 0.02, 1.18, 0.10);

    // Floating rotating cube in center-left
    floatCubePivot.position.y = 1.44 + Math.sin(t * 2.8) * 0.055;
    floatCube.rotation.set(0.38 + localT * 0.45, 0.55 + localT * 1.15, 0.15);
    haloRing.rotation.z = localT * 0.9;

    // Scientist enters crisply from right edge, pondering cube with zero arm clipping!
    scientist.root.position.set(THREE.MathUtils.lerp(1.75, 0.52, Math.min(1, localT / 0.48)), 0.0, 0.10);
    scientist.setExpression('curious');
    scientist.updatePose(t, {
      headRotY: -0.26,
      headRotX: 0.06,
      rightArmX: -0.82,
      rightArmZ: -0.28,
      rightElbowX: -0.88,
      leftArmX: -0.22,
      leftArmZ: 0.24,
      leftElbowX: -0.35,
    });

    // Big 3D golden "?" pops and bobs above Scientist's head!
    const qPop = easeOutBack(Math.min(1, Math.max(0, (localT - 0.22) / 0.40)));
    qGroup.scale.setScalar(Math.max(0.001, qPop));
    qGroup.position.set(0.52, 2.22 + Math.sin(t * 5.0) * 0.04, 0.12);
    qGroup.rotation.y = Math.sin(t * 3.0) * 0.22;
  }

  return { group, update };
}
