import * as THREE from 'three';
import {
  createToonMaterial,
  createGlossyLiquidMaterial,
  createLightHaloSprite,
  createFlatMaterial,
} from '../toonMaterials.js';
import {
  createCoastalSkyTexture,
  createGrassBankTexture,
} from './airTextures.js';
import {
  createDiegeticWoodSign,
  createCloudCluster3D,
  createCoastalTree3D,
} from './airProps.js';

function clamp01(x) { return Math.max(0, Math.min(1, x)); }
function smoothstep(a, b, x) { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); }
function lerp(a, b, t) { return a + (b - a) * t; }

/**
 * ACT 4 (48.94s - 63.11s): Giant Cutaway Ocean Basin Bowl & Solar Evaporation Trap!
 * - Foreground: Flush rock-and-earth oceanic cutaway bowl cradling a recessed clearcoat ocean
 *     volume (0.04m inset from basin walls -> ZERO z-fighting!).
 * - Midground: Hot 3D Sun + Halo + Sunbeams driving glowing blue-white water vapor puffs up
 *     into a growing cloud overhead (55.0s+), while 18 white salt crystals fail to evaporate and
 *     sink back down accumulating along the seabed!
 * - Background: Freshwater river feeding from left green coast + dry cliff-top diegetic signs
 *     ("MANGKUK LAUTAN" -> "UAP AIR NAIK" -> "GARAM TERTINGGAL!").
 */
