import * as THREE from 'three';
import { createToonMaterial, createFlatMaterial } from '../toonMaterials.js';
import { createCharacterRig } from '../characterRig.js';
import {
  createSkyBadgeTexture,
  createNoOceanStampTexture,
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
 * BABAK 1 (0.00s - 15.80s) — "Pembuka: Langit Biru, Matahari Putih, & Mitos Laut"
 *
 * Shot 1A (0.00 - 4.55s, Frame 0 Thumbnail): Low-angle hero shot on a lush green toon hill
 *   with stylized tree, puffy white clouds, and Protagonist (happy ^_^) gazing upward at the
 *   expansive bright blue sky. Smooth slow upward tilt-up!
 * Shot 1B (4.55 - 9.55s): Camera blasts UP through fluffy clouds into dark starry toon space!
 *   Pure-white glowing 3D Sun + "CAHAYA PUTIH" badge above, curved miniature Earth arc below!
 * Shot 1C (9.55 - 15.80s): Miniature 3D sandy beach & stylized blue ocean with curved upward
 *   reflection arrows. Protagonist curious (+ 3D '?') -> skeptical as giant red stamp
 *   "X / BUKAN PANTULAN LAUT!" SLAMS down at 12.18s! Ends with crisp fast whip-pan (15.42 - 15.80s).
 */
export function createSkyAct1Scene() {
  const group = new THREE.Group();
  group.name = 'sky_act1_myth';

  // =========================================================================
  // 1. SHOT 1A: LUSH GREEN HILL DIORAMA + PROTAGONIST + FLUFFY CLOUDS
  // =========================================================================
  const hillGroup = new THREE.Group();
  group.add(hillGroup);

  // Rolling lush green toon hill dome (center top flush at y = 0.00 so Protagonist stands cleanly!)
  const grassMainMat = createToonMaterial(0x68ab49, { outlineThickness: 0.0030 });
  const grassBackMat = createToonMaterial(0x55943c, { outlineThickness: 0.0024 });

  const mainHill = new THREE.Mesh(new THREE.SphereGeometry(4.2, 32, 22), grassMainMat);
  mainHill.scale.set(1.25, 0.34, 1.0);
  mainHill.position.set(0, -1.428, 0.0); // Top apex cleanly at y = 0.00!
  mainHill.receiveShadow = true;
  hillGroup.add(mainHill);

  // Soft distant rolling hills
  [
    { x: -2.2, y: -0.95, z: -3.4, sx: 2.5, sy: 1.0, sz: 1.2 },
    { x: 2.3, y: -1.05, z: -3.8, sx: 2.8, sy: 1.1, sz: 1.3 },
  ].forEach((h) => {
    const hm = new THREE.Mesh(new THREE.SphereGeometry(1.0, 20, 14), grassBackMat);
    hm.position.set(h.x, h.y, h.z);
    hm.scale.set(h.sx, h.sy, h.sz);
    hillGroup.add(hm);
  });

  // Cute stylized rounded toon tree on left side of hill
  const treeGroup = new THREE.Group();
  treeGroup.position.set(-1.18, -0.10, -0.95);
  const trunkMat = createToonMaterial(0x7d5336, { outlineThickness: 0.0028 });
  const foliageMat = createToonMaterial(0x478a3e, { outlineThickness: 0.0030 });
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.15, 1.05, 12), trunkMat);
  trunk.position.y = 0.52;
  trunk.castShadow = true;
  treeGroup.add(trunk);
  [
    [0, 1.22, 0, 0.52],
    [-0.34, 1.02, 0.08, 0.36],
    [0.34, 1.05, -0.05, 0.38],
    [0.02, 1.54, 0, 0.34],
  ].forEach(([cx, cy, cz, r]) => {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), foliageMat);
    puff.position.set(cx, cy, cz);
    puff.castShadow = true;
    treeGroup.add(puff);
  });
  hillGroup.add(treeGroup);

  // Small colorful cartoon wildflowers dotting the green hill
  const flowerColors = [0xffe055, 0xffffff, 0xff8fab];
  [
    [-0.55, -0.02, 0.65],
    [0.72, -0.04, 0.52],
    [0.98, -0.08, -0.25],
    [-0.85, -0.05, 0.25],
    [0.38, -0.03, 0.88],
  ].forEach(([fx, fy, fz], i) => {
    const fl = new THREE.Mesh(
      new THREE.SphereGeometry(0.055, 10, 8),
      createToonMaterial(flowerColors[i % flowerColors.length], { outlineThickness: 0.0018 })
    );
    fl.position.set(fx, fy + 0.04, fz);
    hillGroup.add(fl);
  });

  // Puffy White Cartoon Clouds floating across the bright blue sky (clear of "TheGreat"!)
  const cloudMat = createToonMaterial(0xffffff, { outlineThickness: 0.0022 });
  const skyClouds = [];
  [
    { x: 0.92, y: 2.75, z: -2.8, s: 0.88 },
    { x: -0.25, y: 3.15, z: -3.4, s: 0.76 },
    { x: -1.15, y: 2.35, z: -3.2, s: 0.72 },
    { x: 1.35, y: 1.98, z: -3.5, s: 0.68 },
  ].forEach((c, idx) => {
    const cg = new THREE.Group();
    cg.position.set(c.x, c.y, c.z);
    cg.scale.setScalar(c.s);
    [
      [0, 0, 0, 0.36],
      [-0.32, -0.06, 0, 0.26],
      [0.34, -0.05, 0, 0.28],
      [0.06, 0.14, 0, 0.24],
    ].forEach(([px, py, pz, r]) => {
      const p = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 12), cloudMat);
      p.position.set(px, py, pz);
      cg.add(p);
    });
    hillGroup.add(cg);
    skyClouds.push({ mesh: cg, bx: c.x, speed: 0.06 + idx * 0.02 });
  });

  // Protagonist standing proudly on the hill apex looking UP at the vast blue sky!
  const protag1a = createCharacterRig({
    archetype: 'protagonist',
    shirtColor: 0x26989f,
    pantsColor: 0x2c3b4d,
    hairColor: 0x4b3121,
  });
  protag1a.root.position.set(0.28, 0.0, 0.20);
  protag1a.root.rotation.y = -0.20;
  hillGroup.add(protag1a.root);

  // =========================================================================
  // 2. SHOT 1B: CLOUD BREAKTHROUGH -> DARK STARRY SPACE + PURE WHITE SUN + EARTH ARC
  // =========================================================================
  const spaceGroup = new THREE.Group();
  spaceGroup.visible = false;
  group.add(spaceGroup);

  // Cloud ring that whooshes past camera during the 4.55 - 5.30s cloud breakthrough!
  const breakthroughClouds = new THREE.Group();
  spaceGroup.add(breakthroughClouds);
  const btCloudMat = createToonMaterial(0xf8fbff, { outlineThickness: 0.0020, transparent: true, opacity: 0.96 });
  [
    [-1.05, 0.0, 2.2, 0.72],
    [1.08, 0.2, 2.1, 0.78],
    [-0.45, -0.4, 1.9, 0.65],
    [0.52, -0.3, 1.8, 0.68],
    [0.0, 0.65, 2.0, 0.74],
  ].forEach(([x, y, z, r]) => {
    const cm = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 12), btCloudMat);
    cm.position.set(x, y, z);
    cm.scale.set(1.3, 0.8, 0.9);
    breakthroughClouds.add(cm);
  });

  // Twinkling 4-point toon stars scattered across deep dark space!
  const starTex = createStarSparkleTexture('#FFFBE0', '#0A0E1C');
  const spaceStars = [];
  const starPositions = [
    [-1.45, 2.65, -2.5, 0.18],
    [-0.95, 1.95, -2.6, 0.14],
    [1.35, 2.75, -2.5, 0.20],
    [1.22, 1.65, -2.7, 0.16],
    [-1.32, 0.95, -2.6, 0.17],
    [0.82, 0.85, -2.5, 0.14],
    [-0.35, 2.95, -2.7, 0.16],
    [0.45, 2.55, -2.6, 0.13],
    [-1.10, 0.35, -2.5, 0.15],
    [1.42, 0.45, -2.6, 0.16],
    [-1.25, 1.48, -2.5, 0.15],
    [1.38, 2.15, -2.6, 0.15],
    [-0.75, 0.65, -2.6, 0.13],
    [0.95, 1.25, -2.5, 0.14],
  ];
  starPositions.forEach(([sx, sy, sz, ss], i) => {
    const sm = createBadgePlane(starTex, ss, ss);
    sm.position.set(sx, sy, sz);
    spaceGroup.add(sm);
    spaceStars.push({ mesh: sm, phase: i * 1.4 });
  });

  // Pure-White Radiant 3D Sun (sleek scale well clear of "TheGreat" watermark & CAHAYA PUTIH!)
  const sunGroup = new THREE.Group();
  sunGroup.position.set(0.0, 2.08, -0.45);
  sunGroup.scale.setScalar(0.80);
  spaceGroup.add(sunGroup);

  const sunCore = new THREE.Mesh(
    new THREE.SphereGeometry(0.56, 28, 22),
    createFlatMaterial(0xffffff)
  );
  sunGroup.add(sunCore);

  // Soft concentric translucent white glow halos
  const sunHalo1 = new THREE.Mesh(
    new THREE.SphereGeometry(0.72, 24, 18),
    createFlatMaterial(0xeef8ff, { transparent: true, opacity: 0.34, depthWrite: false })
  );
  sunGroup.add(sunHalo1);

  const sunHalo2 = new THREE.Mesh(
    new THREE.SphereGeometry(0.92, 24, 18),
    createFlatMaterial(0xdbeeff, { transparent: true, opacity: 0.16, depthWrite: false })
  );
  sunGroup.add(sunHalo2);

  // Rotating stylized 3D toon Sun Ray Spikes!
  const sunRaysGroup = new THREE.Group();
  sunGroup.add(sunRaysGroup);
  const rayMat = createFlatMaterial(0xffffff);
  for (let i = 0; i < 12; i++) {
    const ang = (i / 12) * Math.PI * 2;
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.28, 8), rayMat);
    cone.position.set(Math.cos(ang) * 0.72, Math.sin(ang) * 0.72, 0);
    cone.rotation.z = ang - Math.PI / 2;
    sunRaysGroup.add(cone);
  }

  // Crisp "CAHAYA PUTIH" Badge cleanly below the White Sun!
  const whiteLightBadge = createBadgePlane(
    createSkyBadgeTexture('CAHAYA PUTIH', {
      bg: '#FFFFFF',
      fg: '#0F172A',
      border: '#38BDF8',
      fontSize: 58,
    }),
    1.28,
    0.36
  );
  whiteLightBadge.position.set(0.0, 1.18, 0.15);
  whiteLightBadge.scale.setScalar(0.001);
  spaceGroup.add(whiteLightBadge);

  // Curved Miniature 3D Earth Horizon Arc at bottom of frame!
  const earthGroup = new THREE.Group();
  earthGroup.position.set(0.0, -2.55, -0.65);
  spaceGroup.add(earthGroup);

  const earthOcean = new THREE.Mesh(
    new THREE.SphereGeometry(2.85, 36, 26),
    createToonMaterial(0x2884d8, { outlineThickness: 0.0028 })
  );
  earthGroup.add(earthOcean);

  // Cute green stylized continent patches hugging Earth's curvature!
  const landMat = createToonMaterial(0x55a84c, { outline: false });
  [
    [0.0, 2.75, 0.65, 0.62, 0.16, 0.44],
    [-0.95, 2.55, 0.62, 0.55, 0.16, 0.42],
    [0.98, 2.52, 0.58, 0.48, 0.16, 0.40],
  ].forEach(([lx, ly, lz, sx, sy, sz]) => {
    const patch = new THREE.Mesh(new THREE.SphereGeometry(1.0, 16, 12), landMat);
    patch.position.set(lx, ly, lz);
    patch.scale.set(sx, sy, sz);
    earthGroup.add(patch);
  });

  // Thin luminous pale-blue atmosphere rim shell around Earth
  const atmoRim = new THREE.Mesh(
    new THREE.SphereGeometry(2.98, 32, 22),
    createFlatMaterial(0x7dd3fc, { transparent: true, opacity: 0.25, depthWrite: false })
  );
  earthGroup.add(atmoRim);

  // =========================================================================
  // 3. SHOT 1C: MINIATURE BEACH DIORAMA + OCEAN REFLECTION ARROWS + RED STAMP!
  // =========================================================================
  const beachGroup = new THREE.Group();
  beachGroup.visible = false;
  group.add(beachGroup);

  // Warm sandy shore on left (top strictly at y = 0.00!)
  const sandMat = createToonMaterial(0xebd29a, { outlineThickness: 0.0028 });
  const sandShore = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.40, 3.6), sandMat);
  sandShore.position.set(-1.62, -0.20, 0.0);
  sandShore.receiveShadow = true;
  beachGroup.add(sandShore);

  // Rounded beach shoreline lip
  const shoreLip = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 3.6, 16), sandMat);
  shoreLip.rotation.x = Math.PI / 2;
  shoreLip.position.set(-0.04, -0.18, 0.0);
  beachGroup.add(shoreLip);

  // Vibrant Stylized Blue Cartoon Ocean on right side with animated wave bars!
  const oceanMat = createToonMaterial(0x1f82db, { outlineThickness: 0.0026 });
  const oceanBase = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.34, 3.8), oceanMat);
  oceanBase.position.set(1.75, -0.23, 0.0);
  oceanBase.receiveShadow = true;
  beachGroup.add(oceanBase);

  const waveCrests = [];
  const foamMat = createToonMaterial(0x7cc7ff, { outlineThickness: 0.0020 });
  for (let i = 0; i < 4; i++) {
    const w = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.65, 6, 12), foamMat);
    w.rotation.x = Math.PI / 2;
    w.position.set(0.32 + i * 0.42, -0.05, -0.3 + (i % 2) * 0.6);
    beachGroup.add(w);
    waveCrests.push({ mesh: w, bx: 0.32 + i * 0.42, phase: i * 1.4 });
  }

  // Cute miniature beach palm tree on far-left shore
  const palm = new THREE.Group();
  palm.position.set(-1.35, 0.0, -0.95);
  const pTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.11, 1.35, 10), trunkMat);
  pTrunk.position.y = 0.66;
  pTrunk.rotation.z = -0.14;
  palm.add(pTrunk);
  for (let i = 0; i < 5; i++) {
    const ang = (i / 5) * Math.PI * 2;
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.34, 10, 8), foliageMat);
    leaf.scale.set(1.6, 0.26, 0.55);
    leaf.position.set(0.10 + Math.cos(ang) * 0.38, 1.32, Math.sin(ang) * 0.38);
    leaf.rotation.y = -ang;
    leaf.rotation.z = -0.35;
    palm.add(leaf);
  }
  beachGroup.add(palm);

  // Protagonist standing on sandy shore (left side) looking at ocean reflection myth!
  const protag1c = createCharacterRig({
    archetype: 'protagonist',
    shirtColor: 0x26989f,
    pantsColor: 0x2c3b4d,
    hairColor: 0x4b3121,
  });
  protag1c.root.position.set(-0.56, 0.0, 0.25);
  protag1c.root.rotation.y = 0.45;
  beachGroup.add(protag1c.root);

  // Bold 3D Golden "?" above Protagonist during curious beat (9.55 - 12.15s)
  const qGroup = new THREE.Group();
  qGroup.position.set(-0.56, 2.24, 0.25);
  beachGroup.add(qGroup);
  const qMat = createToonMaterial(0xffe055, { outlineThickness: 0.0032 });
  const qTop = new THREE.Mesh(new THREE.TorusGeometry(0.135, 0.048, 12, 22, Math.PI * 1.48), qMat);
  qTop.position.set(0, 0.16, 0);
  qTop.rotation.z = -0.25;
  const qStem = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.09, 6, 12), qMat);
  qStem.position.set(0, 0.0, 0);
  const qDot = new THREE.Mesh(new THREE.SphereGeometry(0.054, 12, 10), qMat);
  qDot.position.set(0, -0.15, 0);
  qGroup.add(qTop, qStem, qDot);

  // 3 Bright Cyan Curved Upward "Reflection Arrows" rising from ocean toward sky!
  const arrowsGroup = new THREE.Group();
  arrowsGroup.position.set(0.45, 0.15, 0.05);
  beachGroup.add(arrowsGroup);

  const arrowMat = createToonMaterial(0x38bdf8, { outlineThickness: 0.0026 });
  [-0.28, 0.02, 0.32].forEach((ax, i) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(ax, 0.0, 0),
      new THREE.Vector3(ax - 0.08, 0.65, 0.05),
      new THREE.Vector3(ax + 0.04, 1.32, 0),
    ]);
    const shaft = new THREE.Mesh(new THREE.TubeGeometry(curve, 20, 0.055, 10, false), arrowMat);
    arrowsGroup.add(shaft);

    const head = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.24, 12), arrowMat);
    head.position.set(ax + 0.04, 1.44, 0);
    head.rotation.z = -0.10;
    arrowsGroup.add(head);
    void i;
  });

  // Giant Red "X / BUKAN PANTULAN LAUT!" Stamp Overlay that SLAMS down at 12.18s (clean margins left & right!)
  const noOceanStamp = createBadgePlane(createNoOceanStampTexture(), 1.24, 0.82);
  noOceanStamp.position.set(0.32, 1.40, 0.32);
  noOceanStamp.rotation.z = -0.07;
  noOceanStamp.scale.setScalar(0.001);
  beachGroup.add(noOceanStamp);

  // =========================================================================
  // DETERMINISTIC UPDATE (t in [0.00, 15.80])
  // =========================================================================
  function update(t, camera, lights, setWhipBlur) {
    // -----------------------------------------------------------------------
    // SHOT 1A (0.00 - 4.55s): Low-Angle Green Hill + Vast Blue Sky + Happy Protagonist!
    // -----------------------------------------------------------------------
    if (t < 4.55) {
      hillGroup.visible = true;
      spaceGroup.visible = false;
      beachGroup.visible = false;
      lights.setMood('brightSky', 1.0);
      setWhipBlur(0);

      // Single sealed camera move: low-angle gentle tilt-up showcasing expansive bright blue sky!
      const p = easeInOutCubic(t / 4.55);
      camera.position.set(
        THREE.MathUtils.lerp(0.0, 0.06, p),
        THREE.MathUtils.lerp(1.06, 1.18, p),
        THREE.MathUtils.lerp(4.45, 4.18, p)
      );
      camera.lookAt(0.0, THREE.MathUtils.lerp(1.22, 1.72, p), 0.0);

      // Protagonist smiling ^_^ gazing happily upward at the blue sky!
      protag1a.setExpression('happy');
      protag1a.updatePose(t, {
        headRotX: -0.34,
        headRotY: -0.12 + Math.sin(t * 1.4) * 0.06,
        rightArmX: -0.35,
        rightArmZ: -0.36,
        rightElbowX: -0.40,
        leftArmX: -0.35,
        leftArmZ: 0.36,
        leftElbowX: -0.40,
      });

      // Gentle drifting puffy clouds
      skyClouds.forEach((c) => {
        c.mesh.position.x = c.bx + t * c.speed;
      });
      return;
    }

    // -----------------------------------------------------------------------
    // SHOT 1B (4.55 - 9.55s): Blast Through Clouds -> Dark Starry Space + Pure White Sun!
    // -----------------------------------------------------------------------
    if (t < 9.55) {
      hillGroup.visible = false;
      spaceGroup.visible = true;
      beachGroup.visible = false;

      const lt = t - 4.55;
      // Smooth 0.72s breakthrough from bright sky -> deep pitch-dark starry space!
      const spaceBlend = easeInOutCubic(Math.min(1, lt / 0.72));
      lights.setMood('outerSpace', spaceBlend);
      setWhipBlur(0);

      // Clouds whoosh rapidly downward past the lens during the first 0.75s!
      if (lt < 0.85) {
        breakthroughClouds.visible = true;
        const cp = lt / 0.85;
        breakthroughClouds.position.y = THREE.MathUtils.lerp(0.4, -3.8, easeInOutCubic(cp));
        breakthroughClouds.scale.setScalar(1.0 + cp * 0.65);
        btCloudMat.opacity = Math.max(0, 1.0 - cp * 1.25);
      } else {
        breakthroughClouds.visible = false;
      }

      // Single sealed camera move: cosmic pull-back revealing White Sun + Dark Space + Earth Arc!
      const camP = easeInOutCubic(lt / 5.0);
      camera.position.set(0.0, THREE.MathUtils.lerp(1.38, 1.26, camP), THREE.MathUtils.lerp(4.40, 4.95, camP));
      camera.lookAt(0.0, 1.18, 0.0);

      // Radiant White 3D Sun spinning rays gently
      sunRaysGroup.rotation.z = lt * 0.42;
      const pulse = 1.0 + Math.sin(t * 4.5) * 0.03;
      sunHalo1.scale.setScalar(pulse);
      sunHalo2.scale.setScalar(1.0 + Math.sin(t * 4.5 + 1.0) * 0.045);

      // Crisp "CAHAYA PUTIH" badge pops right at 5.15s ("cahaya matahari warnanya putih")
      if (t >= 5.15) {
        const bp = easeOutBack(Math.min(1, (t - 5.15) / 0.40));
        whiteLightBadge.scale.setScalar(Math.max(0.001, bp));
      } else {
        whiteLightBadge.scale.setScalar(0.001);
      }

      // Slowly rotating Earth arc below
      earthGroup.rotation.y = lt * 0.09;

      // Twinkling cartoon stars in deep dark space
      spaceStars.forEach((st) => {
        const tw = (0.55 + 0.45 * Math.sin(t * 4.8 + st.phase)) * spaceBlend;
        st.mesh.scale.setScalar(Math.max(0.001, tw));
      });
      return;
    }

    // -----------------------------------------------------------------------
    // SHOT 1C (9.55 - 15.80s): Mini Beach + Ocean Reflection Arrows + SLAM! "BUKAN PANTULAN LAUT!"
    // -----------------------------------------------------------------------
    hillGroup.visible = false;
    spaceGroup.visible = false;
    beachGroup.visible = true;
    lights.setMood('brightSky', 1.0);

    const lt = t - 9.55;
    // Fast horizontal whip-pan exit (15.42s -> 15.80s)!
    let whipX = 0;
    if (t >= 15.42) {
      const wp = easeInOutCubic((t - 15.42) / 0.38);
      whipX = wp * 5.8;
      setWhipBlur(Math.sin(wp * Math.PI) * 38);
    } else {
      setWhipBlur(0);
    }

    const pushP = easeInOutCubic(Math.min(1, lt / 5.8));
    camera.position.set(whipX, 1.32, THREE.MathUtils.lerp(5.22, 4.92, pushP));
    camera.lookAt(whipX * 0.72, 1.04, 0.08);

    // Gentle cartoon ocean wave bobbing
    waveCrests.forEach((w) => {
      w.mesh.position.y = -0.05 + Math.sin(t * 3.8 + w.phase) * 0.032;
      w.mesh.position.x = w.bx + Math.cos(t * 2.5 + w.phase) * 0.04;
    });

    // Reflection arrows rise smoothly upward from sea
    arrowsGroup.position.y = 0.16 + Math.sin(t * 4.2) * 0.05;

    if (t < 12.16) {
      // Curious Protagonist + bobbing 3D "?" (clean outward arm silhouette!)
      protag1c.setExpression('curious');
      protag1c.updatePose(t, {
        headRotY: 0.25,
        headRotX: -0.05,
        rightArmX: -0.35,
        rightArmZ: -0.32,
        rightElbowX: -0.45,
        leftArmX: -0.68,
        leftArmZ: 0.28,
        leftElbowX: -0.78,
      });

      const qp = easeOutBack(Math.min(1, lt / 0.38));
      qGroup.scale.setScalar(Math.max(0.001, qp));
      qGroup.position.y = 2.24 + Math.sin(t * 5.0) * 0.04;
      qGroup.rotation.y = Math.sin(t * 2.8) * 0.22;
      noOceanStamp.scale.setScalar(0.001);
      arrowsGroup.position.x = 0.45;
    } else {
      // "Dan bukan, ini sama sekali bukan pantulan warna laut!" -> Skeptical Protagonist + RED STAMP SLAM!
      protag1c.setExpression('skeptical');
      protag1c.updatePose(t, {
        headRotY: 0.18,
        headRotX: 0.04,
        rightArmX: -0.65,
        rightArmZ: 0.45, // Dismissive hand wave!
        rightElbowX: -0.65,
        leftArmX: -0.52,
        leftArmZ: -0.25,
        leftElbowX: -0.75,
      });
      qGroup.scale.setScalar(0.001);

      const sp = Math.min(1, (t - 12.16) / 0.24);
      const slamScale = THREE.MathUtils.lerp(2.1, 1.0, easeOutBack(sp));
      noOceanStamp.scale.setScalar(Math.max(0.001, slamScale));
      const shake = sp < 0.65 ? Math.sin(sp * 32) * (1 - sp) * 0.06 : 0;
      arrowsGroup.position.x = 0.45 + shake;
    }
  }

  return { group, update };
}
