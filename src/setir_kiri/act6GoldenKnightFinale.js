import * as THREE from 'three';
import {
  createToonMaterial,
  createSoftContactShadow,
  createLightHaloSprite,
} from '../toonMaterials.js';
import {
  createAsphaltTexture,
  createSidewalkTexture,
  createGrassTexture,
} from './setirTextures.js';
import {
  createSetirCharacterRig,
  createHorseRig,
  createMedievalSword3D,
} from './setirRig.js';
import {
  createStylizedCar3D,
  createCompoundTree3D,
  createIndoRuko3D,
  createStreetLamp3D,
  createCloudPuff3D,
} from './setirProps.js';

function clamp01(x) { return Math.max(0, Math.min(1, x)); }
function smoothstep(a, b, x) { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); }
function lerp(a, b, t) { return a + (b - a) * t; }

/**
 * BABAK 6 (75.94s - 84.00s) — Penutup Golden Hour: Menyetir di Jalur Kiri & Warisan Kesatria Kuno
 *
 * - Scenic Golden-Hour Indonesian Boulevard (scrolling dashed asphalt, warm glowing streetlamps,
 *   tropical palms, colorful ruko, sunset sun disc & clouds).
 * - Protagonist sits cleanly in the RIGHT-HAND driver seat of an open-top stylized city car
 *   cruising on the LEFT lane, both connected hands firmly gripping the steering wheel (§8!).
 * - Golden Translucent Holographic Medieval Knight on Horseback fades in & gallops smoothly
 *   alongside/slightly elevated in the Hero Zone (y = 16%-48%, ZERO subtitle collision!).
 * - Elegant slow dolly-out through final frame (84.00s).
 */
