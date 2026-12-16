import * as THREE from 'three';
import { createToonMaterial, createFlatMaterial } from '../toonMaterials.js';
import {
  createSkyBadgeTexture,
  createStarSparkleTexture,
  createBadgePlane,
} from './skyDecals.js';

function easeOutBack(x) {
  const t = Math.max(0, Math.min(1, x));
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

function easeInOutCubic(x) {
  const t = Math.max(0, Math.min(1, x));
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/**
 * Helper: builds an animated 3D sine-wave tube whose points update smoothly each frame
 * without allocating new geometries every frame (updates vertex positions in-place cleanly!).
 */
function createAnimatedWaveRibbon(colorHex, segments = 72, radius = 0.045) {
  // Use a thin ribbon mesh strip (2 * (segments + 1) vertices) for zero-allocation deterministic updates!
  const vertCount = (segments + 1) * 2;
  const positions = new Float32Array(vertCount * 3);
  const indices = [];
  for (let i = 0; i < segments; i++) {
    const a = i * 2;
    const b = a + 1;
    const c = a + 2;
    const d = a + 3;
    indices.push(a, b, c, b, d, c);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setIndex(indices);

  // Dark outline ribbon slightly thicker behind for crisp @MimpibasahWNI cartoon stroke!
  const outPositions = new Float32Array(vertCount * 3);
  const outGeo = new THREE.BufferGeometry();
  outGeo.setAttribute('position', new THREE.BufferAttribute(outPositions, 3));
  outGeo.setIndex(indices);

  const group = new THREE.Group();
  const outMesh = new THREE.Mesh(outGeo, createFlatMaterial(0x11151f, { side: THREE.DoubleSide }));
  outMesh.position.z = -0.008;
  const fillMesh = new THREE.Mesh(geo, createFlatMaterial(colorHex, { side: THREE.DoubleSide }));
  group.add(outMesh, fillMesh);

  function updateWave({ width = 2.2, amp = 0.24, freq = 2.0, phase = 0, progress = 1.0 }) {
    const pos = geo.attributes.position;
    const oPos = outGeo.attributes.position;
    const halfW = radius;
    const outHalfW = radius + 0.022;
    const xStart = -width * 0.5;
    const drawLen = Math.max(0.01, width * Math.max(0, Math.min(1, progress)));

    for (let i = 0; i <= segments; i++) {
      const u = i / segments;
      const x = xStart + u * drawLen;
      const ang = (x / width) * Math.PI * 2 * freq - phase;
      const y = Math.sin(ang) * amp;
      // Tangent normal for uniform ribbon thickness
      const dydx = Math.cos(ang) * amp * ((Math.PI * 2 * freq) / width);
      const len = Math.hypot(1, dydx);
      const nx = -dydx / len;
      const ny = 1 / len;

      const idx = i * 2;
      pos.setXYZ(idx, x + nx * halfW, y + ny * halfW, 0);
      pos.setXYZ(idx + 1, x - nx * halfW, y - ny * halfW, 0);
      oPos.setXYZ(idx, x + nx * outHalfW, y + ny * outHalfW, 0);
      oPos.setXYZ(idx + 1, x - nx * outHalfW, y - ny * outHalfW, 0);
    }
    pos.needsUpdate = true;
    oPos.needsUpdate = true;
    geo.computeBoundingSphere();
    outGeo.computeBoundingSphere();
  }

  return { group, updateWave };
}

/**
 * BABAK 2 (15.80s - 31.60s) — "Rahasia Pelangi & Panjang Gelombang Cahaya"
 *
 * Shot 2A (15.80 - 25.92s): Optical Lab Diorama! Pure-white 3D light beam ("CAHAYA PUTIH")
 *   strikes a crisp translucent 3D triangular glass prism in center, dispersing SHIMMER! into
 *   6 vivid 3D rainbow ribbons (red -> violet). Smooth slow push-in!
 * Shot 2B (25.92 - 31.60s): Vertical 9:16 Top/Bottom Wave Comparison!
 *   Top: wide, relaxed Red Sine Wave ("GELOMBANG PANJANG").
 *   Bottom: tight, lively fast Blue Sine Wave ("GELOMBANG PENDEK").
 *   Ends in fast horizontal whip-pan (31.22 - 31.60s).
 */
export function createSkyAct2Scene() {
  const group = new THREE.Group();
  group.name = 'sky_act2_prism_waves';

  // =========================================================================
  // 1. SHOT 2A: OPTICAL LAB + 3D GLASS PRISM + 6 RAINBOW RIBBONS
  // =========================================================================
  const prismGroup = new THREE.Group();
  group.add(prismGroup);

  // Subtle dark studio optical pedestal
  const tableMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(3.4, 3.6, 0.25, 32),
    createToonMaterial(0x1b2840, { outline: false })
  );
  tableMesh.position.set(0, -0.125, 0);
  prismGroup.add(tableMesh);

  // Sleek Glass Triangular Prism centered in frame!
  const prismPivot = new THREE.Group();
  prismPivot.position.set(-0.08, 1.38, 0.0);
  prismGroup.add(prismPivot);

  const prismGeo = new THREE.CylinderGeometry(0.68, 0.68, 0.72, 3);
  prismGeo.rotateX(Math.PI / 2); // Triangle faces straight toward camera!
  prismGeo.rotateZ(Math.PI);     // Classic upright △ optical prism!
  const prismGlassMat = createFlatMaterial(0xcbefff, {
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
  });
  const prismMesh = new THREE.Mesh(prismGeo, prismGlassMat);
  prismPivot.add(prismMesh);

  // Crisp glowing cyan-white prism wireframe edges!
  const prismEdges = new THREE.LineSegments(
    new THREE.EdgesGeometry(prismGeo),
    new THREE.LineBasicMaterial({ color: 0xe0f7ff })
  );
  prismPivot.add(prismEdges);

  // Inner bright core triangle refraction glow
  const innerRefract = new THREE.Mesh(
    new THREE.CylinderGeometry(0.54, 0.54, 0.14, 3),
    createFlatMaterial(0xffffff, { transparent: true, opacity: 0.24, depthWrite: false })
  );
  innerRefract.rotation.x = Math.PI / 2;
  innerRefract.rotation.z = Math.PI;
  prismPivot.add(innerRefract);

  // Incoming Pure-White 3D Light Beam (left -> prism left face)
  const inBeamPivot = new THREE.Group();
  inBeamPivot.position.set(-1.95, 1.54, 0.0);
  inBeamPivot.rotation.z = -0.12;
  prismGroup.add(inBeamPivot);

  const inBeam = new THREE.Mesh(
    new THREE.BoxGeometry(1.70, 0.14, 0.12),
    createFlatMaterial(0xffffff)
  );
  inBeam.position.set(0.85, 0, 0); // Pivot at left start so scale.x grows cleanly left->right!
  inBeamPivot.add(inBeam);

  const inBeamGlow = new THREE.Mesh(
    new THREE.BoxGeometry(1.70, 0.28, 0.10),
    createFlatMaterial(0xdbeeff, { transparent: true, opacity: 0.35, depthWrite: false })
  );
  inBeamGlow.position.set(0.85, 0, -0.02);
  inBeamPivot.add(inBeamGlow);

  // "CAHAYA PUTIH" badge positioned cleanly top-left-center (well below "TheGreat"!)
  const whiteBadge = createBadgePlane(
    createSkyBadgeTexture('CAHAYA PUTIH', {
      bg: '#FFFFFF',
      fg: '#0F172A',
      border: '#38BDF8',
      fontSize: 54,
    }),
    1.16,
    0.33
  );
  whiteBadge.position.set(-0.32, 2.38, 0.15);
  whiteBadge.scale.setScalar(0.001);
  prismGroup.add(whiteBadge);

  // 6 Vivid 3D Rainbow Dispersion Beams fanning out the right side of the prism!
  const rainbowColors = [
    0xef4444, // Red (top, least refracted)
    0xf97316, // Orange
    0xfacc15, // Yellow
    0x22c55e, // Green
    0x3b82f6, // Blue
    0xa855f7, // Violet (bottom, most refracted)
  ];
  const rainbowBeams = [];
  rainbowColors.forEach((col, i) => {
    const rbPivot = new THREE.Group();
    const yStart = 1.46 - i * 0.042;
    rbPivot.position.set(0.22, yStart, 0.02);
    const angle = 0.06 - i * 0.088; // Fans cleanly across right side!
    rbPivot.rotation.z = angle;

    const bar = new THREE.Mesh(
      new THREE.BoxGeometry(1.85, 0.085, 0.08),
      createFlatMaterial(col)
    );
    bar.position.set(0.925, 0, 0); // Pivot at prism exit face!
    rbPivot.add(bar);
    prismGroup.add(rbPivot);
    rainbowBeams.push({ pivot: rbPivot, delay: i * 0.08 });
  });

  // Shimmer sparkle stars dancing around the prism dispersion point!
  const starTex = createStarSparkleTexture('#FFF59D', '#0F172A');
  const prismSparkles = [];
  [
    [0.25, 1.72, 0.25],
    [0.52, 1.24, 0.25],
    [-0.18, 1.88, 0.22],
    [0.78, 1.48, 0.20],
  ].forEach(([sx, sy, sz], i) => {
    const sp = createBadgePlane(starTex, 0.20, 0.20);
    sp.position.set(sx, sy, sz);
    prismGroup.add(sp);
    prismSparkles.push({ mesh: sp, phase: i * 1.6 });
  });

  // =========================================================================
  // 2. SHOT 2B: VERTICAL 9:16 WAVE COMPARISON (TOP RED vs BOTTOM BLUE)
  // =========================================================================
  const waveCompGroup = new THREE.Group();
  waveCompGroup.visible = false;
  group.add(waveCompGroup);

  // Subtle top & bottom tinted backdrop panels positioned cleanly ABOVE y=70% subtitle safe zone!
  const topPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(4.4, 1.08),
    createFlatMaterial(0x2a1822)
  );
  topPanel.position.set(0, 2.20, -0.35);
  waveCompGroup.add(topPanel);

  const botPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(4.4, 1.08),
    createFlatMaterial(0x12223d)
  );
  botPanel.position.set(0, 1.06, -0.35);
  waveCompGroup.add(botPanel);

  const dividerBar = new THREE.Mesh(
    new THREE.BoxGeometry(3.8, 0.05, 0.06),
    createFlatMaterial(0xe2e8f0)
  );
  dividerBar.position.set(0, 1.63, -0.10);
  waveCompGroup.add(dividerBar);

  // Top: Wide, Slow, Relaxed 3D Red Wave ("GELOMBANG PANJANG")
  const redWave = createAnimatedWaveRibbon(0xef4444, 72, 0.052);
  redWave.group.position.set(0, 2.02, 0.05);
  waveCompGroup.add(redWave.group);

  const redBadge = createBadgePlane(
    createSkyBadgeTexture('GELOMBANG PANJANG', {
      bg: '#DC2626',
      fg: '#FFFFFF',
      border: '#14161C',
      fontSize: 48,
    }),
    1.34,
    0.34
  );
  redBadge.position.set(0.0, 2.48, 0.14);
  redBadge.scale.setScalar(0.001);
  waveCompGroup.add(redBadge);

  // Bottom: Tight, Fast, Lively 3D Blue Wave ("GELOMBANG PENDEK") — cleanly above subtitles!
  const blueWave = createAnimatedWaveRibbon(0x38bdf8, 96, 0.048);
  blueWave.group.position.set(0, 0.96, 0.05);
  waveCompGroup.add(blueWave.group);

  const blueBadge = createBadgePlane(
    createSkyBadgeTexture('GELOMBANG PENDEK', {
      bg: '#2563EB',
      fg: '#FFFFFF',
      border: '#14161C',
      fontSize: 48,
    }),
    1.34,
    0.34
  );
  blueBadge.position.set(0.0, 1.38, 0.14);
  blueBadge.scale.setScalar(0.001);
  waveCompGroup.add(blueBadge);

  // =========================================================================
  // DETERMINISTIC UPDATE (t in [15.80, 31.60])
  // =========================================================================
  function update(t, camera, lights, setWhipBlur) {
    // -----------------------------------------------------------------------
    // SHOT 2A (15.80 - 25.92s): Optical Lab Prism Dispersion!
    // -----------------------------------------------------------------------
    if (t < 25.92) {
      prismGroup.visible = true;
      waveCompGroup.visible = false;
      lights.setMood('opticalLab', 1.0);

      const lt = t - 15.80;
      const inP = Math.min(1, lt / 0.28);
      const whipInX = (1 - easeInOutCubic(inP)) * -3.5;
      setWhipBlur(inP < 1 ? Math.sin(inP * Math.PI) * 26 : 0);

      // Slow sealed cinematic push-in toward glowing prism!
      const pushP = easeInOutCubic(lt / 10.12);
      camera.position.set(whipInX, 1.42, THREE.MathUtils.lerp(4.95, 4.38, pushP));
      camera.lookAt(whipInX * 0.65, 1.38, 0.0);

      // Incoming white beam shoots cleanly into prism (15.9s -> 17.5s)
      const inBeamP = easeInOutCubic(Math.min(1, Math.max(0, (t - 15.95) / 1.35)));
      inBeamPivot.scale.set(Math.max(0.001, inBeamP), 1, 1);

      // "CAHAYA PUTIH" badge pops at 16.4s
      const wp = easeOutBack(Math.min(1, Math.max(0, (t - 16.40) / 0.38)));
      whiteBadge.scale.setScalar(Math.max(0.001, wp));

      // Gentle float on prism
      prismPivot.position.y = 1.38 + Math.sin(t * 2.2) * 0.03;

      // Rainbow beams fan out SHIMMER! right on "gabungan seluruh warna pelangi" (20.90s+)!
      rainbowBeams.forEach((rb) => {
        const bp = easeInOutCubic(Math.min(1, Math.max(0, (t - (20.90 + rb.delay)) / 0.72)));
        rb.pivot.scale.set(Math.max(0.001, bp), 1, 1);
      });

      // Twinkling sparkles once rainbow erupts!
      const spVis = Math.max(0, Math.min(1, (t - 21.0) / 0.4));
      prismSparkles.forEach((sp) => {
        const s = (0.55 + 0.45 * Math.sin(t * 6.0 + sp.phase)) * spVis;
        sp.mesh.scale.setScalar(Math.max(0.001, s));
        sp.mesh.rotation.z = t * 1.4 + sp.phase;
      });
      return;
    }

    // -----------------------------------------------------------------------
    // SHOT 2B (25.92 - 31.60s): Vertical Top/Bottom Wave Comparison (Red vs Blue)!
    // -----------------------------------------------------------------------
    prismGroup.visible = false;
    waveCompGroup.visible = true;
    lights.setMood('opticalLab', 1.0);

    const lt = t - 25.92;
    let whipX = 0;
    if (t >= 31.22) {
      const wp = easeInOutCubic((t - 31.22) / 0.38);
      whipX = wp * 5.8;
      setWhipBlur(Math.sin(wp * Math.PI) * 38);
    } else {
      setWhipBlur(0);
    }

    camera.position.set(whipX, 1.32, 4.92);
    camera.lookAt(whipX * 0.72, 1.32, 0.0);

    // Top Red Wave: Long, relaxed frequency (1.55 cycles, slow phase)
    const redProg = easeInOutCubic(Math.min(1, lt / 0.75));
    redWave.updateWave({
      width: 2.15,
      amp: 0.20,
      freq: 1.55,
      phase: lt * 3.0,
      progress: redProg,
    });
    const rbp = easeOutBack(Math.min(1, Math.max(0, (t - 26.20) / 0.36)));
    redBadge.scale.setScalar(Math.max(0.001, rbp));

    // Bottom Blue Wave: Tight, short, high-frequency (6.2 cycles, fast energetic phase)
    const blueStart = 28.55;
    const blueProg = easeInOutCubic(Math.min(1, Math.max(0, (t - blueStart) / 0.65)));
    blueWave.group.visible = blueProg > 0.01;
    blueWave.updateWave({
      width: 2.15,
      amp: 0.18,
      freq: 6.2,
      phase: lt * 9.5,
      progress: blueProg,
    });
    const bbp = easeOutBack(Math.min(1, Math.max(0, (t - 28.80) / 0.36)));
    blueBadge.scale.setScalar(Math.max(0.001, bbp));
  }

  return { group, update };
}