export function createAirAct4Scene() {
  const group = new THREE.Group();
  group.name = 'air_act4_ocean_bowl_evaporation';

  const sky = new THREE.Mesh(
    new THREE.PlaneGeometry(20, 11),
    createFlatMaterial(0xffffff, { map: createCoastalSkyTexture() })
  );
  sky.position.set(0, 3.8, -5.6);
  sky.userData.noOutline = true;
  group.add(sky);

  // Hot Radiant Sun Sphere + Halo + Soft Angled Sunbeam Cones
  const sunSphere = new THREE.Mesh(new THREE.SphereGeometry(0.46, 18, 14), createFlatMaterial(0xffe066));
  sunSphere.position.set(-1.12, 3.35, -3.2);
  sunSphere.userData.noOutline = true;
  group.add(sunSphere);

  const sunHalo = createLightHaloSprite(0xffc947, 2.8, 0.72);
  sunHalo.position.set(-1.12, 3.35, -3.0);
  group.add(sunHalo);

  const beamMat = createFlatMaterial(0xfff4b8, { transparent: true, opacity: 0.14, depthWrite: false });
  [-0.35, 0.25].forEach((bx, i) => {
    const beam = new THREE.Mesh(new THREE.ConeGeometry(0.68, 2.5, 16, 1, true), beamMat);
    beam.position.set(bx, 2.25, -0.45);
    beam.rotation.z = -0.22 + i * 0.06;
    beam.userData.noOutline = true;
    group.add(beam);
  });

  // =========================================================================
  // FLUSH CUTAWAY OCEAN BASIN BOWL (No Coplanar Overlaps!)
  // =========================================================================
  const rockMat = createToonMaterial(0x6b5b4b, { roughness: 0.88, outlineThickness: 0.0026 });
  const crustMat = createToonMaterial(0x475569, { roughness: 0.90, outlineThickness: 0.0024 });
  const grassMat = createToonMaterial(0xffffff, {
    map: createGrassBankTexture(),
    roughness: 0.84,
    outlineThickness: 0.0024,
  });

  // Bottom Oceanic Crust Slab (x: -2.2..+2.2, y: 0.18..0.52, z: -1.4..+1.0)
  const basinFloor = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.34, 2.4), crustMat);
  basinFloor.position.set(0, 0.35, -0.20); // Top = 0.520
  basinFloor.castShadow = true;
  basinFloor.receiveShadow = true;
  group.add(basinFloor);

  // Left Coastal Cliff Wall (x: -2.20..-1.32 -> width 0.88, y: 0.52..1.60)
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.88, 1.08, 2.4), rockMat);
  leftWall.position.set(-1.76, 1.06, -0.20);
  leftWall.castShadow = true;
  leftWall.receiveShadow = true;
  group.add(leftWall);

  const leftGrass = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.09, 2.44), grassMat);
  leftGrass.position.set(-1.76, 1.645, -0.20);
  group.add(leftGrass);

  // Right Closed Basin Rim Wall (x: +1.32..+2.20, y: 0.52..1.38) -> shows "no outlet"!
  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.86, 2.4), rockMat);
  rightWall.position.set(1.76, 0.95, -0.20);
  rightWall.castShadow = true;
  rightWall.receiveShadow = true;
  group.add(rightWall);

  const rightGrass = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.09, 2.44), grassMat);
  rightGrass.position.set(1.76, 1.425, -0.20);
  group.add(rightGrass);

  // Back Basin Ridge Wall (x: -1.32..+1.32, z: -1.40..-0.92 -> depth 0.48, y: 0.52..1.52)
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(2.64, 1.00, 0.48), rockMat);
  backWall.position.set(0, 1.02, -1.16);
  backWall.castShadow = true;
  backWall.receiveShadow = true;
  group.add(backWall);

  const backGrass = new THREE.Mesh(new THREE.BoxGeometry(2.68, 0.09, 0.52), grassMat);
  backGrass.position.set(0, 1.565, -1.16); // Top = 1.610!
  group.add(backGrass);

  const bgTree = createCoastalTree3D(0.75);
  bgTree.position.set(-1.70, 1.69, -0.85);
  group.add(bgTree);

  // Incoming Freshwater River Feed on Top of Left Coast feeding into Ocean Bowl!
  const riverInMat = createGlossyLiquidMaterial(0x38bdf8, {
    transparent: true,
    opacity: 0.78,
    clearcoat: 1.0,
    outline: false,
  });
  const riverFeed = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.08, 0.65), riverInMat);
  riverFeed.position.set(-1.55, 1.69, 0.15);
  riverFeed.rotation.z = -0.18;
  riverFeed.userData.noOutline = true;
  group.add(riverFeed);

  // Recessed Clearcoat Ocean Water Volume inside Bowl (0.04m inset from inner rock walls -> ZERO z-fighting!)
  // Inner X = -1.32..+1.32 -> width 2.56; Inner Z = -0.92..+1.00 -> depth 1.84; y = 0.54..1.26
  const oceanVolume = new THREE.Mesh(
    new THREE.BoxGeometry(2.56, 0.72, 1.84),
    createGlossyLiquidMaterial(0x0284c7, {
      transparent: true,
      opacity: 0.68,
      clearcoat: 1.0,
      roughness: 0.06,
      outline: false,
    })
  );
  oceanVolume.position.set(0, 0.90, 0.04);
  oceanVolume.userData.noOutline = true;
  group.add(oceanVolume);

  // Growing Overhead Condensation Cloud positioned right-high so coastal sign on left stays 100% clear!
  const vaporCloud = createCloudCluster3D(0xffffff, 0.64);
  vaporCloud.position.set(0.68, 3.22, -0.55);
  group.add(vaporCloud);

  // 14 Glowing Water Vapor Puffs rising on right side from Ocean Surface -> Cloud!
  const vaporMat = createToonMaterial(0xe0f2fe, {
    transparent: true,
    opacity: 0.78,
    roughness: 0.90,
    outline: false,
  });
  const vapors = [];
  for (let i = 0; i < 14; i++) {
    const vp = new THREE.Mesh(new THREE.SphereGeometry(0.075 + (i % 3) * 0.018, 10, 8), vaporMat);
    vp.userData.noOutline = true;
    vp.visible = false;
    group.add(vp);
    vapors.push({ mesh: vp, bx: 0.12 + (i % 7) * 0.15, bz: -0.25 + ((i % 3) - 1) * 0.24, phase: i / 14 });
  }

  // 18 Crisp Pure-White Salt Crystals Left Behind in Basin (high contrast underwater!)
  const saltMat = createToonMaterial(0xffffff, {
    roughness: 0.24,
    emissive: 0xffffff,
    emissiveIntensity: 0.44,
    outlineThickness: 0.0022,
  });
  const saltCubes = [];
  for (let i = 0; i < 18; i++) {
    const sc = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.082, 0.082), saltMat);
    sc.rotation.set(0.35, 0.62, 0.25);
    group.add(sc);
    saltCubes.push({
      mesh: sc,
      bx: -0.95 + (i % 6) * 0.38,
      bz: -0.45 + Math.floor(i / 6) * 0.42,
      phase: (i * 0.19) % 1.0,
    });
  }

  // Pre-built Diegetic Signs Planted Firmly on Left Dry Back Coastal Ridge (y = 1.610, 100% clear of vapors!)
  const signBowl = createDiegeticWoodSign('MANGKUK', 'LAUTAN', 0.98, 0.40, 0.72, {
    bgTop: '#f0f9ff', bgBot: '#bae6fd', border: '#0369a1', text1: '#0f172a', text2: '#0284c7',
  });
  const signEvap = createDiegeticWoodSign('UAP AIR', 'NAIK!', 0.98, 0.40, 0.72, {
    bgTop: '#fefce8', bgBot: '#fde047', border: '#a16207', text1: '#713f12', text2: '#0284c7',
  });
  const signTrapped = createDiegeticWoodSign('GARAM', 'TERTINGGAL!', 1.02, 0.40, 0.72, {
    bgTop: '#fef2f2', bgBot: '#fecaca', border: '#991b1b', text1: '#0f172a', text2: '#b91c1c',
  });
  [signBowl, signEvap, signTrapped].forEach((s) => {
    s.position.set(-0.56, 1.610, -1.12);
    s.rotation.y = 0.08;
    group.add(s);
  });

  // =========================================================================
  // DETERMINISTIC UPDATE (t in [48.94, 63.11])
  // =========================================================================
  function update(t, camera, lightsController, whipBlurNode) {
    lightsController.setMood('oceanEvap');
    const u = clamp01((t - 48.94) / (63.11 - 48.94));

    const evapOn = smoothstep(54.8, 55.8, t);
    const trapOn = smoothstep(58.8, 59.8, t);

    // Growing fluffy cloud from water vapor (kept cleanly right-high)
    vaporCloud.scale.setScalar(0.64 + evapOn * 0.26);

    // Rising Water Vapor Puffs on right side (55.0s+)
    vapors.forEach((vp) => {
      if (evapOn <= 0.02) {
        vp.mesh.visible = false;
        return;
      }
      vp.mesh.visible = true;
      const ph = ((t - 54.8) * 0.52 + vp.phase) % 1.0;
      vp.mesh.position.set(
        lerp(vp.bx, 0.65 + (vp.bx - 0.55) * 0.35, ph),
        lerp(1.28, 3.05, ph),
        lerp(vp.bz, -0.50, ph)
      );
      const pop = Math.sin(ph * Math.PI);
      vp.mesh.scale.setScalar(Math.max(0.01, pop * evapOn));
    });

    // Salt Crystals remain trapped below water surface (bounce up briefly, fall & stack on seabed!)
    saltCubes.forEach((sc, idx) => {
      const tryBounce = trapOn * Math.max(0, Math.sin((t * 2.2 + sc.phase * 6.28))) * 0.34;
      const baseFloorY = 0.565 + Math.floor(idx / 12) * 0.065;
      sc.mesh.position.set(
        sc.bx + Math.sin(t * 1.4 + idx) * 0.02,
        Math.min(1.16, baseFloorY + tryBounce),
        sc.bz
      );
      sc.mesh.rotation.y = 0.62 + t * 0.35;
    });

    // Toggle Diegetic Coastal Ridge Signs
    signBowl.visible = t < 55.0;
    signEvap.visible = t >= 55.0 && t < 59.1;
    signTrapped.visible = t >= 59.1;

    let whipPeak = 0;
    if (t <= 49.14) whipPeak = 1.0 - smoothstep(48.94, 49.14, t);
    else if (t >= 62.89) whipPeak = smoothstep(62.89, 63.11, t);
    if (whipBlurNode) {
      whipBlurNode.setAttribute('stdDeviation', `${(whipPeak * 26).toFixed(1)} 0`);
    }

    const whipIn = t <= 49.14 ? (1.0 - smoothstep(48.94, 49.14, t)) * -1.8 : 0;
    const whipOut = t >= 62.89 ? smoothstep(62.89, 63.11, t) * 2.2 : 0;
    camera.position.set(
      lerp(1.48, 1.18, u) + whipIn + whipOut,
      lerp(2.48, 2.34, u),
      lerp(5.25, 4.78, u)
    );
    camera.lookAt(0.0 + (whipIn + whipOut) * 0.4, 1.62, -0.35);
  }

  return { group, update };
}
