import * as THREE from 'three';
import {
  createToonMaterial,
  createSoftContactShadow,
} from '../toonMaterials.js';
import {
  createAsphaltTexture,
  createSidewalkTexture,
  createGrassTexture,
} from './setirTextures.js';
import {
  createSetirCharacterRig,
  createQuestionMark3D,
} from './setirRig.js';
import {
  createStylizedCar3D,
  createDiegeticSignpost3D,
  createCompoundTree3D,
  createUSBuilding3D,
  createIndoRuko3D,
  createTrafficLight3D,
  createMiniGlobeStand3D,
  createCloudPuff3D,
} from './setirProps.js';

function clamp01(x) { return Math.max(0, Math.min(1, x)); }
function smoothstep(a, b, x) { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); }
function lerp(a, b, t) { return a + (b - a) * t; }

/**
 * BABAK 1 (0.00s - 12.74s) — Jalan Raya Dua Dunia: Jalur Kanan vs Jalur Kiri [DEMO-FIRST]
 *
 * Strict §9 Monotonic Ground Stacking:
 * - Asphalt road top surface: y = 0.000
 * - Road lane markings: y = 0.008 (polygonOffset)
 * - Car contact shadows: y = 0.014
 * - Car wheel bottoms: y = 0.016
 * - Sidewalk top surface: y = 0.140
 * - Sidewalk contact shadows: y = 0.154
 * - Traveler shoe soles & sidewalk props: y = 0.140 (rig bottom at +0.016 -> 0.156!)
 */
