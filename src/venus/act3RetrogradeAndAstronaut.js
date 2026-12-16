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
  createVenusAmberSkyTexture,
  createVenusRockTexture,
  createBrassPlaqueTexture,
} from './venusTextures.js';
import {
  createBrassGear3D,
  createAstronautCharacterRig,
  createVenusCompassPost3D,
  createCurvedSpinArrow3D,
  createDiegeticBrassSign,
} from './venusProps.js';

function clamp01(x) { return Math.max(0, Math.min(1, x)); }
function smoothstep(a, b, x) { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); }
function lerp(a, b, t) { return a + (b - a) * t; }

/**
 * ACT 3 (43.56s - 54.40s):
 * - Shot 3A (43.56 - 49.02s): Dual Brass Spin Pedestals (Normal Earth vs Retrograde Venus with curved 3D spin arrows).
 * - Shot 3B (49.02 - 54.40s): Dry Amber Venus Surface Diorama — Articulated Astronaut in full spacesuit & visor
 *     standing solidly on basalt rock beside "◄ BARAT | TIMUR ►" compass post as the Sun rises in the WEST (left)!
 */
export function createVenusAct3Scene() {
  const group = new THREE.Group();
  group.name = 'venus_act3_retrograde_and_astronaut';

  // =========================================================================
  // SUB-SCENE 3A: DUAL BRASS SPIN COMPARISON (43.56 - 49.02s)
  // =========================================================================
  const spinStage = new THREE.Group();
  group.add(spinStage);

  const benchMat = createToonMaterial(0xffffff, {
    map: createWoodDeskTexture('#4a2c16'),
    roughness: 0.78,
    outlineThickness: 0.0001,
  });
  const bench = new THREE.Mesh(new THREE.BoxGeometry(10, 0.36, 8), benchMat);
  bench.position.set(0, -0.18, 0.8);
  bench.receiveShadow = true;
  bench.userData.noOutline = true;
  spinStage.add(bench);

  const wallMat = createToonMaterial(0xffffff, {
    map: createObservatoryWoodWallTexture(),
    roughness: 0.84,
    outlineThickness: 0.0001,
  });
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(10, 6, 0.30), wallMat);
  backWall.position.set(0, 2.9, -2.25);
  backWall.receiveShadow = true;
  backWall.userData.noOutline = true;
  spinStage.add(backWall);

  const brassMat = createMetallicMaterial(0xd4a359, { roughness: 0.28, metalness: 0.86, outlineThickness: 0.0020 });
  const woodDarkMat = createToonMaterial(0xffffff, { map: createWoodDeskTexture('#361f0f'), roughness: 0.80, outlineThickness: 0.0022 });

  function buildSpinPedestal(xPos, planetTex, clockwise, arrowColor, labelLine) {
    const pGroup = new THREE.Group();
    pGroup.position.set(xPos, 0, 0);

    const shadow = createSoftContactShadow(0.42, 0.38, 0.45);
    shadow.position.set(0, 0.006, 0);
    pGroup.add(shadow);

    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.33, 0.14, 20), woodDarkMat);
    plinth.position.y = 0.07;
    plinth.castShadow = true;
    pGroup.add(plinth);

    const gear = createBrassGear3D(0.24, 12, 0.036, 0xe0b354);
    gear.position.y = 0.16;
    pGroup.add(gear);

    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.048, 0.50, 12), brassMat);
    stem.position.y = 0.42;
    pGroup.add(stem);

    const planet = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 24, 18),
      createToonMaterial(0xffffff, { map: planetTex, roughness: 0.70, outlineThickness: 0.0024 })
    );
    planet.position.y = 0.88;
    planet.castShadow = true;
    pGroup.add(planet);

    const arrow = createCurvedSpinArrow3D(0.35, arrowColor, clockwise);
    arrow.position.y = 0.90;
    pGroup.add(arrow);

    // Compact diegetic brass nameplate cleanly in upper hero zone (y = 1.44 -> screen ~26%)
    const sign = createDiegeticBrassSign(labelLine, clockwise ? 'TERBALIK' : 'NORMAL', 0.66, 0.24, 1.38, {
      bgTop: clockwise ? '#fef2f2' : '#eff6ff',
      bgBot: clockwise ? '#fecaca' : '#bfdbfe',
      border: clockwise ? '#b91c1c' : '#1d4ed8',
      text1: clockwise ? '#7f1d1d' : '#1e3a8a',
      text2: clockwise ? '#dc2626' : '#0284c7',
    });
    sign.position.set(0, 0, -0.34);
    pGroup.add(sign);

    spinStage.add(pGroup);
    return { pGroup, planet, gear, arrow };
  }

  const earthPed = buildSpinPedestal(-0.41, createEarthSurfaceTexture(), false, 0x38bdf8, 'BUMI');
  const venusPed = buildSpinPedestal(0.41, createVenusSurfaceTexture(), true, 0xf97316, 'VENUS');

  // =========================================================================
  // SUB-SCENE 3B: VENUS SURFACE + ASTRONAUT + WEST SUNRISE (49.02 - 54.40s)
  // =========================================================================
  const surfaceStage = new THREE.Group();
  surfaceStage.visible = false;
  group.add(surfaceStage);

  // Curved amber sulfuric sky backdrop dome wall
  const skyWall = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 11),
    createFlatMaterial(0xffffff, {
      map: createVenusAmberSkyTexture(),
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
    })
  );
  skyWall.position.set(0, 4.4, -7.2);
  skyWall.userData.noOutline = true;
  surfaceStage.add(skyWall);

  // Ground plateau (y top = 0.000)
  const rockMat = createToonMaterial(0xffffff, {
    map: createVenusRockTexture('#9a5b25'),
    roughness: 0.92,
    outlineThickness: 0.0001,
  });
  const darkRockMat = createToonMaterial(0xffffff, {
    map: createVenusRockTexture('#6b3a16'),
    roughness: 0.94,
    outlineThickness: 0.0022,
  });
  const ground = new THREE.Mesh(new THREE.BoxGeometry(16, 0.60, 14), rockMat);
  ground.position.set(0, -0.30, -1.2);
  ground.receiveShadow = true;
  ground.userData.noOutline = true;
  surfaceStage.add(ground);

  // Background layered basaltic ridges / volcanic hills
  const ridgeSpecs = [
    { x: -3.2, z: -5.4, r: 1.5, h: 1.9 },
    { x: -1.1, z: -5.9, r: 1.9, h: 2.3 },
    { x: 1.4, z: -5.6, r: 1.7, h: 2.1 },
    { x: 3.4, z: -5.2, r: 1.4, h: 1.7 },
    { x: 0.1, z: -3.6, r: 1.2, h: 1.1 },
    { x: -2.0, z: -3.4, r: 1.0, h: 0.95 },
  ];
  ridgeSpecs.forEach((r) => {
    const hill = new THREE.Mesh(new THREE.ConeGeometry(r.r, r.h, 7), darkRockMat);
    hill.position.set(r.x, r.h * 0.44, r.z);
    hill.rotation.y = r.x * 0.5;
    hill.receiveShadow = true;
    surfaceStage.add(hill);
  });

  // Foreground & Midground scattered dry basalt rocks (clear XZ footprints)
  [
    [-0.95, 0.85, 0.24], [0.88, 0.72, 0.22], [-0.72, -1.05, 0.28], [0.76, -1.20, 0.30],
    [1.12, -0.15, 0.26], [-1.08, -0.22, 0.22],
  ].forEach(([rx, rz, rr], i) => {
    const boulder = new THREE.Mesh(new THREE.DodecahedronGeometry(rr, 0), darkRockMat);
    boulder.position.set(rx, rr * 0.52, rz);
    boulder.rotation.set(i * 0.4, i * 0.9, 0.2);
    boulder.castShadow = true;
    boulder.receiveShadow = true;
    surfaceStage.add(boulder);
  });

  // Rising Sun Sphere + Corona Halo in the WEST (LEFT side, negative X!)
  const westSun = new THREE.Mesh(
    new THREE.SphereGeometry(0.42, 24, 18),
    createFlatMaterial(0xfff7b2)
  );
  westSun.position.set(-1.35, 0.72, -4.4);
  westSun.userData.noOutline = true;
  surfaceStage.add(westSun);

  const westSunHalo = createLightHaloSprite('#fde047', 2.6, 0.82);
  westSunHalo.position.copy(westSun.position);
  surfaceStage.add(westSunHalo);

  // Soft swirling translucent sulfuric cloud ribbons drifting high above
  const cloudPuffs = [];
  const cloudMat = createFlatMaterial(0xfcd34d, { transparent: true, opacity: 0.26 });
  for (let i = 0; i < 6; i++) {
    const cMesh = new THREE.Mesh(new THREE.SphereGeometry(0.55 + (i % 3) * 0.18, 14, 10), cloudMat.clone());
    cMesh.scale.set(2.4, 0.42, 0.8);
    cMesh.position.set(-1.8 + i * 0.75, 2.95 + (i % 2) * 0.35, -3.8 - (i % 3) * 0.6);
    cMesh.userData.noOutline = true;
    cMesh.userData.baseX = cMesh.position.x;
    surfaceStage.add(cMesh);
    cloudPuffs.push(cMesh);
  }

  // Diegetic Compass Direction Post firmly planted on dry rock at right-midground!
  const compassShadow = createSoftContactShadow(0.28, 0.24, 0.48);
  compassShadow.position.set(0.46, 0.006, -0.18);
  surfaceStage.add(compassShadow);

  const compassPost = createVenusCompassPost3D();
  compassPost.position.set(0.46, 0.008, -0.18);
  compassPost.rotation.y = -0.22;
  surfaceStage.add(compassPost);

  // Articulated Astronaut standing solidly on dry Venus basalt rock (`y = 0.004`, contact shadow `y = 0.002`)
  const astroShadow = createSoftContactShadow(0.34, 0.28, 0.50);
  astroShadow.position.set(-0.30, 0.006, 0.04);
  surfaceStage.add(astroShadow);

  const astronaut = createAstronautCharacterRig();
  astronaut.root.position.set(-0.30, 0.008, 0.04);
  astronaut.root.rotation.y = -0.35; // Angled slightly left toward the rising Western Sun!
  surfaceStage.add(astronaut.root);

  // =========================================================================
  // DETERMINISTIC UPDATE (t in [43.56, 54.40])
  // =========================================================================
  function update(t, camera, lightsController, whipBlurNode) {
    const isSurface = t >= 49.02;
    spinStage.visible = !isSurface;
    surfaceStage.visible = isSurface;

    // Whip-pan boundaries: entry (43.56-43.78), mid cut (48.82-49.24), exit (54.18-54.40)
    const whipIn = t < 43.78 ? 1 - smoothstep(43.56, 43.78, t) : 0;
    const whipMid = (t >= 48.82 && t < 49.24)
      ? Math.sin(clamp01((t - 48.82) / 0.42) * Math.PI)
      : 0;
    const whipOut = t >= 54.18 ? smoothstep(54.18, 54.40, t) : 0;
    const whipPeak = Math.max(whipIn, whipMid, whipOut);
    if (whipBlurNode) {
      whipBlurNode.setAttribute('stdDeviation', `${(whipPeak * 26).toFixed(1)} 0`);
    }

    if (!isSurface) {
      lightsController.setMood('orreryBrass');
      lightsController.practicalLight.position.set(0, 1.8, 0.6);
      lightsController.practicalLight.intensity = 9.0;

      const dt = t - 43.56;
      // Earth normal counter-clockwise (+Y rotation)
      earthPed.planet.rotation.y = dt * 3.8;
      earthPed.gear.rotation.y = dt * 3.8;
      earthPed.arrow.rotation.y = dt * 1.4;

      // Venus retrograde clockwise (-Y rotation)
      venusPed.planet.rotation.y = -dt * 1.25;
      venusPed.gear.rotation.y = -dt * 1.25;
      venusPed.arrow.rotation.y = -dt * 1.1;

      // Highlight zoom slightly toward Venus pedestal after 45.4s
      const focusVenus = smoothstep(45.2, 47.6, t);
      const camX = lerp(0.56, 0.72, focusVenus) + (-whipIn * 2.0 + whipMid * 1.8);
      const camY = lerp(1.90, 1.74, focusVenus);
      const camZ = lerp(4.08, 3.68, focusVenus);
      camera.position.set(camX, camY, camZ);
      camera.lookAt(lerp(0.0, 0.14, focusVenus), 0.94, 0.0);
    } else {
      lightsController.setMood('venusSurfaceAmber');
      const p = smoothstep(49.15, 54.05, t);

      // Sun rises cleanly from WEST (left side x = -1.78, y = 0.72 -> x = -1.16, y = 2.18)
      const sunX = lerp(-1.78, -1.16, p);
      const sunY = lerp(0.72, 2.18, p);
      westSun.position.set(sunX, sunY, -4.4);
      westSunHalo.position.set(sunX, sunY, -4.4);
      const haloScale = 2.4 + Math.sin(t * 5.0) * 0.15;
      westSunHalo.scale.set(haloScale, haloScale, 1);

      lightsController.practicalLight.position.set(sunX + 0.4, sunY + 0.2, -1.8);
      lightsController.practicalLight.intensity = 12.0;

      cloudPuffs.forEach((c, idx) => {
        c.position.x = c.userData.baseX + Math.sin(t * 0.55 + idx) * 0.18;
      });

      // Astronaut looks up at the Western sunrise in amazement & points left toward it!
      astronaut.setExpression(t >= 51.4 ? 'aha' : 'curious');
      astronaut.updatePose(t, {
        seated: false,
        headRotY: lerp(0.18, 0.36, p),
        headRotX: lerp(-0.10, -0.22, p),
        bodyTiltX: -0.04,
        rightArmX: lerp(-0.35, -1.35, smoothstep(49.5, 51.2, t)),
        rightArmY: 0.28,
        rightArmZ: -0.32,
        rightElbowX: -0.45,
        leftArmX: -0.25,
        leftArmZ: 0.28,
        leftElbowX: -0.58,
      });

      const camX = lerp(0.86, 0.72, p) + (-whipMid * 1.8 + whipOut * 2.1);
      const camY = lerp(1.56, 1.48, p);
      const camZ = lerp(3.96, 3.68, p);
      camera.position.set(camX, camY, camZ);
      camera.lookAt(lerp(-0.04, -0.10, p) + whipOut * 0.65, lerp(1.02, 1.12, p), -0.35);
    }
  }

  return { group, update };
}
