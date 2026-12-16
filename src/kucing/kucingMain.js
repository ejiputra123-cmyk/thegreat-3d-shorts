import * as THREE from 'three';
import { OutlineEffect } from 'three/addons/effects/OutlineEffect.js';
import {
  configureCinematicRenderer,
  setupStudioIBL,
  createCinematicLightRig,
} from '../cinematicLighting.js';
import { createKucingAct1Scene } from './act1LivingRoomSlip.js';
import { createKucingAct2Scene } from './act2InnerEarGyroscope.js';
import { createKucingAct3Scene } from './act3SlowMoFrontTwist.js';
import { createKucingAct4Scene } from './act4RearFollowAndIceSkater.js';
import { createKucingAct5Scene } from './act5LandingAndSafety.js';
import { createKucingAct6Scene } from './act6PhysicistFinale.js';
import { updateKucingSubtitleDOM } from './kucingSubtitles.js';

const WIDTH = 1080;
const HEIGHT = 1920;
const TOTAL_DURATION = 87.60;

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
scene.background = new THREE.Color(0x2c201a);
scene.fog = new THREE.FogExp2(0x3a2a21, 0.018);
setupStudioIBL(renderer, scene, 0.18);

const camera = new THREE.PerspectiveCamera(42, WIDTH / HEIGHT, 0.1, 95);
camera.position.set(1.24, 2.12, 4.42);
camera.lookAt(-0.04, 1.38, -0.22);

const lightsController = createCinematicLightRig(scene);

const act1 = createKucingAct1Scene();
const act2 = createKucingAct2Scene();
const act3 = createKucingAct3Scene();
const act4 = createKucingAct4Scene();
const act5 = createKucingAct5Scene();
const act6 = createKucingAct6Scene();

[act1, act2, act3, act4, act5, act6].forEach((act) => {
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
  act6.group.visible = false;

  if (t < 15.10) {
    act1.group.visible = true;
    act1.update(t, camera, lightsController, whipBlurNode);
  } else if (t < 30.05) {
    act2.group.visible = true;
    act2.update(t, camera, lightsController, whipBlurNode);
  } else if (t < 50.86) {
    act3.group.visible = true;
    act3.update(t, camera, lightsController, whipBlurNode);
  } else if (t < 63.76) {
    act4.group.visible = true;
    act4.update(t, camera, lightsController, whipBlurNode);
  } else if (t < 78.13) {
    act5.group.visible = true;
    act5.update(t, camera, lightsController, whipBlurNode);
  } else {
    act6.group.visible = true;
    act6.update(t, camera, lightsController, whipBlurNode);
  }

  updateKucingSubtitleDOM(subtitleEl, t);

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

window.__KUCING_READY = true;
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
