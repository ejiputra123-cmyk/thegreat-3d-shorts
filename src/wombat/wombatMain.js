import * as THREE from 'three';
import { OutlineEffect } from 'three/addons/effects/OutlineEffect.js';
import { createWombatAct1Scene } from './act1OutbackMystery.js';
import { createWombatAct2Scene } from './act2MythIntestine.js';
import { createWombatAct3Scene } from './act3NaturalMold.js';
import { createWombatAct4Scene } from './act4TerritorySign.js';
import { createWombatAct5Scene } from './act5BlueprintFinale.js';
import { WOMBAT_SUBTITLES, updateWombatSubtitleDOM } from './wombatSubtitles.js';

const WIDTH = 1080;
const HEIGHT = 1920;
const FULL_DURATION = 97.00; // Syncs exact 96.5224s ElevenLabs VO + 0.48s calm closing hold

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
// SCENE, CAMERA & CALIBRATED ANTI-BLOWOUT TOON LIGHTING (ALL 5 ACTS)
// =========================================================================
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x96d2f0);

const camera = new THREE.PerspectiveCamera(44, WIDTH / HEIGHT, 0.1, 100);
camera.position.set(0, 1.58, 4.95);
camera.lookAt(0, 0.90, 0.12);

const hemiLight = new THREE.HemisphereLight(0xfff9ee, 0x8b5e3c, 0.78);
scene.add(hemiLight);

const keyLight = new THREE.DirectionalLight(0xfff5e2, 1.12);
keyLight.position.set(3.8, 7.2, 5.0);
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
keyLight.shadow.intensity = 0.42;
scene.add(keyLight);

const rimLight = new THREE.DirectionalLight(0xffe0a8, 0.30);
rimLight.position.set(-4.0, 4.5, -3.2);
scene.add(rimLight);

const _colA = new THREE.Color();
const _colB = new THREE.Color();

const lightsController = {
  setMood(mood, blend = 1.0) {
    if (mood === 'outbackDay') {
      scene.background.setHex(0x96d2f0);
      hemiLight.color.setHex(0xfffaf0);
      hemiLight.groundColor.setHex(0x8e5d3b);
      hemiLight.intensity = 0.78;
      keyLight.color.setHex(0xfff6e4);
      keyLight.intensity = 1.12;
      rimLight.color.setHex(0xffe3a8);
      rimLight.intensity = 0.30;
    } else if (mood === 'outbackNight') {
      _colA.setHex(0x96d2f0);
      _colB.setHex(0x1b2b4a);
      scene.background.copy(_colA).lerp(_colB, blend);
      _colA.setHex(0xfffaf0);
      _colB.setHex(0xa8c8f5);
      hemiLight.color.copy(_colA).lerp(_colB, blend);
      _colA.setHex(0x8e5d3b);
      _colB.setHex(0x2d2c3f);
      hemiLight.groundColor.copy(_colA).lerp(_colB, blend);
      hemiLight.intensity = THREE.MathUtils.lerp(0.78, 0.76, blend);
      _colA.setHex(0xfff6e4);
      _colB.setHex(0xffe9b5);
      keyLight.color.copy(_colA).lerp(_colB, blend);
      keyLight.intensity = THREE.MathUtils.lerp(1.12, 1.06, blend);
      rimLight.color.setHex(0xffe57f);
      rimLight.intensity = THREE.MathUtils.lerp(0.30, 0.56, blend);
    } else if (mood === 'mysteryNight') {
      scene.background.setHex(0x1f304c);
      hemiLight.color.setHex(0xdbeeff);
      hemiLight.groundColor.setHex(0x283044);
      hemiLight.intensity = 0.78;
      keyLight.color.setHex(0xfff6e8);
      keyLight.intensity = 1.14;
      rimLight.color.setHex(0xffe066);
      rimLight.intensity = 0.52;
    } else if (mood === 'warmStudio') {
      scene.background.setHex(0xeae0cd);
      hemiLight.color.setHex(0xfffbf2);
      hemiLight.groundColor.setHex(0x746452);
      hemiLight.intensity = 0.78;
      keyLight.color.setHex(0xfff6e8);
      keyLight.intensity = 1.10;
      rimLight.color.setHex(0xffe0a0);
      rimLight.intensity = 0.28;
    } else if (mood === 'xrayLab') {
      scene.background.setHex(0x16273b);
      hemiLight.color.setHex(0xcbeeff);
      hemiLight.groundColor.setHex(0x1e2c3e);
      hemiLight.intensity = 0.76;
      keyLight.color.setHex(0xeaf8ff);
      keyLight.intensity = 1.10;
      rimLight.color.setHex(0x6de3ff);
      rimLight.intensity = 0.52;
    } else if (mood === 'goldenStudio') {
      scene.background.setHex(0xede1cc);
      hemiLight.color.setHex(0xfff7e6);
      hemiLight.groundColor.setHex(0x7a6248);
      hemiLight.intensity = 0.78;
      keyLight.color.setHex(0xfff0d4);
      keyLight.intensity = 1.12;
      rimLight.color.setHex(0xffd27a);
      rimLight.intensity = 0.44;
    }
  },
};