export function createSetirAct1Scene() {
  const group = new THREE.Group();
  group.name = 'setir_act1_dual_world_road';

  // 1. Base Grass Terrain Ground Plane (sits cleanly below road & sidewalks)
  const grassMat = createToonMaterial(0xffffff, {
    map: createGrassTexture('#629d48', 8, 8),
    roughness: 0.92,
    outlineThickness: 0.0001,
  });
  const baseGround = new THREE.Mesh(new THREE.BoxGeometry(36, 0.40, 32), grassMat);
  baseGround.position.set(0, -0.22, -4);
  baseGround.receiveShadow = true;
  baseGround.userData.noOutline = true;
  group.add(baseGround);

  // 2. Two Connected Two-Lane Asphalt Roads (top surface strictly y = 0.000!)
  const asphaltMat = createToonMaterial(0xffffff, {
    map: createAsphaltTexture(1.5, 8),
    roughness: 0.88,
    outlineThickness: 0.0001,
  });

  // US/Europe Road centered at x = -3.4 (width = 2.8 -> [-4.8, -2.0])
  const roadUS = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.10, 24), asphaltMat);
  roadUS.position.set(-3.4, -0.05, -2.5);
  roadUS.receiveShadow = true;
  roadUS.userData.noOutline = true;
  group.add(roadUS);

  // Indonesia Road centered at x = +3.4 (width = 2.8 -> [+2.0, +4.8])
  const roadID = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.10, 24), asphaltMat);
  roadID.position.set(3.4, -0.05, -2.5);
  roadID.receiveShadow = true;
  roadID.userData.noOutline = true;
  group.add(roadID);

  // Dashed Lane Markings strictly at y = 0.008 (polygonOffset prevents z-fighting!)
  const markYellowMat = createToonMaterial(0xfacc15, {
    roughness: 0.80,
    outline: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const markWhiteMat = createToonMaterial(0xf8fafc, {
    roughness: 0.80,
    outline: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  for (let z = -12; z <= 8; z += 1.6) {
    const dashUS = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.88), markYellowMat);
    dashUS.rotation.x = -Math.PI / 2;
    dashUS.position.set(-3.4, 0.008, z);
    group.add(dashUS);

    const dashID = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.88), markWhiteMat);
    dashID.rotation.x = -Math.PI / 2;
    dashID.position.set(3.4, 0.008, z);
    group.add(dashID);
  }

  // Subtle Painted Directional Lane Arrows on Asphalt (y = 0.008)
  function addRoadArrow(x, z, dirZ, colorMat) {
    const ag = new THREE.Group();
    ag.position.set(x, 0.008, z);
    if (dirZ < 0) ag.rotation.y = Math.PI;
    const shaft = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.56), colorMat);
    shaft.rotation.x = -Math.PI / 2;
    shaft.position.z = -0.14;
    const headShape = new THREE.Shape();
    headShape.moveTo(0, 0.32);
    headShape.lineTo(-0.26, 0);
    headShape.lineTo(0.26, 0);
    headShape.closePath();
    const head = new THREE.Mesh(new THREE.ShapeGeometry(headShape), colorMat);
    head.rotation.x = -Math.PI / 2;
    head.position.z = 0.14;
    ag.add(shaft, head);
    group.add(ag);
  }
  // US: Right lane (-2.75) goes away (-Z), Left lane (-4.05) comes toward (+Z)
  addRoadArrow(-2.75, 1.2, -1, markWhiteMat);
  addRoadArrow(-4.05, -2.0, 1, markWhiteMat);
  // ID: Left lane (+2.75) goes away (-Z), Right lane (+4.05) comes toward (+Z)
  addRoadArrow(2.75, 1.2, -1, markWhiteMat);
  addRoadArrow(4.05, -2.0, 1, markWhiteMat);

  // 3. Elevated Concrete Sidewalks (top surface strictly y = 0.140!)
  const sidewalkMat = createToonMaterial(0xffffff, {
    map: createSidewalkTexture(2, 10),
    roughness: 0.86,
    outlineThickness: 0.0018,
  });
  const curbMat = createToonMaterial(0x94a3b8, { roughness: 0.86, outlineThickness: 0.0018 });

  // Center Dividing Promenade (x = [-2.0, +2.0], width = 4.0)
  const centerWalk = new THREE.Mesh(new THREE.BoxGeometry(3.96, 0.14, 24), sidewalkMat);
  centerWalk.position.set(0, 0.07, -2.5);
  centerWalk.receiveShadow = true;
  group.add(centerWalk);

  // Outer US Sidewalk (x = [-9.2, -4.8]) & Outer Indonesia Sidewalk (x = [+4.8, +9.2])
  const outerWalkUS = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.14, 24), sidewalkMat);
  outerWalkUS.position.set(-7.0, 0.07, -2.5);
  outerWalkUS.receiveShadow = true;
  group.add(outerWalkUS);

  const outerWalkID = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.14, 24), sidewalkMat);
  outerWalkID.position.set(7.0, 0.07, -2.5);
  outerWalkID.receiveShadow = true;
  group.add(outerWalkID);

  // Low Stone Curb Edges along roads (no overlapping coplanar boxes)
  [-4.84, -1.96, 1.96, 4.84].forEach((cx) => {
    const curb = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.15, 24), curbMat);
    curb.position.set(cx, 0.075, -2.5);
    curb.receiveShadow = true;
    group.add(curb);
  });

  // Decorative Grass Median Planter Strip down center of promenade (x = 0, top y = 0.22)
  const medianCurb = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.09, 20), curbMat);
  medianCurb.position.set(0, 0.185, -3.5);
  medianCurb.receiveShadow = true;
  group.add(medianCurb);

  // 4. US / EUROPE SIDE ARCHITECTURE & PROPS (Left World: x < -4.8)
  const bUS1 = createUSBuilding3D({ width: 2.1, height: 3.3, depth: 1.8, brickHex: '#b45a46' });
  bUS1.position.set(-6.15, 0.14, -4.6);
  bUS1.rotation.y = Math.PI / 2;
  group.add(bUS1);

  const bUS2 = createUSBuilding3D({ width: 2.2, height: 3.8, depth: 1.8, brickHex: '#8d5b4c' });
  bUS2.position.set(-6.15, 0.14, -1.8);
  bUS2.rotation.y = Math.PI / 2;
  group.add(bUS2);

  const bUS3 = createUSBuilding3D({ width: 2.0, height: 2.9, depth: 1.8, brickHex: '#c47a52' });
  bUS3.position.set(-6.15, 0.14, 1.0);
  bUS3.rotation.y = Math.PI / 2;
  group.add(bUS3);

  // US Yellow Traffic Light planted firmly on outer US sidewalk
  const trafficLight = createTrafficLight3D();
  trafficLight.position.set(-5.05, 0.14, -3.2);
  group.add(trafficLight);

  // Compound Oak Trees on US sidewalk
  [
    [-5.18, -5.8, 0.92],
    [-5.20, -0.3, 0.85],
    [-5.15, 2.7, 0.95],
  ].forEach(([tx, tz, sc]) => {
    const tree = createCompoundTree3D('oak', sc);
    tree.position.set(tx, 0.14, tz);
    group.add(tree);
  });

  // Diegetic Metal Road Sign: "JALUR KANAN" planted on dry Center Promenade Sidewalk!
  // Positioned cleanly inside y = 18%-34% hero zone with generous 9:16 side margins!
  const signUS = createDiegeticSignpost3D('JALUR KANAN', {
    subtitle: 'AMERIKA • EROPA',
    bgColor: '#1d4ed8',
    borderColor: '#ffffff',
    textColor: '#ffffff',
    subColor: '#fde047',
    poleHeight: 2.35,
    boardW: 1.32,
    boardH: 0.56,
  });
  signUS.position.set(-1.62, 0.14, -3.75);
  signUS.rotation.y = -0.14;
  group.add(signUS);

  // 5. INDONESIA SIDE ARCHITECTURE & PROPS (Right World: x > +4.8)
  const ruko1 = createIndoRuko3D({ width: 2.0, height: 2.75, depth: 1.65, wallHex: '#f6ead2', roofColor: 0xc8553d });
  ruko1.position.set(6.15, 0.14, -4.5);
  ruko1.rotation.y = -Math.PI / 2;
  group.add(ruko1);

  const ruko2 = createIndoRuko3D({ width: 2.1, height: 3.1, depth: 1.65, wallHex: '#e2f0e6', roofColor: 0xb84a32 });
  ruko2.position.set(6.15, 0.14, -1.7);
  ruko2.rotation.y = -Math.PI / 2;
  group.add(ruko2);

  const ruko3 = createIndoRuko3D({ width: 1.95, height: 2.6, depth: 1.65, wallHex: '#fce8cc', roofColor: 0xd9623b });
  ruko3.position.set(6.15, 0.14, 1.1);
  ruko3.rotation.y = -Math.PI / 2;
  group.add(ruko3);

  // Tropical Palm Trees on Indonesia sidewalk
  [
    [5.18, -5.7, 0.98],
    [5.18, -0.2, 0.90],
    [5.22, 2.6, 0.94],
  ].forEach(([tx, tz, sc]) => {
    const palm = createCompoundTree3D('palm', sc);
    palm.position.set(tx, 0.14, tz);
    group.add(palm);
  });

  // Diegetic Green Highway Sign: "JALUR KIRI" planted on dry Center Promenade Sidewalk!
  const signID = createDiegeticSignpost3D('JALUR KIRI', {
    subtitle: 'INDONESIA • JEPANG',
    bgColor: '#15803d',
    borderColor: '#ffffff',
    textColor: '#ffffff',
    subColor: '#fde047',
    poleHeight: 2.35,
    boardW: 1.32,
    boardH: 0.56,
  });
  signID.position.set(1.62, 0.14, -3.75);
  signID.rotation.y = 0.14;
  group.add(signID);

  // 6. Central Stone Pedestal + Spinning 3D Split-World Globe + Floating 3D '?' Icon!
  const globeStand = createMiniGlobeStand3D();
  globeStand.root.position.set(0, 0.23, -1.35);
  group.add(globeStand.root);

  const globeShadow = createSoftContactShadow(0.42, 0.42, 0.40);
  globeShadow.position.set(0, 0.235, -1.35);
  group.add(globeShadow);

  const qMark = createQuestionMark3D();
  qMark.position.set(0, 2.25, -1.35);
  qMark.scale.setScalar(0.001);
  group.add(qMark);

  // 7. Distant Horizon Rolling Hills + Multi-Puff 3D Clouds (Background Layer Depth!)
  const hillMat1 = createToonMaterial(0x528f44, { roughness: 0.92, outlineThickness: 0.0020 });
  const hillMat2 = createToonMaterial(0x69ab52, { roughness: 0.92, outlineThickness: 0.0020 });
  [
    [-8.5, -14.5, 6.2, 2.8, hillMat1],
    [0.0, -15.5, 7.5, 3.2, hillMat2],
    [8.8, -14.2, 6.4, 2.9, hillMat1],
  ].forEach(([hx, hz, rx, ry, mat]) => {
    const hill = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 14), mat);
    hill.scale.set(rx, ry, 4.2);
    hill.position.set(hx, -0.4, hz);
    group.add(hill);
  });

  const clouds = [];
  [
    [-5.2, 3.85, -10.8, 1.15],
    [-1.6, 4.25, -11.8, 1.35],
    [1.8, 4.10, -11.5, 1.25],
    [5.4, 3.85, -10.8, 1.18],
  ].forEach(([cx, cy, cz, sc]) => {
    const cl = createCloudPuff3D(sc);
    cl.position.set(cx, cy, cz);
    group.add(cl);
    clouds.push({ mesh: cl, baseX: cx });
  });

  // 8. Animated Stylized Compound Cars (Strict Right-Hand vs Left-Hand Traffic!)
  function addCar(opts, x, zBase, dirZ, speed) {
    const car = createStylizedCar3D(opts);
    car.root.position.set(x, 0.0, zBase);
    car.root.rotation.y = dirZ > 0 ? 0 : Math.PI;
    group.add(car.root);

    const sh = createSoftContactShadow(0.62, 1.05, 0.44);
    sh.position.set(x, 0.014, zBase);
    group.add(sh);

    return { car, shadow: sh, x, zBase, dirZ, speed };
  }

  const cars = [
    // US Road (RIGHT-HAND DRIVE):
    // Right lane (x = -2.75) drives forward (-Z), Left lane (x = -4.05) comes toward (+Z)
    addCar({ bodyColor: 0xeab308, roofColor: 0xfef08a }, -2.75, -0.4, -1, 1.05), // Yellow Taxi clearly framed on RIGHT lane
    addCar({ bodyColor: 0x2563eb, roofColor: 0x60a5fa }, -2.75, -5.8, -1, 1.05), // Blue Sedan ahead on RIGHT lane
    addCar({ bodyColor: 0xe63946, roofColor: 0xf8fafc }, -4.05, -4.4, 1, 0.95),  // Red Coupe oncoming on opposite RIGHT lane

    // Indonesia Road (LEFT-HAND DRIVE):
    // Left lane (x = +2.75) drives forward (-Z), Right lane (x = +4.05) comes toward (+Z)
    addCar({ bodyColor: 0x0ea5e9, roofColor: 0x0284c7, isAngkot: true }, 2.75, 4.4, -1, 1.02), // Indonesian Blue Angkot entering smoothly for Beat 1B!
    addCar({ bodyColor: 0xf8fafc, roofColor: 0xe2e8f0 }, 2.75, -1.8, -1, 1.02),                // White City Car ahead on LEFT lane!
    addCar({ bodyColor: 0xf97316, roofColor: 0xfed7aa }, 4.05, -8.5, 1, 0.96),                 // Orange Hatchback oncoming on opposite LEFT lane!
  ];

  // 9. Traveler Protagonist (Casual Travel Jacket + Backpack) standing safely on DRY Center Sidewalk!
  const traveler = createSetirCharacterRig({
    archetype: 'traveler',
    accentHex: '#2a9d8f',
    pantsColor: 0x334155,
  });
  traveler.root.position.set(-1.38, 0.14, -0.35);
  traveler.root.rotation.y = -0.75; // Turned 3/4 toward US right-hand road!
  group.add(traveler.root);

  const travelerShadow = createSoftContactShadow(0.38, 0.38, 0.45);
  travelerShadow.position.set(-1.38, 0.154, -0.35);
  group.add(travelerShadow);

  function update(t, camera, lights, whipBlurNode) {
    lights.setMood('beachDay');

    // Animate clouds gently
    clouds.forEach((c, idx) => {
      c.mesh.position.x = c.baseX + Math.sin(t * 0.25 + idx) * 0.45;
    });

    // Spin mini globe smoothly
    globeStand.globeMesh.rotation.y = t * 0.85;

    // Animate all cars looping smoothly along Z = [-9.5, +6.5]
    const span = 16.0;
    cars.forEach((c) => {
      let z = c.zBase + c.dirZ * c.speed * t;
      while (z < -9.5) z += span;
      while (z > 6.5) z -= span;
      c.car.root.position.z = z;
      c.shadow.position.z = z;
      c.car.spinWheels(t * c.speed * 5.2);
    });

    // Protagonist position & acting across the 3 beats of Babak 1!
    const pToIndo = smoothstep(5.05, 6.25, t);
    const pToCenter = smoothstep(9.85, 10.65, t);

    let charX = lerp(-1.55, 1.55, pToIndo);
    charX = lerp(charX, -1.08, pToCenter);
    let charZ = lerp(-0.95, -0.95, pToIndo);
    charZ = lerp(charZ, -1.15, pToCenter);

    let charRotY = lerp(-0.68, 0.68, pToIndo);
    charRotY = lerp(charRotY, 0.25, pToCenter);

    traveler.root.position.set(charX, 0.14, charZ);
    traveler.root.rotation.y = charRotY;
    travelerShadow.position.set(charX, 0.154, charZ);

    const isWalking = (pToIndo > 0.04 && pToIndo < 0.96) || (pToCenter > 0.04 && pToCenter < 0.96);

    if (t < 5.30) {
      // Beat 1A: Curious pointing toward US/Euro right-hand traffic!
      traveler.setExpression('curious');
      traveler.updatePose(t, {
        headRotY: -0.18 + Math.sin(t * 1.8) * 0.10,
        rightArmX: -0.95 + Math.sin(t * 3.0) * 0.08,
        rightArmZ: -0.28,
        rightElbowX: -0.22,
        leftArmX: -0.20,
        leftArmZ: 0.24,
        leftElbowX: -0.55,
      });
    } else if (t < 10.10) {
      // Beat 1B: Pointing proudly at Indonesian left-hand road!
      traveler.setExpression(isWalking ? 'neutral' : 'aha');
      traveler.updatePose(t, {
        walkPhase: t * 8.5,
        walkAmp: isWalking ? 0.9 : 0.0,
        headRotY: 0.16,
        leftArmX: isWalking ? 0 : -0.92 + Math.sin(t * 3.0) * 0.08,
        leftArmZ: 0.28,
        leftElbowX: -0.22,
        rightArmX: -0.18,
        rightArmZ: -0.22,
        rightElbowX: -0.45,
      });
    } else {
      // Beat 1C: Shrugging puzzled beside spinning split-world globe + bouncing '?'!
      traveler.setExpression('curious');
      traveler.updatePose(t, {
        walkPhase: t * 8.5,
        walkAmp: isWalking ? 0.8 : 0.0,
        headRotY: Math.sin(t * 2.5) * 0.14,
        headRotZ: 0.08,
        rightArmX: -0.68,
        rightArmZ: -0.52,
        rightElbowX: -0.65,
        leftArmX: -0.68,
        leftArmZ: 0.52,
        leftElbowX: -0.65,
      });
    }

    // Pop-in 3D '?' icon above globe at Beat 1C (10.25s -> 12.74s)
    const qPop = smoothstep(10.25, 10.62, t);
    const qScale = qPop > 0.001 ? qPop * (1.0 + Math.sin((t - 10.25) * 6.0) * 0.06) * 1.25 : 0.001;
    qMark.scale.setScalar(qScale);
    qMark.position.y = 2.28 + Math.sin(t * 4.2) * 0.07;
    qMark.rotation.y = Math.sin(t * 2.4) * 0.35;

    // 3/4 Cinematic Diorama Camera Choreography (generous 9:16 side margins so zero signs/heads crop!):
    // Beat 1A (0.0 - 5.2s): 3/4 view over US Right-Hand Road + full Traveler + full JALUR KANAN sign
    // Beat 1B (5.2 - 10.0s): Smooth pan across promenade to Indonesia Left-Hand Road + full Traveler + full JALUR KIRI sign
    // Beat 1C (10.0 - 12.5s): Wide 3/4 dual-world reveal framing BOTH signs, BOTH roads, Globe, '?' & Traveler!
    let camX = lerp(-0.95, 0.95, pToIndo);
    let camY = lerp(2.42, 2.42, pToIndo);
    let camZ = lerp(4.85, 4.85, pToIndo);

    let lookX = lerp(-2.32, 2.32, pToIndo);
    let lookY = lerp(1.16, 1.16, pToIndo);
    let lookZ = lerp(-2.25, -2.25, pToIndo);

    // Subtle slow dolly-in during Beat 1A
    camZ -= clamp01(t / 5.0) * 0.18 * (1 - pToIndo);
    camX += Math.sin(t * 0.45) * 0.05;

    // Transition to Beat 1C wide dual-world split reveal (all signs & both roads unclipped!)
    camX = lerp(camX, 0.12, pToCenter);
    camY = lerp(camY, 2.82, pToCenter);
    camZ = lerp(camZ, 6.72, pToCenter);
    lookX = lerp(lookX, 0.0, pToCenter);
    lookY = lerp(lookY, 1.24, pToCenter);
    lookZ = lerp(lookZ, -2.35, pToCenter);

    // Fast Horizontal Whip-Pan Out to Babak 2 (12.48s -> 12.74s)
    const whipOut = smoothstep(12.48, 12.74, t);
    if (whipOut > 0.001) {
      camX += whipOut * 5.2;
      lookX += whipOut * 8.5;
      const blurPx = Math.sin(whipOut * Math.PI) * 28.0;
      if (whipBlurNode) whipBlurNode.setAttribute('stdDeviation', `${blurPx.toFixed(1)} 0`);
    }

    camera.position.set(camX, camY, camZ);
    camera.lookAt(lookX, lookY, lookZ);
  }

  return { group, update };
}
