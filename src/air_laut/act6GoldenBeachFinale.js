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
  createGoldenSunsetSkyTexture,
} from './airTextures.js';
import { createBeachCharacterRig } from './airRig.js';
import {
  createCoastalPalmTree3D,
  createSeashellCluster,
  createSeawaterVial3D,
} from './airProps.js';

function clamp01(x) { return Math.max(0, Math.min(1, x)); }
function smoothstep(a, b, x) { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); }
function lerp(a, b, t) { return a + (b - a) * t; }

/**
 * ACT 6 (75.41s - 87.30s): Golden-Hour Coastal Sunset & Ancient Mountains Finale!
 * - Foreground: Golden dry sand beach (top=0.000), mat (0.008), seashells, sunset-shimmering
 *     clearcoat ocean surf (y=-0.09, ZERO z-fighting!).
 * - Midground: Beach Protagonist standing solidly on dry sand (y=0.016) with happy ^_^ smile,
 *     holding a clearcoat glass seawater vial with tiny sparkling salt cubes up toward the sun!
 * - Background: Layered silhouettes of ancient coastal mountains bathed in golden-hour sunset
 *     sky + glowing low sun + floating golden mineral sparkles + 2 palm trees.
 */
export function createAirAct6Scene() {
  const group = new THREE.Group();
  group.name = 'air_act6_golden_beach_finale';

  // Golden-Hour Sunset Sky Backdrop + Glowing Sun + Halo
  const sky = new THREE.Mesh(
    new THREE.PlaneGeometry(22, 12),
    createFlatMaterial(0xffffff, { map: createGoldenSunsetSkyTexture() })
  );
  sky.position.set(0, 3.6, -5.6);
  sky.userData.noOutline = true;
  group.add(sky);

  const sunDisk = new THREE.Mesh(
    new THREE.SphereGeometry(0.62, 18, 14),
    createFlatMaterial(0xffe28a)
  );
  sunDisk.position.set(-1.18, 2.75, -5.1);
  sunDisk.userData.noOutline = true;
  group.add(sunDisk);

  const sunHalo = createLightHaloSprite(0xffbe4f, 3.4, 0.72);
  sunHalo.position.set(-1.18, 2.75, -4.9);
  group.add(sunHalo);

  // Layered Ancient Coastal Mountain Silhouettes along Distant Horizon ("serpihan gunung purba")
  const mtnFarMat = createToonMaterial(0x6d3b4d, { roughness: 0.90, outlineThickness: 0.0020 });
  const mtnNearMat = createToonMaterial(0x8c4d49, { roughness: 0.88, outlineThickness: 0.0022 });
  [
    [-2.4, 0.85, -4.3, 1.8, 2.3, mtnFarMat],
    [0.1, 0.95, -4.5, 2.2, 2.6, mtnFarMat],
    [2.3, 0.80, -4.2, 1.7, 2.1, mtnFarMat],
    [-1.2, 0.65, -3.7, 1.35, 1.5, mtnNearMat],
    [1.3, 0.72, -3.6, 1.5, 1.65, mtnNearMat],
  ].forEach(([mx, my, mz, r, h, mat]) => {
    const pk = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), mat);
    pk.position.set(mx, my, mz);
    group.add(pk);
  });

  // Dry Golden Beach Sand (top = 0.000, z: -3.9..-0.05) + Wet Slope + Sunset Ocean Surf (y = -0.09)
  const drySand = new THREE.Mesh(
    new THREE.BoxGeometry(14, 0.42, 3.85),
    createToonMaterial(0xffffff, { map: createBeachSandTexture(), roughness: 0.88, outlineThickness: 0.0001 })
  );
  drySand.position.set(0, -0.21, -1.975);
  drySand.receiveShadow = true;
  drySand.userData.noOutline = true;
  group.add(drySand);

  const wetSlope = new THREE.Mesh(
    new THREE.BoxGeometry(14, 0.24, 1.35),
    createToonMaterial(0xc99c58, { roughness: 0.62, outlineThickness: 0.0001 })
  );
  wetSlope.position.set(0, -0.26, 0.48);
  wetSlope.rotation.x = 0.24;
  wetSlope.userData.noOutline = true;
  group.add(wetSlope);

  const seaFloor = new THREE.Mesh(
    new THREE.BoxGeometry(16, 0.2, 6.8),
    createToonMaterial(0x164e63, { roughness: 0.88, outlineThickness: 0.0001 })
  );
  seaFloor.position.set(0, -0.52, 3.5);
  seaFloor.userData.noOutline = true;
  group.add(seaFloor);

  const sunsetOcean = new THREE.Mesh(
    new THREE.BoxGeometry(16, 0.16, 6.6),
    createGlossyLiquidMaterial(0x0284c7, {
      transparent: true,
      opacity: 0.80,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      roughness: 0.08,
      envMapIntensity: 1.45,
      outline: false,
    })
  );
  sunsetOcean.position.set(0, -0.17, 3.46);
  sunsetOcean.userData.noOutline = true;
  group.add(sunsetOcean);

  const foamSurf = new THREE.Mesh(
    new THREE.BoxGeometry(12, 0.045, 0.16),
    createToonMaterial(0xffe4b5, { roughness: 0.55, transparent: true, opacity: 0.82, outline: false })
  );
  foamSurf.position.set(0, -0.068, 0.20);
  foamSurf.userData.noOutline = true;
  group.add(foamSurf);

  // Monotonic Floor Layering on Dry Sand
  const matMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.86, 0.008, 0.58),
    createToonMaterial(0xffffff, { map: createBeachMatTexture(), roughness: 0.88, outlineThickness: 0.0020 })
  );
  matMesh.position.set(-0.92, 0.004, -0.82);
  matMesh.rotation.y = 0.22;
  matMesh.receiveShadow = true;
  group.add(matMesh);

  const shells = createSeashellCluster();
  shells.position.set(0.68, 0.004, -0.28);
  group.add(shells);

  const palmL = createCoastalPalmTree3D(3.25);
  palmL.position.set(-1.95, 0.002, -2.55);
  palmL.rotation.y = 0.42;
  group.add(palmL);

  const palmR = createCoastalPalmTree3D(2.95);
  palmR.position.set(1.65, 0.002, -2.40);
  palmR.rotation.y = -0.50;
  group.add(palmR);

  // Beach Protagonist Standing Solidly on Dry Sand (y = 0.016) Holding Seawater Vial!
  const protag = createBeachCharacterRig({
    shirtHex: '#14b8a6',
    stripeHex: '#fde047',
    shortsColor: 0xf97316,
    sandalColor: 0x0284c7,
  });
  protag.root.position.set(-0.12, 0.016, -0.44);
  protag.root.rotation.y = 0.24;
  group.add(protag.root);

  const shadow = createSoftContactShadow(0.40, 0.32, 0.44);
  shadow.position.set(-0.12, 0.014, -0.42);
  group.add(shadow);

  // Glass Seawater Vial held upright in bent Right Hand (+Z in bent forearm space!)
  const vial = createSeawaterVial3D();
  vial.rotation.x = Math.PI / 2;
  vial.position.set(0, -0.02, 0.06);
  protag.rightHandMount.add(vial);

  // Floating Golden Mineral Sparkles drifting across Sunset Rim Light
  const sparkleMat = createFlatMaterial(0xffe082, { transparent: true, opacity: 0.72 });
  const sparkles = [];
  for (let i = 0; i < 16; i++) {
    const sp = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.028, 0.028), sparkleMat);
    sp.rotation.set(0.4, 0.5, 0.3);
    sp.userData.noOutline = true;
    group.add(sp);
    sparkles.push(sp);
  }

  // =========================================================================
  // DETERMINISTIC UPDATE (t in [75.41, 87.30])
  // =========================================================================
  function update(t, camera, lightsController, whipBlurNode) {
    lightsController.setMood('beachGoldenSunset');
    const waveOsc = Math.sin(t * 2.4);
    sunsetOcean.position.y = -0.17 + waveOsc * 0.014;
    foamSurf.position.z = 0.20 - waveOsc * 0.07;

    sparkles.forEach((sp, idx) => {
      const ang = t * 0.45 + idx * 0.65;
      sp.position.set(
        -1.15 + (idx % 5) * 0.58 + Math.sin(ang) * 0.14,
        0.95 + ((t * 0.14 + idx * 0.22) % 1.0) * 1.65,
        -0.45 + ((idx % 3) - 1) * 0.42
      );
      sp.rotation.y = t * 1.4 + idx;
    });

    const raiseVial = smoothstep(78.2, 80.2, t);
    protag.setExpression('happy');
    protag.updatePose(t, {
      headRotY: lerp(0.10, -0.06, raiseVial),
      headRotX: 0.02,
      rightArmX: lerp(-0.62, -0.92, raiseVial),
      rightArmY: lerp(0.16, 0.26, raiseVial),
      rightArmZ: -0.28,
      rightElbowX: lerp(-0.82, -0.98, raiseVial),
      leftArmX: -0.26,
      leftArmZ: 0.26,
      leftElbowX: -0.42,
    });

    const whipIn = t <= 75.61 ? 1.0 - smoothstep(75.41, 75.61, t) : 0;
    if (whipBlurNode) {
      whipBlurNode.setAttribute('stdDeviation', `${(whipIn * 26).toFixed(1)} 0`);
    }

    const pullOut = smoothstep(76.2, 86.2, t);
    const whipSlideIn = whipIn * -1.8;
    camera.position.set(
      lerp(1.32, 1.58, pullOut) + whipSlideIn,
      lerp(1.88, 2.12, pullOut),
      lerp(3.98, 4.65, pullOut)
    );
    camera.lookAt(
      lerp(-0.06, 0.02, pullOut) + whipSlideIn * 0.4,
      lerp(1.18, 1.24, pullOut),
      lerp(-0.15, -0.35, pullOut)
    );
  }

  return { group, update };
}