function setWhipBlur(px) {
  if (px <= 0.1) {
    canvasWrap.style.filter = 'none';
    whipBlurNode.setAttribute('stdDeviation', '0 0');
  } else {
    whipBlurNode.setAttribute('stdDeviation', `${px.toFixed(1)} 0`);
    canvasWrap.style.filter = 'url(#whip-blur)';
  }
}

// =========================================================================
// ALL 5 MODULAR SCENES
// =========================================================================
const act1 = createWombatAct1Scene();
const act2 = createWombatAct2Scene();
const act3 = createWombatAct3Scene();
const act4 = createWombatAct4Scene();
const act5 = createWombatAct5Scene();

scene.add(act1.group, act2.group, act3.group, act4.group, act5.group);

let currentTime = 0;

function setSceneTime(seconds) {
  const t = Math.max(0, Math.min(FULL_DURATION, Number(seconds) || 0));
  currentTime = t;

  act1.group.visible = false;
  act2.group.visible = false;
  act3.group.visible = false;
  act4.group.visible = false;
  act5.group.visible = false;

  if (t < 18.60) {
    act1.group.visible = true;
    act1.update(t, camera, lightsController, setWhipBlur);
  } else if (t < 41.30) {
    act2.group.visible = true;
    act2.update(t, camera, lightsController, setWhipBlur);
  } else if (t < 65.35) {
    act3.group.visible = true;
    act3.update(t, camera, lightsController, setWhipBlur);
  } else if (t < 86.55) {
    act4.group.visible = true;
    act4.update(t, camera, lightsController, setWhipBlur);
  } else {
    act5.group.visible = true;
    act5.update(t, camera, lightsController, setWhipBlur);
  }

  updateWombatSubtitleDOM(subtitleEl, t, WOMBAT_SUBTITLES);
  outlineEffect.render(scene, camera);
}

window.setSceneTime = setSceneTime;
window.WOMBAT_FULL_DURATION = FULL_DURATION;
window.__SCENE_READY__ = true;

// Render Frame 0 thumbnail immediately!
setSceneTime(0);

// Interactive preview scrubber (disabled in capture mode)
if (!isCaptureMode) {
  const btnPlay = document.getElementById('btn-play');
  const scrubber = document.getElementById('scrubber');
  const readout = document.getElementById('time-readout');
  let playing = false;
  let lastTs = 0;

  btnPlay.addEventListener('click', () => {
    playing = !playing;
    btnPlay.textContent = playing ? 'Pause' : 'Play';
    lastTs = performance.now();
  });

  scrubber.addEventListener('input', () => {
    playing = false;
    btnPlay.textContent = 'Play';
    setSceneTime(parseFloat(scrubber.value));
    readout.textContent = `${currentTime.toFixed(2)}s / ${FULL_DURATION.toFixed(2)}s`;
  });

  function loop(ts) {
    if (playing) {
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      let next = currentTime + dt;
      if (next > FULL_DURATION) next = 0;
      setSceneTime(next);
      scrubber.value = next.toFixed(3);
      readout.textContent = `${next.toFixed(2)}s / ${FULL_DURATION.toFixed(2)}s`;
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
}
