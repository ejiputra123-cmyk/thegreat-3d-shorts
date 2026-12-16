import * as THREE from 'three';
import {
  createToonMaterial,
  createGlossyLiquidMaterial,
  createSoftContactShadow,
  createLightHaloSprite,
  createFlatMaterial,
} from '../toonMaterials.js';
import { createArticulatedCharacterRig } from '../cabai/cabaiRig.js';
import {
  createPoolDeckTexture,
  createSunsetSkyTexture,
} from './jariTextures.js';
import {
  createPalmTree3D,
  createBeachUmbrella3D,
  createSwimGoggles3D,
  createThumbUpWrinkledHand,
  createDiegeticBathSign,
} from './jariProps.js';

function clamp01(x) { return Math.max(0, Math.min(1, x)); }
function smoothstep(a, b, x) { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); }
function lerp(a, b, t) { return a + (b - a) * t; }

/**
 * ACT 6 (72.42s - 84.50s): Golden-Hour Poolside Finale ("MODE ANTI-SELIP: AKTIF!")
 * - Foreground: Travertine stone pool deck, clearcoat pool water shimmering in sunset light,
 *     folded striped towel, swim goggles, floating golden sunset dust motes.
 * - Midground: Articulated Protagonist seated relaxed on pool edge (`happy ^_^`), raising a
 *     sculpted wrinkled THUMBS-UP toward camera with glowing cyan-gold rain-tread arc halo
 *     & wooden poolside sign "MODE ANTI-SELIP: AKTIF!".
 * - Background: Beach umbrella, wooden lounge chair, 2 layered palm trees, golden-hour sunset
 *     sky backdrop + low sun disk + halo glow.
 */
