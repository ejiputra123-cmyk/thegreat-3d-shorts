import * as THREE from 'three';
import {
  createToonMaterial,
  createSoftContactShadow,
} from '../toonMaterials.js';
import {
  createDirtRoadTexture,
  createGrassTexture,
  createWoodPlankTexture,
  createBrickFacadeTexture,
} from './setirTextures.js';
import {
  createSetirCharacterRig,
  createHorseRig,
  createRidingWhip3D,
} from './setirRig.js';
import {
  createConestogaWagon3D,
  createDiegeticSignpost3D,
  createCompoundTree3D,
  createCloudPuff3D,
} from './setirProps.js';

function clamp01(x) { return Math.max(0, Math.min(1, x)); }
function smoothstep(a, b, x) { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); }
function lerp(a, b, t) { return a + (b - a) * t; }

/**
 * BABAK 3 (33.00s - 50.82s) — Jalan Raya Abad ke-18: Kereta Barang Kuda & Kusir di Kiri
 *
 * Historical & Geometric Accuracy:
 * - Hero Conestoga Freight Wagon drives toward camera (+Z) on ITS RIGHT LANE (x = -0.82),
 *   pulled by 2 pairs of horses (4 horses total).
 * - Coachman sits cleanly on the REAR-LEFT HORSE (x = -0.44, closer to road center x = 0!),
 *   cracking his whip with his RIGHT hand (-X) over the team while peeking left (+X) to
 *   watch wheel clearance against the oncoming wagon passing on x = +1.08 (-Z)!
 */
