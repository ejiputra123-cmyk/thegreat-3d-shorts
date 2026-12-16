import * as THREE from 'three';
import { OutlineEffect } from 'three/addons/effects/OutlineEffect.js';
import {
  configureCinematicRenderer,
  setupStudioIBL,
  createCinematicLightRig,
} from '../cinematicLighting.js';
import { createMaduAct1Scene } from './act1TombAndKitchen.js';
import { createMaduAct2Scene } from './act2HiveAndOsmosis.js';
import { createMaduAct3Scene } from './act3AcidAndPeroxide.js';
import { createMaduAct4Scene } from './act4KitchenCareAndCrystal.js';
import { createMaduAct5Scene } from './act5GoldenPyramidFinale.js';
import { updateMaduSubtitleDOM } from './maduSubtitles.js';

const WIDTH = 1080;
const HEIGHT = 1920;
const FULL_DURATION = 89.30; // Exact 88.8424s ElevenLabs VO + 0.46s calm golden-hour closing hold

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
// RENDERER + AGX TONE MAPPING + ROOM IBL + UNIFORM BLACK TOON OUTLINE EFFECT
// =========================================================================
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

// =========================================================================
// SCENE, STUDIO IBL, CAMERA & HIGH-CONTRAST 3-POINT + PRACTICAL LIGHTING
// =========================================================================
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x1a1008);
scene.fog = new THREE.FogExp2(0x22140a, 0.042);
setupStudioIBL(renderer, scene, 0.32);

const camera = new THREE.PerspectiveCamera(42, WIDTH / HEIGHT, 0.1, 85);
camera.position.set(1.62, 2.24, 5.98);
camera.lookAt(0.0, 1.26, -0.22);

const lightsController = createCinematicLightRig(scene);

// =========================================================================
// MOUNT ALL 5 HIGH-DETAIL 3D DIORAMA ACTS
// =========================================================================
const acts = [
  { start: 0.00,  end: 18.60, mod: createMaduAct1Scene() },
  { start: 18.60, end: 41.86, mod: createMaduAct2Scene() },
  { start: 41.86, end: 57.20, mod: createMaduAct3Scene() },
  { start: 57.20, end: 74.98, mod: createMaduAct4Scene() },
  { start: 74.98, end: 89.30, mod: createMaduAct5Scene() },
];
acts.forEach((a) => {
  a.mod.group.visible = false;
  scene.add(a.mod.group);
});

const ACT_WHIPS = [18.60, 41.86, 57.20, 74.98];

// =========================================================================
// DETERMINISTIC TIMELINE API (window.setSceneTime)
// =========================================================================
let currentTime = 0;

window.setSceneTime = function setSceneTime(seconds) {
  const t = Math.max(0, Math.min(FULL_DURATION, Number(seconds) || 0));
  currentTime = t;

  if (whipBlurNode) whipBlurNode.setAttribute('stdDeviation', '0 0');

  let activeIdx = acts.length - 1;
  for (let i = 0; i < acts.length; i++) {
    if (t < acts[i].end || i === acts.length - 1) {
      activeIdx = i;
      break;
    }
  }
  acts.forEach((a, i) => {
    a.mod.group.visible = i === activeIdx;
  });

  acts[activeIdx].mod.update(t, camera, lightsController, whipBlurNode);

  let interBlur = 0;
  for (let i = 0; i < ACT_WHIPS.length; i++) {
    const dist = Math.abs(t - ACT_WHIPS[i]);
    if (dist < 0.19) {
      interBlur = Math.max(interBlur, Math.cos((dist / 0.19) * (Math.PI / 2)) * 28);
    }
  }
  if (whipBlurNode && interBlur > 0.2) {
    whipBlurNode.setAttribute('stdDeviation', `${interBlur.toFixed(1)} 0`);
  }

  updateMaduSubtitleDOM(subtitleEl, t);

  const blurVal = whipBlurNode ? whipBlurNode.getAttribute('stdDeviation') : '0 0';
  canvasWrap.style.filter = blurVal && blurVal !== '0.0 0' && blurVal !== '0 0' ? 'url(#whip-blur)' : 'none';

  outlineEffect.render(scene, camera);

  if (!isCaptureMode) {
    const scrubber = document.getElementById('scrubber');
    const readout = document.getElementById('time-readout');
    if (scrubber) scrubber.value = t.toFixed(3);
    if (readout) readout.textContent = `${t.toFixed(2)}s / ${FULL_DURATION.toFixed(2)}s`;
  }
};

window.__MADU_READY = true;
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
    if (next > FULL_DURATION) next = 0;
    window.setSceneTime(next);
    requestAnimationFrame(tick);
  }
}
