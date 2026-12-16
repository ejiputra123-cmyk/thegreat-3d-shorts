import * as THREE from 'three';
import { OutlineEffect } from 'three/addons/effects/OutlineEffect.js';
import {
  configureCinematicRenderer,
  setupStudioIBL,
  createCinematicLightRig,
} from '../cinematicLighting.js';
import { createSetirAct1Scene } from './act1DualWorldRoad.js';
import { createSetirAct2Scene } from './act2MedievalKnights.js';
import { createSetirAct3Scene } from './act3ConestogaWagon.js';
import { createSetirAct4Scene } from './act4NapoleonMap.js';
import { createSetirAct5Scene } from './act5NusantaraToModern.js';
import { createSetirAct6Scene } from './act6GoldenKnightFinale.js';
import { ACT_BOUNDARIES, updateSetirSubtitleDOM } from './setirSubtitles.js';

const WIDTH = 1080;
const HEIGHT = 1920;
const params = new URLSearchParams(window.location.search);
const DEMO_MODE = params.get('demo') === '1';
const TOTAL_DURATION = DEMO_MODE ? ACT_BOUNDARIES.ACT1_END : ACT_BOUNDARIES.TOTAL;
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
  defaultThickness: 0.0030,
  defaultColor: [0.05, 0.05, 0.07],
  defaultAlpha: 1.0,
  defaultKeepAlive: true,
});

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x72c5f2);
scene.fog = new THREE.FogExp2(0x9bdaf7, 0.012);
setupStudioIBL(renderer, scene, 0.18);

const camera = new THREE.PerspectiveCamera(42, WIDTH / HEIGHT, 0.1, 95);
camera.position.set(-0.95, 2.42, 4.85);
camera.lookAt(-2.32, 1.16, -2.25);

const lightsController = createCinematicLightRig(scene);

const act1 = createSetirAct1Scene();
const act2 = createSetirAct2Scene();
const act3 = createSetirAct3Scene();
const act4 = createSetirAct4Scene();
const act5 = createSetirAct5Scene();
const act6 = createSetirAct6Scene();

const allActs = [act1, act2, act3, act4, act5, act6];
allActs.forEach((act) => {
  act.group.visible = false;
  scene.add(act.group);
});

let currentTime = 0;

window.setSceneTime = function setSceneTime(seconds) {
  const t = Math.max(0, Math.min(TOTAL_DURATION, Number(seconds) || 0));
  currentTime = t;

  if (whipBlurNode) whipBlurNode.setAttribute('stdDeviation', '0 0');
  allActs.forEach((a) => { a.group.visible = false; });

  if (t < ACT_BOUNDARIES.ACT1_END) {
    act1.group.visible = true;
    act1.update(t, camera, lightsController, whipBlurNode);
  } else if (t < ACT_BOUNDARIES.ACT2_END) {
    act2.group.visible = true;
    act2.update(t, camera, lightsController, whipBlurNode);
  } else if (t < ACT_BOUNDARIES.ACT3_END) {
    act3.group.visible = true;
    act3.update(t, camera, lightsController, whipBlurNode);
  } else if (t < ACT_BOUNDARIES.ACT4_END) {
    act4.group.visible = true;
    act4.update(t, camera, lightsController, whipBlurNode);
  } else if (t < ACT_BOUNDARIES.ACT5_END) {
    act5.group.visible = true;
    act5.update(t, camera, lightsController, whipBlurNode);
  } else {
    act6.group.visible = true;
    act6.update(t, camera, lightsController, whipBlurNode);
  }

  updateSetirSubtitleDOM(subtitleEl, t);

  const blurVal = whipBlurNode ? whipBlurNode.getAttribute('stdDeviation') : '0 0';
  canvasWrap.style.filter =
    blurVal && blurVal !== '0.0 0' && blurVal !== '0 0' ? 'url(#whip-blur)' : 'none';

  outlineEffect.render(scene, camera);

  if (!isCaptureMode) {
    const scrubber = document.getElementById('scrubber');
    const readout = document.getElementById('time-readout');
    if (scrubber) scrubber.value = t.toFixed(3);
    if (readout) readout.textContent = `${t.toFixed(2)}s / ${TOTAL_DURATION.toFixed(2)}s`;
  }
};

window.__SETIR_READY = true;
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