export function createJariAct6Scene() {
  const group = new THREE.Group();
  group.name = 'jari_act6_pool_sunset_finale';

  // Golden-Hour Sunset Sky Backdrop + Low Glowing Sun + Halo
  const skyPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 9.5),
    createFlatMaterial(0xffffff, { map: createSunsetSkyTexture() })
  );
  skyPlane.position.set(0, 3.6, -5.2);
  skyPlane.userData.noOutline = true;
  group.add(skyPlane);

  const sunDisk = new THREE.Mesh(
    new THREE.SphereGeometry(0.62, 18, 14),
    createFlatMaterial(0xffe49e)
  );
  sunDisk.position.set(-1.35, 3.05, -4.85);
  sunDisk.userData.noOutline = true;
  group.add(sunDisk);

  const sunHalo = createLightHaloSprite(0xffc966, 3.2, 0.68);
  sunHalo.position.set(-1.35, 3.05, -4.65);
  group.add(sunHalo);

  // Background Palm Trees, Beach Umbrella, Poolside Lounger
  const palm1 = createPalmTree3D(3.5);
  palm1.position.set(-1.95, 0.80, -3.15);
  palm1.rotation.y = 0.45;
  group.add(palm1);

  const palm2 = createPalmTree3D(3.0);
  palm2.position.set(2.15, 0.80, -3.45);
  palm2.rotation.y = -0.62;
  group.add(palm2);

  const umbrella = createBeachUmbrella3D();
  umbrella.position.set(-1.38, 0.82, -1.65);
  group.add(umbrella);

  const loungerMat = createToonMaterial(0xd99b66, { roughness: 0.78, outlineThickness: 0.0026 });
  const lounger = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.14, 1.55), loungerMat);
  lounger.position.set(-1.25, 1.02, -1.35);
  lounger.rotation.y = 0.28;
  lounger.castShadow = true;
  group.add(lounger);

  // Travertine Stone Pool Deck (Background -> Midground Edge at z = +0.28)
  const deckMat = createToonMaterial(0xffffff, {
    map: createPoolDeckTexture(),
    roughness: 0.76,
    outlineThickness: 0.0001,
  });
  const poolDeck = new THREE.Mesh(new THREE.BoxGeometry(9.0, 0.92, 4.4), deckMat);
  poolDeck.position.set(0, 0.36, -1.92);
  poolDeck.receiveShadow = true;
  poolDeck.userData.noOutline = true;
  group.add(poolDeck);

  // Coping Stone Lip along Pool Edge
  const copingMat = createToonMaterial(0xf5e8d3, { roughness: 0.72, outlineThickness: 0.0026 });
  const coping = new THREE.Mesh(new THREE.BoxGeometry(9.0, 0.10, 0.36), copingMat);
  coping.position.set(0, 0.84, 0.16);
  coping.receiveShadow = true;
  group.add(coping);

  // Foreground Clearcoat Swimming Pool Water + Underwater Pool Floor
  const poolFloor = new THREE.Mesh(
    new THREE.BoxGeometry(9.0, 0.15, 4.5),
    createToonMaterial(0x0369a1, { roughness: 0.78, outlineThickness: 0.0001 })
  );
  poolFloor.position.set(0, 0.05, 2.2);
  poolFloor.userData.noOutline = true;
  group.add(poolFloor);

  const poolWaterMat = createGlossyLiquidMaterial(0x0ea5e9, {
    transparent: true,
    opacity: 0.76,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    roughness: 0.06,
    envMapIntensity: 1.45,
    outline: false,
  });
  const poolWater = new THREE.Mesh(new THREE.BoxGeometry(9.0, 0.12, 4.4), poolWaterMat);
  poolWater.position.set(0, 0.62, 2.25);
  poolWater.userData.noOutline = true;
  group.add(poolWater);

  // Foreground Pool Deck Accessories: Folded Towel + Swim Goggles
  const towel = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.09, 0.36),
    createToonMaterial(0xf43f5e, { roughness: 0.88, outlineThickness: 0.0024 })
  );
  towel.position.set(-0.98, 0.89, -0.22);
  towel.rotation.y = 0.25;
  towel.castShadow = true;
  group.add(towel);

  const goggles = createSwimGoggles3D();
  goggles.position.set(-0.96, 0.97, -0.20);
  goggles.rotation.set(Math.PI / 2 - 0.1, 0, -0.35);
  group.add(goggles);

  // =========================================================================
  // HERO PROTAGONIST SEATED ON POOL EDGE WITH WRINKLED THUMBS-UP!
  // =========================================================================
  const protagonist = createArticulatedCharacterRig({
    archetype: 'protagonist',
    shirtHex: '#24949B',
    shirtAccentHex: '#17676D',
    pantsColor: 0x1e3a8a,
  });
  protagonist.root.position.set(-0.22, 0.44, 0.02);
  protagonist.root.rotation.y = 0.24;
  group.add(protagonist.root);

  const seatShadow = createSoftContactShadow(0.42, 0.34, 0.45);
  seatShadow.position.set(-0.22, 0.90, -0.02);
  group.add(seatShadow);

  // Hide default right wrist sphere & attach -Y-aligned sculpted Wrinkled Thumbs-Up Hand!
  protagonist.rightHandMount.parent.children.forEach((child) => {
    if (child.isMesh && child.geometry?.type === 'SphereGeometry') child.visible = false;
  });
  const thumbUpHand = createThumbUpWrinkledHand();
  thumbUpHand.position.set(0, 0.02, -0.03);
  thumbUpHand.rotation.set(0.05, -0.25, 0);
  protagonist.rightHandMount.add(thumbUpHand);

  // Subtle Glowing Cyan-Gold Anti-Slip Rain-Tread Arc Halo beside Thumbs-Up!
  const treadHoloGroup = new THREE.Group();
  treadHoloGroup.position.set(-0.48, 1.56, 0.44);
  treadHoloGroup.rotation.y = 0.24;
  group.add(treadHoloGroup);

  const holoMat = createFlatMaterial(0x7dd3fc, {
    transparent: true,
    opacity: 0.78,
  });
  const treadArcs = [];
  for (let i = 0; i < 3; i++) {
    const arc = new THREE.Mesh(new THREE.TorusGeometry(0.14 + i * 0.055, 0.011, 6, 16, Math.PI * 0.55), holoMat);
    arc.rotation.z = Math.PI * 0.22;
    arc.userData.noOutline = true;
    treadHoloGroup.add(arc);
    treadArcs.push(arc);
  }

  // Diegetic Wooden Poolside Post Sign: "MODE ANTI-SELIP: AKTIF!" cleanly framed inside y = 16%-32%
  const poolSign = createDiegeticBathSign('MODE ANTI-SELIP:', 'AKTIF!', 1.08, 0.42, {
    bgTop: '#fff7ed', bgBot: '#fed7aa', border: '#9a3412', text1: '#7c2d12', text2: '#0284c7',
  });
  poolSign.position.set(0.56, 2.08, -0.42);
  poolSign.rotation.y = -0.18;
  group.add(poolSign);

  const postMat = createToonMaterial(0x78350f, { roughness: 0.80, outlineThickness: 0.0026 });
  const signPost = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.048, 1.28, 10), postMat);
  signPost.position.set(0.56, 1.40, -0.42);
  signPost.castShadow = true;
  group.add(signPost);

  // Floating Golden-Hour Sunset Dust Motes
  const moteMat = createFlatMaterial(0xffe082, { transparent: true, opacity: 0.65 });
  const motes = [];
  for (let i = 0; i < 14; i++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 6), moteMat);
    m.userData.noOutline = true;
    group.add(m);
    motes.push(m);
  }

  // =========================================================================
  // DETERMINISTIC UPDATE (t in [72.42, 84.50])
  // =========================================================================
  function update(t, camera, lightsController, whipBlurNode) {
    lightsController.setMood('poolSunset');

    const u = clamp01((t - 72.42) / (84.50 - 72.42));
    const raiseThumb = smoothstep(74.8, 76.6, t);
    const treadOn = smoothstep(77.0, 78.2, t);

    // Subtle pool surface shimmer
    poolWater.position.y = 0.62 + Math.sin(t * 2.2) * 0.012;

    // Gentle sunset dust motes drifting
    motes.forEach((m, idx) => {
      const ang = t * 0.45 + idx * 0.7;
      m.position.set(
        -1.3 + (idx % 5) * 0.65 + Math.sin(ang) * 0.14,
        1.15 + ((t * 0.15 + idx * 0.2) % 1.0) * 1.4,
        -0.4 + ((idx % 3) - 1) * 0.45
      );
    });

    // Protagonist cheerfully raises Wrinkled Thumbs-Up while sitting relaxed on pool edge!
    protagonist.setExpression('happy');
    protagonist.updatePose(t, {
      seated: true,
      headRotY: lerp(0.08, 0.14, raiseThumb),
      headRotX: 0.02,
      bodyTiltX: -0.02,
      rightArmX: lerp(-0.45, -0.82, raiseThumb),
      rightArmY: lerp(0.10, 0.24, raiseThumb),
      rightArmZ: lerp(-0.32, -0.44, raiseThumb),
      rightElbowX: lerp(-0.95, -1.45, raiseThumb),
      rightElbowZ: 0.14,
      leftArmX: -0.25,
      leftArmZ: 0.28,
      leftElbowX: -0.45,
    });

    // Rain-tread hologram arc pulses smoothly beside thumbs-up when "mode ban anti-selip" is mentioned!
    treadHoloGroup.visible = treadOn > 0.02;
    holoMat.opacity = treadOn * (0.62 + 0.18 * Math.sin(t * 5.0));
    treadHoloGroup.scale.setScalar(0.85 + treadOn * 0.20);

    // Entry whip-pan blur fades out smoothly; ends cleanly with zero blur on calm hold!
    const whipIn = t <= 72.64 ? 1.0 - smoothstep(72.42, 72.64, t) : 0;
    if (whipBlurNode) {
      whipBlurNode.setAttribute('stdDeviation', `${(whipIn * 26).toFixed(1)} 0`);
    }

    const pullOut = smoothstep(73.2, 83.4, t);
    const whipSlideIn = whipIn * -1.8;
    camera.position.set(
      lerp(1.24, 1.56, pullOut) + whipSlideIn,
      lerp(1.94, 2.16, pullOut),
      lerp(4.24, 4.78, pullOut)
    );
    camera.lookAt(
      lerp(0.10, 0.12, pullOut) + whipSlideIn * 0.4,
      lerp(1.44, 1.52, pullOut),
      lerp(-0.15, -0.25, pullOut)
    );
  }

  return { group, update };
}
