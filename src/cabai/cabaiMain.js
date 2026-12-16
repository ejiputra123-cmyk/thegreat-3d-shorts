import * as THREE from 'three';
import { OutlineEffect } from 'three/addons/effects/OutlineEffect.js';
import { createCabaiAct1Scene } from './act1WarungGorengan.js';
import { createCabaiAct2Scene } from './act2TongueSensors.js';
import { createCabaiAct3Scene } from './act3BrainControl.js';
import { createCabaiAct4Scene } from './act4EmergencyMode.js';
import { createCabaiAct5Scene } from './act5WaterVsMilk.js';
import { createCabaiAct6Scene } from './act6ChiliGarden.js';
import { createCabaiAct7Scene } from './act7SambalFinale.js';
import { CABAI_SUBTITLES, updateCabaiSubtitleDOM } from './cabaiSubtitles.js';

const WIDTH = 1080;
const HEIGHT = 1920;
const FULL_DURATION = 86.20; // Exact 85.7078s ElevenLabs VO + 0.49s calm closing hold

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
// RENDERER + 2048x2048 SOFT SHADOWS + UNIFORM BLACK TOON OUTLINE EFFECT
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
  defaultThickness: 0.0030,
  defaultColor: [0.06, 0.06, 0.08],
  defaultAlpha: 1.0,
  defaultKeepAlive: true,
});

// =========================================================================
// SCENE, CAMERA & CALIBRATED 3-POINT LIGHTING (ALL 7 DIORAMA ACTS)
// =========================================================================
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x52341e);
scene.fog = new THREE.FogExp2(0x52341e, 0.042);

const camera = new THREE.PerspectiveCamera(42, WIDTH / HEIGHT, 0.1, 80);
camera.position.set(1.42, 1.76, 3.52);
camera.lookAt(-0.12, 1.16, 0.05);

const hemiLight = new THREE.HemisphereLight(0xfff4df, 0x5c3e2a, 0.76);
scene.add(hemiLight);

const keyLight = new THREE.DirectionalLight(0xffecc9, 1.12);
keyLight.position.set(3.2, 5.8, 3.8);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(2048, 2048);
keyLight.shadow.camera.left = -5.5;
keyLight.shadow.camera.right = 5.5;
keyLight.shadow.camera.top = 5.0;
keyLight.shadow.camera.bottom = -3.5;
keyLight.shadow.camera.near = 0.5;
keyLight.shadow.camera.far = 24;
keyLight.shadow.normalBias = 0.025;
keyLight.shadow.bias = -0.0003;
keyLight.shadow.intensity = 0.48;
scene.add(keyLight);

const rimLight = new THREE.DirectionalLight(0xffcb70, 0.46);
rimLight.position.set(-3.4, 4.2, -2.5);
scene.add(rimLight);

const _colA = new THREE.Color();
const _colB = new THREE.Color();

