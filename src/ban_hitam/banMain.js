import * as THREE from 'three';
import { OutlineEffect } from 'three/addons/effects/OutlineEffect.js';
import { createBanAct1Scene } from './act1RoadAnd1910.js';
import { createBanAct2Scene } from './act2RubberAndWeakTire.js';
import { createBanAct3Scene } from './act3FactoryAndWearTest.js';
import { createBanAct4Scene } from './act4ThermalAndUVLab.js';
import { createBanAct5Scene } from './act5ShowroomCompare.js';
import { createBanAct6Scene } from './act6GoldenHighway.js';
import { updateBanSubtitleDOM } from './banSubtitles.js';

const WIDTH = 1080;
const HEIGHT = 1920;
const FULL_DURATION = 88.70; // Exact 88.1894s ElevenLabs VO + 0.51s calm golden-hour closing hold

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
renderer.shadowMap.type = THREE.PCFShadowMap; // Modern Three.js soft PCF shadow map (0 warnings)
canvasWrap.appendChild(renderer.domElement);

const outlineEffect = new OutlineEffect(renderer, {
  defaultThickness: 0.0030,
  defaultColor: [0.06, 0.06, 0.08],
  defaultAlpha: 1.0,
  defaultKeepAlive: true,
});

// =========================================================================
// SCENE, CAMERA & ANTI-BLOWOUT 3-POINT LIGHTING (ALL 6 DIORAMA ACTS)
// =========================================================================
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x6ec3f5);
scene.fog = new THREE.FogExp2(0x88cdf7, 0.020);

const camera = new THREE.PerspectiveCamera(42, WIDTH / HEIGHT, 0.1, 95);
camera.position.set(2.58, 2.38, 7.85);
camera.lookAt(-0.10, 0.95, 0.18);

const hemiLight = new THREE.HemisphereLight(0xf6fbff, 0x5c6859, 0.74);
scene.add(hemiLight);

const keyLight = new THREE.DirectionalLight(0xfff7e6, 1.12);
keyLight.position.set(4.5, 7.2, 5.2);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(2048, 2048);
keyLight.shadow.camera.left = -7.5;
keyLight.shadow.camera.right = 7.5;
keyLight.shadow.camera.top = 6.5;
keyLight.shadow.camera.bottom = -4.5;
keyLight.shadow.camera.near = 0.5;
keyLight.shadow.camera.far = 28;
keyLight.shadow.normalBias = 0.028;
keyLight.shadow.bias = -0.0003;
keyLight.shadow.intensity = 0.46;
scene.add(keyLight);

const rimLight = new THREE.DirectionalLight(0xffd282, 0.44);
rimLight.position.set(-4.2, 4.8, -3.5);
scene.add(rimLight);