export function createSetirAct3Scene() {
  const group = new THREE.Group();
  group.name = 'setir_act3_conestoga_wagon';

  // 1. 18th-Century Countryside Meadow & Wide Dirt Road (top y = 0.000)
  const grassMat = createToonMaterial(0xffffff, {
    map: createGrassTexture('#6f8f42', 8, 8),
    roughness: 0.92,
    outlineThickness: 0.0001,
  });
  const ground = new THREE.Mesh(new THREE.BoxGeometry(36, 0.40, 36), grassMat);
  ground.position.set(0, -0.215, -4);
  ground.receiveShadow = true;
  ground.userData.noOutline = true;
  group.add(ground);

  const dirtMat = createToonMaterial(0xffffff, {
    map: createDirtRoadTexture(1.8, 7),
    roughness: 0.92,
    outlineThickness: 0.0001,
  });
  const road = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.08, 28), dirtMat);
  road.position.set(0, -0.04, -3);
  road.receiveShadow = true;
  road.userData.noOutline = true;
  group.add(road);

  // Rustic wooden split-rail fences + wooden cargo barrels on roadside
  const woodMat = createToonMaterial(0xffffff, {
    map: createWoodPlankTexture('#754a28', 1, 1),
    roughness: 0.88,
    outlineThickness: 0.0024,
  });
  for (let z = -10; z <= 5; z += 2.0) {
    [-2.25, 2.25].forEach((fx) => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.72, 0.11), woodMat);
      post.position.set(fx, 0.36, z);
      post.castShadow = true;
      group.add(post);
      if (z < 4.5) {
        [0.24, 0.52].forEach((ry) => {
          const rail = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.07, 2.02), woodMat);
          rail.position.set(fx, ry, z + 1.0);
          group.add(rail);
        });
      }
    });
  }

  // Stacked wooden cargo barrels on right shoulder
  const barrelMat = createToonMaterial(0x7c4824, { outlineThickness: 0.0022 });
  const hoopMat = createToonMaterial(0x334155, { outline: false });
  [
    [2.65, -2.2],
    [2.95, -1.65],
    [-2.75, 0.6],
  ].forEach(([bx, bz]) => {
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.58, 12), barrelMat);
    b.position.set(bx, 0.30, bz);
    b.castShadow = true;
    group.add(b);
    const h = new THREE.Mesh(new THREE.CylinderGeometry(0.248, 0.248, 0.05, 12), hoopMat);
    h.position.set(bx, 0.44, bz);
    group.add(h);
  });

  // 2. 18th-Century Stone & Timber Tavern Facade on left background (Background Depth!)
  const tavern = new THREE.Group();
  tavern.position.set(-4.1, 0.0, -5.8);
  tavern.rotation.y = 0.42;
  const tavBody = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 2.6, 2.0),
    createToonMaterial(0xffffff, { map: createBrickFacadeTexture('#9c6e54', 2, 2), roughness: 0.88, outlineThickness: 0.0028 })
  );
  tavBody.position.y = 1.3;
  tavBody.castShadow = true;
  tavern.add(tavBody);
  const tavRoof = new THREE.Mesh(
    new THREE.ConeGeometry(2.1, 1.15, 4),
    createToonMaterial(0x6e3b24, { roughness: 0.88, outlineThickness: 0.0028 })
  );
  tavRoof.rotation.y = Math.PI / 4;
  tavRoof.position.y = 3.16;
  tavRoof.castShadow = true;
  tavern.add(tavRoof);
  const tavChimney = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.9, 0.38), createToonMaterial(0x7c5a48, { outlineThickness: 0.0022 }));
  tavChimney.position.set(0.65, 3.45, -0.2);
  tavern.add(tavChimney);
  group.add(tavern);

  // Compound Trees, Hills & Clouds
  [
    [-3.5, -1.6, 'oak', 1.02],
    [-3.8, -8.5, 'pine', 1.12],
    [3.5, -6.2, 'oak', 1.08],
    [3.8, -2.5, 'pine', 0.98],
    [3.4, 1.8, 'oak', 0.92],
  ].forEach(([tx, tz, kind, sc]) => {
    const tr = createCompoundTree3D(kind, sc);
    tr.position.set(tx, 0.0, tz);
    group.add(tr);
  });

  [
    [-7.5, -14.5, 6.5, 2.6, 0x627c3d],
    [0.5, -15.2, 7.2, 2.9, 0x728e48],
    [8.2, -14.2, 6.2, 2.5, 0x5c7538],
  ].forEach(([hx, hz, rx, ry, col]) => {
    const h = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), createToonMaterial(col, { outlineThickness: 0.0020 }));
    h.scale.set(rx, ry, 4.0);
    h.position.set(hx, -0.3, hz);
    group.add(h);
  });

  const clouds = [];
  [
    [-4.0, 4.3, -11.4, 1.2],
    [1.8, 4.6, -12.0, 1.35],
    [5.6, 4.1, -11.0, 1.15],
  ].forEach(([cx, cy, cz, sc]) => {
    const cl = createCloudPuff3D(sc);
    cl.position.set(cx, cy, cz);
    group.add(cl);
    clouds.push({ mesh: cl, baseX: cx });
  });

  // 3. Diegetic Wooden Signpost: "ABAD KE-18: KANAN" planted cleanly in left roadside grass (y = 16%-28%!)
  const sign18 = createDiegeticSignpost3D('ABAD KE-18: KANAN', {
    subtitle: 'PRANCIS • AMERIKA',
    bgColor: '#7c4420',
    borderColor: '#fde68a',
    textColor: '#fffbeb',
    subColor: '#fde047',
    woodStyle: true,
    poleHeight: 2.45,
    boardW: 1.56,
    boardH: 0.58,
  });
  sign18.position.set(-1.85, 0.0, -5.85);
  sign18.rotation.y = 0.18;
  group.add(sign18);

  // 4. HERO CONESTOGA FREIGHT WAGON + 4 DRAFT HORSES + COACHMAN ON REAR-LEFT HORSE!
  // Travels toward camera (+Z) along ITS RIGHT LANE (x = -0.82)!
  const heroRig = new THREE.Group();
  heroRig.position.set(-0.82, 0.0, -2.0);
  group.add(heroRig);

  const heroWagon = createConestogaWagon3D();
  heroWagon.root.position.set(0, 0, -1.75);
  heroRig.add(heroWagon.root);

  const wagonShadow = createSoftContactShadow(0.88, 1.35, 0.44);
  wagonShadow.position.set(0, 0.014, -1.75);
  heroRig.add(wagonShadow);

  // 2 Pairs of Draft Horses (Rear pair at z = 0.25, Front pair at z = 1.65)
  // Facing +Z -> LEFT horse is +X (+0.38), RIGHT horse is -X (-0.38)!
  const teamHorses = [];
  const teamSpecs = [
    { x: 0.38, z: 0.28, coat: 0x7c4824, hasSaddle: true, isCoachmanHorse: true }, // REAR-LEFT HORSE!
    { x: -0.38, z: 0.28, coat: 0x9b6236, hasSaddle: false, isCoachmanHorse: false }, // Rear-Right
    { x: 0.38, z: 1.62, coat: 0x6e4020, hasSaddle: false, isCoachmanHorse: false }, // Front-Left
    { x: -0.38, z: 1.62, coat: 0x8f5930, hasSaddle: false, isCoachmanHorse: false }, // Front-Right
  ];
  let rearLeftHorse = null;
  teamSpecs.forEach((sp, idx) => {
    const h = createHorseRig({
      coatColor: sp.coat,
      maneColor: 0x24140a,
      blanketColor: 0x92400e,
      hasSaddle: sp.hasSaddle,
    });
    h.root.position.set(sp.x, 0.0, sp.z);
    heroRig.add(h.root);
    const hs = createSoftContactShadow(0.36, 0.65, 0.38);
    hs.position.set(sp.x, 0.014, sp.z);
    heroRig.add(hs);
    teamHorses.push({ horse: h, phase: idx * 0.9 });
    if (sp.isCoachmanHorse) rearLeftHorse = h;
  });

  // Leather Harness Reins linking horses to wagon tongue cleanly
  const reinMat = createToonMaterial(0x3a2010, { outline: false });
  [-0.38, 0.38].forEach((hx) => {
    const trace = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 2.35, 6), reinMat);
    trace.rotation.x = Math.PI / 2;
    trace.position.set(hx, 0.78, 0.48);
    heroRig.add(trace);
  });

  // COACHMAN sitting squarely on the REAR-LEFT HORSE saddleMount (hipsY === saddleTopY!)
  const coachman = createSetirCharacterRig({
    archetype: 'coachman',
    pantsColor: 0x3b2c20,
    shoeColor: 0x2a1b10,
  });
  coachman.root.position.set(0, -0.02, -0.02);
  rearLeftHorse.saddleMount.add(coachman.root);

  // Riding Whip solidly attached to Coachman's RIGHT hand (-X -> free to swing over team!)
  const whip = createRidingWhip3D();
  whip.rotation.set(0.35, 0, -0.15);
  coachman.rightHandMount.add(whip);

  // 5. ONCOMING PASSING WAGON on the other right-hand lane (x = +1.08, heading -Z!)
  const rivalRig = new THREE.Group();
  rivalRig.position.set(1.08, 0.0, 5.5);
  rivalRig.rotation.y = Math.PI; // Facing -Z (ITS RIGHT LANE!)
  group.add(rivalRig);

  const rivalWagon = createConestogaWagon3D();
  rivalWagon.root.position.set(0, 0, -1.65);
  rivalRig.add(rivalWagon.root);

  const rivalHorseL = createHorseRig({ coatColor: 0x5c3820, maneColor: 0x1a0e06, hasSaddle: true, blanketColor: 0x7f1d1d });
  rivalHorseL.root.position.set(0.36, 0.0, 0.35);
  rivalRig.add(rivalHorseL.root);

  const rivalHorseR = createHorseRig({ coatColor: 0x6e4428, maneColor: 0x1a0e06, hasSaddle: false });
  rivalHorseR.root.position.set(-0.36, 0.0, 0.35);
  rivalRig.add(rivalHorseR.root);

  const rivalCoachman = createSetirCharacterRig({ archetype: 'coachman', pantsColor: 0x2f3542 });
  rivalCoachman.root.position.set(0, -0.02, -0.02);
  rivalHorseL.saddleMount.add(rivalCoachman.root);

  function update(t, camera, lights, whipBlurNode) {
    lights.setMood('goldenFinale');
    const localT = t - 33.00;

    clouds.forEach((c, idx) => {
      c.mesh.position.x = c.baseX + Math.sin(t * 0.22 + idx) * 0.35;
    });

    // Hero Conestoga rolls steadily forward (+Z) along its RIGHT lane (x = -0.82)
    const rollZ = lerp(-2.6, 0.35, clamp01(localT / 17.5));
    heroRig.position.z = rollZ;
    heroWagon.spinWheels(localT * 2.2);
    teamHorses.forEach((th) => th.horse.updateGait(t, 0.88, th.phase));

    // Coachman cracks whip with RIGHT hand during 42.4s - 46.2s, peeks LEFT (+X) at oncoming wheels 46.5s - 50.6s!
    const whipActive = smoothstep(42.2, 43.2, t) * (1.0 - smoothstep(46.2, 47.0, t));
    const peekLeft = smoothstep(46.2, 47.2, t);
    const whipSwing = Math.sin(t * 5.2) * (0.28 + whipActive * 0.42);

    coachman.setExpression(peekLeft > 0.4 ? 'determined' : 'aha');
    coachman.updatePose(t, {
      baseY: 0.08,
      idleAmp: 0.5,
      bodyTiltZ: -peekLeft * 0.14, // Leans slightly LEFT (+X) to check wheel clearance!
      headRotY: lerp(-0.08, 0.42, peekLeft),
      rightArmX: -1.18 + whipSwing,
      rightArmZ: -0.25 - whipActive * 0.15,
      rightElbowX: -0.35 + whipSwing * 0.4,
      leftArmX: -0.78, // Holding reins
      leftArmZ: 0.16,
      leftElbowX: -0.42,
      rightHipX: -0.32,
      rightHipZ: -0.46,
      rightKneeX: 0.58,
      leftHipX: -0.32,
      leftHipZ: 0.46,
      leftKneeX: 0.58,
    });

    // Rival oncoming wagon only enters for Beat 3C (45.8s - 50.8s) so 3A/3B camera is 100% unobstructed!
    rivalRig.visible = t >= 45.6;
    const rivalZ = lerp(4.8, -3.8, smoothstep(45.8, 50.8, t));
    rivalRig.position.z = rivalZ;
    rivalWagon.spinWheels(localT * 2.4);
    rivalHorseL.updateGait(t, 0.92, 0.5);
    rivalHorseR.updateGait(t, 0.92, 2.0);
    rivalCoachman.setExpression('neutral');
    rivalCoachman.updatePose(t, {
      baseY: 0.08,
      idleAmp: 0.4,
      rightArmX: -0.82,
      rightArmZ: -0.22,
      leftArmX: -0.78,
      leftArmZ: 0.18,
      rightHipX: -0.32,
      rightHipZ: -0.46,
      rightKneeX: 0.58,
      leftHipX: -0.32,
      leftHipZ: 0.46,
      leftKneeX: 0.58,
    });

    // Camera Choreography (3/4 tracking shot with generous 9:16 margins):
    // 33.0 - 42.2s: Medium-wide 3/4 establishing showing giant Conestoga wagon + 4 horses + FULL ABAD KE-18 sign
    // 42.2 - 46.4s: Push-in smoothly toward Coachman sitting on Rear-Left horse cracking whip with right hand!
    // 46.4 - 50.8s: Elevated 3/4 view cleanly showing BOTH wagons passing wheel-to-wheel in front of lens!
    const pCoachman = smoothstep(41.8, 43.2, t);
    const pPass = smoothstep(46.0, 47.4, t);

    let camX = lerp(1.72, 1.38, pCoachman);
    camX = lerp(camX, 0.75, pPass);
    let camY = lerp(2.45, 2.15, pCoachman);
    camY = lerp(camY, 2.78, pPass);
    let camZ = lerp(rollZ + 5.25, rollZ + 3.85, pCoachman);
    camZ = lerp(camZ, rollZ + 5.45, pPass);

    let lookX = lerp(-0.82, -0.52, pCoachman);
    lookX = lerp(lookX, 0.08, pPass);
    let lookY = lerp(1.22, 1.28, pCoachman);
    let lookZ = lerp(rollZ - 0.95, rollZ + 0.05, pCoachman);
    lookZ = lerp(lookZ, rollZ - 1.15, pPass);

    // Whip-pan IN from Babak 2 (33.00s -> 33.20s)
    const whipIn = 1.0 - smoothstep(33.00, 33.20, t);
    if (whipIn > 0.001) {
      camX -= whipIn * 4.6;
      lookX -= whipIn * 6.8;
      const blurPx = Math.sin(whipIn * Math.PI) * 26.0;
      if (whipBlurNode) whipBlurNode.setAttribute('stdDeviation', `${blurPx.toFixed(1)} 0`);
    }

    // Whip-pan OUT to Babak 4 (50.62s -> 50.82s)
    const whipOut = smoothstep(50.62, 50.82, t);
    if (whipOut > 0.001) {
      camX += whipOut * 4.8;
      lookX += whipOut * 7.6;
      const blurPx = Math.sin(whipOut * Math.PI) * 28.0;
      if (whipBlurNode) whipBlurNode.setAttribute('stdDeviation', `${blurPx.toFixed(1)} 0`);
    }

    camera.position.set(camX, camY, camZ);
    camera.lookAt(lookX, lookY, lookZ);
  }

  return { group, update };
}
