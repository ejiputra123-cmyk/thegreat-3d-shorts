import * as THREE from 'three';
import {
  createToonMaterial,
  createMetallicMaterial,
  createSoftContactShadow,
  createLightHaloSprite,
  createFlatMaterial,
} from '../toonMaterials.js';
import {
  createBasaltRockTexture,
  createSkyscraperWindowTexture,
  createSidewalkTexture,
  createCoastalSkyTexture,
} from './airTextures.js';
import { createBeachCharacterRig } from './airRig.js';
import {
  createDiegeticWoodSign,
  createDeepSeaFish3D,
  createMiniCityCar3D,
  createCloudCluster3D,
} from './airProps.js';

function clamp01(x) { return Math.max(0, Math.min(1, x)); }
function smoothstep(a, b, x) { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); }
function lerp(a, b, t) { return a + (b - a) * t; }

/**
 * ACT 5 (63.11s - 75.41s):
 * - Shot 5A (63.11 - 69.18s): Deep-Sea Hydrothermal Volcanic Vent spewing mineral & salt crystals,
 *     lit by glowing orange magma throat + 2 articulated deep-sea fish swimming safely clear!
 * - Shot 5B (69.18 - 75.41s): Coastal City Scale Sight Gag — 40-Story Salt Crystal Monolith rises
 *     beside 40-story skyscraper ("SETINGGI / 40 LANTAI!" planted on concrete plaza)!
 */
