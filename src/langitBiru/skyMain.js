import * as THREE from 'three';
import { OutlineEffect } from 'three/addons/effects/OutlineEffect.js';
import { createSkyAct1Scene } from './act1SkyMyth.js';
import { createSkyAct2Scene } from './act2PrismWaves.js';
import { createSkyAct3Scene } from './act3PinballAtmo.js';
import { createSkyAct4Scene } from './act4WhyNotPurple.js';
import { createSkyAct5Scene } from './act5SunsetHorizon.js';
import { createSkyAct6Scene } from './act6MagicalClosing.js';
import { SKY_SUBTITLES, updateSkySubtitleDOM } from './skySubtitles.js';

const WIDTH = 1080;
const HEIGHT = 1920;
const FULL_DURATION = 88.60; // Exact 88.0327s ElevenLabs VO + 0.57s calm closing hold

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
// SCENE, CAMERA & CALIBRATED ANTI-BLOWOUT TOON LIGHTING (ALL 6 ACTS)
// =========================================================================
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x52b6f5);

const camera = new THREE.PerspectiveCamera(44, WIDTH / HEIGHT, 0.1, 100);
camera.position.set(0, 1.06, 4.45);
camera.lookAt(0, 1.22, 0.0);

const hemiLight = new THREE.HemisphereLight(0xfffdf6, 0x5c8048, 0.78);
scene.add(hemiLight);

const keyLight = new THREE.DirectionalLight(0xfff9ee, 1.12);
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

const rimLight = new THREE.DirectionalLight(0xbbe6ff, 0.32);
rimLight.position.set(-4.0, 4.5, -3.2);
scene.add(rimLight);

const _colA = new THREE.Color();
const _colB = new THREE.Color();

