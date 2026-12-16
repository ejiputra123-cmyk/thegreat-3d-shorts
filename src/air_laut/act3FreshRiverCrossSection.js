import * as THREE from 'three';
import {
  createToonMaterial,
  createGlossyLiquidMaterial,
  createSoftContactShadow,
  createFlatMaterial,
} from '../toonMaterials.js';
import {
  createGrassBankTexture,
  createCoastalSkyTexture,
} from './airTextures.js';
import { createBeachCharacterRig } from './airRig.js';
import {
  createDiegeticWoodSign,
  createWoodenRiverBridge,
  createCoastalTree3D,
  createCloudCluster3D,
} from './airProps.js';

function clamp01(x) { return Math.max(0, Math.min(1, x)); }
function smoothstep(a, b, x) { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); }
function lerp(a, b, t) { return a + (b - a) * t; }

/**
 * ACT 3 (38.28s - 48.94s): Clear Freshwater River Cross-Section!
 * - Foreground: Carved riverbed stones & ferns, fast clearcoat freshwater channel carrying ONLY
 *     3-4 tiny sparkling salt crystals swiftly downstream without settling.
 * - Midground: Beach Protagonist standing solidly ON wooden river bridge (y=0.684) holding a clear
 *     glass water cup (`curious` -> `aha`), beside dry riverbank wood sign "KADAR GARAM / SANGAT KECIL".
 * - Background: Lush green river valley hills, compound trees, sunny clouds.
 */
