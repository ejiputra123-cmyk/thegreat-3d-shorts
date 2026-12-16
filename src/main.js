import * as THREE from 'three';
import { OutlineEffect } from 'three/addons/effects/OutlineEffect.js';
import { createAct1Scene } from './scenes/act1LobbyShaft.js';
import { createAct2Scene } from './scenes/act2CablesPulley.js';
import { createAct3Scene } from './scenes/act3Counterweight.js';
import { createAct4Scene } from './scenes/act4EmergencyBrake.js';
import { createAct5Scene } from './scenes/act5ClosingLobby.js';
import { FULL_SUBTITLES, updateSubtitleDOM } from './subtitles.js';

const WIDTH = 1080;
const HEIGHT = 1920;
const FULL_DURATION = 92.80;

const params = new URLSearchParams(window.location.search);
const isCaptureMode = params.get('capture') === '1';
if (isCaptureMode) {
  document.body.classList.add('capture-mode');
}

const stageEl = document.getElementById('stage');
const canvasWrap = document.getElementById('canvas-wrap');
const subtitleEl = document.getElementById('subtitle-text');
const whipBlurNode = document.getElementById('whip-blur-node');

// Fit 1080x1920 stage cleanly into preview browser viewport (exact 1:1 in capture mode)
function fitStageToWindow() {
  if (isCaptureMode) {
    stageEl.style.transform = 'none';
    return;
  }
  const scale = Math.min((window.innerWidth - 32) / WIDTH, (window.innerHeight - 96) / HEIGHT, 1);
  stageEl.style.transform = `scale(${scale})`;
}
fitStageToWindow();
window.addEventListener('resize', fitStageToWindow);

// =========================================================================
// RENDERER + OUTLINE EFFECT (Modern Three.js r183, Zero Deprecated APIs)
// =========================================================================
const renderer = new THREE.WebGLRenderer({
  antialias: true,
  preserveDrawingBuffer: true,
  powerPreference: 'high-performance',
});
renderer.setPixelRatio(1); // Deterministic exact 1080x1920 pixels
renderer.setSize(WIDTH, HEIGHT, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping; // Crisp vibrant toon colors
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
canvasWrap.appendChild(renderer.domElement);

const outlineEffect = new OutlineEffect(renderer, {
  defaultThickness: 0.0032,
  defaultColor: [0.06, 0.06, 0.08],
  defaultAlpha: 1.0,
  defaultKeepAlive: true,
});

// =========================================================================
// SCENE & CAMERA
// =========================================================================
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xd9ceb8);

const camera = new THREE.PerspectiveCamera(44, WIDTH / HEIGHT, 0.1, 120);
camera.position.set(0.06, 1.56, 6.15);
camera.lookAt(0.10, 1.48, 0.15);

// =========================================================================
// LIGHTING RIG (Calibrated for MeshToonMaterial + NoToneMapping — Zero Blowout!)
// =========================================================================
const hemiLight = new THREE.HemisphereLight(0xfff8ee, 0x4b5c75, 0.72);
scene.add(hemiLight);

const keyLight = new THREE.DirectionalLight(0xfff5e6, 1.15);
keyLight.position.set(3.8, 7.2, 5.6);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(2048, 2048);
keyLight.shadow.camera.left = -8;
keyLight.shadow.camera.right = 8;
keyLight.shadow.camera.top = 12;
keyLight.shadow.camera.bottom = -10;
keyLight.shadow.camera.near = 0.5;
keyLight.shadow.camera.far = 36;
keyLight.shadow.normalBias = 0.025;
keyLight.shadow.bias = -0.0002;
keyLight.shadow.intensity = 0.45;
scene.add(keyLight);

const rimLight = new THREE.DirectionalLight(0x7ad8ff, 0.35);
rimLight.position.set(-4.5, 5.0, -3.5);
scene.add(rimLight);

const cabinLamp = new THREE.PointLight(0xfff2d6, 1.0, 6, 2);
cabinLamp.position.set(0, 2.05, 0.55);
scene.add(cabinLamp);

const _tmpColorA = new THREE.Color();
const _tmpColorB = new THREE.Color();

