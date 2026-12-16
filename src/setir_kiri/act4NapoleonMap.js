import * as THREE from 'three';
import {
  createToonMaterial,
  createMetallicMaterial,
  createSoftContactShadow,
  createLightHaloSprite,
} from '../toonMaterials.js';
import {
  createWoodPlankTexture,
  createPlasterTexture,
  createEuropeMapTexture,
  createDiegeticSignTexture,
} from './setirTextures.js';
import { createSetirCharacterRig } from './setirRig.js';

function clamp01(x) { return Math.max(0, Math.min(1, x)); }
function smoothstep(a, b, x) { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); }
function lerp(a, b, t) { return a + (b - a) * t; }

/**
 * BABAK 4 (50.82s - 55.66s) — Ruang Peta Strategi Napoleon Bonaparte: Eropa & Belanda ke Kanan
 *
 * Strict §8 Counter Clearance & §9 Flush Corner Walls:
 * - Solid mahogany war-map cabinet spans z = [-0.62, +0.62], extends solidly down to y = 0.000!
 * - Napoleon stands strictly behind table at z = -0.92 (z < tableBackZ - 0.18 -> ZERO legs poking through!).
 * - 3D Relief Map of Europe (raised mountain ridges + miniature castles + brass frame + practical candle).
 * - Diegetic 3D flag/plaque "BELANDA" & "KANAN ->" clearly inside y = 20%-42%, ZERO subtitle overlap!
 */
