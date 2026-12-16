import * as THREE from 'three';
import {
  createToonMaterial,
  createMetallicMaterial,
  createSoftContactShadow,
  createLightHaloSprite,
  createFlatMaterial,
} from '../toonMaterials.js';
import {
  createObservatoryWoodWallTexture,
  createWoodDeskTexture,
  createVenusSurfaceTexture,
  createEarthSurfaceTexture,
  createStarryNightSkyTexture,
} from './venusTextures.js';
import {
  createBrassGear3D,
  createOpenStarNotebook3D,
  createDiegeticBrassSign,
} from './venusProps.js';

function clamp01(x) { return Math.max(0, Math.min(1, x)); }
function smoothstep(a, b, x) { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); }
function lerp(a, b, t) { return a + (b - a) * t; }

/**
 * ACT 2 (16.14s - 43.56s): Mechanical Brass Solar System Orrery Diorama (24 Jam vs 243 Hari vs 225 Hari).
 * - Foreground: Beveled walnut workbench, open star notebook, loose brass caliper & spare gears.
 * - Midground: Compound clockwork brass orrery (stepped mahogany drum, 5 interlocking gears,
 *     glowing central Sun + halo, Venus on inner orbit arm (r=0.58), Earth on outer orbit arm (r=1.02)).
 * - Background: Flush wooden observatory alcove walls, framed starry sky dome window, diegetic brass plaque.
 */
