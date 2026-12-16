import * as THREE from 'three';
import { createToonMaterial, createFlatMaterial } from '../toonMaterials.js';
import { createStoneSpeckleTexture } from './cabaiTextures.js';
import { createCabaiRawit } from './cabaiProps.js';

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
 * Adorable Compound 3D Toon Squirrel/Mouse Mammal (panics & flees after biting red chili!).
 */
function createToonMammal() {
  const g = new THREE.Group();
  const furMat = createToonMaterial(0xa47551, { outlineThickness: 0.0028 });
  const headMat = createToonMaterial(0xa47551, { outlineThickness: 0.0028 });
  const bellyMat = createToonMaterial(0xe7d2b8, { outline: false });
  const noseMat = createToonMaterial(0x1f1916, { outline: false });

  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.22, 8, 16), furMat);
  body.rotation.z = Math.PI / 2;
  body.position.set(0, 0.20, 0);
  body.castShadow = true;
  g.add(body);

  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), bellyMat);
  belly.position.set(0, 0.16, 0.06);
  g.add(belly);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.155, 16, 14), headMat);
  head.position.set(0.22, 0.30, 0);
  head.castShadow = true;
  g.add(head);

  // Cute round ears
  [-0.08, 0.08].forEach((ez) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.058, 10, 8), furMat);
    ear.position.set(0.18, 0.43, ez);
    g.add(ear);
  });

  // Button nose + eyes
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 8), noseMat);
  nose.position.set(0.37, 0.29, 0);
  g.add(nose);

  [-0.065, 0.065].forEach((ez) => {
    const eyeW = new THREE.Mesh(new THREE.SphereGeometry(0.038, 10, 8), createFlatMaterial(0xffffff));
    eyeW.position.set(0.32, 0.34, ez);
    g.add(eyeW);
    const pup = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 8), createFlatMaterial(0x141418));
    pup.position.set(0.35, 0.34, ez);
    g.add(pup);
  });

  // Fluffy curved squirrel tail!
  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.22, 0.22, 0),
    new THREE.Vector3(-0.38, 0.42, 0),
    new THREE.Vector3(-0.28, 0.62, 0),
  ]);
  const tail = new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 16, 0.075, 10, false), furMat);
  g.add(tail);

  // 4 little feet
  [[-0.12, 0.09], [-0.12, -0.09], [0.12, 0.09], [0.12, -0.09]].forEach(([fx, fz]) => {
    const foot = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 8), furMat);
    foot.scale.set(1.2, 0.6, 1.0);
    foot.position.set(fx, 0.03, fz);
    g.add(foot);
  });

  // Ear steam puff when chili hits!
  const steamPuff = new THREE.Mesh(
    new THREE.SphereGeometry(0.09, 10, 8),
    createToonMaterial(0xffffff, { outlineThickness: 0.0020 })
  );
  steamPuff.position.set(0.18, 0.54, 0.14);
  steamPuff.visible = false;
  g.add(steamPuff);

  const _baseFur = new THREE.Color(0xa47551);
  const _redHot = new THREE.Color(0xf23d3d);
  function setPanic(p) {
    headMat.color.copy(_baseFur).lerp(_redHot, Math.max(0, Math.min(1, p)));
    steamPuff.visible = p > 0.3;
    steamPuff.scale.setScalar(0.7 + p * 0.6);
  }

  return { group: g, setPanic };
}

/**
 * Adorable Compound 3D Toon Tropical Songbird (immune to capsaicin, happily eats chili & drops seeds!).
 */