const lightsController = {
  setMood(mood, blend = 1.0) {
    if (mood === 'lobby') {
      scene.background.setHex(0xd9ceb8);
      hemiLight.color.setHex(0xfff8ee);
      hemiLight.groundColor.setHex(0x5a5042);
      hemiLight.intensity = 0.74;
      keyLight.intensity = 1.12;
      keyLight.color.setHex(0xfff5e4);
      rimLight.intensity = 0.25;
      rimLight.color.setHex(0xffe0b2);
      cabinLamp.intensity = 0.6;
    } else if (mood === 'cabin') {
      scene.background.setHex(0x1b2230);
      hemiLight.color.setHex(0xfff8ee);
      hemiLight.groundColor.setHex(0x4b5c75);
      hemiLight.intensity = 0.70;
      keyLight.intensity = 0.92;
      keyLight.color.setHex(0xfff7eb);
      rimLight.intensity = 0.28;
      rimLight.color.setHex(0x8ae0ff);
      cabinLamp.intensity = 1.1;
    } else if (mood === 'xray') {
      _tmpColorA.setHex(0xd9ceb8);
      _tmpColorB.setHex(0x16202e);
      scene.background.copy(_tmpColorA).lerp(_tmpColorB, blend);
      hemiLight.color.setHex(0xeef6ff);
      hemiLight.groundColor.setHex(0x3a4b63);
      hemiLight.intensity = THREE.MathUtils.lerp(0.74, 0.68, blend);
      keyLight.intensity = THREE.MathUtils.lerp(1.10, 1.15, blend);
      keyLight.color.setHex(0xf2f7ff);
      rimLight.intensity = THREE.MathUtils.lerp(0.28, 0.55, blend);
      rimLight.color.setHex(0x52d6ff);
      cabinLamp.intensity = 0.95;
    } else if (mood === 'shaft') {
      scene.background.setHex(0x172130);
      hemiLight.color.setHex(0xedf5ff);
      hemiLight.groundColor.setHex(0x354357);
      hemiLight.intensity = 0.72;
      keyLight.intensity = 1.12;
      keyLight.color.setHex(0xfff6eb);
      rimLight.intensity = 0.50;
      rimLight.color.setHex(0x5cd2ff);
      cabinLamp.intensity = 0;
    } else if (mood === 'machine') {
      scene.background.setHex(0x1b2534);
      hemiLight.color.setHex(0xfff5e0);
      hemiLight.groundColor.setHex(0x3a4659);
      hemiLight.intensity = 0.75;
      keyLight.intensity = 1.15;
      keyLight.color.setHex(0xffefd6);
      rimLight.intensity = 0.55;
      rimLight.color.setHex(0xffc966);
      cabinLamp.intensity = 0;
    } else if (mood === 'eco') {
      scene.background.setHex(0x14242b);
      hemiLight.color.setHex(0xe8fff5);
      hemiLight.groundColor.setHex(0x284048);
      hemiLight.intensity = 0.76;
      keyLight.intensity = 1.08;
      keyLight.color.setHex(0xf2fff8);
      rimLight.intensity = 0.60;
      rimLight.color.setHex(0x5bf5a4);
      cabinLamp.intensity = 0;
    } else if (mood === 'emergency') {
      _tmpColorA.setHex(0x181c26);
      _tmpColorB.setHex(0x3a1418);
      scene.background.copy(_tmpColorA).lerp(_tmpColorB, blend);
      hemiLight.color.setHex(0xffd8d8);
      hemiLight.groundColor.setHex(0x3b2226);
      hemiLight.intensity = 0.68;
      keyLight.intensity = 1.02 + blend * 0.18;
      _tmpColorA.setHex(0xfff0ea);
      _tmpColorB.setHex(0xff9c9c);
      keyLight.color.copy(_tmpColorA).lerp(_tmpColorB, blend * 0.6);
      rimLight.intensity = 0.45 + blend * 0.55;
      rimLight.color.setHex(0xff3b3b);
      cabinLamp.intensity = 0;
    } else if (mood === 'safe') {
      scene.background.setHex(0x16242b);
      hemiLight.color.setHex(0xeafff4);
      hemiLight.groundColor.setHex(0x2d444d);
      hemiLight.intensity = 0.74;
      keyLight.intensity = 1.10;
      keyLight.color.setHex(0xf5fff9);
      rimLight.intensity = 0.52;
      rimLight.color.setHex(0x59f09e);
      cabinLamp.intensity = 0;
    } else if (mood === 'pit') {
      scene.background.setHex(0x141922);
      hemiLight.color.setHex(0xffe8c2);
      hemiLight.groundColor.setHex(0x2d323e);
      hemiLight.intensity = 0.66;
      keyLight.intensity = 1.08;
      keyLight.color.setHex(0xffebd0);
      rimLight.intensity = 0.65;
      rimLight.color.setHex(0xffb84d);
      cabinLamp.intensity = 0;
    } else if (mood === 'goldenLobby') {
      scene.background.setHex(0xdfd1b4);
      hemiLight.color.setHex(0xfff6e0);
      hemiLight.groundColor.setHex(0x6b5a42);
      hemiLight.intensity = 0.78;
      keyLight.intensity = 1.14;
      keyLight.color.setHex(0xffefc9);
      rimLight.intensity = 0.42;
      rimLight.color.setHex(0xffd27d);
      cabinLamp.intensity = 0;
    }
  },
};

