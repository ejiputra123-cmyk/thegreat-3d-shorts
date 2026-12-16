import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { createToonMaterial, createFlatMaterial } from '../toonMaterials.js';
import {
  createWoodPlankTexture,
  createCeramicTileTexture,
} from './cabaiTextures.js';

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

function createLabelTex(text, bg, fg, border, sub = '') {
  const w = 440;
  const h = 180;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = border;
  ctx.lineWidth = 12;
  ctx.strokeRect(6, 6, w - 12, h - 12);
  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 66px "Arial Black", sans-serif';
  if (sub) {
    ctx.fillText(text, w / 2, h * 0.42, w - 50);
    ctx.font = '800 32px "Segoe UI", sans-serif';
    ctx.fillText(sub, w / 2, h * 0.76, w - 50);
  } else {
    ctx.fillText(text, w / 2, h / 2 + 2, w - 50);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCleanSparkleTex() {
  const s = 128;
  const c = document.createElement('canvas');
  c.width = s;
  c.height = s;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#38BDF8';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(64, 8);
  ctx.quadraticCurveTo(64, 64, 120, 64);
  ctx.quadraticCurveTo(64, 64, 64, 120);
  ctx.quadraticCurveTo(64, 64, 8, 64);
  ctx.quadraticCurveTo(64, 64, 64, 8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * BABAK 5 (53.98s - 66.50s) — HIGH-DETAIL 3D KITCHEN DIORAMA (3/4 ANGLE):
 * AIR PUTIH (spreads oily red capsaicin 3x wider!) vs SUSU + PROTEIN (soap-like micelle cleanup!)
 */
export function createCabaiAct5Scene() {
  const group = new THREE.Group();
  group.name = 'cabai_act5_water_vs_milk';

  // =========================================================================
  // 1. 3-LAYER CERAMIC TILE KITCHEN ARCHITECTURE (BACKGROUND + COUNTERTOP)
  // =========================================================================
  const tileTex = createCeramicTileTexture('#F7F5EE', '#CBD5E1', 5, 4);
  const tileMat = createToonMaterial(0xffffff, { map: tileTex, outline: false });
  const counterTex = createWoodPlankTexture({ baseHex: '#D8B384', grainHex: '#A67C4E', planks: 5, repeatX: 2, repeatY: 1 });
  const counterMat = createToonMaterial(0xffffff, { map: counterTex, outlineThickness: 0.0028 });
  const shelfMat = createToonMaterial(0x8c5830, { outlineThickness: 0.0024 });

  const backWall = new THREE.Mesh(new THREE.BoxGeometry(9.0, 5.2, 0.16), tileMat);
  backWall.position.set(1.0, 2.5, -1.65);
  backWall.receiveShadow = true;
  group.add(backWall);

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.16, 5.2, 5.5), tileMat);
  leftWall.position.set(-2.35, 2.5, 0.8);
  group.add(leftWall);

  // Sunny Kitchen Window Frame on left-back wall
  const winFrame = new THREE.Mesh(new RoundedBoxGeometry(1.15, 1.05, 0.12, 2, 0.02), shelfMat);
  winFrame.position.set(-0.95, 2.22, -1.55);
  group.add(winFrame);
  const winGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.98, 0.88), createFlatMaterial(0xdbeafe));
  winGlass.position.set(-0.95, 2.22, -1.48);
  group.add(winGlass);
  const winBarV = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.96, 0.05), shelfMat);
  winBarV.position.set(-0.95, 2.22, -1.46);
  group.add(winBarV);
  const winBarH = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.05, 0.05), shelfMat);
  winBarH.position.set(-0.95, 2.22, -1.46);
  group.add(winBarH);

  // Wooden Spice Shelf on right-back wall with oil bottle & herb jars
  const spiceShelf = new THREE.Mesh(new RoundedBoxGeometry(1.45, 0.06, 0.28, 2, 0.01), shelfMat);
  spiceShelf.position.set(1.55, 2.04, -1.45);
  group.add(spiceShelf);
  [
    [1.15, 0xca8a04, 0.28],
    [1.48, 0x16a34a, 0.19],
    [1.78, 0xdc2626, 0.22],
  ].forEach(([jx, col, h]) => {
    const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.072, h, 14), createToonMaterial(col, { outlineThickness: 0.0020 }));
    jar.position.set(jx, 2.07 + h / 2, -1.45);
    group.add(jar);
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.04, 12), createToonMaterial(0xfef3c7, { outline: false }));
    lid.position.set(jx, 2.09 + h, -1.45);
    group.add(lid);
  });

  // Wide Kitchen Countertop (top strictly at y = 0.78!)
  const COUNTER_Y = 0.78;
  const counter = new THREE.Mesh(new RoundedBoxGeometry(7.2, 0.14, 2.4, 3, 0.03), counterMat);
  counter.position.set(1.0, COUNTER_Y - 0.07, 0.10);
  counter.receiveShadow = true;
  group.add(counter);

  // =========================================================================
  // 2. STATION A (LEFT): GLASS "AIR PUTIH" + BOARD WITH SPREADING RED OIL!
  // =========================================================================
  const stationA = new THREE.Group();
  stationA.position.set(-0.32, COUNTER_Y, 0.12);
  group.add(stationA);

  // Thick Beveled Wooden Cutting Board (Talenan)
  const boardA = new THREE.Mesh(new RoundedBoxGeometry(1.38, 0.08, 0.92, 3, 0.025), createToonMaterial(0xc49562, { outlineThickness: 0.0026 }));
  boardA.position.y = 0.04;
  boardA.receiveShadow = true;
  boardA.castShadow = true;
  stationA.add(boardA);

  // Tilting 3D Glass of "AIR PUTIH" positioned cleanly inside left margin!
  const waterGlassPivot = new THREE.Group();
  waterGlassPivot.position.set(-0.28, 0.90, 0.0);
  stationA.add(waterGlassPivot);

  const wGlass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.14, 0.42, 20),
    createFlatMaterial(0xdbeafe, { transparent: true, opacity: 0.36, depthWrite: false })
  );
  waterGlassPivot.add(wGlass);
  const wLiquid = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.128, 0.30, 18),
    createToonMaterial(0x38bdf8, { outline: false, transparent: true, opacity: 0.78 })
  );
  wLiquid.position.y = -0.04;
  waterGlassPivot.add(wLiquid);

  // Diegetic label wrap "AIR PUTIH" on front of glass!
  const wLabel = new THREE.Mesh(
    new THREE.PlaneGeometry(0.42, 0.18),
    createFlatMaterial(0xffffff, { map: createLabelTex('AIR PUTIH', '#E0F2FE', '#0369A1', '#0284C7') })
  );
  wLabel.position.set(0, 0.0, 0.185);
  waterGlassPivot.add(wLabel);

  // Curving Blue Water Pour Stream + Expanding Water Puddle Ring!
  const waterStreamCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.12, 0.84, 0),
    new THREE.Vector3(-0.02, 0.56, 0),
    new THREE.Vector3(0.04, 0.10, 0),
  ]);
  const waterStream = new THREE.Mesh(
    new THREE.TubeGeometry(waterStreamCurve, 20, 0.045, 10, false),
    createToonMaterial(0x38bdf8, { outlineThickness: 0.0018, transparent: true, opacity: 0.82 })
  );
  waterStream.visible = false;
  stationA.add(waterStream);

  const waterPuddle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.46, 0.46, 0.014, 24),
    createFlatMaterial(0x7dd3fc, { transparent: true, opacity: 0.52 })
  );
  waterPuddle.position.set(0.04, 0.088, 0.02);
  waterPuddle.scale.setScalar(0.001);
  stationA.add(waterPuddle);

  // 14 Bright Red-Orange Oily Capsaicin Droplets that SPREAD 3x WIDER when water hits!
  const oilMatA = createToonMaterial(0xef4444, { outlineThickness: 0.0020 });
  const oilDropsA = [];
  for (let i = 0; i < 14; i++) {
    const d = new THREE.Mesh(new THREE.SphereGeometry(0.056, 12, 10), oilMatA);
    d.scale.set(1.1, 0.58, 1.1);
    const ang = (i / 14) * Math.PI * 2 + 0.3;
    const baseR = 0.06 + (i % 3) * 0.05;
    d.position.set(Math.cos(ang) * baseR, 0.108, Math.sin(ang) * baseR);
    stationA.add(d);
    oilDropsA.push({ mesh: d, ang, baseR, spreadR: 0.24 + (i % 4) * 0.11 });
  }

  // =========================================================================
  // 3. STATION B (RIGHT): GABLE-TOP CARTON "SUSU" + WHITE "PROTEIN" CLEANUP!
  // =========================================================================
  const stationB = new THREE.Group();
  stationB.position.set(2.05, COUNTER_Y, 0.12);
  group.add(stationB);

  const boardB = new THREE.Mesh(new RoundedBoxGeometry(1.38, 0.08, 0.92, 3, 0.025), createToonMaterial(0xc49562, { outlineThickness: 0.0026 }));
  boardB.position.y = 0.04;
  boardB.receiveShadow = true;
  boardB.castShadow = true;
  stationB.add(boardB);

  // Compound 3D Gable-Top Milk Carton ("SUSU") hovering & pouring cleanly!
  const cartonPivot = new THREE.Group();
  cartonPivot.position.set(-0.46, 0.92, 0.0);
  stationB.add(cartonPivot);

  const cartonWhite = createToonMaterial(0xf8fafc, { outlineThickness: 0.0028 });
  const cartonBlue = createToonMaterial(0x2563eb, { outlineThickness: 0.0024 });

  const cBody = new THREE.Mesh(new RoundedBoxGeometry(0.32, 0.44, 0.32, 2, 0.02), cartonWhite);
  cBody.castShadow = true;
  cartonPivot.add(cBody);
  // Folded gable roof prism top + top crimp bar + blue screw cap!
  const cRoof = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.23, 0.16, 4), cartonBlue);
  cRoof.rotation.y = Math.PI / 4;
  cRoof.position.y = 0.29;
  cartonPivot.add(cRoof);
  const cCrimp = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.055, 0.03), cartonBlue);
  cCrimp.position.y = 0.38;
  cartonPivot.add(cCrimp);
  const cCap = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.045, 12), cartonBlue);
  cCap.position.set(0.09, 0.29, 0.09);
  cCap.rotation.z = -0.55;
  cartonPivot.add(cCap);

  // Diegetic "SUSU" front label on milk carton!
  const milkLabel = new THREE.Mesh(
    new THREE.PlaneGeometry(0.30, 0.22),
    createFlatMaterial(0xffffff, { map: createLabelTex('SUSU', '#EFF6FF', '#1D4ED8', '#2563EB', 'PROTEIN') })
  );
  milkLabel.position.set(0, 0.0, 0.165);
  cartonPivot.add(milkLabel);

  // Rich Creamy White Milk Stream pouring onto Board B!
  const milkStreamCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.24, 0.86, 0),
    new THREE.Vector3(-0.08, 0.56, 0),
    new THREE.Vector3(0.04, 0.10, 0),
  ]);
  const milkStream = new THREE.Mesh(
    new THREE.TubeGeometry(milkStreamCurve, 20, 0.052, 10, false),
    createToonMaterial(0xfffdf7, { outlineThickness: 0.0020 })
  );
  milkStream.visible = false;
  stationB.add(milkStream);

  // 10 Capsaicin Red Drops + White Soap-Like "PROTEIN" Micelle Hugger Bubbles that lift & sweep them away!
  const oilMatB = createToonMaterial(0xef4444, { outlineThickness: 0.0020 });
  const protMat = createToonMaterial(0xffffff, { outlineThickness: 0.0018 });
  const milkPairs = [];
  for (let i = 0; i < 10; i++) {
    const pg = new THREE.Group();
    const bx = -0.26 + (i % 5) * 0.14;
    const bz = (i < 5 ? -0.14 : 0.14) + ((i % 2) * 0.05);
    pg.position.set(bx, 0.11, bz);

    const redCore = new THREE.Mesh(new THREE.SphereGeometry(0.052, 12, 10), oilMatB);
    pg.add(redCore);

    // 4 white glossy Protein bubbles wrapping snugly around the red capsaicin core like soap micelles!
    const huggers = new THREE.Group();
    [[0.055, 0.01, 0], [-0.055, 0.01, 0], [0, 0.01, 0.055], [0, 0.052, -0.02]].forEach(([hx, hy, hz]) => {
      const hb = new THREE.Mesh(new THREE.SphereGeometry(0.040, 10, 8), protMat);
      hb.position.set(hx, hy, hz);
      huggers.add(hb);
    });
    huggers.scale.setScalar(0.001);
    pg.add(huggers);
    stationB.add(pg);
    milkPairs.push({ group: pg, huggers, bx, bz, delay: i * 0.12 });
  }

  // Sparkling Clean Board Shine Stars once Protein sweeps Capsaicin clean!
  const spTex = createCleanSparkleTex();
  const cleanSparks = [];
  [[-0.28, 0.24, 0.05], [0.12, 0.28, -0.12], [0.35, 0.22, 0.15]].forEach(([sx, sy, sz], i) => {
    const sp = new THREE.Mesh(
      new THREE.PlaneGeometry(0.20, 0.20),
      createFlatMaterial(0xffffff, { map: spTex, transparent: true, side: THREE.DoubleSide })
    );
    sp.position.set(sx, sy, sz);
    sp.scale.setScalar(0.001);
    stationB.add(sp);
    cleanSparks.push({ mesh: sp, phase: i * 1.7 });
  });

  // =========================================================================
  // DETERMINISTIC UPDATE (t in [53.98, 66.50])
  // =========================================================================
  function update(t, camera, lights, setWhipBlur) {
    lights.setMood('kitchenBright', 1.0);

    const lt = t - 53.98;
    let whipX = 0;
    if (lt < 0.28) {
      const p = lt / 0.28;
      whipX = (1 - easeInOutCubic(p)) * -3.5;
      setWhipBlur(Math.sin(p * Math.PI) * 26);
    } else if (t >= 66.12) {
      const wp = easeInOutCubic((t - 66.12) / 0.38);
      whipX = wp * 5.8;
      setWhipBlur(Math.sin(wp * Math.PI) * 38);
    } else {
      setWhipBlur(0);
    }

    // Smooth 3/4 kitchen diorama camera: wide enough so BOTH AIR PUTIH & SUSU labels stay 100% UNCROPPED!
    const glideP = easeInOutCubic(Math.max(0, Math.min(1, (t - 60.50) / 0.95)));
    const focusX = THREE.MathUtils.lerp(-0.22, 2.02, glideP);
    camera.position.set(focusX + 0.96 + whipX, 1.92, 3.35);
    camera.lookAt(focusX + whipX * 0.72, 1.12, 0.06);

    // --- STATION A ANIMATION (54.0s -> 60.8s): AIR PUTIH pours & spreads oil 3x wider! ---
    const pourA = easeInOutCubic(Math.max(0, Math.min(1, (t - 55.20) / 0.85)));
    waterGlassPivot.rotation.z = -pourA * 0.88;
    waterStream.visible = t >= 55.85 && t < 60.80;

    const spreadP = easeInOutCubic(Math.max(0, Math.min(1, (t - 57.60) / 2.40)));
    waterPuddle.scale.setScalar(Math.max(0.001, spreadP * 1.18));
    oilDropsA.forEach((od) => {
      const r = THREE.MathUtils.lerp(od.baseR, od.spreadR, spreadP);
      od.mesh.position.set(
        Math.cos(od.ang + spreadP * 0.4) * r,
        0.108 + Math.sin(spreadP * Math.PI) * 0.04,
        Math.sin(od.ang + spreadP * 0.4) * r * 0.75
      );
    });

    // --- STATION B ANIMATION (60.8s -> 66.5s): SUSU + PROTEIN hugs & sweeps red oil clean! ---
    const pourB = easeInOutCubic(Math.max(0, Math.min(1, (t - 61.30) / 0.75)));
    cartonPivot.rotation.z = -pourB * 0.85;
    milkStream.visible = t >= 61.85 && t < 65.40;

    milkPairs.forEach((mp) => {
      const hugT = Math.max(0, (t - (62.55 + mp.delay)) / 0.55);
      const hugS = easeOutBack(Math.min(1, hugT));
      mp.huggers.scale.setScalar(Math.max(0.001, hugS));

      // Once wrapped by white protein, lift & sweep cleanly off to right!
      const sweepT = Math.max(0, Math.min(1, (t - (63.85 + mp.delay * 0.5)) / 1.45));
      const sw = easeInOutCubic(sweepT);
      mp.group.position.set(
        mp.bx + sw * 1.35,
        0.11 + Math.sin(sw * Math.PI) * 0.28,
        mp.bz
      );
      mp.group.scale.setScalar(Math.max(0.001, 1.0 - sw * 0.95));
    });

    // Clean sparkle stars gleam on spotless cutting board!
    const spFade = Math.max(0, Math.min(1, (t - 64.95) / 0.45));
    cleanSparks.forEach((cs) => {
      cs.mesh.scale.setScalar(Math.max(0.001, spFade * (0.7 + 0.35 * Math.sin(t * 7.0 + cs.phase))));
      cs.mesh.rotation.z = t * 1.6 + cs.phase;
    });
  }

  return { group, update };
}
