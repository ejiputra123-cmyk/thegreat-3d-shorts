import * as THREE from 'three';
import {
  createToonMaterial,
  createGlossyLiquidMaterial,
  createSoftContactShadow,
  createLightHaloSprite,
  createFlatMaterial,
} from '../toonMaterials.js';
import {
  createBeachSandTexture,
  createBeachMatTexture,
  createGrassBankTexture,
  createCoastalSkyTexture,
} from './airTextures.js';
import { createBeachCharacterRig } from './airRig.js';
import {
  createDiegeticWoodSign,
  createCoastalPalmTree3D,
  createCoastalUmbrella3D,
  createBeachBucketAndShovel,
  createSeashellCluster,
  createBeachLifebuoy,
  createSeagull3D,
  createCloudCluster3D,
  createWoodenRiverBridge,
  createCoastalTree3D,
  createQuestionMark3D,
} from './airProps.js';

function clamp01(x) { return Math.max(0, Math.min(1, x)); }
function smoothstep(a, b, x) { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); }
function lerp(a, b, t) { return a + (b - a) * t; }

/**
 * ACT 1 (00:00 - 15.90s):
 * - Shot 1A (00:00 - 06.15s, Frame 0 Thumbnail): Sunny Tropical Beach Diorama!
 *     Beach-dressed Protagonist stands solidly on dry sand (y=0.016), catches clearcoat ocean
 *     wave splash at 2.0-3.7s, reacts with salty 'sour' (> <) expression + raised bent arms!
 * - Shot 1B (06.15 - 15.90s): River Estuary & Wooden Bridge Diorama!
 *     Carved river channel carries fresh aqua water past green banks & diegetic "AIR TAWAR" sign
 *     planted firmly in dry left riverbank soil into deep blue ocean; Protagonist stands solidly
 *     on wooden footbridge gazing curiously (`?` icon) at the estuary!
 */