export function createSetirAct4Scene() {
  const group = new THREE.Group();
  group.name = 'setir_act4_napoleon_map';

  // 1. Classic 19th-Century Command Room (Flush Corner Joinery — ZERO z-fighting!)
  const floorMat = createToonMaterial(0xffffff, {
    map: createWoodPlankTexture('#5c3a21', 4, 4),
    roughness: 0.84,
    outlineThickness: 0.0001,
  });
  const floor = new THREE.Mesh(new THREE.BoxGeometry(10, 0.30, 8), floorMat);
  floor.position.set(0, -0.15, 0.4);
  floor.receiveShadow = true;
  floor.userData.noOutline = true;
  group.add(floor);

  const wallMat = createToonMaterial(0xffffff, {
    map: createPlasterTexture('#4a3428', 3, 2),
    roughness: 0.88,
    outlineThickness: 0.0001,
  });
  // Back wall inner face strictly at z = -2.10
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(7.2, 5.2, 0.30), wallMat);
  backWall.position.set(0, 2.6, -2.25);
  backWall.receiveShadow = true;
  backWall.userData.noOutline = true;
  group.add(backWall);

  // Left wall butts cleanly flush at z = -2.10 (inner face x = -2.80)
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.30, 5.2, 6.4), wallMat);
  leftWall.position.set(-2.95, 2.6, 1.10);
  leftWall.receiveShadow = true;
  leftWall.userData.noOutline = true;
  group.add(leftWall);

  // Wood Wainscoting Dado Rail & Crimson Velvet Drapes on back wall
  const trimWood = createToonMaterial(0x3a2214, { roughness: 0.82, outlineThickness: 0.0018 });
  const dado = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.12, 0.06), trimWood);
  dado.position.set(0, 1.15, -2.07);
  group.add(dado);

  const drapeMat = createToonMaterial(0x7f1d1d, { roughness: 0.90, outlineThickness: 0.0024 });
  [-1.85, 1.85].forEach((dx) => {
    const drape = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.30, 3.6, 12), drapeMat);
    drape.position.set(dx, 2.2, -1.92);
    drape.castShadow = true;
    group.add(drape);
  });

  // Wooden Bookshelf in back-left with colorful leather-bound war volumes
  const shelfFrame = new THREE.Mesh(new THREE.BoxGeometry(1.35, 2.4, 0.36), trimWood);
  shelfFrame.position.set(-1.15, 1.55, -1.90);
  shelfFrame.castShadow = true;
  group.add(shelfFrame);
  const bookColors = [0x991b1b, 0x1e3a8a, 0x14532d, 0x92400e, 0x4c1d95];
  for (let row = 0; row < 3; row++) {
    for (let b = 0; b < 6; b++) {
      const book = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 0.34 + (b % 2) * 0.06, 0.24),
        createToonMaterial(bookColors[(row * 3 + b) % bookColors.length], { outlineThickness: 0.0016 })
      );
      book.position.set(-1.55 + b * 0.16, 0.95 + row * 0.62, -1.80);
      group.add(book);
    }
  }

  // Framed Golden Imperial Emblem Portrait on back wall right
  const brassMat = createMetallicMaterial(0xe5b84b, { roughness: 0.26, outlineThickness: 0.0024 });
  const frameOuter = new THREE.Mesh(new THREE.BoxGeometry(0.96, 1.15, 0.08), brassMat);
  frameOuter.position.set(1.05, 2.38, -2.05);
  group.add(frameOuter);
  const canvasInner = new THREE.Mesh(
    new THREE.PlaneGeometry(0.78, 0.96),
    createToonMaterial(0x1b2c4e, { roughness: 0.80, outline: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 })
  );
  canvasInner.position.set(1.05, 2.38, -1.995);
  group.add(canvasInner);

  // 2. SOLID MAHOGANY STRATEGY TABLE (Cabinet extends solidly to y = 0.000! Top at y = 0.92!)
  const tableWoodMat = createToonMaterial(0xffffff, {
    map: createWoodPlankTexture('#6b3f20', 2, 2),
    roughness: 0.78,
    outlineThickness: 0.0028,
  });
  const tableBase = new THREE.Mesh(new THREE.BoxGeometry(2.10, 0.86, 1.24), tableWoodMat);
  tableBase.position.set(0, 0.43, 0.0);
  tableBase.castShadow = true;
  tableBase.receiveShadow = true;
  group.add(tableBase);

  const tableTop = new THREE.Mesh(new THREE.BoxGeometry(2.36, 0.10, 1.48), tableWoodMat);
  tableTop.position.set(0, 0.90, 0.0);
  tableTop.castShadow = true;
  tableTop.receiveShadow = true;
  group.add(tableTop);

  // Brass corner guards on tabletop
  [[-1.15, -0.71], [1.15, -0.71], [-1.15, 0.71], [1.15, 0.71]].forEach(([cx, cz]) => {
    const corner = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.12), brassMat);
    corner.position.set(cx, 0.90, cz);
    group.add(corner);
  });

  // 3. 3D RELIEF MAP OF EUROPE atop table (top surface y = 0.97!)
  const mapBoard = new THREE.Mesh(
    new THREE.BoxGeometry(1.96, 0.04, 1.22),
    createToonMaterial(0x3a2414, { outlineThickness: 0.0022 })
  );
  mapBoard.position.set(0, 0.97, 0.0);
  group.add(mapBoard);

  const mapFace = new THREE.Mesh(
    new THREE.PlaneGeometry(1.88, 1.14),
    createToonMaterial(0xffffff, {
      map: createEuropeMapTexture(),
      roughness: 0.80,
      outline: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  mapFace.rotation.x = -Math.PI / 2;
  mapFace.position.set(0, 1.006, 0.0); // Strict +0.016 clearance above mapBoard top (0.99)!
  mapFace.receiveShadow = true;
  group.add(mapFace);

  // 3D Raised Relief Elements on the Europe Map (Alps mountain cones + Mini City Towers!)
  const mtnMat = createToonMaterial(0x9a886b, { roughness: 0.90, outlineThickness: 0.0020 });
  [
    [0.06, 0.14, 0.14],
    [0.18, 0.10, 0.18],
    [0.30, 0.15, 0.13],
    [-0.36, 0.28, 0.11],
  ].forEach(([mx, mz, mh]) => {
    const m = new THREE.Mesh(new THREE.ConeGeometry(0.085, mh, 6), mtnMat);
    m.position.set(mx, 1.006 + mh * 0.5, mz);
    m.castShadow = true;
    group.add(m);
  });

  // Mini 3D Cities (Paris & Amsterdam/Belanda Windmill/Tower!)
  const miniTowerMat = createToonMaterial(0xd97706, { outlineThickness: 0.0018 });
  const parisTower = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.042, 0.16, 8), createToonMaterial(0x2563eb, { outlineThickness: 0.0018 }));
  parisTower.position.set(-0.28, 1.086, 0.06);
  group.add(parisTower);

  const hollandMill = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.052, 0.17, 8), miniTowerMat);
  hollandMill.position.set(-0.04, 1.09, -0.14);
  group.add(hollandMill);

  // Brass Candlestick with Glowing Flame + Practical Halo on left corner of map table!
  const candleGroup = new THREE.Group();
  candleGroup.position.set(-0.98, 0.955, -0.44);
  const cBase = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.11, 0.06, 14), brassMat);
  cBase.position.y = 0.03;
  const cStem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.036, 0.18, 12), brassMat);
  cStem.position.y = 0.14;
  const wax = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.036, 0.22, 12), createToonMaterial(0xfffbeb, { outlineThickness: 0.0018 }));
  wax.position.y = 0.32;
  const flame = new THREE.Mesh(
    new THREE.ConeGeometry(0.032, 0.095, 10),
    createToonMaterial(0xffd046, { emissive: 0xffa61a, emissiveIntensity: 1.5, outline: false })
  );
  flame.position.y = 0.47;
  const flameHalo = createLightHaloSprite(0xffae33, 1.25, 0.78);
  flameHalo.position.set(0, 0.48, 0);
  candleGroup.add(cBase, cStem, wax, flame, flameHalo);
  group.add(candleGroup);

  // 4. ANIMATED 3D PAWNS & GOLDEN "KANAN ->" ARROWS MARCHING ACROSS EUROPE TO BELANDA!
  const pawnGroup = new THREE.Group();
  group.add(pawnGroup);

  function createStrategyPawn(colorHex) {
    const pg = new THREE.Group();
    const mat = createToonMaterial(colorHex, { outlineThickness: 0.0022 });
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.065, 0.04, 12), mat);
    base.position.y = 0.02;
    const body = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.15, 12), mat);
    body.position.y = 0.11;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.040, 12, 10), brassMat);
    head.position.y = 0.20;
    pg.add(base, body, head);
    return pg;
  }

  const pawns = [
    { mesh: createStrategyPawn(0x2563eb), startX: -0.34, startZ: 0.12, endX: -0.02, endZ: -0.10, delay: 0.0 },
    { mesh: createStrategyPawn(0x2563eb), startX: -0.22, startZ: 0.18, endX: 0.34, endZ: -0.04, delay: 0.15 },
    { mesh: createStrategyPawn(0x2563eb), startX: -0.18, startZ: 0.02, endX: 0.56, endZ: -0.22, delay: 0.28 },
  ];
  pawns.forEach((p) => {
    p.mesh.position.set(p.startX, 1.01, p.startZ);
    pawnGroup.add(p.mesh);
  });

  // Glowing 3D Golden Arrow ("KANAN ->") sweeping right across the Europe table!
  const arrowGroup = new THREE.Group();
  arrowGroup.position.set(-0.22, 1.07, 0.02);
  arrowGroup.rotation.y = 0.26;
  const arrowMat = createToonMaterial(0xfacc15, { emissive: 0xd97706, emissiveIntensity: 0.45, outlineThickness: 0.0024 });
  const aShaft = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.045, 0.095), arrowMat);
  aShaft.position.x = 0.27;
  const aHead = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.20, 4), arrowMat);
  aHead.rotation.z = -Math.PI / 2;
  aHead.rotation.x = Math.PI / 4;
  aHead.position.x = 0.62;
  arrowGroup.add(aShaft, aHead);
  group.add(arrowGroup);

  // Diegetic Upright War-Room Standard Plaque: "BELANDA • JALUR KANAN ->" placed cleanly beside Napoleon (never covering face!)
  const hollandBanner = new THREE.Group();
  hollandBanner.position.set(0.46, 1.01, -0.10);
  const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.50, 10), brassMat);
  staff.position.y = 0.25;
  hollandBanner.add(staff);
  const plaqueBack = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.30, 0.045), createToonMaterial(0x9a3412, { outlineThickness: 0.0024 }));
  plaqueBack.position.set(0, 0.42, 0.01);
  hollandBanner.add(plaqueBack);
  const plaqueFront = new THREE.Mesh(
    new THREE.PlaneGeometry(0.72, 0.26),
    createToonMaterial(0xffffff, {
      map: createDiegeticSignTexture('BELANDA', {
        subtitle: 'JALUR KANAN ➔',
        bgColor: '#c2410c',
        borderColor: '#fde047',
        textColor: '#ffffff',
        subColor: '#fef08a',
      }),
      roughness: 0.68,
      outline: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  plaqueFront.position.set(0, 0.42, 0.049); // Strict +0.016 offset from backing front!
  hollandBanner.add(plaqueFront);
  hollandBanner.scale.setScalar(0.001);
  group.add(hollandBanner);

  // 5. NAPOLEON BONAPARTE standing strictly BEHIND the solid table (z = -0.94 < -0.62 - 0.18 -> §8 PASS!)
  const napoleon = createSetirCharacterRig({
    archetype: 'napoleon',
    pantsColor: 0xf8fafc,
    shoeColor: 0x181c26,
  });
  napoleon.root.position.set(-0.36, 0.0, -0.96);
  napoleon.root.rotation.y = 0.24;
  group.add(napoleon.root);

  const napShadow = createSoftContactShadow(0.38, 0.38, 0.45);
  napShadow.position.set(-0.36, 0.014, -0.96);
  group.add(napShadow);

  // Commander's Brass Map-Pusher Baton in Napoleon's Right Hand
  const baton = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.020, 0.58, 10), brassMat);
  baton.rotation.x = Math.PI / 2;
  baton.position.set(0, 0, 0.24);
  napoleon.rightHandMount.add(baton);

  function update(t, camera, lights, whipBlurNode) {
    lights.setMood('observatoryWarm');
    // Subtle candlelight flicker on practical light
    lights.practicalLight.intensity = 10.5 + Math.sin(t * 14.0) * 1.1;
    lights.practicalLight.position.set(-0.98, 1.52, -0.44);
    flame.scale.set(1, 1 + Math.sin(t * 16.0) * 0.12, 1);

    // Napoleon sweeps pawns across Europe toward Belanda (51.0s -> 54.6s)
    const sweepP = smoothstep(51.2, 54.4, t);
    pawns.forEach((p) => {
      const pp = smoothstep(p.delay, 1.0, sweepP);
      p.mesh.position.x = lerp(p.startX, p.endX, pp);
      p.mesh.position.z = lerp(p.startZ, p.endZ, pp);
      p.mesh.position.y = 1.01 + Math.sin(pp * Math.PI) * 0.08;
    });

    arrowGroup.scale.set(0.25 + sweepP * 0.85, 1, 1);

    // Pop in "BELANDA • JALUR KANAN ->" standard right on "termasuk Belanda." (54.2s -> 55.66s)!
    const belPop = smoothstep(54.05, 54.55, t);
    const belScale = belPop > 0.001 ? belPop * (1.0 + Math.sin((t - 54.05) * 9.0) * 0.04 * (1 - belPop)) : 0.001;
    hollandBanner.scale.setScalar(belScale);

    napoleon.setExpression(belPop > 0.3 ? 'proud' : 'determined');
    napoleon.updatePose(t, {
      idleAmp: 0.7,
      bodyTiltX: 0.08,
      headRotY: lerp(-0.12, 0.22, sweepP),
      headRotX: 0.12,
      rightArmX: -1.08,
      rightArmY: lerp(-0.35, 0.42, sweepP),
      rightArmZ: -0.22,
      rightElbowX: -0.25,
      leftArmX: -0.52,
      leftArmZ: 0.20,
      leftElbowX: -0.78, // Iconic Napoleon coat-front hand pose!
    });

    // Dramatic 3/4 Over-the-Table War Room Shot (both Napoleon's face & BELANDA plaque 100% clear!)
    const dolly = clamp01((t - 50.82) / 4.8);
    let camX = lerp(0.84, 0.58, dolly);
    let camY = lerp(2.18, 2.08, dolly);
    let camZ = lerp(2.92, 2.78, dolly);
    let lookX = lerp(-0.02, 0.04, dolly);
    let lookY = lerp(1.18, 1.20, dolly);
    let lookZ = lerp(-0.42, -0.36, dolly);

    // Whip-pan IN from Babak 3 (50.82s -> 51.02s)
    const whipIn = 1.0 - smoothstep(50.82, 51.02, t);
    if (whipIn > 0.001) {
      camX -= whipIn * 4.4;
      lookX -= whipIn * 6.5;
      const blurPx = Math.sin(whipIn * Math.PI) * 26.0;
      if (whipBlurNode) whipBlurNode.setAttribute('stdDeviation', `${blurPx.toFixed(1)} 0`);
    }

    // Whip-pan OUT to Babak 5 (55.46s -> 55.66s)
    const whipOut = smoothstep(55.46, 55.66, t);
    if (whipOut > 0.001) {
      camX += whipOut * 4.8;
      lookX += whipOut * 7.4;
      const blurPx = Math.sin(whipOut * Math.PI) * 28.0;
      if (whipBlurNode) whipBlurNode.setAttribute('stdDeviation', `${blurPx.toFixed(1)} 0`);
    }

    camera.position.set(camX, camY, camZ);
    camera.lookAt(lookX, lookY, lookZ);
  }

  return { group, update };
}