// =========================================================================
// BUILD ALL 5 ACTS
// =========================================================================
const act1 = createAct1Scene();
const act2 = createAct2Scene();
const act3 = createAct3Scene();
const act4 = createAct4Scene();
const act5 = createAct5Scene();

scene.add(act1.group, act2.group, act3.group, act4.group, act5.group);

const allActs = [act1, act2, act3, act4, act5];

// =========================================================================
// DETERMINISTIC FRAME RENDERER: window.setSceneTime(seconds)
// =========================================================================
let currentTime = 0;

function setSceneTime(seconds) {
  currentTime = THREE.MathUtils.clamp(Number(seconds) || 0, 0, FULL_DURATION);

  for (let i = 0; i < allActs.length; i++) {
    allActs[i].group.visible = false;
  }

  let fx = null;
  if (currentTime < 15.80) {
    act1.group.visible = true;
    fx = act1.update(currentTime, camera, lightsController);
  } else if (currentTime < 34.05) {
    act2.group.visible = true;
    fx = act2.update(currentTime, camera, lightsController);
  } else if (currentTime < 58.00) {
    act3.group.visible = true;
    fx = act3.update(currentTime, camera, lightsController);
  } else if (currentTime < 79.95) {
    act4.group.visible = true;
    fx = act4.update(currentTime, camera, lightsController);
  } else {
    act5.group.visible = true;
    fx = act5.update(currentTime, camera, lightsController);
  }

  // Smooth subtle cross-fade bridge between Act 4 Pit -> Act 5 Golden Lobby (79.75s - 80.20s)
  let brightness = 1.0;
  if (currentTime >= 79.75 && currentTime <= 80.20) {
    const d = Math.abs(currentTime - 79.95) / 0.25;
    brightness = 0.28 + 0.72 * Math.min(1, d);
  }

  // Apply deterministic horizontal-only directional motion blur during whip-pans
  const blurX = fx?.whipBlurPx || 0;
  if (blurX > 0.25) {
    whipBlurNode.setAttribute('stdDeviation', `${blurX.toFixed(2)} 0`);
    canvasWrap.style.filter = brightness < 0.99 ? `url(#whip-blur) brightness(${brightness.toFixed(3)})` : 'url(#whip-blur)';
  } else {
    whipBlurNode.setAttribute('stdDeviation', '0 0');
    canvasWrap.style.filter = brightness < 0.99 ? `brightness(${brightness.toFixed(3)})` : 'none';
  }

  // Update burned-in 1-2 word Shorts subtitles deterministically
  updateSubtitleDOM(subtitleEl, currentTime, FULL_SUBTITLES);

  // Render crisp toon scene with OutlineEffect
  outlineEffect.render(scene, camera);

  return currentTime;
}

window.setSceneTime = setSceneTime;
window.__SCENE_READY__ = true;
window.__FULL_DURATION__ = FULL_DURATION;

// Immediately render Frame 0 (Thumbnail!) — NEVER black!
setSceneTime(0);

// =========================================================================
// INTERACTIVE PREVIEW LOOP (Disabled in ?capture=1 mode!)
// =========================================================================
if (!isCaptureMode) {
  const scrubber = document.getElementById('scrubber');
  const readout = document.getElementById('time-readout');
  const btnPlay = document.getElementById('btn-play');
  scrubber.max = String(FULL_DURATION);
  let playing = false;

  const timer = new THREE.Timer();
  timer.connect(document);

  const syncUI = () => {
    scrubber.value = currentTime.toFixed(3);
    readout.textContent = `${currentTime.toFixed(2)}s / ${FULL_DURATION.toFixed(2)}s`;
  };
  syncUI();

  btnPlay.addEventListener('click', () => {
    playing = !playing;
    if (playing && currentTime >= FULL_DURATION - 0.05) {
      currentTime = 0;
    }
  });

  scrubber.addEventListener('input', () => {
    playing = false;
    setSceneTime(parseFloat(scrubber.value));
    syncUI();
  });

  renderer.setAnimationLoop(() => {
    timer.update();
    if (playing) {
      const dt = Math.min(timer.getDelta(), 0.1);
      const next = currentTime + dt;
      if (next >= FULL_DURATION) {
        setSceneTime(FULL_DURATION);
        playing = false;
      } else {
        setSceneTime(next);
      }
      syncUI();
    }
  });
}