function createToonSongbird() {
  const g = new THREE.Group();
  const blueMat = createToonMaterial(0x38bdf8, { outlineThickness: 0.0026 });
  const yellowMat = createToonMaterial(0xfacc15, { outlineThickness: 0.0022 });
  const beakMat = createToonMaterial(0xf97316, { outlineThickness: 0.0022 });

  // Plump blue-yellow songbird body
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.18, 18, 14), blueMat);
  body.scale.set(1.2, 0.95, 0.95);
  body.castShadow = true;
  g.add(body);

  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 12), yellowMat);
  chest.position.set(0.07, -0.05, 0);
  g.add(chest);

  // Pointed orange beak
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.052, 0.14, 10), beakMat);
  beak.rotation.z = -Math.PI / 2;
  beak.position.set(0.24, 0.02, 0);
  g.add(beak);

  // Cute happy ^_^ curved eyes on left & right sides!
  [-0.125, 0.125].forEach((ez) => {
    const eye = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.008, 6, 12, Math.PI), createFlatMaterial(0x141418));
    eye.position.set(0.11, 0.06, ez);
    eye.rotation.y = ez > 0 ? 0.35 : Math.PI - 0.35;
    g.add(eye);
  });

  // Layered flapping wings!
  const wingL = new THREE.Group();
  wingL.position.set(0, 0.04, 0.14);
  const wMeshL = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), createToonMaterial(0x0284c7, { outlineThickness: 0.0022 }));
  wMeshL.scale.set(1.2, 0.32, 1.3);
  wMeshL.position.set(-0.04, 0, 0.08);
  wingL.add(wMeshL);
  g.add(wingL);

  const wingR = new THREE.Group();
  wingR.position.set(0, 0.04, -0.14);
  const wMeshR = wMeshL.clone();
  wMeshR.position.set(-0.04, 0, -0.08);
  wingR.add(wMeshR);
  g.add(wingR);

  // Fanned tail feathers
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.035, 0.16), createToonMaterial(0x0284c7, { outlineThickness: 0.0020 }));
  tail.position.set(-0.24, 0.03, 0);
  tail.rotation.z = 0.25;
  g.add(tail);

  function setFlap(amp, t) {
    const f = Math.sin(t * 22.0) * amp;
    wingL.rotation.x = f;
    wingR.rotation.x = -f;
  }

  return { group: g, setFlap };
}

/**
 * BABAK 6 (66.50s - 76.28s) — HIGH-DETAIL 3D TROPICAL CHILI GARDEN DIORAMA (3/4 ANGLE):
 * Bamboo fence foreground + textured soil + branched chili plant with 8 hanging red cabai rawit
 * + layered rolling hills & trees -> Mammal bites & panics fleeing vs Immune Songbird eats chili
 * & spreads seeds sprouting fresh green seedlings!
 */