export function createVenusAct2Scene() {
  const group = new THREE.Group();
  group.name = 'venus_act2_brass_orrery';

  // Bench Floor (y top = 0.000) & Flush Observatory Walls
  const benchMat = createToonMaterial(0xffffff, {
    map: createWoodDeskTexture('#4a2c16'),
    roughness: 0.78,
    outlineThickness: 0.0001,
  });
  const bench = new THREE.Mesh(new THREE.BoxGeometry(11, 0.40, 9), benchMat);
  bench.position.set(0, -0.20, 0.8);
  bench.receiveShadow = true;
  bench.userData.noOutline = true;
  group.add(bench);

  const wallMat = createToonMaterial(0xffffff, {
    map: createObservatoryWoodWallTexture(),
    roughness: 0.84,
    outlineThickness: 0.0001,
  });
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(11, 6.2, 0.30), wallMat);
  backWall.position.set(0, 2.9, -2.55);
  backWall.receiveShadow = true;
  backWall.userData.noOutline = true;
  group.add(backWall);

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.30, 6.2, 8.0), wallMat);
  leftWall.position.set(-3.15, 2.9, 1.60);
  leftWall.receiveShadow = true;
  leftWall.userData.noOutline = true;
  group.add(leftWall);

  // Starry observatory arch window at back-left
  const brassMat = createMetallicMaterial(0xd4a359, { roughness: 0.28, metalness: 0.88, outlineThickness: 0.0022 });
  const darkBrassMat = createMetallicMaterial(0x78552b, { roughness: 0.36, metalness: 0.82, outlineThickness: 0.0020 });
  const woodDarkMat = createToonMaterial(0xffffff, { map: createWoodDeskTexture('#361f0f'), roughness: 0.80, outlineThickness: 0.0024 });

  const winSky = new THREE.Mesh(
    new THREE.PlaneGeometry(1.9, 2.0),
    createFlatMaterial(0xffffff, {
      map: createStarryNightSkyTexture(),
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  winSky.position.set(-1.35, 2.15, -2.382);
  winSky.userData.noOutline = true;
  group.add(winSky);

  const winFrame = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.06, 10, 28), brassMat);
  winFrame.position.set(-1.35, 2.15, -2.35);
  group.add(winFrame);

  // Foreground workbench accents (strictly non-overlapping XZ)
  const notebook = createOpenStarNotebook3D();
  notebook.position.set(-1.18, 0.004, 1.05);
  notebook.rotation.y = 0.38;
  group.add(notebook);

  const spareGear1 = createBrassGear3D(0.18, 12, 0.03, 0xe0b354);
  spareGear1.position.set(1.12, 0.020, 0.96);
  group.add(spareGear1);

  const spareGear2 = createBrassGear3D(0.13, 10, 0.03, 0xb45309);
  spareGear2.position.set(0.84, 0.020, 1.16);
  group.add(spareGear2);

  // =========================================================================
  // COMPOUND BRASS ORRERY MECHANISM (CENTERED AT x=0, z=0, y=0.000)
  // =========================================================================
  const orreryShadow = createSoftContactShadow(1.05, 0.92, 0.50);
  orreryShadow.position.set(0, 0.006, 0);
  group.add(orreryShadow);

  const basePlinth = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.92, 0.16, 28), woodDarkMat);
  basePlinth.position.y = 0.08;
  basePlinth.castShadow = true;
  basePlinth.receiveShadow = true;
  group.add(basePlinth);

  const brassRim = new THREE.Mesh(new THREE.TorusGeometry(0.83, 0.026, 10, 32), brassMat);
  brassRim.rotation.x = Math.PI / 2;
  brassRim.position.y = 0.16;
  group.add(brassRim);

  // Outer zodiac / degree ring held by 4 brass columns
  const outerRing = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.024, 10, 40), brassMat);
  outerRing.rotation.x = Math.PI / 2;
  outerRing.position.y = 0.50;
  group.add(outerRing);

  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.36, 10), darkBrassMat);
    col.position.set(Math.cos(a) * 0.78, 0.33, Math.sin(a) * 0.78);
    col.rotation.z = Math.cos(a) * -0.45;
    col.rotation.x = Math.sin(a) * 0.45;
    group.add(col);
  }

  // Interlocking Brass Clockwork Gears at y = 0.22 - 0.36
  const centerGear = createBrassGear3D(0.32, 16, 0.045, 0xe0b354);
  centerGear.position.set(0, 0.22, 0);
  group.add(centerGear);

  const sideGearL = createBrassGear3D(0.22, 12, 0.036, 0xd4a359);
  sideGearL.position.set(-0.54, 0.22, 0.12);
  group.add(sideGearL);

  const sideGearR = createBrassGear3D(0.20, 10, 0.036, 0xb45309);
  sideGearR.position.set(0.52, 0.22, -0.10);
  group.add(sideGearR);

  // Central Sun Column & Glowing Sun
  const sunCol = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.068, 0.72, 16), brassMat);
  sunCol.position.y = 0.52;
  group.add(sunCol);

  const sunSphere = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 24, 18),
    createFlatMaterial(0xffeb99)
  );
  sunSphere.position.y = 0.96;
  sunSphere.userData.noOutline = true;
  group.add(sunSphere);

  const sunHalo = createLightHaloSprite('#ffd166', 1.12, 0.55);
  sunHalo.position.set(0, 0.96, 0);
  group.add(sunHalo);

  // Subtle orbit track rings on top plane (y = 0.50)
  const venusTrack = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.008, 8, 36), darkBrassMat);
  venusTrack.rotation.x = Math.PI / 2;
  venusTrack.position.y = 0.50;
  group.add(venusTrack);

  const earthTrack = new THREE.Mesh(new THREE.TorusGeometry(0.98, 0.008, 8, 42), darkBrassMat);
  earthTrack.rotation.x = Math.PI / 2;
  earthTrack.position.y = 0.50;
  group.add(earthTrack);

  // --- VENUS ORBIT ARM (radius 0.58) ---
  const venusArmPivot = new THREE.Group();
  venusArmPivot.position.y = 0.36;
  group.add(venusArmPivot);

  const venusArmBar = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.026, 0.045), brassMat);
  venusArmBar.position.set(0.29, 0, 0);
  venusArmPivot.add(venusArmBar);

  const venusSpindle = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.56, 10), darkBrassMat);
  venusSpindle.position.set(0.58, 0.28, 0);
  venusArmPivot.add(venusSpindle);

  const venusGear = createBrassGear3D(0.11, 10, 0.024, 0xd4a359);
  venusGear.position.set(0.58, 0.05, 0);
  venusArmPivot.add(venusGear);

  const venusPlanetGroup = new THREE.Group();
  venusPlanetGroup.position.set(0.58, 0.58, 0);
  venusArmPivot.add(venusPlanetGroup);

  const venusMat = createToonMaterial(0xffffff, {
    map: createVenusSurfaceTexture(),
    roughness: 0.72,
    outlineThickness: 0.0024,
  });
  const venusSphere = new THREE.Mesh(new THREE.SphereGeometry(0.145, 22, 16), venusMat);
  venusSphere.castShadow = true;
  venusPlanetGroup.add(venusSphere);

  // Brass pole pointer flag above Venus so viewers clearly see slow retrograde spin speed!
  const venusFlagArm = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.014, 0.018), brassMat);
  venusFlagArm.position.set(0.055, 0.175, 0);
  venusSphere.add(venusFlagArm);

  // --- EARTH ORBIT ARM (radius 0.98) ---
  const earthArmPivot = new THREE.Group();
  earthArmPivot.position.y = 0.30;
  group.add(earthArmPivot);

  const earthArmBar = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.026, 0.045), darkBrassMat);
  earthArmBar.position.set(0.49, 0, 0);
  earthArmPivot.add(earthArmBar);

  const earthSpindle = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.64, 10), brassMat);
  earthSpindle.position.set(0.98, 0.32, 0);
  earthArmPivot.add(earthSpindle);

  const earthGear = createBrassGear3D(0.12, 10, 0.024, 0xe0b354);
  earthGear.position.set(0.98, 0.05, 0);
  earthArmPivot.add(earthGear);

  const earthPlanetGroup = new THREE.Group();
  earthPlanetGroup.position.set(0.98, 0.64, 0);
  earthArmPivot.add(earthPlanetGroup);

  const earthMat = createToonMaterial(0xffffff, {
    map: createEarthSurfaceTexture(),
    roughness: 0.68,
    outlineThickness: 0.0024,
  });
  const earthSphere = new THREE.Mesh(new THREE.SphereGeometry(0.16, 22, 16), earthMat);
  earthSphere.castShadow = true;
  earthPlanetGroup.add(earthSphere);

  const earthFlagArm = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.014, 0.018), brassMat);
  earthFlagArm.position.set(0.06, 0.19, 0);
  earthSphere.add(earthFlagArm);

  // Golden orbital sweep ring drawn progressively during 36.45 - 43.56s
  const orbitTrailMat = createFlatMaterial(0xfacc15, { transparent: true, opacity: 0.85 });
  const orbitTrail = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.016, 8, 48), orbitTrailMat);
  orbitTrail.rotation.x = Math.PI / 2;
  orbitTrail.position.y = 0.94;
  orbitTrail.userData.noOutline = true;
  orbitTrail.visible = false;
  group.add(orbitTrail);

  // Diegetic Brass Signs (strictly inside y = 14%-32%, safe margins, high-contrast, above sunHalo glare)
  const signDef = createDiegeticBrassSign('1 HARI = ROTASI', '1 TAHUN = ORBIT', 0.98, 0.34, 1.46, {
    bgTop: '#fefce8', bgBot: '#fde68a', border: '#854d0e', text1: '#713f12', text2: '#1e3a8a',
  });
  signDef.position.set(0.0, 0.0, -1.16);
  group.add(signDef);

  const signEarth = createDiegeticBrassSign('BUMI: 1 HARI', 'HANYA 24 JAM!', 0.92, 0.34, 1.52, {
    bgTop: '#eff6ff', bgBot: '#bfdbfe', border: '#1d4ed8', text1: '#0f172a', text2: '#1d4ed8',
  });
  signEarth.position.set(0.0, 0.0, -0.96);
  signEarth.visible = false;
  group.add(signEarth);

  const signVenusDay = createDiegeticBrassSign('VENUS: 1 HARI', '243 HARI BUMI!', 0.94, 0.34, 1.52, {
    bgTop: '#fff7ed', bgBot: '#fed7aa', border: '#991b1b', text1: '#7f1d1d', text2: '#b91c1c',
  });
  signVenusDay.position.set(0.0, 0.0, -0.96);
  signVenusDay.visible = false;
  group.add(signVenusDay);

  const signVenusYear = createDiegeticBrassSign('VENUS: 1 TAHUN', '225 HARI BUMI!', 0.98, 0.34, 1.46, {
    bgTop: '#fefce8', bgBot: '#fde047', border: '#92400e', text1: '#78350f', text2: '#b45309',
  });
  signVenusYear.position.set(0.0, 0.0, -1.16);
  signVenusYear.visible = false;
  group.add(signVenusYear);

  // =========================================================================
  // DETERMINISTIC UPDATE (t in [16.14, 43.56])
  // =========================================================================
  function update(t, camera, lightsController, whipBlurNode) {
    lightsController.setMood('orreryBrass');
    lightsController.practicalLight.position.set(0.0, 1.12, 0.10);
    lightsController.practicalLight.intensity = 10.5 + Math.sin(t * 7.5) * 0.45;

    const dt = t - 16.14;

    // Gears rotate mechanically
    centerGear.rotation.y = dt * 0.32;
    sideGearL.rotation.y = -dt * 0.48;
    sideGearR.rotation.y = -dt * 0.52;

    // Earth spins fast (24h!), Venus crawls slowly backward (-0.14 rad/s)
    earthSphere.rotation.y = dt * 4.6;
    earthGear.rotation.y = dt * 4.6;
    venusSphere.rotation.y = -dt * 0.16;
    venusGear.rotation.y = -dt * 0.16;

    // Orbital positions across sub-beats:
    // 16.14 - 25.90: gentle introductory motion
    // 25.90 - 29.20: Earth parked cleanly on front-right (+0.45 rad) for close inspection
    // 29.20 - 36.45: Venus parked cleanly on front-left (+2.55 rad) for slow rotation close-up
    // 36.45 - 43.56: Venus sweeps a FULL 360° orbit around the Sun!
    let venusOrbitAngle = 2.45 + dt * 0.08;
    let earthOrbitAngle = 0.45 + dt * 0.05;

    if (t >= 36.45) {
      const orbitP = smoothstep(36.60, 43.10, t);
      venusOrbitAngle = 2.45 + (36.45 - 16.14) * 0.08 + orbitP * Math.PI * 2;
      earthOrbitAngle = 0.45 + (36.45 - 16.14) * 0.05 + orbitP * Math.PI * 1.25;
    }

    venusArmPivot.rotation.y = venusOrbitAngle;
    earthArmPivot.rotation.y = earthOrbitAngle;

    // Compute world coordinates of Earth and Venus for clean camera framing
    const ex = Math.cos(-earthOrbitAngle) * 0.98;
    const ez = Math.sin(-earthOrbitAngle) * 0.98;
    const vx = Math.cos(-venusOrbitAngle) * 0.58;
    const vz = Math.sin(-venusOrbitAngle) * 0.58;

    // Diegetic Plaque visibility
    signDef.visible = t >= 17.8 && t < 25.85;
    signEarth.visible = t >= 25.85 && t < 29.20;
    signVenusDay.visible = t >= 29.20 && t < 36.45;
    signVenusYear.visible = t >= 36.45;

    if (t >= 36.65) {
      orbitTrail.visible = true;
      const trailAlpha = smoothstep(36.65, 37.80, t);
      orbitTrailMat.opacity = 0.78 * trailAlpha;
    } else {
      orbitTrail.visible = false;
    }

    // Whip-pan entry (16.14 - 16.36) and exit (43.34 - 43.56)
    const whipIn = t < 16.36 ? 1 - smoothstep(16.14, 16.36, t) : 0;
    const whipOut = t >= 43.34 ? smoothstep(43.34, 43.56, t) : 0;
    const whipPeak = Math.max(whipIn, whipOut);
    if (whipBlurNode) {
      whipBlurNode.setAttribute('stdDeviation', `${(whipPeak * 26).toFixed(1)} 0`);
    }

    // Sealed Camera Choreography per Beat
    const toEarth = smoothstep(25.55, 26.45, t) * (1 - smoothstep(28.95, 29.85, t));
    const toVenus = smoothstep(29.05, 29.95, t) * (1 - smoothstep(36.15, 37.05, t));
    const toYear = smoothstep(36.25, 37.15, t);

    // Base 3/4 wide orrery camera
    const baseCamX = 1.05;
    const baseCamY = lerp(2.14, 2.48, smoothstep(22.2, 25.2, t));
    const baseCamZ = lerp(4.18, 4.38, smoothstep(22.2, 25.2, t));
    const baseLookX = 0.0;
    const baseLookY = 1.06;
    const baseLookZ = -0.10;

    let camX = baseCamX;
    let camY = baseCamY;
    let camZ = baseCamZ;
    let lookX = baseLookX;
    let lookY = baseLookY;
    let lookZ = baseLookZ;

    // Blend smoothly toward Earth close-up (25.8 - 29.2), keeping Earth & top sign cleanly framed
    camX = lerp(camX, ex + 0.56, toEarth);
    camY = lerp(camY, 1.84, toEarth);
    camZ = lerp(camZ, ez + 3.05, toEarth);
    lookX = lerp(lookX, ex * 0.55, toEarth);
    lookY = lerp(lookY, 1.14, toEarth);
    lookZ = lerp(lookZ, ez * 0.45 - 0.15, toEarth);

    // Blend smoothly toward Venus slow-spin close-up (29.2 - 36.45)
    camX = lerp(camX, vx - 0.52, toVenus);
    camY = lerp(camY, 1.84, toVenus);
    camZ = lerp(camZ, vz + 3.05, toVenus);
    lookX = lerp(lookX, vx * 0.55, toVenus);
    lookY = lerp(lookY, 1.14, toVenus);
    lookZ = lerp(lookZ, vz * 0.45 - 0.15, toVenus);

    // Blend smoothly to high 3/4 orbit overview (36.45 - 43.56)
    camX = lerp(camX, 0.92, toYear);
    camY = lerp(camY, 2.54, toYear);
    camZ = lerp(camZ, 4.22, toYear);
    lookX = lerp(lookX, 0.0, toYear);
    lookY = lerp(lookY, 1.04, toYear);
    lookZ = lerp(lookZ, -0.14, toYear);

    camX += -whipIn * 2.1 + whipOut * 2.2;
    lookX += -whipIn * 0.75 + whipOut * 0.75;

    camera.position.set(camX, camY, camZ);
    camera.lookAt(lookX, lookY, lookZ);
  }

  return { group, update };
}