const lightsController = {
  setMood(mood, blend = 1.0) {
    if (mood === 'brightSky') {
      scene.background.setHex(0x52b6f5);
      hemiLight.color.setHex(0xfffdf6);
      hemiLight.groundColor.setHex(0x5e824a);
      hemiLight.intensity = 0.78;
      keyLight.color.setHex(0xfff9ee);
      keyLight.intensity = 1.12;
      rimLight.color.setHex(0xbbe6ff);
      rimLight.intensity = 0.30;
    } else if (mood === 'outerSpace') {
      _colA.setHex(0x52b6f5);
      _colB.setHex(0x090e1c);
      scene.background.copy(_colA).lerp(_colB, blend);
      _colA.setHex(0xfffdf6);
      _colB.setHex(0xd6ecff);
      hemiLight.color.copy(_colA).lerp(_colB, blend);
      hemiLight.groundColor.setHex(0x162238);
      hemiLight.intensity = THREE.MathUtils.lerp(0.78, 0.72, blend);
      keyLight.color.setHex(0xffffff);
      keyLight.intensity = 1.14;
      rimLight.color.setHex(0x7dd3fc);
      rimLight.intensity = 0.48;
    } else if (mood === 'opticalLab') {
      scene.background.setHex(0x0e1729);
      hemiLight.color.setHex(0xdbeeff);
      hemiLight.groundColor.setHex(0x1a263e);
      hemiLight.intensity = 0.76;
      keyLight.color.setHex(0xffffff);
      keyLight.intensity = 1.12;
      rimLight.color.setHex(0x38bdf8);
      rimLight.intensity = 0.48;
    } else if (mood === 'skyFillBlue') {
      _colA.setHex(0x1b3763);
      _colB.setHex(0x4cb2f4);
      scene.background.copy(_colA).lerp(_colB, blend);
      hemiLight.color.setHex(0xfffdf6);
      hemiLight.groundColor.setHex(0x588248);
      hemiLight.intensity = 0.78;
      keyLight.color.setHex(0xfff9ee);
      keyLight.intensity = 1.12;
      rimLight.color.setHex(0x7dd3fc);
      rimLight.intensity = 0.45;
    } else if (mood === 'neonPurple') {
      scene.background.setHex(0x7c2ae8);
      hemiLight.color.setHex(0xf3d8ff);
      hemiLight.groundColor.setHex(0x4b3266);
      hemiLight.intensity = 0.78;
      keyLight.color.setHex(0xfff4ff);
      keyLight.intensity = 1.10;
      rimLight.color.setHex(0xe879f9);
      rimLight.intensity = 0.50;
    } else if (mood === 'diagramToBlue') {
      _colA.setHex(0x0f1a2f);
      _colB.setHex(0x4cb2f4);
      scene.background.copy(_colA).lerp(_colB, blend);
      hemiLight.color.setHex(0xeaf6ff);
      hemiLight.groundColor.setHex(0x1e2c44);
      hemiLight.intensity = 0.78;
      keyLight.color.setHex(0xffffff);
      keyLight.intensity = 1.12;
      rimLight.color.setHex(0x7dd3fc);
      rimLight.intensity = 0.44;
    } else if (mood === 'sunsetTransition') {
      _colA.setHex(0x28568e);
      _colB.setHex(0xd96634);
      scene.background.copy(_colA).lerp(_colB, blend);
      _colA.setHex(0xfff8ec);
      _colB.setHex(0xffd4a3);
      hemiLight.color.copy(_colA).lerp(_colB, blend);
      hemiLight.groundColor.setHex(0x5e3b2e);
      hemiLight.intensity = 0.78;
      _colA.setHex(0xfff6e8);
      _colB.setHex(0xffb86c);
      keyLight.color.copy(_colA).lerp(_colB, blend);
      keyLight.intensity = 1.12;
      rimLight.color.setHex(0xff944d);
      rimLight.intensity = 0.50;
    } else if (mood === 'sunsetClosing') {
      scene.background.setHex(0x3a70b5);
      _colA.setHex(0xfffdf6);
      _colB.setHex(0xffe0b2);
      hemiLight.color.copy(_colA).lerp(_colB, blend);
      hemiLight.groundColor.setHex(0x5d6e44);
      hemiLight.intensity = 0.78;
      _colA.setHex(0xfff8ec);
      _colB.setHex(0xffc985);
      keyLight.color.copy(_colA).lerp(_colB, blend);
      keyLight.intensity = 1.12;
      rimLight.color.setHex(0xffb35c);
      rimLight.intensity = THREE.MathUtils.lerp(0.32, 0.56, blend);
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
// ALL 6 MODULAR SCENES
// =========================================================================
const act1 = createSkyAct1Scene();
const act2 = createSkyAct2Scene();
const act3 = createSkyAct3Scene();
const act4 = createSkyAct4Scene();
const act5 = createSkyAct5Scene();
const act6 = createSkyAct6Scene();

scene.add(act1.group, act2.group, act3.group, act4.group, act5.group, act6.group);

let currentTime = 0;

function setSceneTime(seconds) {
  const t = Math.max(0, Math.min(FULL_DURATION, Number(seconds) || 0));
  currentTime = t;

  act1.group.visible = false;
  act2.group.visible = false;
  act3.group.visible = false;
  act4.group.visible = false;
  act5.group.visible = false;
  act6.group.visible = false;

  if (t < 15.80) {
    act1.group.visible = true;
    act1.update(t, camera, lightsController, setWhipBlur);
  } else if (t < 31.60) {
    act2.group.visible = true;
    act2.update(t, camera, lightsController, setWhipBlur);
  } else if (t < 55.10) {
    act3.group.visible = true;
    act3.update(t, camera, lightsController, setWhipBlur);
  } else if (t < 65.60) {
    act4.group.visible = true;
    act4.update(t, camera, lightsController, setWhipBlur);
  } else if (t < 77.40) {
    act5.group.visible = true;
    act5.update(t, camera, lightsController, setWhipBlur);
  } else {
    act6.group.visible = true;
    act6.update(t, camera, lightsController, setWhipBlur);
  }

  updateSkySubtitleDOM(subtitleEl, t, SKY_SUBTITLES);
  outlineEffect.render(scene, camera);
}

window.setSceneTime = setSceneTime;
window.SKY_FULL_DURATION = FULL_DURATION;
window.__SCENE_READY__ = true;

// Render Frame 0 thumbnail immediately!
setSceneTime(0);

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