export function createSetirAct6Scene() {
  const group = new THREE.Group();
  group.name = 'setir_act6_golden_knight_finale';

  // 1. Sunset Grass Terrain & Scrolling Indonesian Boulevard Asphalt (y = 0.000)
  const grassMat = createToonMaterial(0xffffff, {
    map: createGrassTexture('#5f7a38', 8, 8),
    roughness: 0.92,
    outlineThickness: 0.0001,
  });
  const ground = new THREE.Mesh(new THREE.BoxGeometry(36, 0.40, 42), grassMat);
  ground.position.set(0, -0.22, -5);
  ground.receiveShadow = true;
  ground.userData.noOutline = true;
  group.add(ground);

  const asphaltTex = createAsphaltTexture(1.6, 10);
  const road = new THREE.Mesh(
    new THREE.BoxGeometry(3.6, 0.10, 32),
    createToonMaterial(0xffffff, { map: asphaltTex, roughness: 0.88, outlineThickness: 0.0001 })
  );
  road.position.set(0, -0.05, -4);
  road.receiveShadow = true;
  road.userData.noOutline = true;
  group.add(road);

  // Scrolling White Center Dashes (strictly at y = 0.008!)
  const dashMat = createToonMaterial(0xfef3c7, {
    roughness: 0.80,
    outline: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const dashes = [];
  for (let i = 0; i < 16; i++) {
    const d = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.95), dashMat);
    d.rotation.x = -Math.PI / 2;
    d.position.set(0, 0.008, -14 + i * 1.8);
    group.add(d);
    dashes.push(d);
  }

  // Concrete Sidewalks (y = 0.140)
  const swMat = createToonMaterial(0xffffff, { map: createSidewalkTexture(2, 10), roughness: 0.86, outlineThickness: 0.0018 });
  [-3.8, 3.8].forEach((sx) => {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.14, 32), swMat);
    sw.position.set(sx, 0.07, -4);
    sw.receiveShadow = true;
    group.add(sw);
  });

  // 2. Scrolling Roadside Indonesian Scenery (Palms, Lit Golden Streetlamps, Warm Ruko!)
  const scrollingProps = [];
  function addScrollProp(mesh, x, y, z) {
    mesh.position.set(x, y, z);
    group.add(mesh);
    scrollingProps.push({ mesh, baseZ: z });
  }

  for (let i = 0; i < 4; i++) {
    const z = -12 + i * 5.2;
    const lampL = createStreetLamp3D(true);
    lampL.rotation.y = 0;
    addScrollProp(lampL, -2.15, 0.14, z);

    const lampR = createStreetLamp3D(true);
    lampR.rotation.y = Math.PI;
    addScrollProp(lampR, 2.15, 0.14, z + 2.5);

    const palmL = createCompoundTree3D('palm', 0.98);
    addScrollProp(palmL, -2.85, 0.14, z + 2.4);

    const palmR = createCompoundTree3D('palm', 0.94);
    addScrollProp(palmR, 2.85, 0.14, z);

    const rukoL = createIndoRuko3D({ width: 2.0, height: 2.7, depth: 1.6, wallHex: i % 2 === 0 ? '#f6e4c8' : '#e8dfd1' });
    rukoL.rotation.y = Math.PI / 2;
    addScrollProp(rukoL, -4.55, 0.14, z + 1.0);

    const rukoR = createIndoRuko3D({ width: 2.0, height: 2.9, depth: 1.6, wallHex: i % 2 === 0 ? '#f4dfc2' : '#dfe9e2' });
    rukoR.rotation.y = -Math.PI / 2;
    addScrollProp(rukoR, 4.55, 0.14, z + 2.2);
  }

  // Golden Sunset Horizon Disc + Distant City Silhouette + Warm Clouds
  const sunDisc = new THREE.Mesh(
    new THREE.SphereGeometry(2.1, 20, 16),
    createToonMaterial(0xffe082, { emissive: 0xffae33, emissiveIntensity: 1.25, outline: false })
  );
  sunDisc.position.set(1.85, 2.65, -19.5);
  group.add(sunDisc);
  const sunHalo = createLightHaloSprite(0xffae38, 8.5, 0.58);
  sunHalo.position.set(1.85, 2.65, -19.0);
  group.add(sunHalo);

  [
    [-4.8, 4.5, -13.5, 1.3],
    [3.8, 4.7, -14.0, 1.4],
  ].forEach(([cx, cy, cz, sc]) => {
    const cl = createCloudPuff3D(sc);
    cl.position.set(cx, cy, cz);
    group.add(cl);
  });

  // 3. HERO OPEN-TOP CITY CAR CRUISING ON LEFT LANE (Facing +Z -> LEFT lane is x = +0.85!)
  // Right-Hand Steering Wheel is on car's -X side (x = -0.22 local -> closer to road center!).
  const heroCar = createStylizedCar3D({
    bodyColor: 0x2a9d8f,
    roofColor: 0x1d6f66,
    openTop: true,
    rightHandDrive: true,
  });
  heroCar.root.position.set(0.82, 0.0, 0.0);
  group.add(heroCar.root);

  const carShadow = createSoftContactShadow(0.66, 1.15, 0.48);
  carShadow.position.set(0.82, 0.014, 0.0);
  group.add(carShadow);

  // PROTAGONIST DRIVER sitting cleanly in RIGHT-HAND driver seat (-0.22 local X) gripping steering wheel (§8!)
  const driver = createSetirCharacterRig({
    archetype: 'driver',
    accentHex: '#f59e0b',
    pantsColor: 0x334155,
  });
  driver.root.position.set(-0.22, heroCar.seatTopY - 0.02, -0.14);
  heroCar.root.add(driver.root);

  // 4. GOLDEN TRANSLUCENT HOLOGRAPHIC MEDIEVAL KNIGHT ON HORSEBACK!
  // Gallops smoothly right beside & slightly above the car in the Hero Zone (y = 16%-48%, ZERO subtitle overlap!)
  const holoGroup = new THREE.Group();
  holoGroup.position.set(-0.48, 0.72, -0.50);
  holoGroup.rotation.y = 0.22;
  group.add(holoGroup);

  const holoHorse = createHorseRig({ hologram: true, hasSaddle: true });
  holoGroup.add(holoHorse.root);

  const holoKnight = createSetirCharacterRig({ archetype: 'knight', hologram: true });
  holoKnight.root.position.set(0, -0.02, -0.02);
  holoHorse.saddleMount.add(holoKnight.root);

  const holoSword = createMedievalSword3D(true);
  holoSword.rotation.set(0.35, 0, 0.12);
  holoKnight.rightHandMount.add(holoSword);

  const holoAura = createLightHaloSprite(0xffd046, 3.2, 0.0);
  holoAura.position.set(0, 1.35, 0);
  holoGroup.add(holoAura);

  // Golden heritage sparkles orbiting softly around the holographic knight
  const sparkles = [];
  const spMat = createToonMaterial(0xfef08a, { emissive: 0xfacc15, emissiveIntensity: 1.2, outline: false });
  for (let i = 0; i < 14; i++) {
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 6), spMat);
    holoGroup.add(s);
    sparkles.push({ s, phase: (i / 14) * Math.PI * 2, rad: 0.65 + (i % 3) * 0.25, h: 0.4 + (i % 5) * 0.36 });
  }

  function update(t, camera, lights, whipBlurNode) {
    lights.setMood('beachGoldenSunset');
    const localT = t - 75.94;

    // Continuous forward cruising illusion (scroll markings & roadside scenery backward along -Z!)
    const speed = 3.2;
    asphaltTex.offset.y = -(localT * 0.42);
    heroCar.spinWheels(localT * 7.5);
    heroCar.root.position.y = Math.abs(Math.sin(localT * 10.0)) * 0.012;

    dashes.forEach((d, idx) => {
      let z = ((-14 + idx * 1.8) - localT * speed);
      while (z < -14) z += 16 * 1.8;
      d.position.z = z;
    });

    const propSpan = 4 * 5.2;
    scrollingProps.forEach((p) => {
      let z = p.baseZ - localT * speed;
      while (z < -12) z += propSpan;
      p.mesh.position.z = z;
    });

    // Protagonist driving happily & proudly with both connected hands firmly on the steering wheel!
    const steerWiggle = Math.sin(t * 2.2) * 0.05;
    driver.setExpression(t > 79.4 ? 'proud' : 'happy');
    driver.updatePose(t, {
      baseY: 0.06,
      idleAmp: 0.5,
      headRotY: lerp(0.10, -0.20, smoothstep(79.2, 80.6, t)),
      rightArmX: -1.16 + steerWiggle,
      rightArmZ: -0.06,
      rightElbowX: -0.32,
      leftArmX: -1.16 - steerWiggle,
      leftArmZ: 0.06,
      leftElbowX: -0.32,
      // Cleanly seated inside car cabin (feet hidden cleanly on cabin floor!)
      rightHipX: -1.35,
      rightKneeX: 1.35,
      leftHipX: -1.35,
      leftKneeX: 1.35,
    });

    // Holographic Golden Knight fades & scales in smoothly at t = 78.7s ("meneruskan kebiasaan para kesatria...")!
    const holoIn = smoothstep(78.65, 79.85, t);
    const holoScale = holoIn > 0.001 ? lerp(0.55, 0.94, holoIn) : 0.001;
    holoGroup.scale.setScalar(holoScale);
    holoGroup.position.y = 0.68 + Math.sin(t * 3.0) * 0.05;
    holoAura.material.opacity = holoIn * 0.42;

    holoHorse.updateGait(t, 1.35, 0.4);
    holoKnight.setExpression('determined');
    holoKnight.updatePose(t, {
      baseY: 0.08,
      idleAmp: 0.4,
      rightArmX: -1.42 + Math.sin(t * 3.5) * 0.08,
      rightArmZ: -0.22,
      rightElbowX: -0.20,
      leftArmX: -0.78,
      leftArmZ: 0.16,
      leftElbowX: -0.40,
      rightHipX: -0.32,
      rightHipZ: -0.46,
      rightKneeX: 0.58,
      leftHipX: -0.32,
      leftHipZ: 0.46,
      leftKneeX: 0.58,
    });

    sparkles.forEach((sp) => {
      const a = sp.phase + t * 1.4;
      sp.s.position.set(Math.cos(a) * sp.rad, sp.h + Math.sin(t * 3.0 + sp.phase) * 0.10, Math.sin(a) * sp.rad);
      sp.s.visible = holoIn > 0.05;
    });

    // Camera Choreography:
    // 75.94s - 79.2s: Warm 3/4 front-left tracking shot showcasing Protagonist driving at RIGHT steering wheel on LEFT lane!
    // 79.2s - 84.00s: Elegant slow dolly-out revealing the Golden Holographic Knight galloping alongside into the sunset!
    const dollyOut = smoothstep(78.4, 83.6, t);
    let camX = lerp(-0.48, -0.22, dollyOut);
    let camY = lerp(1.62, 2.08, dollyOut);
    let camZ = lerp(2.85, 4.75, dollyOut);

    let lookX = lerp(0.55, 0.14, dollyOut);
    let lookY = lerp(0.95, 1.24, dollyOut);
    let lookZ = lerp(-0.18, -0.35, dollyOut);

    // Whip-pan IN from Babak 5 (75.94s -> 76.14s)
    const whipIn = 1.0 - smoothstep(75.94, 76.14, t);
    if (whipIn > 0.001) {
      camX -= whipIn * 4.6;
      lookX -= whipIn * 7.0;
      const blurPx = Math.sin(whipIn * Math.PI) * 26.0;
      if (whipBlurNode) whipBlurNode.setAttribute('stdDeviation', `${blurPx.toFixed(1)} 0`);
    }

    camera.position.set(camX, camY, camZ);
    camera.lookAt(lookX, lookY, lookZ);
  }

  return { group, update };
}
