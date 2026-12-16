import * as THREE from 'three';
import { OutlineEffect } from 'three/addons/effects/OutlineEffect.js';
import { createQwertyAct1Scene } from './act1ModernDesk.js';
import { createQwertyAct2Scene } from './act2TypewriterJam.js';
import { createQwertyAct3Scene } from './act3SholesQwerty.js';
import { createQwertyAct4Scene } from './act4DigitalHabit.js';
import { createQwertyAct5Scene } from './act5GhostThumb.js';
import { QWERTY_FULL_SUBTITLES, updateSubtitleDOM } from './qwertySubtitles.js';

const WIDTH = 1080;
const HEIGHT = 1920;
const FULL_DURATION = 97.00;

const params = new URLSearchParams(window.location.search);
const isCaptureMode = params.get('capture') === '1';
if (isCaptureMode) {
  document.body.classList.add('capture-mode');
}

const stageEl = document.getElementById('stage');
const canvasWrap = document.getElementById('canvas-wrap');
const subtitleEl = document.getElementById('subtitle-text');
const whipBlurNode = document.getElementById('whip-blur-node');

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
// RENDERER + UNIFORM BLACK TOON OUTLINE EFFECT
// =========================================================================
const renderer = new THREE.WebGLRenderer({
  antialias: true,
  preserveDrawingBuffer: true,
  powerPreference: 'high-performance',
});
renderer.setPixelRatio(1);
renderer.setSize(WIDTH, HEIGHT, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;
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
// SCENE, CAMERA & CALIBRATED TOON LIGHTING (Zero Blowout Across All 5 Acts!)
// =========================================================================
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xe5dac4);

const camera = new THREE.PerspectiveCamera(44, WIDTH / HEIGHT, 0.1, 100);
camera.position.set(0, 1.58, 4.75);
camera.lookAt(0, 0.42, 0.05);

const hemiLight = new THREE.HemisphereLight(0xfff9f0, 0x5c5346, 0.76);
scene.add(hemiLight);

const keyLight = new THREE.DirectionalLight(0xfff6e8, 1.12);
keyLight.position.set(3.5, 6.8, 5.2);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(2048, 2048);
keyLight.shadow.camera.left = -6;
keyLight.shadow.camera.right = 6;
keyLight.shadow.camera.top = 6;
keyLight.shadow.camera.bottom = -4;
keyLight.shadow.camera.near = 0.5;
keyLight.shadow.camera.far = 26;
keyLight.shadow.normalBias = 0.025;
keyLight.shadow.bias = -0.0002;
keyLight.shadow.intensity = 0.44;
scene.add(keyLight);

const rimLight = new THREE.DirectionalLight(0xffe0a8, 0.32);
rimLight.position.set(-4.0, 4.5, -3.0);
scene.add(rimLight);

const _colA = new THREE.Color();
const _colB = new THREE.Color();

const lightsController = {
  setMood(mood, blend = 1.0) {
    if (mood === 'modern') {
      scene.background.setHex(0xe5dac4);
      hemiLight.color.setHex(0xfffaf0);
      hemiLight.groundColor.setHex(0x5a5043);
      hemiLight.intensity = 0.76;
      keyLight.color.setHex(0xfff6e8);
      keyLight.intensity = 1.12;
      rimLight.color.setHex(0xa8dcff);
      rimLight.intensity = 0.28;
    } else if (mood === 'sepia') {
      _colA.setHex(0xe5dac4);
      _colB.setHex(0x6e4e32);
      scene.background.copy(_colA).lerp(_colB, blend);
      _colA.setHex(0xfffaf0);
      _colB.setHex(0xffd89e);
      hemiLight.color.copy(_colA).lerp(_colB, blend);
      hemiLight.groundColor.setHex(0x473321);
      hemiLight.intensity = THREE.MathUtils.lerp(0.76, 0.72, blend);
      _colA.setHex(0xfff6e8);
      _colB.setHex(0xffcf88);
      keyLight.color.copy(_colA).lerp(_colB, blend);
      keyLight.intensity = THREE.MathUtils.lerp(1.12, 1.15, blend);
      rimLight.color.setHex(0xffb84d);
      rimLight.intensity = THREE.MathUtils.lerp(0.28, 0.62, blend);
    } else if (mood === 'workshop') {
      scene.background.setHex(0x593f29);
      hemiLight.color.setHex(0xffebd0);
      hemiLight.groundColor.setHex(0x473220);
      hemiLight.intensity = 0.78;
      keyLight.color.setHex(0xffe6bd);
      keyLight.intensity = 1.14;
      rimLight.color.setHex(0xffc966);
      rimLight.intensity = 0.55;
    } else if (mood === 'digital') {
      scene.background.setHex(0x162436);
      hemiLight.color.setHex(0xeaf7ff);
      hemiLight.groundColor.setHex(0x283e54);
      hemiLight.intensity = 0.78;
      keyLight.color.setHex(0xf4fbff);
      keyLight.intensity = 1.10;
      rimLight.color.setHex(0x38e8ff);
      rimLight.intensity = 0.60;
    } else if (mood === 'goldenLobby') {
      scene.background.setHex(0xdfd1b4);
      hemiLight.color.setHex(0xfff6e0);
      hemiLight.groundColor.setHex(0x6b5a42);
      hemiLight.intensity = 0.78;
      keyLight.color.setHex(0xffefc9);
      keyLight.intensity = 1.14;
      rimLight.color.setHex(0xffd27d);
      rimLight.intensity = 0.45;
    }
  },
};