const lightsController = {
  setMood(mood) {
    if (mood === 'streetBright') {
      scene.background.setHex(0x6ec3f5);
      scene.fog.color.setHex(0x88cdf7);
      scene.fog.density = 0.018;
      hemiLight.color.setHex(0xf6fbff);
      hemiLight.groundColor.setHex(0x5c6859);
      hemiLight.intensity = 0.74;
      keyLight.color.setHex(0xfff7e6);
      keyLight.intensity = 1.12;
      rimLight.color.setHex(0xffd282);
      rimLight.intensity = 0.44;
    } else if (mood === 'vintage1910') {
      scene.background.setHex(0xdcb984);
      scene.fog.color.setHex(0xd4ae76);
      scene.fog.density = 0.026;
      hemiLight.color.setHex(0xfff1d4);
      hemiLight.groundColor.setHex(0x6e5135);
      hemiLight.intensity = 0.78;
      keyLight.color.setHex(0xffe1ad);
      keyLight.intensity = 1.14;
      rimLight.color.setHex(0xffbe6b);
      rimLight.intensity = 0.50;
    } else if (mood === 'forestWarm') {
      scene.background.setHex(0x88d19e);
      scene.fog.color.setHex(0x9bd9ad);
      scene.fog.density = 0.028;
      hemiLight.color.setHex(0xf4fff0);
      hemiLight.groundColor.setHex(0x4a5e3c);
      hemiLight.intensity = 0.76;
      keyLight.color.setHex(0xfff6d6);
      keyLight.intensity = 1.12;
      rimLight.color.setHex(0xd8f59d);
      rimLight.intensity = 0.42;
    } else if (mood === 'factoryWarm') {
      scene.background.setHex(0x3b312d);
      scene.fog.color.setHex(0x4a3d38);
      scene.fog.density = 0.025;
      hemiLight.color.setHex(0xffeeda);
      hemiLight.groundColor.setHex(0x3e342f);
      hemiLight.intensity = 0.78;
      keyLight.color.setHex(0xffe8c2);
      keyLight.intensity = 1.14;
      rimLight.color.setHex(0xffb86c);
      rimLight.intensity = 0.48;
    } else if (mood === 'labBright') {
      scene.background.setHex(0xdbe4ee);
      scene.fog.color.setHex(0xdbe4ee);
      scene.fog.density = 0.015;
      hemiLight.color.setHex(0xffffff);
      hemiLight.groundColor.setHex(0x6b7c93);
      hemiLight.intensity = 0.78;
      keyLight.color.setHex(0xfffdf5);
      keyLight.intensity = 1.10;
      rimLight.color.setHex(0x93c5fd);
      rimLight.intensity = 0.36;
    } else if (mood === 'labDark') {
      scene.background.setHex(0x1e293b);
      scene.fog.color.setHex(0x1e293b);
      scene.fog.density = 0.022;
      hemiLight.color.setHex(0xdbeafe);
      hemiLight.groundColor.setHex(0x1e293b);
      hemiLight.intensity = 0.78;
      keyLight.color.setHex(0xfff8eb);
      keyLight.intensity = 1.12;
      rimLight.color.setHex(0x38bdf8);
      rimLight.intensity = 0.48;
    } else if (mood === 'showroomBright') {
      scene.background.setHex(0xeaf0f6);
      scene.fog.color.setHex(0xeaf0f6);
      scene.fog.density = 0.012;
      hemiLight.color.setHex(0xffffff);
      hemiLight.groundColor.setHex(0x8896a8);
      hemiLight.intensity = 0.78;
      keyLight.color.setHex(0xfffcf5);
      keyLight.intensity = 1.08;
      rimLight.color.setHex(0xbae6fd);
      rimLight.intensity = 0.34;
    } else if (mood === 'goldenHour') {
      scene.background.setHex(0xf2a666);
      scene.fog.color.setHex(0xf4b277);
      scene.fog.density = 0.022;
      hemiLight.color.setHex(0xffe8c2);
      hemiLight.groundColor.setHex(0x6e472d);
      hemiLight.intensity = 0.80;
      keyLight.color.setHex(0xffd48a);
      keyLight.intensity = 1.15;
      rimLight.color.setHex(0xff9f45);
      rimLight.intensity = 0.56;
    }
  },
};

// =========================================================================
// MOUNT ALL 6 HIGH-DETAIL 3D DIORAMA ACTS
// =========================================================================
const acts = [
  { start: 0.00,  end: 19.40, mod: createBanAct1Scene() },
  { start: 19.40, end: 36.68, mod: createBanAct2Scene() },
  { start: 36.68, end: 51.60, mod: createBanAct3Scene() },
  { start: 51.60, end: 65.22, mod: createBanAct4Scene() },
  { start: 65.22, end: 77.56, mod: createBanAct5Scene() },
  { start: 77.56, end: 88.70, mod: createBanAct6Scene() },
];
acts.forEach((a) => {
  a.mod.group.visible = false;
  scene.add(a.mod.group);
});

// Inter-act horizontal whip-pan centers
const ACT_WHIPS = [19.40, 36.68, 51.60, 65.22, 77.56];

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

  // Apply crisp directional horizontal whip-pan blur across Act boundaries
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

  updateBanSubtitleDOM(subtitleEl, t);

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

window.__BAN_READY = true;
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