export function createAirAct3Scene() {
  const group = new THREE.Group();
  group.name = 'air_act3_fresh_river';

  const sky = new THREE.Mesh(
    new THREE.PlaneGeometry(20, 11),
    createFlatMaterial(0xffffff, { map: createCoastalSkyTexture() })
  );
  sky.position.set(0, 3.8, -5.6);
  sky.userData.noOutline = true;
  group.add(sky);

  const hillMat = createToonMaterial(0x5ea355, { roughness: 0.88, outlineThickness: 0.0022 });
  [[-1.8, 1.0, -4.4, 2.2], [1.9, 1.1, -4.6, 2.5], [0.0, 0.8, -4.8, 2.0]].forEach(([hx, hy, hz, r]) => {
    const hill = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), hillMat);
    hill.scale.set(1.4, 0.65, 0.8);
    hill.position.set(hx, hy, hz);
    group.add(hill);
  });

  const cloud = createCloudCluster3D(0xffffff, 0.85);
  cloud.position.set(0.85, 3.35, -4.2);
  group.add(cloud);

  // Riverbed & Fast Clearcoat Freshwater Cutaway Volume (inset clearly inside banks!)
  const riverBed = new THREE.Mesh(
    new THREE.BoxGeometry(2.1, 0.25, 6.2),
    createToonMaterial(0x786248, { roughness: 0.90, outlineThickness: 0.0001 })
  );
  riverBed.position.set(0, -0.32, -0.5);
  riverBed.userData.noOutline = true;
  group.add(riverBed);

  const riverWater = new THREE.Mesh(
    new THREE.BoxGeometry(1.64, 0.26, 6.0),
    createGlossyLiquidMaterial(0x38bdf8, {
      transparent: true,
      opacity: 0.56,
      clearcoat: 1.0,
      roughness: 0.06,
      outline: false,
    })
  );
  riverWater.position.set(0, -0.07, -0.45); // Top = +0.06, clear visibility inside water!
  riverWater.userData.noOutline = true;
  group.add(riverWater);

  // Curved Organic Water Flow Ripples
  const rippleMat = createToonMaterial(0xe0f2fe, {
    roughness: 0.45,
    transparent: true,
    opacity: 0.72,
    outline: false,
  });
  const ripples = [];
  for (let i = 0; i < 8; i++) {
    const rp = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.013, 6, 14, Math.PI * 0.72), rippleMat);
    rp.rotation.x = Math.PI / 2;
    rp.rotation.z = Math.PI * 0.14;
    rp.position.set(-0.36 + (i % 3) * 0.36, 0.065, -2.5 + i * 0.6);
    rp.userData.noOutline = true;
    group.add(rp);
    ripples.push(rp);
  }

  // Only 4 Tiny Salt Crystals Swept Rapidly Downstream without Settling!
  const saltMat = createToonMaterial(0xffffff, {
    roughness: 0.30,
    emissive: 0xe2e8f0,
    emissiveIntensity: 0.22,
    outlineThickness: 0.0018,
  });
  const traceSalt = [];
  for (let i = 0; i < 4; i++) {
    const s = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.055, 0.055), saltMat);
    s.rotation.set(0.4, 0.6, 0.2);
    group.add(s);
    traceSalt.push({ mesh: s, x: -0.45 + i * 0.30, phase: i * 0.25 });
  }

  // Left & Right Green Riverbanks (solid earth + grass cap top = 0.550)
  const earthMat = createToonMaterial(0x7c5438, { roughness: 0.88, outlineThickness: 0.0022 });
  const grassMat = createToonMaterial(0xffffff, {
    map: createGrassBankTexture(),
    roughness: 0.84,
    outlineThickness: 0.0022,
  });
  [-1, 1].forEach((side) => {
    const cx = side * 2.34;
    const earth = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.72, 6.2), earthMat);
    earth.position.set(cx, 0.11, -0.5);
    earth.receiveShadow = true;
    group.add(earth);

    const grassCap = new THREE.Mesh(new THREE.BoxGeometry(3.04, 0.08, 6.24), grassMat);
    grassCap.position.set(cx, 0.51, -0.5);
    grassCap.receiveShadow = true;
    group.add(grassCap);
  });

  // Riverbank Rocks & Trees anchored solidly at y = 0.552
  const rockMat = createToonMaterial(0x64748b, { roughness: 0.85, outlineThickness: 0.0024 });
  [[-1.02, 0.55, 0.72, 0.20], [1.08, 0.55, 0.55, 0.22]].forEach(([rx, ry, rz, rr]) => {
    const rk = new THREE.Mesh(new THREE.DodecahedronGeometry(rr, 0), rockMat);
    rk.scale.set(1.2, 0.75, 1.0);
    rk.position.set(rx, ry + rr * 0.45, rz);
    rk.castShadow = true;
    group.add(rk);
  });

  const treeL = createCoastalTree3D(1.05);
  treeL.position.set(-1.72, 0.552, -2.05);
  group.add(treeL);
  const treeR = createCoastalTree3D(0.95);
  treeR.position.set(1.48, 0.552, -1.65);
  group.add(treeR);

  // Wooden Footbridge Spanning Cleanly Across Banks (deck top = 0.680)
  const bridge = createWoodenRiverBridge();
  bridge.position.set(0, 0, -0.15);
  group.add(bridge);

  // Protagonist Standing Solidly ON Bridge Deck (y = 0.684) Holding Clear Freshwater Glass Cup!
  const protag = createBeachCharacterRig({
    shirtHex: '#14b8a6',
    stripeHex: '#fde047',
    shortsColor: 0xf97316,
    sandalColor: 0x0284c7,
  });
  protag.root.position.set(0.06, 0.684, -0.15);
  protag.root.rotation.y = 0.24;
  group.add(protag.root);

  const shadow = createSoftContactShadow(0.36, 0.28, 0.42);
  shadow.position.set(0.06, 0.682, -0.15);
  group.add(shadow);

  // Clear Glass Cup with Pure Freshwater mounted upright (+Z in bent-forearm space!)
  const cupGroup = new THREE.Group();
  const cupGlass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.085, 0.068, 0.16, 14),
    createGlossyLiquidMaterial(0xe0f2fe, { transparent: true, opacity: 0.48, clearcoat: 1.0, outlineThickness: 0.0020 })
  );
  cupGroup.add(cupGlass);
  const cupWater = new THREE.Mesh(
    new THREE.CylinderGeometry(0.072, 0.060, 0.11, 12),
    createGlossyLiquidMaterial(0x7dd3fc, { transparent: true, opacity: 0.78, clearcoat: 1.0, outline: false })
  );
  cupWater.position.y = -0.015;
  cupWater.userData.noOutline = true;
  cupGroup.add(cupWater);
  cupGroup.rotation.x = Math.PI / 2;
  cupGroup.position.set(0, -0.02, 0.06);
  protag.rightHandMount.add(cupGroup);

  // Diegetic Wooden Signpost "KADAR GARAM / SANGAT KECIL" planted firmly in Dry Left Riverbank Soil!
  const sign = createDiegeticWoodSign('KADAR GARAM', 'SANGAT KECIL', 0.96, 0.40, 1.50, {
    bgTop: '#f0f9ff', bgBot: '#bae6fd', border: '#0369a1', text1: '#0c4a6e', text2: '#0284c7',
  });
  sign.position.set(-1.04, 0.550, -0.96);
  sign.rotation.y = 0.20;
  group.add(sign);

  // =========================================================================
  // DETERMINISTIC UPDATE (t in [38.28, 48.94])
  // =========================================================================
  function update(t, camera, lightsController, whipBlurNode) {
    lightsController.setMood('riverValley');
    const u = clamp01((t - 38.28) / (48.94 - 38.28));

    ripples.forEach((rp, idx) => {
      rp.position.z = (((t - 38.28) * 1.65 + idx * 0.55) % 4.5) - 2.6;
    });

    // Only 3-4 tiny salt grains rush rapidly downstream without ever settling!
    traceSalt.forEach((ts) => {
      const ph = ((t - 38.28) * 0.75 + ts.phase) % 1.0;
      ts.mesh.position.set(ts.x, -0.02 + Math.sin(ph * 12) * 0.03, lerp(-2.6, 2.2, ph));
      ts.mesh.rotation.y = t * 3.0;
    });

    const ahaOn = t >= 43.0;
    protag.setExpression(ahaOn ? 'aha' : 'curious');
    protag.updatePose(t, {
      headRotY: lerp(0.16, 0.02, smoothstep(42.5, 44.0, t)),
      headRotX: 0.08,
      rightArmX: -0.62,
      rightArmY: 0.16,
      rightArmZ: -0.24,
      rightElbowX: -0.95,
      leftArmX: -0.34,
      leftArmZ: 0.26,
      leftElbowX: -0.62,
    });

    let whipPeak = 0;
    if (t <= 38.48) whipPeak = 1.0 - smoothstep(38.28, 38.48, t);
    else if (t >= 48.72) whipPeak = smoothstep(48.72, 48.94, t);
    if (whipBlurNode) {
      whipBlurNode.setAttribute('stdDeviation', `${(whipPeak * 26).toFixed(1)} 0`);
    }

    const whipIn = t <= 38.48 ? (1.0 - smoothstep(38.28, 38.48, t)) * -1.8 : 0;
    const whipOut = t >= 48.72 ? smoothstep(48.72, 48.94, t) * 2.2 : 0;
    camera.position.set(
      lerp(1.42, 1.12, u) + whipIn + whipOut,
      lerp(2.28, 2.08, u),
      lerp(4.78, 4.35, u)
    );
    camera.lookAt(-0.12 + (whipIn + whipOut) * 0.4, 1.38, -0.15);
  }

  return { group, update };
}