export function createCabaiAct6Scene() {
  const group = new THREE.Group();
  group.name = 'cabai_act6_chili_garden';

  // =========================================================================
  // 1. 3-LAYER TROPICAL INDONESIAN CHILI GARDEN (SOIL + HILLS + BAMBOO FENCE!)
  // =========================================================================
  const soilTex = createStoneSpeckleTexture('#6B4A34');
  soilTex.wrapS = THREE.RepeatWrapping;
  soilTex.wrapT = THREE.RepeatWrapping;
  soilTex.repeat.set(3, 3);
  const soilMat = createToonMaterial(0xffffff, { map: soilTex, outline: false });

  const ground = new THREE.Mesh(new THREE.CylinderGeometry(8.5, 8.8, 0.4, 36), soilMat);
  ground.position.set(0, -0.2, 0);
  ground.receiveShadow = true;
  group.add(ground);

  // Lush foreground green grass tufts + pebbles + miniature bamboo fence along lower border!
  const grassMat = createToonMaterial(0x55a844, { outlineThickness: 0.0022 });
  const bambooMat = createToonMaterial(0xc4a45a, { outlineThickness: 0.0024 });

  // Bamboo fence stakes framing bottom foreground
  for (let i = -3; i <= 3; i++) {
    const stake = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.046, 0.54, 10), bambooMat);
    stake.position.set(i * 0.42, 0.25, 1.38);
    stake.castShadow = true;
    group.add(stake);
  }
  const railTop = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 2.8, 10), bambooMat);
  railTop.rotation.z = Math.PI / 2;
  railTop.position.set(0, 0.38, 1.34);
  group.add(railTop);

  // Rolling layered green hills & multi-part background trees at multiple Z-depths!
  const hillMat1 = createToonMaterial(0x6ab04c, { outlineThickness: 0.0024 });
  const hillMat2 = createToonMaterial(0x4e943c, { outlineThickness: 0.0024 });
  [
    { x: -2.2, y: -0.3, z: -3.8, sx: 2.8, sy: 1.4, sz: 1.5, m: hillMat1 },
    { x: 2.4, y: -0.2, z: -4.2, sx: 3.1, sy: 1.6, sz: 1.5, m: hillMat2 },
  ].forEach((h) => {
    const hm = new THREE.Mesh(new THREE.SphereGeometry(1.0, 20, 14), h.m);
    hm.position.set(h.x, h.y, h.z);
    hm.scale.set(h.sx, h.sy, h.sz);
    group.add(hm);
  });

  // Puffy 3D Clouds high in bright sky
  const cloudMat = createToonMaterial(0xffffff, { outlineThickness: 0.0020 });
  [[-0.35, 3.05, -4.0, 0.85], [1.25, 2.75, -4.2, 0.72]].forEach(([cx, cy, cz, cs]) => {
    const cg = new THREE.Group();
    cg.position.set(cx, cy, cz);
    cg.scale.setScalar(cs);
    [[0, 0, 0, 0.34], [-0.30, -0.05, 0, 0.24], [0.30, -0.04, 0, 0.26]].forEach(([px, py, pz, r]) => {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), cloudMat);
      puff.position.set(px, py, pz);
      cg.add(puff);
    });
    group.add(cg);
  });

  // =========================================================================
  // 2. HERO COMPOUND 3D CHILI PLANT (20+ SUB-PARTS + 8 HANGING RED CHILIS!)
  // =========================================================================
  const bushGroup = new THREE.Group();
  bushGroup.position.set(-0.12, 0.0, -0.10);
  group.add(bushGroup);

  const stemMat = createToonMaterial(0x5b7a38, { outlineThickness: 0.0026 });
  const leafMat = createToonMaterial(0x3f8f3a, { outlineThickness: 0.0028 });

  // Main woody branched stems
  const mainStem = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.095, 0.92, 10), stemMat);
  mainStem.position.y = 0.46;
  mainStem.castShadow = true;
  bushGroup.add(mainStem);

  [[-0.24, 0.82, 0.06, 0.55], [0.26, 0.88, -0.05, -0.52], [0.04, 1.02, 0.16, 0.25]].forEach(([bx, by, bz, rz]) => {
    const br = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.052, 0.62, 8), stemMat);
    br.position.set(bx, by, bz);
    br.rotation.z = rz;
    bushGroup.add(br);
  });

  // 7 Overlapping Lush Foliage Clusters!
  [
    [0, 1.32, 0, 0.42],
    [-0.36, 1.08, 0.12, 0.34],
    [0.38, 1.12, 0.08, 0.35],
    [-0.18, 1.48, -0.10, 0.32],
    [0.24, 1.44, -0.08, 0.30],
    [0.02, 1.06, 0.28, 0.28],
    [-0.34, 0.82, -0.12, 0.26],
  ].forEach(([lx, ly, lz, r]) => {
    const lf = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 12), leafMat);
    lf.scale.set(1.15, 0.86, 1.05);
    lf.position.set(lx, ly, lz);
    lf.castShadow = true;
    bushGroup.add(lf);
  });

  // 8 Gleaming Curved Red Cabai Rawit Hanging From Branches!
  [
    [-0.42, 0.96, 0.34], [0.36, 1.04, 0.32], [0.02, 1.24, 0.42],
    [-0.22, 1.38, 0.34], [0.46, 1.28, 0.16], [-0.48, 1.22, 0.05],
    [0.18, 0.96, 0.38], [-0.14, 0.78, 0.34],
  ].forEach(([cx, cy, cz], idx) => {
    const ch = createCabaiRawit(0.95, idx % 2 === 0 ? 0xe11d24 : 0xef4444);
    ch.position.set(cx, cy, cz);
    ch.rotation.y = idx * 0.9;
    bushGroup.add(ch);
  });

  // =========================================================================
  // 3. ACTORS: PANICKING MAMMAL (66.5-70.1s) vs IMMUNE SONGBIRD + SPROUTING SEEDS (70.1-76.28s)
  // =========================================================================
  const mammal = createToonMammal();
  mammal.group.position.set(-0.78, 0.0, 0.32);
  group.add(mammal.group);

  const bird = createToonSongbird();
  bird.group.position.set(0.42, 1.48, 0.38);
  bird.group.visible = false;
  group.add(bird.group);

  // 4 Falling Chili Seeds -> POP! Sprouting Fresh Green 3D Chili Seedlings in Soil!
  const seedMat = createToonMaterial(0xfef08a, { outlineThickness: 0.0018 });
  const sprouts = [];
  const sproutXs = [-0.55, 0.25, 0.78, 1.18];
  sproutXs.forEach((sx, idx) => {
    const seed = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), seedMat);
    seed.visible = false;
    group.add(seed);

    const spGroup = new THREE.Group();
    spGroup.position.set(sx, 0.0, 0.65 + (idx % 2) * 0.22);
    const spStem = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.024, 0.24, 8), stemMat);
    spStem.position.y = 0.12;
    spGroup.add(spStem);
    [-1, 1].forEach((side) => {
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), grassMat);
      leaf.scale.set(1.4, 0.45, 0.8);
      leaf.position.set(side * 0.08, 0.24, 0);
      leaf.rotation.z = side * 0.45;
      spGroup.add(leaf);
    });
    spGroup.scale.setScalar(0.001);
    group.add(spGroup);
    sprouts.push({ seed, spGroup, sx, sz: 0.65 + (idx % 2) * 0.22, dropTime: 72.80 + idx * 0.55 });
  });

  // =========================================================================
  // DETERMINISTIC UPDATE (t in [66.50, 76.28])
  // =========================================================================
  function update(t, camera, lights, setWhipBlur) {
    lights.setMood('gardenBright', 1.0);

    const lt = t - 66.50;
    let whipX = 0;
    if (lt < 0.28) {
      const p = lt / 0.28;
      whipX = (1 - easeInOutCubic(p)) * -3.5;
      setWhipBlur(Math.sin(p * Math.PI) * 26);
    } else if (t >= 75.90) {
      const wp = easeInOutCubic((t - 75.90) / 0.38);
      whipX = wp * 5.8;
      setWhipBlur(Math.sin(wp * Math.PI) * 38);
    } else {
      setWhipBlur(0);
    }

    // 3/4 tropical garden camera smoothly tracking from chili plant -> sprouting seedlings!
    const camP = easeInOutCubic(lt / 9.4);
    camera.position.set(
      THREE.MathUtils.lerp(1.05, 1.38, camP) + whipX,
      THREE.MathUtils.lerp(1.48, 1.62, camP),
      THREE.MathUtils.lerp(3.65, 3.85, camP)
    );
    camera.lookAt(THREE.MathUtils.lerp(-0.18, 0.22, camP) + whipX * 0.72, 0.96, 0.15);

    // Subtle wind sway on lush chili bush
    bushGroup.rotation.z = Math.sin(t * 2.2) * 0.02;

    // PHASE 1 (66.50 - 70.20s): Mammal nibbles low chili -> turns bright red -> leaps fleeing left!
    if (t < 70.35) {
      mammal.group.visible = true;
      if (t < 68.10) {
        // Approaching & nibbling chili
        const p = Math.min(1, lt / 1.4);
        mammal.group.position.set(THREE.MathUtils.lerp(-1.12, -0.58, p), 0.0, 0.36);
        mammal.group.rotation.y = 0.12;
        mammal.setPanic(0);
      } else if (t < 68.90) {
        // BITE SHOCK! Turns fiery red + steam + hops up!
        const sp = (t - 68.10) / 0.80;
        mammal.group.position.set(-0.58, Math.sin(sp * Math.PI) * 0.34, 0.36);
        mammal.setPanic(Math.min(1, sp * 1.8));
      } else {
        // Flees wildly off-screen left!
        const fp = (t - 68.90) / 1.45;
        mammal.group.position.set(-0.58 - fp * 2.8, Math.abs(Math.sin(fp * 14.0)) * 0.28, 0.36);
        mammal.group.rotation.y = Math.PI;
        mammal.setPanic(1.0);
      }
    } else {
      mammal.group.visible = false;
    }

    // PHASE 2 (70.10 - 76.28s): Immune Songbird perches happily eating chili, then flies dropping seeds!
    if (t >= 70.10) {
      bird.group.visible = true;
      if (t < 72.55) {
        // Perched happily pecking red chili on right branch!
        const bt = t - 70.10;
        const flyIn = Math.min(1, bt / 0.65);
        bird.group.position.set(
          THREE.MathUtils.lerp(1.95, 0.32, easeInOutCubic(flyIn)),
          THREE.MathUtils.lerp(2.25, 1.38, easeInOutCubic(flyIn)),
          0.42
        );
        bird.group.rotation.y = Math.PI; // Facing left toward chili!
        bird.group.rotation.z = flyIn >= 1 ? Math.sin(t * 10.0) * 0.18 : 0;
        bird.setFlap(flyIn < 1 ? 0.9 : 0.15, t);
      } else {
        // Flaps cheerfully left-to-right across garden dropping chili seeds!
        const ft = (t - 72.55) / 3.55;
        bird.group.position.set(
          THREE.MathUtils.lerp(-0.65, 1.65, ft),
          1.78 + Math.sin(ft * Math.PI * 3.0) * 0.14,
          0.62
        );
        bird.group.rotation.y = 0.0;
        bird.group.rotation.z = 0.05;
        bird.setFlap(0.95, t);
      }
    } else {
      bird.group.visible = false;
    }

    // Falling Seeds -> POP! Sprouting Green Chili Seedlings!
    sprouts.forEach((sp) => {
      const dt = t - sp.dropTime;
      if (dt < 0) {
        sp.seed.visible = false;
        sp.spGroup.scale.setScalar(0.001);
      } else if (dt < 0.55) {
        const p = dt / 0.55;
        sp.seed.visible = true;
        sp.seed.position.set(sp.sx, 1.65 * (1 - p * p), sp.sz);
        sp.spGroup.scale.setScalar(0.001);
      } else {
        sp.seed.visible = false;
        const growP = easeOutBack(Math.min(1, (dt - 0.55) / 0.45));
        sp.spGroup.scale.setScalar(Math.max(0.001, growP * 1.15));
      }
    });
  }

  return { group, update };
}
