import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

/**
 * Configure a Three.js WebGLRenderer with rich, punchy ACES Filmic tone mapping,
 * sRGB output color space, and soft PCF shadows (zero deprecation warnings in r183+).
 *
 * ACESFilmicToneMapping at exposure ~0.94 preserves deep, saturated Pixar/Blender-style
 * colors without washing out warm golds or shadows.
 */
export function configureCinematicRenderer(renderer, { exposure = 0.94 } = {}) {
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = exposure;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
}

/**
 * Attach a restrained procedural RoomEnvironment IBL map to the scene via PMREMGenerator
 * so metallic gold/brass and glossy liquid honey catch crisp highlights while shadows stay rich.
 */
export function setupStudioIBL(renderer, scene, intensity = 0.18) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = intensity;
  pmrem.dispose();
  return envTex;
}

/**
 * Build a high-contrast, color-rich 3-point + practical cinematic lighting rig tuned for
 * Soft Matte PBR (MeshStandardMaterial) + ACESFilmicToneMapping + OutlineEffect.
 */
export function createCinematicLightRig(scene) {
  const hemiLight = new THREE.HemisphereLight(0xffe0a3, 0x1e1108, 0.16);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xffd28a, 1.45);
  keyLight.position.set(3.6, 5.8, 3.6);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(2048, 2048);
  keyLight.shadow.camera.left = -4.6;
  keyLight.shadow.camera.right = 4.6;
  keyLight.shadow.camera.top = 5.0;
  keyLight.shadow.camera.bottom = -3.2;
  keyLight.shadow.camera.near = 0.5;
  keyLight.shadow.camera.far = 22;
  keyLight.shadow.normalBias = 0.025;
  keyLight.shadow.bias = -0.00025;
  keyLight.shadow.radius = 3.5;
  keyLight.shadow.intensity = 0.88;
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xff9e30, 0.85);
  rimLight.position.set(-4.2, 4.0, -3.2);
  scene.add(rimLight);

  // Restrained practical accent light (candela units, decay 2)
  const practicalLight = new THREE.PointLight(0xff9424, 0, 10, 2);
  practicalLight.position.set(0, 2.0, 0.4);
  scene.add(practicalLight);

  const MOODS = {
    tombTorch: {
      bg: 0x140b05,
      fogColor: 0x1b0f07,
      fogDensity: 0.048,
      envIntensity: 0.12,
      hemiSky: 0xffc675,
      hemiGround: 0x1a0c04,
      hemiIntensity: 0.14,
      keyColor: 0xffb85c,
      keyIntensity: 0.92,
      keyPos: [3.2, 5.2, 3.4],
      shadowIntensity: 0.92,
      rimColor: 0xff8c1a,
      rimIntensity: 0.95,
      rimPos: [-3.8, 3.6, -2.8],
      practicalColor: 0xff9424,
      practicalIntensity: 8.5,
      practicalPos: [0.05, 1.85, 0.35],
    },
    kitchenBright: {
      bg: 0xe6dfd2,
      fogColor: 0xe6dfd2,
      fogDensity: 0.014,
      envIntensity: 0.22,
      hemiSky: 0xfff8eb,
      hemiGround: 0x524032,
      hemiIntensity: 0.28,
      keyColor: 0xfff0d4,
      keyIntensity: 1.62,
      keyPos: [4.2, 5.8, 3.4],
      shadowIntensity: 0.82,
      rimColor: 0x7dd3fc,
      rimIntensity: 0.58,
      rimPos: [-4.0, 4.4, -2.4],
      practicalColor: 0xffe8b0,
      practicalIntensity: 2.5,
      practicalPos: [1.8, 3.1, -0.4],
    },
    hiveGold: {
      bg: 0x3d1c02,
      fogColor: 0x522603,
      fogDensity: 0.034,
      envIntensity: 0.16,
      hemiSky: 0xffd770,
      hemiGround: 0x3b1902,
      hemiIntensity: 0.18,
      keyColor: 0xffc94d,
      keyIntensity: 1.48,
      keyPos: [3.4, 5.6, 3.6],
      shadowIntensity: 0.86,
      rimColor: 0xff9900,
      rimIntensity: 0.92,
      rimPos: [-3.8, 4.0, -3.2],
      practicalColor: 0xffb71a,
      practicalIntensity: 7.5,
      practicalPos: [0.0, 2.3, 0.55],
    },
    goldenFinale: {
      bg: 0xc96c24,
      fogColor: 0xd47d35,
      fogDensity: 0.020,
      envIntensity: 0.20,
      hemiSky: 0xffd794,
      hemiGround: 0x45200a,
      hemiIntensity: 0.22,
      keyColor: 0xffb852,
      keyIntensity: 1.62,
      keyPos: [3.8, 4.4, 3.2],
      shadowIntensity: 0.85,
      rimColor: 0xff8c1f,
      rimIntensity: 1.05,
      rimPos: [-3.4, 3.6, -3.5],
      practicalColor: 0xffa630,
      practicalIntensity: 6.0,
      practicalPos: [0.2, 1.9, -1.2],
    },
    bathroomSteam: {
      bg: 0x26404d,
      fogColor: 0x304f5e,
      fogDensity: 0.024,
      envIntensity: 0.20,
      hemiSky: 0xfff5e4,
      hemiGround: 0x223640,
      hemiIntensity: 0.24,
      keyColor: 0xffecd0,
      keyIntensity: 1.46,
      keyPos: [3.6, 5.4, 3.8],
      shadowIntensity: 0.85,
      rimColor: 0x7dd3fc,
      rimIntensity: 0.64,
      rimPos: [-3.8, 4.2, -2.6],
      practicalColor: 0xffc670,
      practicalIntensity: 9.5,
      practicalPos: [-0.85, 2.75, -1.55],
    },
    brainControl: {
      bg: 0x0d1526,
      fogColor: 0x111c33,
      fogDensity: 0.032,
      envIntensity: 0.14,
      hemiSky: 0x93c5fd,
      hemiGround: 0x0f172a,
      hemiIntensity: 0.16,
      keyColor: 0xe0f2fe,
      keyIntensity: 1.18,
      keyPos: [3.2, 5.0, 3.6],
      shadowIntensity: 0.90,
      rimColor: 0x38bdf8,
      rimIntensity: 1.05,
      rimPos: [-3.8, 3.8, -2.8],
      practicalColor: 0x38bdf8,
      practicalIntensity: 10.5,
      practicalPos: [0.0, 2.15, -1.15],
    },
    labBright: {
      bg: 0xdbe5ee,
      fogColor: 0xdbe5ee,
      fogDensity: 0.015,
      envIntensity: 0.22,
      hemiSky: 0xffffff,
      hemiGround: 0x4b5c6e,
      hemiIntensity: 0.26,
      keyColor: 0xfff6e5,
      keyIntensity: 1.56,
      keyPos: [4.0, 5.8, 3.5],
      shadowIntensity: 0.84,
      rimColor: 0x7dd3fc,
      rimIntensity: 0.60,
      rimPos: [-4.0, 4.4, -2.6],
      practicalColor: 0xffe4a3,
      practicalIntensity: 6.5,
      practicalPos: [-1.1, 2.55, -0.35],
    },
    poolSunset: {
      bg: 0xd97538,
      fogColor: 0xe3884b,
      fogDensity: 0.018,
      envIntensity: 0.20,
      hemiSky: 0xffe2b0,
      hemiGround: 0x38546b,
      hemiIntensity: 0.22,
      keyColor: 0xffc26b,
      keyIntensity: 1.66,
      keyPos: [3.8, 4.2, 3.2],
      shadowIntensity: 0.86,
      rimColor: 0xff8c24,
      rimIntensity: 1.12,
      rimPos: [-3.6, 3.6, -3.4],
      practicalColor: 0xffb347,
      practicalIntensity: 7.5,
      practicalPos: [-0.8, 2.4, -1.6],
    },
    beachDay: {
      bg: 0x72c5f2,
      fogColor: 0x9bdaf7,
      fogDensity: 0.012,
      envIntensity: 0.20,
      hemiSky: 0xfff8e7,
      hemiGround: 0x6b5838,
      hemiIntensity: 0.24,
      keyColor: 0xfff0cc,
      keyIntensity: 1.62,
      keyPos: [4.2, 5.8, 3.6],
      shadowIntensity: 0.86,
      rimColor: 0x7dd3fc,
      rimIntensity: 0.65,
      rimPos: [-3.8, 4.2, -3.0],
      practicalColor: 0xffd578,
      practicalIntensity: 6.5,
      practicalPos: [-1.4, 3.2, -2.5],
    },
    mountainRain: {
      bg: 0x3b4e63,
      fogColor: 0x4b627a,
      fogDensity: 0.022,
      envIntensity: 0.16,
      hemiSky: 0xcbd5e1,
      hemiGround: 0x26323d,
      hemiIntensity: 0.20,
      keyColor: 0xe2e8f0,
      keyIntensity: 1.32,
      keyPos: [3.2, 5.4, 3.4],
      shadowIntensity: 0.88,
      rimColor: 0x38bdf8,
      rimIntensity: 0.78,
      rimPos: [-3.6, 4.0, -2.8],
      practicalColor: 0x7dd3fc,
      practicalIntensity: 3.5,
      practicalPos: [1.4, 1.8, 1.8],
    },
    riverValley: {
      bg: 0x82cff5,
      fogColor: 0xa4dff7,
      fogDensity: 0.012,
      envIntensity: 0.20,
      hemiSky: 0xfffbe8,
      hemiGround: 0x2f5932,
      hemiIntensity: 0.24,
      keyColor: 0xfff2cf,
      keyIntensity: 1.58,
      keyPos: [4.0, 5.8, 3.4],
      shadowIntensity: 0.85,
      rimColor: 0x86efac,
      rimIntensity: 0.58,
      rimPos: [-4.0, 4.2, -2.6],
      practicalColor: 0xffe49e,
      practicalIntensity: 5.5,
      practicalPos: [1.5, 3.4, -2.0],
    },
    oceanEvap: {
      bg: 0x5db6e8,
      fogColor: 0x8cd2f2,
      fogDensity: 0.014,
      envIntensity: 0.20,
      hemiSky: 0xfff5db,
      hemiGround: 0x164e63,
      hemiIntensity: 0.22,
      keyColor: 0xffdf91,
      keyIntensity: 1.65,
      keyPos: [3.6, 5.6, 3.2],
      shadowIntensity: 0.86,
      rimColor: 0xffe082,
      rimIntensity: 0.88,
      rimPos: [-3.6, 4.4, -2.8],
      practicalColor: 0xffb732,
      practicalIntensity: 11.0,
      practicalPos: [0.0, 3.1, -1.2],
    },
    deepSeaVent: {
      bg: 0x071a30,
      fogColor: 0x0a2542,
      fogDensity: 0.036,
      envIntensity: 0.14,
      hemiSky: 0x38bdf8,
      hemiGround: 0x040d1a,
      hemiIntensity: 0.15,
      keyColor: 0x7dd3fc,
      keyIntensity: 0.96,
      keyPos: [2.8, 5.2, 3.4],
      shadowIntensity: 0.92,
      rimColor: 0xf97316,
      rimIntensity: 1.05,
      rimPos: [-3.4, 2.8, -2.6],
      practicalColor: 0xff6b1a,
      practicalIntensity: 14.0,
      practicalPos: [0.0, 1.45, 0.0],
    },
    beachGoldenSunset: {
      bg: 0xd97336,
      fogColor: 0xe68c4e,
      fogDensity: 0.016,
      envIntensity: 0.20,
      hemiSky: 0xffe0ad,
      hemiGround: 0x3f2d1e,
      hemiIntensity: 0.22,
      keyColor: 0xffbf66,
      keyIntensity: 1.65,
      keyPos: [3.8, 4.0, 3.2],
      shadowIntensity: 0.86,
      rimColor: 0xff8c1f,
      rimIntensity: 1.15,
      rimPos: [-3.6, 3.4, -3.4],
      practicalColor: 0xffae38,
      practicalIntensity: 8.5,
      practicalPos: [-1.1, 2.5, -2.0],
    },
    observatoryWarm: {
      bg: 0x16121e,
      fogColor: 0x1e1828,
      fogDensity: 0.024,
      envIntensity: 0.16,
      hemiSky: 0xffe4b5,
      hemiGround: 0x1b120c,
      hemiIntensity: 0.18,
      keyColor: 0xffd28a,
      keyIntensity: 1.38,
      keyPos: [3.4, 5.2, 3.6],
      shadowIntensity: 0.88,
      rimColor: 0x60a5fa,
      rimIntensity: 0.72,
      rimPos: [-3.8, 4.0, -2.8],
      practicalColor: 0xffb347,
      practicalIntensity: 9.0,
      practicalPos: [-0.42, 1.35, 0.14],
    },
    orreryBrass: {
      bg: 0x141019,
      fogColor: 0x1a1524,
      fogDensity: 0.022,
      envIntensity: 0.22,
      hemiSky: 0xffe8b0,
      hemiGround: 0x1a1006,
      hemiIntensity: 0.16,
      keyColor: 0xffd98a,
      keyIntensity: 1.25,
      keyPos: [3.2, 5.4, 3.4],
      shadowIntensity: 0.88,
      rimColor: 0xfbbf24,
      rimIntensity: 0.95,
      rimPos: [-3.6, 3.8, -3.0],
      practicalColor: 0xffc145,
      practicalIntensity: 14.0,
      practicalPos: [0.0, 1.55, -0.10],
    },
    venusSurfaceAmber: {
      bg: 0xd98a2b,
      fogColor: 0xe39e44,
      fogDensity: 0.032,
      envIntensity: 0.18,
      hemiSky: 0xffe082,
      hemiGround: 0x452208,
      hemiIntensity: 0.20,
      keyColor: 0xffcf70,
      keyIntensity: 1.52,
      keyPos: [-3.2, 4.2, -2.4],
      shadowIntensity: 0.86,
      rimColor: 0xff9e2c,
      rimIntensity: 1.05,
      rimPos: [3.4, 3.4, -2.8],
      practicalColor: 0xffd56b,
      practicalIntensity: 9.5,
      practicalPos: [-1.2, 2.5, -2.6],
    },
    deepSpaceImpact: {
      bg: 0x050814,
      fogColor: 0x070c1c,
      fogDensity: 0.012,
      envIntensity: 0.12,
      hemiSky: 0x93c5fd,
      hemiGround: 0x050712,
      hemiIntensity: 0.14,
      keyColor: 0xfff0cc,
      keyIntensity: 1.68,
      keyPos: [-3.8, 3.6, 3.2],
      shadowIntensity: 0.94,
      rimColor: 0xf97316,
      rimIntensity: 1.15,
      rimPos: [3.6, 3.2, -2.4],
      practicalColor: 0xff7a1a,
      practicalIntensity: 12.0,
      practicalPos: [0.25, 1.45, 0.25],
    },
    officeGoldenHour: {
      bg: 0x3b261c,
      fogColor: 0x4f3324,
      fogDensity: 0.018,
      envIntensity: 0.20,
      hemiSky: 0xffe2b0,
      hemiGround: 0x2e1a10,
      hemiIntensity: 0.22,
      keyColor: 0xffc46b,
      keyIntensity: 1.58,
      keyPos: [-3.4, 4.4, 2.8],
      shadowIntensity: 0.86,
      rimColor: 0xff9430,
      rimIntensity: 1.08,
      rimPos: [3.6, 3.6, -2.8],
      practicalColor: 0xffb347,
      practicalIntensity: 8.5,
      practicalPos: [-1.2, 2.2, -1.5],
    },
    livingRoomWarm: {
      bg: 0x2c201a,
      fogColor: 0x3a2a21,
      fogDensity: 0.018,
      envIntensity: 0.20,
      hemiSky: 0xfff0d4,
      hemiGround: 0x2c1b12,
      hemiIntensity: 0.22,
      keyColor: 0xffe3b8,
      keyIntensity: 1.56,
      keyPos: [3.4, 4.8, 3.2],
      shadowIntensity: 0.86,
      rimColor: 0xffb347,
      rimIntensity: 0.96,
      rimPos: [-3.4, 3.8, -2.6],
      practicalColor: 0xffc864,
      practicalIntensity: 9.5,
      practicalPos: [-1.45, 2.15, -1.15],
    },
    innerEarLab: {
      bg: 0x162235,
      fogColor: 0x1c2b42,
      fogDensity: 0.016,
      envIntensity: 0.20,
      hemiSky: 0xdbeafe,
      hemiGround: 0x131d2b,
      hemiIntensity: 0.22,
      keyColor: 0xfff7e6,
      keyIntensity: 1.58,
      keyPos: [3.2, 4.8, 3.4],
      shadowIntensity: 0.88,
      rimColor: 0x60a5fa,
      rimIntensity: 1.04,
      rimPos: [-3.6, 3.4, -2.4],
      practicalColor: 0xfde68a,
      practicalIntensity: 8.5,
      practicalPos: [-1.15, 2.05, 0.2],
    },
    iceRinkCool: {
      bg: 0x11243d,
      fogColor: 0x183052,
      fogDensity: 0.015,
      envIntensity: 0.22,
      hemiSky: 0xe0f2fe,
      hemiGround: 0x0e2238,
      hemiIntensity: 0.24,
      keyColor: 0xf0f9ff,
      keyIntensity: 1.62,
      keyPos: [-2.8, 5.4, 3.0],
      shadowIntensity: 0.85,
      rimColor: 0x38bdf8,
      rimIntensity: 1.12,
      rimPos: [3.4, 4.2, -2.6],
      practicalColor: 0xe0f2fe,
      practicalIntensity: 12.0,
      practicalPos: [0.0, 3.6, -1.4],
    },
    livingRoomGolden: {
      bg: 0x3d2416,
      fogColor: 0x52311d,
      fogDensity: 0.017,
      envIntensity: 0.20,
      hemiSky: 0xffdea8,
      hemiGround: 0x331c10,
      hemiIntensity: 0.22,
      keyColor: 0xffba5c,
      keyIntensity: 1.64,
      keyPos: [-3.8, 4.0, 2.4],
      shadowIntensity: 0.88,
      rimColor: 0xff8a24,
      rimIntensity: 1.15,
      rimPos: [3.2, 3.6, -2.8],
      practicalColor: 0xffca6b,
      practicalIntensity: 10.5,
      practicalPos: [-1.55, 2.3, -0.8],
    },
  };

  function setMood(moodNameOrConfig) {
    const m =
      typeof moodNameOrConfig === 'string'
        ? (MOODS[moodNameOrConfig] || MOODS.kitchenBright)
        : { ...MOODS.kitchenBright, ...moodNameOrConfig };
    scene.background.setHex(m.bg);
    if (scene.fog) {
      scene.fog.color.setHex(m.fogColor);
      scene.fog.density = m.fogDensity;
    }
    scene.environmentIntensity = m.envIntensity;

    hemiLight.color.setHex(m.hemiSky);
    hemiLight.groundColor.setHex(m.hemiGround);
    hemiLight.intensity = m.hemiIntensity;

    keyLight.color.setHex(m.keyColor);
    keyLight.intensity = m.keyIntensity;
    keyLight.position.set(...m.keyPos);
    keyLight.shadow.intensity = m.shadowIntensity;

    rimLight.color.setHex(m.rimColor);
    rimLight.intensity = m.rimIntensity;
    rimLight.position.set(...m.rimPos);

    practicalLight.color.setHex(m.practicalColor);
    practicalLight.intensity = m.practicalIntensity;
    practicalLight.position.set(...m.practicalPos);
  }

  return {
    hemiLight,
    keyLight,
    rimLight,
    practicalLight,
    setMood,
  };
}
