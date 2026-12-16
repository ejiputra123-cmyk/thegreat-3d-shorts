import * as THREE from 'three';
import {
  createToonMaterial,
  createGlossyLiquidMaterial,
  createSoftContactShadow,
  createFlatMaterial,
} from '../toonMaterials.js';
import {
  createGraniteRockTexture,
  createMountainRainSkyTexture,
} from './airTextures.js';
import {
  createDiegeticWoodSign,
  createCloudCluster3D,
  createCO2Marker3D,
  createCoastalTree3D,
} from './airProps.js';

function clamp01(x) { return Math.max(0, Math.min(1, x)); }
function smoothstep(a, b, x) { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); }
function lerp(a, b, t) { return a + (b - a) * t; }

/**
 * ACT 2 (15.90s - 38.28s):
 * - Shot 2A (15.90 - 26.13s): Raincloud + CO2 Markers -> Slightly Acidic Rain ("SEDIKIT ASAM")
 *     over stepped granite mountain peaks.
 * - Shot 2B (26.13 - 38.28s): Macro 3/4 Granite River-Cliff Erosion -> Na & Cl Crystals dissolve
 *     from cliff crevices into downstream salt grains ("Na + Cl / GARAM DAPUR").
 */
export function createAirAct2Scene() {
  const group = new THREE.Group();
  group.name = 'air_act2_mountain_rain_and_salt';

  const rainSkyMat = createFlatMaterial(0xffffff, { map: createMountainRainSkyTexture() });
  const graniteMat = createToonMaterial(0xffffff, {
    map: createGraniteRockTexture(),
    roughness: 0.88,
    outlineThickness: 0.0026,
  });
  const darkRockMat = createToonMaterial(0x4b5563, { roughness: 0.90, outlineThickness: 0.0024 });
  const mossMat = createToonMaterial(0x3f7d44, { roughness: 0.86, outlineThickness: 0.0022 });

  // =========================================================================
  // SUB-SCENE 2A: MOUNTAIN PEAKS & CO2 ACIDIC RAIN (15.90 - 26.13s)
  // =========================================================================
  const rainGroup = new THREE.Group();
  group.add(rainGroup);

  const skyA = new THREE.Mesh(new THREE.PlaneGeometry(20, 11), rainSkyMat);
  skyA.position.set(0, 3.6, -5.4);
  skyA.userData.noOutline = true;
  rainGroup.add(skyA);

  // Background distant mountain silhouettes
  [[-1.8, 1.5, -4.1, 2.2, 3.0], [1.9, 1.6, -4.3, 2.4, 3.2], [0.2, 1.8, -4.6, 2.5, 3.4]].forEach(([x, y, z, r, h]) => {
    const pk = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), darkRockMat);
    pk.position.set(x, y, z);
    rainGroup.add(pk);
  });

  // Base Valley Ground Floor + Tiered Granite Cliffs
  const valleyBase = new THREE.Mesh(new THREE.BoxGeometry(10, 0.35, 7), mossMat);
  valleyBase.position.set(0, -0.175, -0.5);
  valleyBase.receiveShadow = true;
  valleyBase.userData.noOutline = true;
  rainGroup.add(valleyBase);

  // Left High Granite Cliff + Center Stepped Mountain Ridge + Right Foothill
  const leftCliff = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.45, 2.8), graniteMat);
  leftCliff.position.set(-1.35, 0.725, -0.85);
  leftCliff.castShadow = true;
  leftCliff.receiveShadow = true;
  rainGroup.add(leftCliff);

  const midPeak = new THREE.Mesh(new THREE.ConeGeometry(1.45, 2.15, 7), graniteMat);
  midPeak.position.set(0.35, 1.08, -1.35);
  midPeak.castShadow = true;
  rainGroup.add(midPeak);

  const rightLedge = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.65, 2.6), graniteMat);
  rightLedge.position.set(1.15, 0.325, -0.35);
  rightLedge.receiveShadow = true;
  rainGroup.add(rightLedge);

  // Stepped Downhill Mountain Stream embedded cleanly in rocky valley channel between cliffs
  const streamMat = createGlossyLiquidMaterial(0x38bdf8, {
    transparent: true,
    opacity: 0.78,
    clearcoat: 1.0,
    outline: false,
  });
  const streamTop = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.08, 2.8), streamMat);
  streamTop.position.set(0.18, 0.18, 0.55);
  streamTop.rotation.x = 0.14;
  streamTop.userData.noOutline = true;
  rainGroup.add(streamTop);

  // Trees on Mountain Slope (cleanly planted at ground top!)
  const treeM = createCoastalTree3D(0.75);
  treeM.position.set(1.45, 0.652, -0.75);
  rainGroup.add(treeM);

  // Heavy Slate-Blue 3D Storm Raincloud Cluster Overhead
  const stormCloud = createCloudCluster3D(0x64748b, 1.05);
  stormCloud.position.set(0.15, 3.12, -0.35);
  rainGroup.add(stormCloud);

  // 3 Floating CO2 Molecule Clusters positioned cleanly right/above so SEDIKIT ASAM stays 100% clear!
  const co2List = [];
  [[0.18, 2.38, 0.25], [0.58, 2.18, 0.32], [0.76, 2.48, 0.05]].forEach(([cx, cy, cz]) => {
    const m = createCO2Marker3D();
    m.position.set(cx, cy, cz);
    rainGroup.add(m);
    co2List.push({ mesh: m, bx: cx, by: cy });
  });

  // 18 Glossy Raindrops turning slightly pale-gold/acidic below CO2 altitude!
  const cleanDropMat = createGlossyLiquidMaterial(0x7dd3fc, { clearcoat: 1.0, outlineThickness: 0.0016 });
  const acidDropMat = createGlossyLiquidMaterial(0xfef08a, { clearcoat: 1.0, outlineThickness: 0.0016 });
  const rainDrops = [];
  for (let i = 0; i < 18; i++) {
    const d = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), cleanDropMat);
    d.scale.set(0.82, 1.45, 0.82);
    rainGroup.add(d);
    rainDrops.push({
      mesh: d,
      rx: -0.25 + (i % 6) * 0.24,
      rz: -0.15 + ((i % 3) - 1) * 0.24,
      phase: (i * 0.17) % 1.0,
    });
  }

  // Diegetic Wooden Sign "SEDIKIT ASAM" planted firmly in Dry Granite Cliff Ledge, 100% unoccluded!
  const acidSign = createDiegeticWoodSign('SEDIKIT ASAM', '', 0.90, 0.36, 0.72, {
    bgTop: '#fefce8', bgBot: '#fde047', border: '#854d0e', text1: '#713f12',
  });
  acidSign.position.set(-0.68, 1.45, -0.45);
  acidSign.rotation.y = 0.22;
  rainGroup.add(acidSign);

  // =========================================================================
  // SUB-SCENE 2B: MACRO CLIFF EROSION -> Na + Cl CRYSTALS (26.13 - 38.28s)
  // =========================================================================
  const erodeGroup = new THREE.Group();
  erodeGroup.visible = false;
  group.add(erodeGroup);

  const skyB = new THREE.Mesh(new THREE.PlaneGeometry(20, 11), rainSkyMat);
  skyB.position.set(0, 3.6, -5.4);
  skyB.userData.noOutline = true;
  erodeGroup.add(skyB);

  // Stepped Downhill Granite Cliff Terraces (Left-High -> Right-Low, flush solid blocks!)
  const cliffSteps = [
    { x: -1.15, y: 0.75, w: 1.75, h: 1.50 },
    { x: -0.05, y: 0.56, w: 1.65, h: 1.12 },
    { x: 1.08, y: 0.38, w: 1.75, h: 0.76 },
  ];
  cliffSteps.forEach((s) => {
    const blk = new THREE.Mesh(new THREE.BoxGeometry(s.w, s.h, 2.2), graniteMat);
    blk.position.set(s.x, s.y, -0.35);
    blk.castShadow = true;
    blk.receiveShadow = true;
    erodeGroup.add(blk);
  });

  // Sloped Eroded Cliff Wall + Clearcoat Stream Flowing Cleanly Over Stepped Front Shelf
  const creekSlope = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.12, 0.85), streamMat);
  creekSlope.position.set(0.05, 1.24, 0.45);
  creekSlope.rotation.z = -0.28;
  creekSlope.userData.noOutline = true;
  erodeGroup.add(creekSlope);

  // Bold Visible Na (blue-silver) & Cl (pale-green) -> White Salt Cubes rolling visibly atop stream!
  const naMat = createGlossyLiquidMaterial(0x60a5fa, { clearcoat: 1.0, outlineThickness: 0.0022 });
  const clMat = createGlossyLiquidMaterial(0x4ade80, { clearcoat: 1.0, outlineThickness: 0.0022 });
  const saltMat = createToonMaterial(0xffffff, {
    roughness: 0.25,
    emissive: 0xffffff,
    emissiveIntensity: 0.38,
    outlineThickness: 0.0024,
  });

  const mineralParticles = [];
  for (let i = 0; i < 12; i++) {
    const type = i % 3;
    const mat = type === 0 ? naMat : type === 1 ? clMat : saltMat;
    const sz = type === 2 ? 0.125 : 0.105;
    const cube = new THREE.Mesh(new THREE.BoxGeometry(sz, sz, sz), mat);
    cube.rotation.set(0.35, 0.65, 0.22);
    erodeGroup.add(cube);
    mineralParticles.push({ mesh: cube, phase: i / 12, zOff: ((i % 4) - 1.5) * 0.16 });
  }

  // Diegetic Wooden Sign "Na + Cl / GARAM DAPUR" planted firmly on Upper Left Cliff Terrace (y = 1.50)!
  const saltSign = createDiegeticWoodSign('Na + Cl', 'GARAM DAPUR', 1.04, 0.42, 0.85, {
    bgTop: '#f0f9ff', bgBot: '#bae6fd', border: '#0369a1', text1: '#0f172a', text2: '#0284c7',
  });
  saltSign.position.set(-0.62, 1.50, -0.58);
  saltSign.rotation.y = 0.18;
  erodeGroup.add(saltSign);

  // =========================================================================
  // DETERMINISTIC UPDATE (t in [15.90, 38.28])
  // =========================================================================
  function update(t, camera, lightsController, whipBlurNode) {
    lightsController.setMood('mountainRain');
    const isErode = t >= 26.13;
    rainGroup.visible = !isErode;
    erodeGroup.visible = isErode;

    let whipPeak = 0;
    if (t <= 16.10) whipPeak = 1.0 - smoothstep(15.90, 16.10, t);
    else if (t >= 25.95 && t <= 26.31) whipPeak = Math.sin(((t - 25.95) / 0.36) * Math.PI);
    else if (t >= 38.06) whipPeak = smoothstep(38.06, 38.28, t);
    if (whipBlurNode) {
      whipBlurNode.setAttribute('stdDeviation', `${(whipPeak * 26).toFixed(1)} 0`);
    }

    if (!isErode) {
      const u = clamp01((t - 15.90) / (26.13 - 15.90));
      const acidify = smoothstep(20.5, 23.0, t);

      co2List.forEach((c, idx) => {
        c.mesh.position.y = c.by + Math.sin(t * 2.4 + idx * 1.3) * 0.06;
      });

      rainDrops.forEach((rd) => {
        const ph = (t * 1.15 + rd.phase) % 1.0;
        const ry = lerp(2.85, 0.72, ph);
        rd.mesh.position.set(rd.rx, ry, rd.rz);
        rd.mesh.material = (acidify > 0.35 && ry < 2.15) ? acidDropMat : cleanDropMat;
      });

      const whipSlideIn = t <= 16.10 ? (1.0 - smoothstep(15.90, 16.10, t)) * -1.8 : 0;
      const whipSlideOut = t >= 25.95 ? smoothstep(25.95, 26.13, t) * 2.1 : 0;
      camera.position.set(
        lerp(1.42, 1.15, u) + whipSlideIn + whipSlideOut,
        lerp(2.26, 2.08, u),
        lerp(4.75, 4.25, u)
      );
      camera.lookAt(-0.08 + (whipSlideIn + whipSlideOut) * 0.4, 1.56, -0.35);
    } else {
      const u = clamp01((t - 26.13) / (38.28 - 26.13));
      const speed = lerp(0.32, 0.62, smoothstep(28.0, 35.0, t));

      mineralParticles.forEach((mp, idx) => {
        const ph = ((t - 26.13) * speed + mp.phase) % 1.0;
        const px = lerp(-1.25, 1.25, ph);
        const py = 1.72 - ph * 0.72 + Math.abs(Math.sin(ph * 10 + idx)) * 0.07;
        mp.mesh.position.set(px, py, 0.56 + mp.zOff);
        mp.mesh.rotation.x += 0.02;
        mp.mesh.rotation.y = t * 2.2 + idx;
      });

      const whipSlideIn = t <= 26.31 ? (1.0 - smoothstep(26.13, 26.31, t)) * -1.8 : 0;
      const whipSlideOut = t >= 38.06 ? smoothstep(38.06, 38.28, t) * 2.2 : 0;
      camera.position.set(
        lerp(1.42, 1.12, u) + whipSlideIn + whipSlideOut,
        lerp(2.38, 2.12, u),
        lerp(4.55, 3.92, u)
      );
      camera.lookAt(-0.05 + (whipSlideIn + whipSlideOut) * 0.4, 1.48, -0.15);
    }
  }

  return { group, update };
}
