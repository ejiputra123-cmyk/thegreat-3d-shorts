import * as THREE from 'three';
import { OutlineEffect } from 'three/addons/effects/OutlineEffect.js';
import {
  configureCinematicRenderer,
  setupStudioIBL,
  createCinematicLightRig,
} from '../cinematicLighting.js';
import { createVenusAct1Scene } from './act1ObservatoryBirthday.js';
import { createVenusAct2Scene } from './act2BrassOrrery.js';
import { createVenusAct3Scene } from './act3RetrogradeAndAstronaut.js';
import { createVenusAct4Scene } from './act4ImpactAndAtmosphereBrake.js';
import { createVenusAct5Scene } from './act5OfficeGoldenFinale.js';
import { updateVenusSubtitleDOM } from './venusSubtitles.js';

const WIDTH = 1080;
const HEIGHT = 1920;
const TOTAL_DURATION = 86.70;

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

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  preserveDrawingBuffer: true,
  powerPreference: 'high-performance',
});
renderer.setPixelRatio(1);
renderer.setSize(WIDTH, HEIGHT, false);
configureCinematicRenderer(renderer, { exposure: 0.94 });
canvasWrap.appendChild(renderer.domElement);

const outlineEffect = new OutlineEffect(renderer, {
  defaultThickness: 0.0029,
  defaultColor: [0.05, 0.05, 0.07],
  defaultAlpha: 1.0,
  defaultKeepAlive: true,
});

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x16121e);
scene.fog = new THREE.FogExp2(0x1e1828, 0.024);
setupStudioIBL(renderer, scene, 0.18);

const camera = new THREE.PerspectiveCamera(42, WIDTH / HEIGHT, 0.1, 95);
camera.position.set(1.42, 2.02, 4.42);
camera.lookAt(-0.18, 1.36, -0.18);

const lightsController = createCinematicLightRig(scene);

const act1 = createVenusAct1Scene();
const act2 = createVenusAct2Scene();
const act3 = createVenusAct3Scene();
const act4 = createVenusAct4Scene();
const act5 = createVenusAct5Scene();

[act1, act2, act3, act4, act5].forEach((act) => {
  act.group.visible = false;
  scene.add(act.group);
});

let currentTime = 0;

window.setSceneTime = function setSceneTime(seconds) {
  const t = Math.max(0, Math.min(TOTAL_DURATION, Number(seconds) || 0));
  currentTime = t;

  if (whipBlurNode) whipBlurNode.setAttribute('stdDeviation', '0 0');

  act1.group.visible = false;
  act2.group.visible = false;
  act3.group.visible = false;
  act4.group.visible = false;
  act5.group.visible = false;

  if (t < 16.14) {
    scene.background.setHex(0x16121e);
    scene.fog.color.setHex(0x1e1828);
    scene.fog.density = 0.022;
    act1.group.visible = true;
    act1.update(t, camera, lightsController, whipBlurNode);
  } else if (t < 43.56) {
    scene.background.setHex(0x131120);
    scene.fog.color.setHex(0x1c172b);
    scene.fog.density = 0.020;
    act2.group.visible = true;
    act2.update(t, camera, lightsController, whipBlurNode);
  } else if (t < 54.40) {
    const isSurface = t >= 49.02;
    scene.background.setHex(isSurface ? 0x92400e : 0x131120);
    scene.fog.color.setHex(isSurface ? 0xb45309 : 0x1c172b);
    scene.fog.density = isSurface ? 0.032 : 0.020;
    act3.group.visible = true;
    act3.update(t, camera, lightsController, whipBlurNode);
  } else if (t < 74.06) {
    scene.background.setHex(0x090b16);
    scene.fog.color.setHex(0x0f1224);
    scene.fog.density = 0.014;
    act4.group.visible = true;
    act4.update(t, camera, lightsController, whipBlurNode);
  } else {
    scene.background.setHex(0x2d1e14);
    scene.fog.color.setHex(0x3a2618);
    scene.fog.density = 0.018;
    act5.group.visible = true;
    act5.update(t, camera, lightsController, whipBlurNode);
  }

  updateVenusSubtitleDOM(subtitleEl, t);

  const blurVal = whipBlurNode ? whipBlurNode.getAttribute('stdDeviation') : '0 0';
  canvasWrap.style.filter = blurVal && blurVal !== '0.0 0' && blurVal !== '0 0' ? 'url(#whip-blur)' : 'none';

  outlineEffect.render(scene, camera);

  if (!isCaptureMode) {
    const scrubber = document.getElementById('scrubber');
    const readout = document.getElementById('time-readout');
    if (scrubber) scrubber.value = t.toFixed(3);
    if (readout) readout.textContent = `${t.toFixed(2)}s / ${TOTAL_DURATION.toFixed(2)}s`;
  }
};

window.__VENUS_READY = true;
window.setSceneTime(0);

if (!isCaptureMode) {
  const btnPlay = document.getElementById('btn-play');
  const scrubber = document.getElementById('scrubber');
  let playing = false;
  let lastTs = 0;

  btnPlay?.addEventListener('click', () => {
    playing = !playing;
    btnPlay.textContent = playing ? 'Pause' : 'Play';
    if (playing) {
      lastTs = performance.now();
      requestAnimationFrame(tick);
    }
  });
  scrubber?.addEventListener('input', (e) => {
    playing = false;
    if (btnPlay) btnPlay.textContent = 'Play';
    window.setSceneTime(parseFloat(e.target.value));
  });

  function tick(ts) {
    if (!playing) return;
    const dt = (ts - lastTs) / 1000;
    lastTs = ts;
    let next = currentTime + dt;
    if (next > TOTAL_DURATION) next = 0;
    window.setSceneTime(next);
    requestAnimationFrame(tick);
  }
}
