import * as THREE from 'three';
import {
  createToonMaterial,
  createFlatMaterial,
  createLightHaloSprite,
} from '../toonMaterials.js';
import { createSeabedRockTexture } from './bloopTextures.js';
import { createMiniSubmarineCompound, createComicQuestionMark } from './bloopProps.js';

/**
 * BABAK 3 (33.88s - 47.82s) — Palung Laut Gelap: Pola Organik & Siluet Kraken Misterius
 * - 3-Layer Depth: foreground abyssal boulders & rising bubbles -> midground yellow research mini-sub
 *   with spotlight cone + sped-up organic wave gauge + 3D "?" -> background jagged trench canyon walls
 *   where 4 colossal 3D curved kraken tentacles sway and a pair of glowing amber eyes blink & vanish!
 */
export function createBloopAct3Scene() {
  const group = new THREE.Group();
  group.name = 'act3_dark_trench_monster';

  const trenchRockMat = createToonMaterial(0xffffff, {
    map: createSeabedRockTexture('#1c2d40', '#0c1622', 2, 2),
    roughness: 0.90,
    outlineThickness: 0.0028,
  });
  const deepRockMat = createToonMaterial(0x111e2e, { roughness: 0.92, outlineThickness: 0.0026 });

  // 1. DEEP ABYSSAL TRENCH FLOOR & STEEP CANYON WALLS
  const floor = new THREE.Mesh(new THREE.BoxGeometry(10.0, 0.40, 10.0), trenchRockMat);
  floor.position.set(0, -0.20, -1.0);
  floor.receiveShadow = true;
  group.add(floor);

  // Steep jagged rock walls framing LEFT & RIGHT edges of the dark canyon
  const wallBoulders = [
    // Left canyon cliff stack
    [-2.05, 0.55, -0.6, 0.85, 1.35, 1.0],
    [-2.15, 1.85, -1.1, 0.95, 1.55, 1.1],
    [-1.95, 3.20, -1.5, 0.88, 1.45, 1.0],
    // Right canyon cliff stack
    [2.05, 0.65, -0.5, 0.90, 1.45, 1.0],
    [2.12, 2.05, -1.0, 0.92, 1.60, 1.1],
    [1.92, 3.35, -1.4, 0.85, 1.35, 1.0],
    // Distant dark trench ridge behind which the Kraken lurks!
    [-0.75, 0.65, -2.55, 1.15, 1.25, 0.9],
    [0.85, 0.72, -2.65, 1.25, 1.35, 0.9],
    [0.05, 0.45, -2.85, 1.10, 0.95, 0.8],
  ];
  wallBoulders.forEach(([x, y, z, sx, sy, sz], i) => {
    const m = new THREE.Mesh(new THREE.DodecahedronGeometry(0.75, 0), i >= 6 ? deepRockMat : trenchRockMat);
    m.scale.set(sx, sy, sz);
    m.position.set(x, y, z);
    m.rotation.set(i * 0.4, i * 0.9, i * 0.25);
    m.castShadow = true;
    m.receiveShadow = true;
    group.add(m);
  });

  // Foreground framing seabed rocks & glowing deep-sea sea-anemone tufts (Layer 1 Depth, y = 78%-96%)
  [
    [-1.18, 0.26, 2.15, 0.46],
    [1.12, 0.24, 2.25, 0.42],
    [0.12, 0.16, 2.55, 0.30],
  ].forEach(([fx, fy, fz, r], i) => {
    const rMesh = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), trenchRockMat);
    rMesh.scale.set(1.3, 0.65, 0.95);
    rMesh.position.set(fx, fy, fz);
    rMesh.rotation.y = i * 1.1;
    group.add(rMesh);
  });

  // 2. HERO YELLOW MINI RESEARCH SUBMARINE (Midground-left, shining beam into abyss!)
  const sub = createMiniSubmarineCompound();
  sub.group.scale.setScalar(1.06);
  sub.group.position.set(-0.62, 1.66, 0.72);
  sub.group.rotation.y = 0.26; // Angled slightly into the dark trench
  group.add(sub.group);

  // Real SpotLight mounted on sub shining forward-right into trench
  const subSpot = new THREE.SpotLight(0xcfefff, 26.0, 9.5, Math.PI * 0.24, 0.55, 1.6);
  subSpot.position.set(-0.22, 1.92, 0.72);
  subSpot.target.position.set(1.45, 2.15, -1.65);
  group.add(subSpot);
  group.add(subSpot.target);

  // 3. SPED-UP "ORGANIC WAVE" HOLOGAUGE RING ABOVE SUB (34.3s - 39.6s)
  const waveArcGroup = new THREE.Group();
  waveArcGroup.position.set(-0.52, 2.52, 0.68);
  const waveBars = [];
  const barMat = createFlatMaterial(0x38f2ff, { transparent: true, opacity: 0.88 });
  for (let i = 0; i < 11; i++) {
    const bar = new THREE.Mesh(new THREE.CapsuleGeometry(0.022, 0.14, 4, 8), barMat);
    bar.position.set((i - 5) * 0.085, 0, 0);
    waveArcGroup.add(bar);
    waveBars.push(bar);
  }
  group.add(waveArcGroup);

  // 4. 3D COMIC QUESTION MARK "?" POPPING NEAR SUB (39.7s - 47.4s)
  const qMark = createComicQuestionMark(0xffe055);
  qMark.scale.setScalar(0.95);
  qMark.position.set(-0.62, 2.48, 0.78);
  qMark.visible = false;
  group.add(qMark);

  // 5. MYSTERIOUS GIANT KRAKEN SILHOUETTE IN BACKGROUND TRENCH FOG!
  //    4 colossal curved segmented 3D tentacles + domed mantle silhouette + pair of glowing amber eyes that blink once!
  const krakenGroup = new THREE.Group();
  krakenGroup.position.set(0.32, 2.05, -2.05);
  group.add(krakenGroup);

  const krakenMat = createToonMaterial(0x16314a, {
    roughness: 0.82,
    outlineThickness: 0.0032,
    outlineColor: [0.03, 0.07, 0.12],
  });
  const suckerMat = createToonMaterial(0x285678, { roughness: 0.78, outline: false });

  // Huge shadowed kraken mantle dome rising behind canyon ridge
  const mantle = new THREE.Mesh(new THREE.SphereGeometry(0.92, 22, 18), krakenMat);
  mantle.scale.set(1.05, 1.38, 0.82);
  mantle.position.set(0.08, 0.78, -0.35);
  krakenGroup.add(mantle);

  // 4 colossal curving multi-segment 3D tentacles swaying slowly in the abyssal fog!
  const tentacles = [];
  const tentConfigs = [
    { x: -0.86, y: 0.12, z: 0.24, dir: -1, lean: 0.56, len: 2.05 },
    { x: -0.44, y: -0.05, z: 0.34, dir: -1, lean: 0.30, len: 1.85 },
    { x: 0.58, y: 0.02, z: 0.32, dir: 1, lean: -0.34, len: 1.92 },
    { x: 0.94, y: 0.16, z: 0.18, dir: 1, lean: -0.58, len: 2.12 },
  ];

  tentConfigs.forEach((tc, tIdx) => {
    const tRoot = new THREE.Group();
    tRoot.position.set(tc.x, tc.y, tc.z);
    const segs = [];
    let parent = tRoot;
    const segCount = 6;
    for (let s = 0; s < segCount; s++) {
      const segPivot = new THREE.Group();
      const segH = tc.len / segCount;
      const rBot = 0.155 * (1.0 - s * 0.13);
      const rTop = 0.155 * (1.0 - (s + 1) * 0.13);
      const segMesh = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, segH + 0.04, 12), krakenMat);
      segMesh.position.y = segH * 0.5;
      segPivot.add(segMesh);

      if (s >= 1 && s <= 4) {
        const sucker = new THREE.Mesh(new THREE.SphereGeometry(rTop * 0.42, 8, 6), suckerMat);
        sucker.position.set(-tc.dir * rTop * 0.85, segH * 0.5, 0.06);
        segPivot.add(sucker);
      }

      if (s > 0) segPivot.position.y = segH;
      parent.add(segPivot);
      segs.push(segPivot);
      parent = segPivot;
    }
    krakenGroup.add(tRoot);
    tentacles.push({ root: tRoot, segs, tc, idx: tIdx });
  });

  // PAIR OF FAINT GLOWING AMBER EYES (open slowly at 42.2s, blink once at 45.2s, vanish 46.6-47.4s!)
  const eyesGroup = new THREE.Group();
  eyesGroup.position.set(0.08, 0.72, 0.42);
  krakenGroup.add(eyesGroup);

  const eyeGlowMat = createFlatMaterial(0xffc13b, { transparent: true, opacity: 0.0 });
  const eyePupilMat = createFlatMaterial(0x1a0c02, { transparent: true, opacity: 0.0 });
  const eyeMeshes = [];
  const eyeHalos = [];

  [-0.28, 0.28].forEach((ex, i) => {
    const ePivot = new THREE.Group();
    ePivot.position.set(ex, 0, 0);
    // Slightly menacing slanted oval eye silhouette
    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.115, 16, 12), eyeGlowMat);
    sclera.scale.set(1.25, 0.68, 0.45);
    sclera.rotation.z = i === 0 ? -0.22 : 0.22;
    ePivot.add(sclera);

    const slit = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.11, 0.06), eyePupilMat);
    slit.position.z = 0.04;
    ePivot.add(slit);

    const halo = createLightHaloSprite(0xffae24, 0.72, 0.0);
    halo.position.z = 0.08;
    ePivot.add(halo);
    eyeHalos.push(halo);

    eyesGroup.add(ePivot);
    eyeMeshes.push(ePivot);
  });

  // Deep-sea marine snow & rising sub bubbles
  const snowParticles = [];
  const snowMat = createFlatMaterial(0x9bdcff, { transparent: true, opacity: 0.36, depthWrite: false });
  for (let i = 0; i < 28; i++) {
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.018 + (i % 3) * 0.008, 6, 6), snowMat);
    p.userData = {
      x: -1.8 + ((i * 0.73) % 3.6),
      y: 0.4 + ((i * 0.59) % 3.4),
      z: -1.2 + ((i * 0.41) % 3.2),
      spd: 0.14 + (i % 4) * 0.06,
    };
    group.add(p);
    snowParticles.push(p);
  }

  // -------------------------------------------------------------------------
  // 6. DETERMINISTIC ANIMATION UPDATE (33.88s - 47.82s)
  // -------------------------------------------------------------------------
  function update(t, camera, lights, whipBlurNode) {
    const lt = Math.max(0, t - 33.88);
    lights.setMood('deepSeaVent');
    lights.keyLight.color.setHex(0x66b8e8);
    lights.keyLight.intensity = 0.85;
    lights.rimLight.color.setHex(0x38bdf8);
    lights.rimLight.intensity = 0.92;
    lights.practicalLight.color.setHex(0xffc966);
    lights.practicalLight.intensity = 7.5;
    lights.practicalLight.position.set(-0.55, 1.85, 0.95);

    // Subtle submarine hovering & spotlight sweep
    sub.update(t);
    sub.group.position.y = 1.66 + Math.sin(t * 1.9) * 0.065;
    sub.group.rotation.z = Math.sin(t * 1.3) * 0.04;
    subSpot.target.position.set(
      1.35 + Math.sin(t * 0.9) * 0.35,
      2.22 + Math.cos(t * 1.1) * 0.25,
      -1.85
    );

    // Organic sped-up waveform gauge active during 34.3 - 39.5s ("saat diputar lebih cepat...")
    const showWave = t >= 34.15 && t < 39.65;
    waveArcGroup.visible = showWave;
    if (showWave) {
      waveBars.forEach((b, idx) => {
        const amp = 0.45 + 1.15 * Math.abs(Math.sin(t * 11.5 - idx * 0.65));
        b.scale.y = amp;
      });
    }

    // 3D Comic "?" pops in at 39.75s ("Publik langsung heboh. Jangan-jangan...")
    const showQ = t >= 39.70;
    qMark.visible = showQ;
    if (showQ) {
      const qPop = THREE.MathUtils.clamp((t - 39.70) / 0.28, 0, 1);
      qMark.scale.setScalar(0.95 * (0.4 + 0.6 * qPop));
      qMark.position.y = 2.48 + Math.sin(t * 4.0) * 0.06;
      qMark.rotation.y = Math.sin(t * 2.2) * 0.25;
    }

    // Giant Kraken emerges gradually from abyssal fog (40.5s - 47.4s)
    let reveal = 0;
    if (t >= 40.4 && t < 46.2) {
      reveal = THREE.MathUtils.clamp((t - 40.4) / 2.2, 0, 1);
    } else if (t >= 46.2) {
      reveal = THREE.MathUtils.clamp(1.0 - (t - 46.2) / 1.15, 0, 1);
    }

    krakenGroup.position.y = THREE.MathUtils.lerp(1.15, 2.08, reveal);
    krakenGroup.position.z = THREE.MathUtils.lerp(-3.2, -1.95, reveal);

    // Slow ominous tentacle undulation
    tentacles.forEach(({ segs, tc, idx }) => {
      segs.forEach((seg, s) => {
        const wave = Math.sin(t * 1.7 + idx * 1.4 - s * 0.52) * 0.18;
        seg.rotation.z = tc.lean * 0.28 + wave;
        seg.rotation.x = Math.cos(t * 1.3 + s * 0.45) * 0.08;
      });
    });

    // Glowing amber eyes fade in at 41.8s, BLINK ONCE cleanly at 45.2s, fade out 46.4-47.4s!
    let eyeAlpha = 0;
    if (t >= 41.8 && t < 46.4) {
      eyeAlpha = THREE.MathUtils.clamp((t - 41.8) / 1.1, 0, 1);
    } else if (t >= 46.4) {
      eyeAlpha = THREE.MathUtils.clamp(1.0 - (t - 46.4) / 0.9, 0, 1);
    }
    // Single eerie blink centered at t = 45.25s (duration 0.36s)
    let blinkScaleY = 1.0;
    const blinkDist = Math.abs(t - 45.25);
    if (blinkDist < 0.18) {
      blinkScaleY = Math.max(0.06, blinkDist / 0.18);
    }

    eyeGlowMat.opacity = eyeAlpha * 0.92;
    eyePupilMat.opacity = eyeAlpha * 0.95;
    eyeMeshes.forEach((e) => {
      e.scale.y = blinkScaleY;
    });
    eyeHalos.forEach((h) => {
      h.material.opacity = eyeAlpha * blinkScaleY * 0.58;
    });

    // Marine snow upward drift
    snowParticles.forEach((p) => {
      const y = ((p.userData.y + lt * p.userData.spd) % 3.6) + 0.3;
      p.position.set(p.userData.x + Math.sin(t + p.userData.y) * 0.04, y, p.userData.z);
    });

    // Camera: Tense 3/4 Low-Angle Slow Push-In + Whip-Pan In/Out
    const pushP = THREE.MathUtils.clamp(lt / 13.6, 0, 1);
    const ease = pushP * pushP * (3 - 2 * pushP);
    let camX = THREE.MathUtils.lerp(-0.92, -0.58, ease);
    let camY = THREE.MathUtils.lerp(1.42, 1.56, ease);
    let camZ = THREE.MathUtils.lerp(5.55, 4.92, ease);
    let lookX = THREE.MathUtils.lerp(0.04, 0.14, ease);
    let lookY = THREE.MathUtils.lerp(1.88, 2.02, ease);
    let lookZ = -0.35;

    if (lt < 0.24) {
      const wp = 1.0 - lt / 0.24;
      camX -= wp * wp * 2.6;
      lookX -= wp * wp * 4.8;
      if (whipBlurNode) whipBlurNode.setAttribute('stdDeviation', `${(wp * 32).toFixed(1)} 0`);
    }
    if (t >= 47.52) {
      const wp = THREE.MathUtils.clamp((t - 47.52) / 0.30, 0, 1);
      camX += wp * wp * 2.8;
      lookX += wp * wp * 5.2;
      if (whipBlurNode) whipBlurNode.setAttribute('stdDeviation', `${(Math.sin(wp * Math.PI) * 34).toFixed(1)} 0`);
    }

    camera.position.set(camX, camY, camZ);
    camera.lookAt(lookX, lookY, lookZ);
  }

  return { group, update };
}
