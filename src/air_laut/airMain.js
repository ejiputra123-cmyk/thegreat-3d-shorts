import * as THREE from 'three';
import { OutlineEffect } from 'three/addons/effects/OutlineEffect.js';
import {
  configureCinematicRenderer,
  setupStudioIBL,
  createCinematicLightRig,
} from '../cinematicLighting.js';
import { createAirAct1Scene } from './act1BeachAndEstuary.js';
import { createAirAct2Scene } from './act2MountainRainAndSalt.js';
import { createAirAct3Scene } from './act3FreshRiverCrossSection.js';
import { createAirAct4Scene } from './act4OceanBowlEvaporation.js';
import { createAirAct5Scene } from './act5HydrothermalAnd40Floors.js';
import { createAirAct6Scene } from './act6GoldenBeachFinale.js';
import { updateAirSubtitleDOM } from './airSubtitles.js';

const WIDTH = 1080;
const HEIGHT = 1920;
const TOTAL_DURATION = 87.30; // Exact audio 86.83s + 0.47s calm sunset hold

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
scene.background = new THREE.Color(0x72c5f2);
scene.fog = new THREE.FogExp2(0x9bdaf7, 0.012);
setupStudioIBL(renderer, scene, 0.18);

const camera = new THREE.PerspectiveCamera(42, WIDTH / HEIGHT, 0.1, 95);
camera.position.set(1.52, 2.04, 4.54);
camera.lookAt(-0.10, 1.06, 0.10);

const lightsController = createCinematicLightRig(scene);

// Mount all 6 V4 3D Diorama Acts (00:00 - 87.30s)
const act1 = createAirAct1Scene();
const act2 = createAirAct2Scene();
const act3 = createAirAct3Scene();
const act4 = createAirAct4Scene();
const act5 = createAirAct5Scene();
const act6 = createAirAct6Scene();

scene.add(act1.group, act2.group, act3.group, act4.group, act5.group, act6.group);

let currentTime = 0;

window.setSceneTime = function setSceneTime(seconds) {
  const t = Math.max(0, Math.min(TOTAL_DURATION, Number(seconds) || 0));
  currentTime = t;

  if (whipBlurNode) whipBlurNode.setAttribute('stdDeviation', '0 0');

  const isAct1 = t < 15.90;
  const isAct2 = t >= 15.90 && t < 38.28;
  const isAct3 = t >= 38.28 && t < 48.94;
  const isAct4 = t >= 48.94 && t < 63.11;
  const isAct5 = t >= 63.11 && t < 75.41;
  const isAct6 = t >= 75.41;

  act1.group.visible = isAct1;
  act2.group.visible = isAct2;
  act3.group.visible = isAct3;
  act4.group.visible = isAct4;
  act5.group.visible = isAct5;
  act6.group.visible = isAct6;

  if (isAct1) act1.update(t, camera, lightsController, whipBlurNode);
  else if (isAct2) act2.update(t, camera, lightsController, whipBlurNode);
  else if (isAct3) act3.update(t, camera, lightsController, whipBlurNode);
  else if (isAct4) act4.update(t, camera, lightsController, whipBlurNode);
  else if (isAct5) act5.update(t, camera, lightsController, whipBlurNode);
  else act6.update(t, camera, lightsController, whipBlurNode);

  updateAirSubtitleDOM(subtitleEl, t);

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

window.__AIR_READY = true;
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