export function createAirAct1Scene() {
  const group = new THREE.Group();
  group.name = 'air_act1_beach_and_estuary';

  const skyMat = createFlatMaterial(0xffffff, { map: createCoastalSkyTexture() });

  // =========================================================================
  // SUB-SCENE 1A: SUNNY TROPICAL BEACH DIORAMA (0.00 - 6.15s)
  // =========================================================================
  const beachGroup = new THREE.Group();
  group.add(beachGroup);

  const skyA = new THREE.Mesh(new THREE.PlaneGeometry(20, 11), skyMat);
  skyA.position.set(0, 3.8, -5.6);
  skyA.userData.noOutline = true;
  beachGroup.add(skyA);

  const sunA = new THREE.Mesh(new THREE.SphereGeometry(0.55, 16, 12), createFlatMaterial(0xfff1a8));
  sunA.position.set(-1.35, 3.45, -5.2);
  sunA.userData.noOutline = true;
  beachGroup.add(sunA);

  const sunHaloA = createLightHaloSprite(0xffe082, 2.8, 0.55);
  sunHaloA.position.set(-1.35, 3.45, -5.0);
  beachGroup.add(sunHaloA);

  // Fluffy 3D Clouds
  const cloud1 = createCloudCluster3D(0xffffff, 0.85);
  cloud1.position.set(1.25, 3.15, -4.1);
  beachGroup.add(cloud1);
  const cloud2 = createCloudCluster3D(0xffffff, 0.70);
  cloud2.position.set(-2.15, 2.85, -4.4);
  beachGroup.add(cloud2);

  // 2 Articulated Flapping Seagulls gliding smoothly across sky
  const gull1 = createSeagull3D();
  gull1.group.position.set(-0.8, 2.75, -2.5);
  beachGroup.add(gull1.group);
  const gull2 = createSeagull3D();
  gull2.group.position.set(0.95, 2.95, -3.1);
  gull2.group.scale.setScalar(0.85);
  beachGroup.add(gull2.group);

  // Dry Golden Sand Platform (top === 0.000, z: -3.9..-0.05) + Sloped Wet Foreshore (ZERO coplanar overlap!)
  const sandMat = createToonMaterial(0xffffff, {
    map: createBeachSandTexture(),
    roughness: 0.88,
    outlineThickness: 0.0001,
  });
  const drySand = new THREE.Mesh(new THREE.BoxGeometry(14, 0.42, 3.85), sandMat);
  drySand.position.set(0, -0.21, -1.975); // Exact top = 0.000, front edge = -0.05
  drySand.receiveShadow = true;
  drySand.userData.noOutline = true;
  beachGroup.add(drySand);

  const wetSlope = new THREE.Mesh(new THREE.BoxGeometry(14, 0.24, 1.35), createToonMaterial(0xd7b067, {
    roughness: 0.62,
    outlineThickness: 0.0001,
  }));
  wetSlope.position.set(0, -0.26, 0.48);
  wetSlope.rotation.x = 0.24;
  wetSlope.receiveShadow = true;
  wetSlope.userData.noOutline = true;
  beachGroup.add(wetSlope);

  // Deep Ocean Floor + Clearcoat Glossy Ocean Water (surface y = -0.09, z >= +0.16 -> clearly visible shoreline!)
  const seabed = new THREE.Mesh(
    new THREE.BoxGeometry(16, 0.2, 6.8),
    createToonMaterial(0x0c4a6e, { roughness: 0.85, outlineThickness: 0.0001 })
  );
  seabed.position.set(0, -0.52, 3.5);
  seabed.userData.noOutline = true;
  beachGroup.add(seabed);

  const oceanMat = createGlossyLiquidMaterial(0x0ea5e9, {
    transparent: true,
    opacity: 0.82,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    roughness: 0.08,
    envMapIntensity: 1.35,
    outline: false,
  });
  const oceanWater = new THREE.Mesh(new THREE.BoxGeometry(16, 0.16, 6.6), oceanMat);
  oceanWater.position.set(0, -0.17, 3.46); // Top = -0.09, back edge = +0.16
  oceanWater.userData.noOutline = true;
  beachGroup.add(oceanWater);

  // Shoreline Foam Crest Ribbon
  const foamMat = createToonMaterial(0xf0f9ff, {
    roughness: 0.55,
    transparent: true,
    opacity: 0.85,
    outline: false,
  });
  const surfFoam = new THREE.Mesh(new THREE.BoxGeometry(12, 0.045, 0.16), foamMat);
  surfFoam.position.set(0, -0.068, 0.20);
  surfFoam.userData.noOutline = true;
  beachGroup.add(surfFoam);

  // Monotonic Floor Layering on Dry Sand: Mat (top 0.008) -> Contact Shadow (0.014) -> Protagonist & Props
  const matMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.86, 0.008, 0.58),
    createToonMaterial(0xffffff, { map: createBeachMatTexture(), roughness: 0.88, outlineThickness: 0.0020 })
  );
  matMesh.position.set(-0.88, 0.004, -0.82);
  matMesh.rotation.y = 0.22;
  matMesh.receiveShadow = true;
  beachGroup.add(matMesh);

  // Non-Overlapping Beach Props on Dry Sand (dist >= r1 + r2 + 0.08, 100% inside 9:16 margins!)
  const umbrella = createCoastalUmbrella3D();
  umbrella.position.set(-1.32, 0.002, -1.42);
  beachGroup.add(umbrella);

  const palmL = createCoastalPalmTree3D(3.35);
  palmL.position.set(-2.05, 0.002, -2.65);
  palmL.rotation.y = 0.45;
  beachGroup.add(palmL);

  const palmR = createCoastalPalmTree3D(2.95);
  palmR.position.set(1.52, 0.002, -2.45);
  palmR.rotation.y = -0.55;
  beachGroup.add(palmR);

  const lifebuoy = createBeachLifebuoy();
  lifebuoy.position.set(0.66, 0.24, -1.12);
  lifebuoy.rotation.set(-0.38, -0.35, 0);
  beachGroup.add(lifebuoy);

  const bucketSet = createBeachBucketAndShovel();
  bucketSet.position.set(0.56, 0.004, -0.32);
  bucketSet.rotation.y = -0.45;
  beachGroup.add(bucketSet);

  const shells = createSeashellCluster();
  shells.position.set(-0.72, 0.004, -0.24);
  beachGroup.add(shells);

  // Beach Protagonist Standing Solidly on Dry Sand (y = 0.016, NEVER in water!)
  const beachProtag = createBeachCharacterRig({
    shirtHex: '#14b8a6',
    stripeHex: '#fde047',
    shortsColor: 0xf97316,
    sandalColor: 0x0284c7,
  });
  beachProtag.root.position.set(-0.16, 0.016, -0.46);
  beachProtag.root.rotation.y = 0.24;
  beachGroup.add(beachProtag.root);

  const protagShadow = createSoftContactShadow(0.40, 0.32, 0.44);
  protagShadow.position.set(-0.16, 0.014, -0.44);
  beachGroup.add(protagShadow);

  // Glossy Clearcoat Wave Splash Arc Leaping toward Mouth (2.0s - 3.85s)
  const dropMat = createGlossyLiquidMaterial(0x7dd3fc, {
    transparent: true,
    opacity: 0.88,
    clearcoat: 1.0,
    outlineThickness: 0.0018,
  });
  const splashDrops = [];
  for (let i = 0; i < 14; i++) {
    const d = new THREE.Mesh(new THREE.SphereGeometry(0.042 + (i % 3) * 0.012, 10, 8), dropMat);
    d.visible = false;
    beachGroup.add(d);
    splashDrops.push(d);
  }

  // =========================================================================
  // SUB-SCENE 1B: RIVER ESTUARY & WOODEN BRIDGE DIORAMA (6.15 - 15.90s)
  // =========================================================================
  const estuaryGroup = new THREE.Group();
  estuaryGroup.visible = false;
  group.add(estuaryGroup);

  const skyB = new THREE.Mesh(new THREE.PlaneGeometry(20, 11), skyMat);
  skyB.position.set(0, 3.8, -5.6);
  skyB.userData.noOutline = true;
  estuaryGroup.add(skyB);

  const hillMat = createToonMaterial(0x5ea355, { roughness: 0.88, outlineThickness: 0.0022 });
  [[-1.8, 0.9, -4.4, 2.2], [1.9, 1.0, -4.6, 2.5], [0.1, 0.75, -4.8, 2.0]].forEach(([hx, hy, hz, r]) => {
    const hill = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), hillMat);
    hill.scale.set(1.4, 0.65, 0.8);
    hill.position.set(hx, hy, hz);
    estuaryGroup.add(hill);
  });

  const cloudB = createCloudCluster3D(0xffffff, 0.85);
  cloudB.position.set(0.65, 3.35, -4.2);
  estuaryGroup.add(cloudB);

  // Carved River Channel Floor & Ocean Basin (flush non-overlapping heights!)
  const riverBed = new THREE.Mesh(
    new THREE.BoxGeometry(2.2, 0.2, 5.6),
    createToonMaterial(0x786248, { roughness: 0.90, outlineThickness: 0.0001 })
  );
  riverBed.position.set(0, -0.32, -1.35);
  riverBed.userData.noOutline = true;
  estuaryGroup.add(riverBed);

  const seaFloorB = new THREE.Mesh(
    new THREE.BoxGeometry(16, 0.2, 5.5),
    createToonMaterial(0x0c4a6e, { roughness: 0.88, outlineThickness: 0.0001 })
  );
  seaFloorB.position.set(0, -0.46, 3.9);
  seaFloorB.userData.noOutline = true;
  estuaryGroup.add(seaFloorB);

  // Fresh Aqua River Water (y top = +0.04, z: -4.2..+1.32) -> meets Lower Deep Ocean (y top = -0.02, z: +1.32..+6.5)
  const riverWaterMat = createGlossyLiquidMaterial(0x38bdf8, {
    transparent: true,
    opacity: 0.78,
    clearcoat: 1.0,
    roughness: 0.06,
    outline: false,
  });
  const riverWater = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.14, 5.52), riverWaterMat);
  riverWater.position.set(0, -0.03, -1.44); // Top = +0.04
  riverWater.userData.noOutline = true;
  estuaryGroup.add(riverWater);

  const oceanWaterB = new THREE.Mesh(new THREE.BoxGeometry(16, 0.16, 5.2), oceanMat);
  oceanWaterB.position.set(0, -0.10, 3.92); // Top = -0.02, front meets z = +1.32 cleanly!
  oceanWaterB.userData.noOutline = true;
  estuaryGroup.add(oceanWaterB);

  // Organic Flowing Water Ripples & Foam Arcs down the River Channel (not road stripes!)
  const riverStreaks = [];
  const rippleMat = createToonMaterial(0xbae6fd, {
    roughness: 0.45,
    transparent: true,
    opacity: 0.72,
    outline: false,
  });
  for (let i = 0; i < 8; i++) {
    const st = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.014, 6, 14, Math.PI * 0.75), rippleMat);
    st.rotation.x = Math.PI / 2;
    st.rotation.z = Math.PI * 0.12;
    st.position.set(-0.38 + (i % 3) * 0.36, 0.048, -2.5 + i * 0.55);
    st.userData.noOutline = true;
    estuaryGroup.add(st);
    riverStreaks.push(st);
  }

  // Left & Right Green Riverbanks (soil base y: -0.25..0.47 + lush grass cap y: 0.47..0.55 -> top = 0.550!)
  const earthMat = createToonMaterial(0x7c5438, { roughness: 0.88, outlineThickness: 0.0022 });
  const grassMat = createToonMaterial(0xffffff, {
    map: createGrassBankTexture(),
    roughness: 0.84,
    outlineThickness: 0.0022,
  });

  [-1, 1].forEach((side) => {
    const cx = side * 2.34; // Inner edge at +/- 0.84 -> 1.68m clear river width!
    const earth = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.72, 5.5), earthMat);
    earth.position.set(cx, 0.11, -1.42);
    earth.receiveShadow = true;
    estuaryGroup.add(earth);

    const grassCap = new THREE.Mesh(new THREE.BoxGeometry(3.04, 0.08, 5.54), grassMat);
    grassCap.position.set(cx, 0.51, -1.42); // Top === 0.550!
    grassCap.receiveShadow = true;
    estuaryGroup.add(grassCap);
  });

  // Riverbank Rocks & Trees anchored cleanly on dry green turf (y = 0.552)
  const rockMat = createToonMaterial(0x64748b, { roughness: 0.85, outlineThickness: 0.0024 });
  [
    [-1.08, 0.55, 0.65, 0.22],
    [1.12, 0.55, 0.48, 0.24],
    [1.28, 0.55, -0.75, 0.20],
  ].forEach(([rx, ry, rz, rr]) => {
    const rk = new THREE.Mesh(new THREE.DodecahedronGeometry(rr, 0), rockMat);
    rk.scale.set(1.2, 0.75, 1.0);
    rk.position.set(rx, ry + rr * 0.45, rz);
    rk.castShadow = true;
    estuaryGroup.add(rk);
  });

  const treeL = createCoastalTree3D(1.08);
  treeL.position.set(-1.72, 0.552, -2.05);
  estuaryGroup.add(treeL);

  const treeR = createCoastalTree3D(0.95);
  treeR.position.set(1.52, 0.552, -1.65);
  estuaryGroup.add(treeR);

  // Compound Wooden Footbridge Spanning Cleanly Across Riverbanks (deck top === 0.680!)
  const bridge = createWoodenRiverBridge();
  bridge.position.set(0, 0, -0.15);
  estuaryGroup.add(bridge);

  // Protagonist Standing Solidly ON Wooden Bridge Deck (y = 0.684!)
  const bridgeProtag = createBeachCharacterRig({
    shirtHex: '#14b8a6',
    stripeHex: '#fde047',
    shortsColor: 0xf97316,
    sandalColor: 0x0284c7,
  });
  bridgeProtag.root.position.set(0.02, 0.684, -0.15);
  bridgeProtag.root.rotation.y = 0.26;
  estuaryGroup.add(bridgeProtag.root);

  const bridgeShadow = createSoftContactShadow(0.36, 0.28, 0.42);
  bridgeShadow.position.set(0.02, 0.682, -0.15);
  estuaryGroup.add(bridgeShadow);

  const qMark = createQuestionMark3D();
  qMark.position.set(0.02, 2.76, -0.15); // Safely above top of hair (y ~ 2.52)!
  qMark.scale.setScalar(0.92);
  qMark.visible = false;
  estuaryGroup.add(qMark);

  // Diegetic Wood Sign "AIR TAWAR" Planted FIRMLY in Dry Left Riverbank Soil (y = 0.550, NEVER in water!)
  const signFresh = createDiegeticWoodSign('AIR TAWAR', '', 0.88, 0.36, 1.48, {
    bgTop: '#f0f9ff', bgBot: '#bae6fd', border: '#0369a1', text1: '#0c4a6e',
  });
  signFresh.position.set(-1.12, 0.550, -0.98);
  signFresh.rotation.y = 0.22;
  estuaryGroup.add(signFresh);

  // =========================================================================
  // DETERMINISTIC UPDATE (t in [0, 15.90])
  // =========================================================================
  function update(t, camera, lightsController, whipBlurNode) {
    const isEstuary = t >= 6.15;
    beachGroup.visible = !isEstuary;
    estuaryGroup.visible = isEstuary;

    let whipPeak = 0;
    if (t >= 5.96 && t <= 6.34) whipPeak = Math.sin(((t - 5.96) / 0.38) * Math.PI);
    else if (t >= 15.68) whipPeak = smoothstep(15.68, 15.90, t);
    if (whipBlurNode) {
      whipBlurNode.setAttribute('stdDeviation', `${(whipPeak * 26).toFixed(1)} 0`);
    }

    if (!isEstuary) {
      lightsController.setMood('beachDay');
      const u = clamp01(t / 6.15);

      // Gentle shoreline surf swell + foam wash
      const waveOsc = Math.sin(t * 2.8);
      oceanWater.position.y = -0.17 + waveOsc * 0.015;
      surfFoam.position.z = 0.20 - waveOsc * 0.08;

      // Flapping Seagulls gliding horizontally
      const flap1 = Math.sin(t * 9.5) * 0.42;
      gull1.leftWing.rotation.z = flap1;
      gull1.rightWing.rotation.z = -flap1;
      gull1.group.position.x = -1.2 + (t / 6.15) * 1.45;
      gull1.group.position.y = 2.75 + Math.sin(t * 3.0) * 0.08;

      const flap2 = Math.sin(t * 10.5 + 1.2) * 0.42;
      gull2.leftWing.rotation.z = flap2;
      gull2.rightWing.rotation.z = -flap2;
      gull2.group.position.x = 1.25 - (t / 6.15) * 1.15;

      // Wave Splash Arc (2.0s - 3.85s) + Lively Asymmetrical Wave-Watching Pose -> Salty Sour Grimace!
      const isSour = t >= 3.65;
      const shock = smoothstep(3.55, 3.90, t);
      beachProtag.setExpression(isSour ? 'sour' : 'happy');
      beachProtag.updatePose(t, {
        headRotY: lerp(0.14, -0.05, shock),
        headRotX: lerp(0.04, -0.10, shock),
        bodyTiltX: lerp(0.02, -0.06, shock),
        // Right arm waves enthusiastically at ocean/camera, left hand rests bent at waist!
        rightArmX: lerp(-0.68, -1.15, shock),
        rightArmY: lerp(0.24, 0.0, shock),
        rightArmZ: lerp(-0.48, -0.42, shock),
        rightElbowX: lerp(-1.18, -1.42, shock),
        leftArmX: lerp(-0.28, -1.15, shock),
        leftArmZ: lerp(0.32, 0.42, shock),
        leftElbowX: lerp(-0.85, -1.42, shock),
      });

      splashDrops.forEach((d, idx) => {
        if (t >= 2.00 && t <= 3.95) {
          d.visible = true;
          const ph = clamp01((t - 2.00 - (idx % 4) * 0.14) / 1.35);
          if (ph <= 0 || ph >= 1) {
            d.visible = false;
          } else {
            const spread = ((idx % 5) - 2) * 0.07;
            d.position.set(
              lerp(-0.16 + spread * 2.2, -0.16 + spread, ph),
              -0.02 + Math.sin(ph * Math.PI) * 1.48,
              lerp(0.38, -0.28, ph)
            );
            d.scale.setScalar(1.0 - ph * 0.35);
          }
        } else {
          d.visible = false;
        }
      });

      const whipOut = t >= 5.96 ? smoothstep(5.96, 6.15, t) * 2.1 : 0;
      camera.position.set(lerp(1.52, 1.24, u) + whipOut, lerp(2.04, 1.84, u), lerp(4.54, 4.02, u));
      camera.lookAt(-0.10 + whipOut * 0.4, lerp(1.06, 1.14, u), 0.10);
    } else {
      lightsController.setMood('riverValley');
      const u = clamp01((t - 6.15) / (15.90 - 6.15));

      // River flow ripples glide steadily downstream (+Z) into ocean!
      riverStreaks.forEach((st, idx) => {
        const zCycle = (((t - 6.15) * 1.25 + idx * 0.55) % 4.0) - 2.6;
        st.position.z = zCycle;
      });

      bridgeProtag.setExpression('curious');
      const gesture = smoothstep(7.2, 9.8, t);
      bridgeProtag.updatePose(t, {
        headRotY: lerp(0.18, -0.06, gesture),
        headRotX: lerp(0.08, 0.14, gesture),
        bodyTiltX: 0.04,
        rightArmX: lerp(-0.62, -0.96, gesture),
        rightArmY: lerp(0.22, 0.38, gesture),
        rightArmZ: -0.28,
        rightElbowX: lerp(-0.78, -0.48, gesture),
        leftArmX: -0.36,
        leftArmZ: 0.30,
        leftElbowX: -0.68,
      });

      // 3D "?" icon pops smoothly cleanly ABOVE head (y = 2.76)!
      const qPop = smoothstep(11.4, 11.8, t);
      qMark.visible = qPop > 0.02;
      qMark.scale.setScalar(0.92 * Math.max(0.001, qPop));
      qMark.position.y = 2.76 + Math.sin(t * 3.5) * 0.05;
      qMark.rotation.y = Math.sin(t * 2.2) * 0.25;

      const whipIn = t <= 6.34 ? (1.0 - smoothstep(6.15, 6.34, t)) * -1.8 : 0;
      const whipOut = t >= 15.68 ? smoothstep(15.68, 15.90, t) * 2.2 : 0;
      camera.position.set(
        lerp(1.42, 1.12, u) + whipIn + whipOut,
        lerp(2.44, 2.24, u),
        lerp(4.86, 4.44, u)
      );
      camera.lookAt(lerp(-0.18, -0.12, u) + (whipIn + whipOut) * 0.4, 1.46, -0.18);
    }
  }

  return { group, update };
}