// =========================================================================
// BUILD ALL 5 ACTS
// =========================================================================
const act1 = createQwertyAct1Scene();
const act2 = createQwertyAct2Scene();
const act3 = createQwertyAct3Scene();
const act4 = createQwertyAct4Scene();
const act5 = createQwertyAct5Scene();

scene.add(act1.group, act2.group, act3.group, act4.group, act5.group);
const allActs = [act1, act2, act3, act4, act5];

// =========================================================================
// DETERMINISTIC TIMELINE: window.setSceneTime(seconds)
// =========================================================================
let currentTime = 0;

function setSceneTime(seconds) {
  currentTime = THREE.MathUtils.clamp(Number(seconds) || 0, 0, FULL_DURATION);

  for (let i = 0; i < allActs.length; i++) {
    allActs[i].group.visible = false;
  }

  let fx = null;
  if (currentTime < 17.60) {
    act1.group.visible = true;
    fx = act1.update(currentTime, camera, lightsController);
  } else if (currentTime < 45.90) {
    act2.group.visible = true;
    fx = act2.update(currentTime, camera, lightsController);
  } else if (currentTime < 65.70) {
    act3.group.visible = true;
    fx = act3.update(currentTime, camera, lightsController);
  } else if (currentTime < 84.95) {
    act4.group.visible = true;
    fx = act4.update(currentTime, camera, lightsController);
  } else {
    act5.group.visible = true;
    fx = act5.update(currentTime, camera, lightsController);
  }

  // Subtle smooth cross-dip between Act 4 Classroom -> Act 5 Golden Close-Up (84.78s - 85.12s)
  let brightness = 1.0;
  if (currentTime >= 84.78 && currentTime <= 85.12) {
    const d = Math.abs(currentTime - 84.95) / 0.17;
    brightness = 0.35 + 0.65 * Math.min(1, d);
  }

  const blurX = fx?.whipBlurPx || 0;
  if (blurX > 0.25) {
    whipBlurNode.setAttribute('stdDeviation', `${blurX.toFixed(2)} 0`);
    canvasWrap.style.filter = brightness < 0.99 ? `url(#whip-blur) brightness(${brightness.toFixed(3)})` : 'url(#whip-blur)';
  } else {
    whipBlurNode.setAttribute('stdDeviation', '0 0');
    canvasWrap.style.filter = brightness < 0.99 ? `brightness(${brightness.toFixed(3)})` : 'none';
  }

  updateSubtitleDOM(subtitleEl, currentTime, QWERTY_FULL_SUBTITLES);
  outlineEffect.render(scene, camera);
  return currentTime;
}

window.setSceneTime = setSceneTime;
window.__SCENE_READY__ = true;
window.__FULL_DURATION__ = FULL_DURATION;

// Immediately render Frame 0 (Thumbnail!) — NEVER black!
setSceneTime(0);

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
    if (playing && currentTime >= FULL_DURATION - 0.05) currentTime = 0;
  });
  scrubber.addEventListener('input', () => {
    playing = false;
    setSceneTime(parseFloat(scrubber.value));
    syncUI();
  });

  renderer.setAnimationLoop(() => {
    timer.update();
    if (playing) {
      const next = currentTime + Math.min(timer.getDelta(), 0.1);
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
