import * as THREE from 'three';
import { OutlineEffect } from 'three/addons/effects/OutlineEffect.js';
import {
  configureCinematicRenderer,
  setupStudioIBL,
  createCinematicLightRig,
} from '../cinematicLighting.js';
import { createBloopAct1Scene } from './act1NoaaSonarRoom.js';
import { createBloopAct2Scene } from './act2PacificHydrophones.js';
import { createBloopAct3Scene } from './act3DarkTrenchMonster.js';
import { createBloopAct4Scene } from './act4AntarcticaStation.js';
import { createBloopAct5Scene } from './act5AntarcticIcequake.js';
import { createBloopAct6Scene } from './act6UnexploredOceanFinale.js';
import { ACT_BOUNDARIES, updateBloopSubtitleDOM } from './bloopSubtitles.js';

const WIDTH = 1080;
const HEIGHT = 1920;
const TOTAL_DURATION = ACT_BOUNDARIES.total;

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
scene.background = new THREE.Color(0x0d1526);
scene.fog = new THREE.FogExp2(0x111c33, 0.028);
setupStudioIBL(renderer, scene, 0.18);

const camera = new THREE.PerspectiveCamera(42, WIDTH / HEIGHT, 0.1, 95);
camera.position.set(1.08, 1.94, 5.25);
camera.lookAt(-0.10, 1.12, -0.15);

const lightsController = createCinematicLightRig(scene);

const act1 = createBloopAct1Scene();
const act2 = createBloopAct2Scene();
const act3 = createBloopAct3Scene();
const act4 = createBloopAct4Scene();
const act5 = createBloopAct5Scene();
const act6 = createBloopAct6Scene();

const acts = [act1, act2, act3, act4, act5, act6];
acts.forEach((act) => {
  act.group.visible = false;
  scene.add(act.group);
});

let currentTime = 0;

window.setSceneTime = function setSceneTime(seconds) {
  const t = Math.max(0, Math.min(TOTAL_DURATION, Number(seconds) || 0));
  currentTime = t;

  if (whipBlurNode) whipBlurNode.setAttribute('stdDeviation', '0 0');
  acts.forEach((a) => { a.group.visible = false; });

  if (t < ACT_BOUNDARIES.act1End) {
    act1.group.visible = true;
    act1.update(t, camera, lightsController, whipBlurNode);
  } else if (t < ACT_BOUNDARIES.act2End) {
    act2.group.visible = true;
    act2.update(t, camera, lightsController, whipBlurNode);
  } else if (t < ACT_BOUNDARIES.act3End) {
    act3.group.visible = true;
    act3.update(t, camera, lightsController, whipBlurNode);
  } else if (t < ACT_BOUNDARIES.act4End) {
    act4.group.visible = true;
    act4.update(t, camera, lightsController, whipBlurNode);
  } else if (t < ACT_BOUNDARIES.act5End) {
    act5.group.visible = true;
    act5.update(t, camera, lightsController, whipBlurNode);
  } else {
    act6.group.visible = true;
    act6.update(t, camera, lightsController, whipBlurNode);
  }

  updateBloopSubtitleDOM(subtitleEl, t);

  const blurVal = whipBlurNode ? whipBlurNode.getAttribute('stdDeviation') : '0 0';
  canvasWrap.style.filter =
    blurVal && blurVal !== '0.0 0' && blurVal !== '0 0' ? 'url(#whip-blur)' : 'none';

  outlineEffect.render(scene, camera);

  const scrubber = document.getElementById('scrubber');
  const readout = document.getElementById('time-readout');
  if (scrubber) scrubber.value = t.toFixed(3);
  if (readout) readout.textContent = `${t.toFixed(2)}s / ${TOTAL_DURATION.toFixed(2)}s`;
};

window.setSceneTime(0);
window.__BLOOP_READY = true;

if (!isCaptureMode) {
  let playing = false;
  let lastWall = performance.now();
  const btnPlay = document.getElementById('btn-play');
  const scrubber = document.getElementById('scrubber');

  btnPlay?.addEventListener('click', () => {
    playing = !playing;
    btnPlay.textContent = playing ? 'Pause' : 'Play';
    lastWall = performance.now();
  });

  scrubber?.addEventListener('input', (e) => {
    playing = false;
    if (btnPlay) btnPlay.textContent = 'Play';
    window.setSceneTime(parseFloat(e.target.value));
  });

  function loop(now) {
    requestAnimationFrame(loop);
    if (!playing) return;
    const dt = (now - lastWall) / 1000;
    lastWall = now;
    let nextT = currentTime + dt;
    if (nextT > TOTAL_DURATION) nextT = 0;
    window.setSceneTime(nextT);
  }
  requestAnimationFrame(loop);
}