export function createAirAct5Scene() {
  const group = new THREE.Group();
  group.name = 'air_act5_hydrothermal_and_40floors';

  // =========================================================================
  // SUB-SCENE 5A: DEEP-SEA HYDROTHERMAL VENT (63.11 - 69.18s)
  // =========================================================================
  const ventGroup = new THREE.Group();
  group.add(ventGroup);

  const basaltMat = createToonMaterial(0xffffff, {
    map: createBasaltRockTexture(),
    roughness: 0.90,
    outlineThickness: 0.0026,
  });

  // Abyssal Basalt Seabed Floor (y top = 0.000)
  const seaBed = new THREE.Mesh(new THREE.BoxGeometry(12, 0.4, 9), basaltMat);
  seaBed.position.set(0, -0.20, -0.5);
  seaBed.receiveShadow = true;
  seaBed.userData.noOutline = true;
  ventGroup.add(seaBed);

  // Background Basalt Seafloor Ridges
  [[-1.6, 0.55, -2.4, 1.3], [1.7, 0.65, -2.6, 1.4], [0.2, 0.45, -2.9, 1.5]].forEach(([rx, ry, rz, rr]) => {
    const ridge = new THREE.Mesh(new THREE.ConeGeometry(rr, ry * 2.2, 7), basaltMat);
    ridge.position.set(rx, ry, rz);
    ventGroup.add(ridge);
  });

  // Multi-Chimney Volcanic Hydrothermal Vent Stack (centered at x = -0.08, z = -0.22)
  const ventShadow = createSoftContactShadow(0.95, 0.85, 0.58);
  ventShadow.position.set(-0.08, 0.014, -0.22);
  ventGroup.add(ventShadow);

  const mainCone = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.88, 1.25, 10), basaltMat);
  mainCone.position.set(-0.08, 0.625, -0.22);
  mainCone.castShadow = true;
  mainCone.receiveShadow = true;
  ventGroup.add(mainCone);

  const sideChimney = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.42, 0.82, 8), basaltMat);
  sideChimney.position.set(0.42, 0.41, -0.05);
  sideChimney.castShadow = true;
  ventGroup.add(sideChimney);

  // Glowing Orange Magma Throat + Practical PointLight + Halo
  const magmaMat = createFlatMaterial(0xff7a1a);
  const throat = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.16, 0.12, 12), magmaMat);
  throat.position.set(-0.08, 1.22, -0.22);
  throat.userData.noOutline = true;
  ventGroup.add(throat);

  const sideThroat = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.10, 0.08, 10), magmaMat);
  sideThroat.position.set(0.42, 0.80, -0.05);
  sideThroat.userData.noOutline = true;
  ventGroup.add(sideThroat);

  const magmaGlow = createLightHaloSprite(0xff8c1a, 1.45, 0.72);
  magmaGlow.position.set(-0.08, 1.32, -0.18);
  ventGroup.add(magmaGlow);

  // Dark Mineral Smoke Puffs & 20 Sparkling Salt/Mineral Crystals Billowing Upward!
  const smokeMat = createToonMaterial(0x334155, {
    transparent: true,
    opacity: 0.72,
    roughness: 0.92,
    outlineThickness: 0.0018,
  });
  const smokePuffs = [];
  for (let i = 0; i < 12; i++) {
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.13 + (i % 3) * 0.04, 10, 8), smokeMat);
    ventGroup.add(p);
    smokePuffs.push({ mesh: p, phase: i / 12, xJit: ((i % 5) - 2) * 0.08 });
  }

  const crystalMat = createToonMaterial(0xfef08a, {
    emissive: 0xf59e0b,
    emissiveIntensity: 0.35,
    roughness: 0.25,
    outlineThickness: 0.0018,
  });
  const ventCrystals = [];
  for (let i = 0; i < 20; i++) {
    const c = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.062, 0.062), crystalMat);
    c.rotation.set(0.4, 0.6, 0.3);
    ventGroup.add(c);
    ventCrystals.push({ mesh: c, phase: (i * 0.13) % 1.0, ang: (i / 20) * Math.PI * 2 });
  }

  // 2 Articulated Deep-Sea Fish swimming gracefully in clear mid-background water!
  const fish1 = createDeepSeaFish3D(0x38bdf8);
  fish1.group.position.set(-0.78, 2.35, -1.15);
  ventGroup.add(fish1.group);

  const fish2 = createDeepSeaFish3D(0xfbbf24);
  fish2.group.position.set(0.76, 1.98, -1.35);
  fish2.group.rotation.y = Math.PI;
  ventGroup.add(fish2.group);

  // =========================================================================
  // SUB-SCENE 5B: COASTAL CITY 40-STORY SALT MONOLITH (69.18 - 75.41s)
  // =========================================================================
  const cityGroup = new THREE.Group();
  cityGroup.visible = false;
  group.add(cityGroup);

  const skyB = new THREE.Mesh(
    new THREE.PlaneGeometry(20, 11),
    createFlatMaterial(0xffffff, { map: createCoastalSkyTexture() })
  );
  skyB.position.set(0, 3.8, -5.8);
  skyB.userData.noOutline = true;
  cityGroup.add(skyB);

  const cloudB = createCloudCluster3D(0xffffff, 0.85);
  cloudB.position.set(-0.85, 3.45, -4.4);
  cityGroup.add(cloudB);

  // Raised Coastal City Terrace (plaza top = 0.680 -> Mini Protagonist sits at y=50-58% ABOVE subtitle lane!)
  const retainingWall = new THREE.Mesh(
    new THREE.BoxGeometry(12, 0.68, 4.6),
    createToonMaterial(0x64748b, { roughness: 0.88, outlineThickness: 0.0001 })
  );
  retainingWall.position.set(0, 0.34, -0.88);
  retainingWall.receiveShadow = true;
  retainingWall.userData.noOutline = true;
  cityGroup.add(retainingWall);

  const sidewalk = new THREE.Mesh(
    new THREE.BoxGeometry(12, 0.08, 3.68),
    createToonMaterial(0xffffff, { map: createSidewalkTexture(), roughness: 0.85, outlineThickness: 0.0001 })
  );
  sidewalk.position.set(0, 0.64, -1.36); // Top = 0.680!
  sidewalk.receiveShadow = true;
  sidewalk.userData.noOutline = true;
  cityGroup.add(sidewalk);

  const curb = new THREE.Mesh(
    new THREE.BoxGeometry(12, 0.06, 0.14),
    createToonMaterial(0x94a3b8, { roughness: 0.82, outlineThickness: 0.0020 })
  );
  curb.position.set(0, 0.665, 0.48);
  cityGroup.add(curb);

  const road = new THREE.Mesh(
    new THREE.BoxGeometry(12, 0.62, 2.8),
    createToonMaterial(0x334155, { roughness: 0.88, outlineThickness: 0.0001 })
  );
  road.position.set(0, 0.32, 1.88); // Top = 0.630!
  road.receiveShadow = true;
  road.userData.noOutline = true;
  cityGroup.add(road);

  // 2 Miniature City Cars driving along asphalt road at y = 0.632!
  const car1 = createMiniCityCar3D(0xef4444);
  car1.position.set(-0.85, 0.632, 0.95);
  cityGroup.add(car1);

  const car2 = createMiniCityCar3D(0xfacc15);
  car2.position.set(0.95, 0.632, 1.35);
  car2.rotation.y = Math.PI;
  cityGroup.add(car2);

  // 40-Story Skyscraper on Left-Center (base y = 0.682, height = 2.40 -> top = 3.082)
  const skyMat = createToonMaterial(0xffffff, {
    map: createSkyscraperWindowTexture('#334155', '#bae6fd'),
    roughness: 0.42,
    envMapIntensity: 0.85,
    outlineThickness: 0.0028,
  });
  const tower = new THREE.Mesh(new THREE.BoxGeometry(0.72, 2.40, 0.72), skyMat);
  tower.position.set(-0.62, 0.682 + 1.20, -0.82);
  tower.castShadow = true;
  tower.receiveShadow = true;
  cityGroup.add(tower);

  const metalMat = createMetallicMaterial(0xcbd5e1);
  const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.045, 0.32, 8), metalMat);
  spire.position.set(-0.62, 3.24, -0.82);
  cityGroup.add(spire);

  // Smaller neighbor building on far left for city skyline depth
  const subBldg = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 1.25, 0.55),
    createToonMaterial(0xffffff, {
      map: createSkyscraperWindowTexture('#475569', '#e0f2fe'),
      roughness: 0.48,
      outlineThickness: 0.0024,
    })
  );
  subBldg.position.set(-1.38, 0.682 + 0.625, -1.15);
  cityGroup.add(subBldg);

  // Colossal 40-Story Sparkling Salt Crystal Monolith growing on Right-Center (base y = 0.682)!
  const saltPivot = new THREE.Group();
  saltPivot.position.set(0.58, 0.682, -0.82);
  cityGroup.add(saltPivot);

  const saltMat = createToonMaterial(0xeef7ff, {
    roughness: 0.35,
    emissive: 0xdbeafe,
    emissiveIntensity: 0.12,
    outlineThickness: 0.0032,
  });
  const saltTower = new THREE.Mesh(new THREE.BoxGeometry(0.74, 2.40, 0.74), saltMat);
  saltTower.position.y = 1.20;
  saltTower.castShadow = true;
  saltTower.receiveShadow = true;
  saltPivot.add(saltTower);

  const saltCrown = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.32, 4), saltMat);
  saltCrown.rotation.y = Math.PI / 4;
  saltCrown.position.y = 2.54;
  saltPivot.add(saltCrown);

  // Diegetic Construction Signpost "SETINGGI / 40 LANTAI!" Planted Firmly in Concrete Plaza!
  const sign40 = createDiegeticWoodSign('SETINGGI', '40 LANTAI!', 0.92, 0.36, 1.98, {
    bgTop: '#fefce8', bgBot: '#fde047', border: '#854d0e', text1: '#0f172a', text2: '#b91c1c',
  });
  sign40.position.set(0.02, 0.682, -0.24);
  cityGroup.add(sign40);

  // Miniature Beach Protagonist Standing Solidly on Raised Concrete Plaza ABOVE Subtitle Lane!
  const miniProtag = createBeachCharacterRig({
    shirtHex: '#14b8a6',
    stripeHex: '#fde047',
    shortsColor: 0xf97316,
    sandalColor: 0x0284c7,
  });
  miniProtag.root.scale.setScalar(0.45);
  miniProtag.root.position.set(-0.16, 0.684, 0.16);
  miniProtag.root.rotation.y = 0.26;
  cityGroup.add(miniProtag.root);

  const miniShadow = createSoftContactShadow(0.18, 0.15, 0.42);
  miniShadow.position.set(-0.16, 0.683, 0.16);
  cityGroup.add(miniShadow);

  // =========================================================================
  // DETERMINISTIC UPDATE (t in [63.11, 75.41])
  // =========================================================================
  function update(t, camera, lightsController, whipBlurNode) {
    const isCity = t >= 69.18;
    ventGroup.visible = !isCity;
    cityGroup.visible = isCity;

    let whipPeak = 0;
    if (t <= 63.31) whipPeak = 1.0 - smoothstep(63.11, 63.31, t);
    else if (t >= 69.00 && t <= 69.36) whipPeak = Math.sin(((t - 69.00) / 0.36) * Math.PI);
    else if (t >= 75.19) whipPeak = smoothstep(75.19, 75.41, t);
    if (whipBlurNode) {
      whipBlurNode.setAttribute('stdDeviation', `${(whipPeak * 26).toFixed(1)} 0`);
    }

    if (!isCity) {
      lightsController.setMood('deepSeaVent');
      lightsController.practicalLight.intensity = 14.0 + Math.sin(t * 11.0) * 1.6;
      const u = clamp01((t - 63.11) / (69.18 - 63.11));

      smokePuffs.forEach((sp) => {
        const ph = (t * 0.48 + sp.phase) % 1.0;
        sp.mesh.position.set(
          -0.08 + sp.xJit + Math.sin(t * 2.2 + sp.phase * 6) * 0.14,
          lerp(1.30, 3.05, ph),
          -0.22 + Math.cos(t * 1.8 + sp.phase * 5) * 0.10
        );
        const s = Math.sin(ph * Math.PI) * (0.8 + ph * 0.8);
        sp.mesh.scale.setScalar(Math.max(0.05, s));
      });

      ventCrystals.forEach((vc, idx) => {
        const ph = (t * 0.65 + vc.phase) % 1.0;
        const spread = ph * 0.55;
        vc.mesh.position.set(
          -0.08 + Math.cos(vc.ang) * spread,
          lerp(1.28, 2.95, ph),
          -0.22 + Math.sin(vc.ang) * spread * 0.65
        );
        vc.mesh.rotation.y = t * 2.4 + idx;
      });

      // Articulated fish swimming smoothly with wagging tails!
      fish1.group.position.x = -0.85 + Math.sin(t * 0.85) * 0.35;
      fish1.tailPivot.rotation.y = Math.sin(t * 12.0) * 0.42;
      fish2.group.position.x = 0.82 - Math.sin(t * 0.72) * 0.35;
      fish2.tailPivot.rotation.y = Math.sin(t * 11.0 + 1.0) * 0.42;

      const whipSlideIn = t <= 63.31 ? (1.0 - smoothstep(63.11, 63.31, t)) * -1.8 : 0;
      const whipSlideOut = t >= 69.00 ? smoothstep(69.00, 69.18, t) * 2.1 : 0;
      camera.position.set(
        lerp(1.38, 1.08, u) + whipSlideIn + whipSlideOut,
        lerp(2.04, 1.88, u),
        lerp(4.42, 3.92, u)
      );
      camera.lookAt(-0.04 + (whipSlideIn + whipSlideOut) * 0.4, 1.48, -0.25);
    } else {
      lightsController.setMood('beachDay');
      const u = clamp01((t - 69.18) / (75.41 - 69.18));
      const saltRise = smoothstep(69.5, 73.2, t);
      saltPivot.scale.set(1.0, Math.max(0.06, saltRise), 1.0);

      car1.position.x = lerp(-1.35, 1.35, (t - 69.18) / 6.23);
      car2.position.x = lerp(1.35, -1.35, (t - 69.18) / 6.23);

      miniProtag.setExpression('aha');
      miniProtag.updatePose(t, {
        headRotX: -0.46,
        headRotY: 0.14,
        rightArmX: -0.92,
        rightArmZ: -0.35,
        rightElbowX: -0.55,
        leftArmX: -0.78,
        leftArmZ: 0.32,
        leftElbowX: -0.58,
      });

      const whipSlideIn = t <= 69.36 ? (1.0 - smoothstep(69.18, 69.36, t)) * -1.8 : 0;
      const whipSlideOut = t >= 75.19 ? smoothstep(75.19, 75.41, t) * 2.2 : 0;
      camera.position.set(
        lerp(1.42, 1.15, u) + whipSlideIn + whipSlideOut,
        lerp(2.26, 2.42, u),
        lerp(4.95, 5.28, u)
      );
      camera.lookAt(0.0 + (whipSlideIn + whipSlideOut) * 0.4, lerp(1.52, 1.66, saltRise), -0.45);
    }
  }

  return { group, update };
}