const lightsController = {
  setMood(mood, blend = 1.0) {
    if (mood === 'warungWarm') {
      scene.background.setHex(0x52341e);
      scene.fog.color.setHex(0x52341e);
      scene.fog.density = 0.040;
      hemiLight.color.setHex(0xfff4df);
      hemiLight.groundColor.setHex(0x5c3e2a);
      hemiLight.intensity = 0.76;
      keyLight.color.setHex(0xffecc9);
      keyLight.intensity = 1.12;
      rimLight.color.setHex(0xffcb70);
      rimLight.intensity = 0.46;
    } else if (mood === 'tongueWarm') {
      scene.background.setHex(0x882d44);
      scene.fog.color.setHex(0x882d44);
      scene.fog.density = 0.032;
      hemiLight.color.setHex(0xffeef2);
      hemiLight.groundColor.setHex(0x7c2d3e);
      hemiLight.intensity = 0.78;
      keyLight.color.setHex(0xfff5f0);
      keyLight.intensity = 1.10;
      rimLight.color.setHex(0xfda4af);
      rimLight.intensity = 0.42;
    } else if (mood === 'brainAlarm') {
      _colA.setHex(0x162133);
      _colB.setHex(0x3b1219);
      scene.background.copy(_colA).lerp(_colB, blend * 0.65);
      scene.fog.color.copy(scene.background);
      scene.fog.density = 0.030;
      _colA.setHex(0xdbeafe);
      _colB.setHex(0xffb4b4);
      hemiLight.color.copy(_colA).lerp(_colB, blend * 0.55);
      hemiLight.groundColor.setHex(0x1e293b);
      hemiLight.intensity = 0.76;
      keyLight.color.setHex(0xfff2eb);
      keyLight.intensity = 1.10;
      rimLight.color.setHex(0xff4d4d);
      rimLight.intensity = 0.42 + blend * 0.35;
    } else if (mood === 'brainNormal') {
      scene.background.setHex(0x192538);
      scene.fog.color.setHex(0x192538);
      scene.fog.density = 0.028;
      hemiLight.color.setHex(0xe0f2fe);
      hemiLight.groundColor.setHex(0x1e293b);
      hemiLight.intensity = 0.78;
      keyLight.color.setHex(0xfffaf0);
      keyLight.intensity = 1.12;
      rimLight.color.setHex(0x7dd3fc);
      rimLight.intensity = 0.46;
    } else if (mood === 'kitchenBright') {
      scene.background.setHex(0xebe5d9);
      scene.fog.color.setHex(0xebe5d9);
      scene.fog.density = 0.018;
      hemiLight.color.setHex(0xfffef8);
      hemiLight.groundColor.setHex(0x8c735b);
      hemiLight.intensity = 0.78;
      keyLight.color.setHex(0xfff9ec);
      keyLight.intensity = 1.10;
      rimLight.color.setHex(0xbae6fd);
      rimLight.intensity = 0.32;
    } else if (mood === 'gardenBright') {
      scene.background.setHex(0x6ec3f5);
      scene.fog.color.setHex(0x8ad2f8);
      scene.fog.density = 0.016;
      hemiLight.color.setHex(0xfffef5);
      hemiLight.groundColor.setHex(0x5d7a3c);
      hemiLight.intensity = 0.78;
      keyLight.color.setHex(0xfff8e6);
      keyLight.intensity = 1.12;
      rimLight.color.setHex(0xfef08a);
      rimLight.intensity = 0.38;
    } else if (mood === 'goldenHour') {
      scene.background.setHex(0x633b1d);
      scene.fog.color.setHex(0x6e4220);
      scene.fog.density = 0.036;
      hemiLight.color.setHex(0xffebd0);
      hemiLight.groundColor.setHex(0x5c381e);
      hemiLight.intensity = 0.78;
      keyLight.color.setHex(0xffdfa8);
      keyLight.intensity = 1.14;
      rimLight.color.setHex(0xffb84d);
      rimLight.intensity = 0.56;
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
// ALL 7 HIGH-DETAIL 3D DIORAMA SCENES
// =========================================================================
const act1 = createCabaiAct1Scene();
const act2 = createCabaiAct2Scene();
const act3 = createCabaiAct3Scene();
const act4 = createCabaiAct4Scene();
const act5 = createCabaiAct5Scene();
const act6 = createCabaiAct6Scene();
const act7 = createCabaiAct7Scene();

scene.add(act1.group, act2.group, act3.group, act4.group, act5.group, act6.group, act7.group);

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
  act7.group.visible = false;

  if (t < 15.50) {
    act1.group.visible = true;
    act1.update(t, camera, lightsController, setWhipBlur);
  } else if (t < 33.05) {
    act2.group.visible = true;
    act2.update(t, camera, lightsController, setWhipBlur);
  } else if (t < 42.65) {
    act3.group.visible = true;
    act3.update(t, camera, lightsController, setWhipBlur);
  } else if (t < 53.98) {
    act4.group.visible = true;
    act4.update(t, camera, lightsController, setWhipBlur);
  } else if (t < 66.50) {
    act5.group.visible = true;
    act5.update(t, camera, lightsController, setWhipBlur);
  } else if (t < 76.28) {
    act6.group.visible = true;
    act6.update(t, camera, lightsController, setWhipBlur);
  } else {
    act7.group.visible = true;
    act7.update(t, camera, lightsController, setWhipBlur);
  }

  updateCabaiSubtitleDOM(subtitleEl, t, CABAI_SUBTITLES);
  outlineEffect.render(scene, camera);
}

window.setSceneTime = setSceneTime;
window.CABAI_FULL_DURATION = FULL_DURATION;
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
