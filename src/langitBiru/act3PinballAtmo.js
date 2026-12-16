import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { createToonMaterial, createFlatMaterial } from '../toonMaterials.js';
import { createCharacterRig } from '../characterRig.js';
import {
  createSkyBadgeTexture,
  createMoleculeLabelTexture,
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
 * BABAK 3 (31.60s - 55.10s) — "Mesin Pinball Cahaya di Atmosfer (Rayleigh Scattering)"
 *
 * Shot 3A (31.60 - 38.92s): Curved Earth atmosphere cutaway labeled "ATMOSFER", packed with
 *   glossy floating N₂ (pale blue) and O₂ (white-gray) gas molecule spheres!
 * Shot 3B (38.92 - 42.82s): Thick smooth Red Long Wave glides gracefully RIGHT PAST the tiny
 *   N₂ / O₂ molecules without colliding!
 * Shot 3C (42.82 - 50.55s, HERO PINBALL SIGHT GAG): Vertical 3D toon PINBALL BOARD with 7 glowing
 *   N₂ & O₂ bumpers! Blue short-wavelength photon balls ricochet wildly DING! DING! PING!
 *   lighting bumpers bright golden-cyan & scattering blue sparks in all directions!
 * Shot 3D (50.55 - 55.10s): Pull-out to lush green hill where scattered blue particles fill
 *   the sky dome vibrant bright blue; Protagonist gazes upward amazed (aha)!
 */
export function createSkyAct3Scene() {
  const group = new THREE.Group();
  group.name = 'sky_act3_pinball_atmo';

  const n2Tex = createMoleculeLabelTexture('N₂', '#93C5FD', '#0F172A');
  const o2Tex = createMoleculeLabelTexture('O₂', '#E2E8F0', '#0F172A');

  // =========================================================================
  // 1. SHOTS 3A & 3B: CURVED ATMOSPHERE CUTAWAY + N₂ / O₂ MOLECULES + RED WAVE
  // =========================================================================
  const atmoGroup = new THREE.Group();
  group.add(atmoGroup);

  // Curved Earth horizon arc at bottom of frame
  const earthArc = new THREE.Mesh(
    new THREE.SphereGeometry(3.2, 36, 24),
    createToonMaterial(0x2884d8, { outlineThickness: 0.0028 })
  );
  earthArc.position.set(0, -3.15, -0.55);
  atmoGroup.add(earthArc);

  const earthLand = new THREE.Mesh(
    new THREE.SphereGeometry(3.22, 24, 18),
    createToonMaterial(0x56a84c, { outline: false })
  );
  earthLand.scale.set(0.32, 0.14, 0.25);
  earthLand.position.set(-0.2, 0.02, -0.1);
  atmoGroup.add(earthLand);

  // Translucent curved pale-blue atmosphere dome layer
  const atmoShell = new THREE.Mesh(
    new THREE.SphereGeometry(3.95, 36, 24),
    createFlatMaterial(0x38bdf8, { transparent: true, opacity: 0.16, depthWrite: false })
  );
  atmoShell.position.set(0, -3.15, -0.55);
  atmoGroup.add(atmoShell);

  // Crisp "ATMOSFER" badge cleanly near top (below TheGreat!)
  const atmoBadge = createBadgePlane(
    createSkyBadgeTexture('ATMOSFER', {
      bg: '#E0F2FE',
      fg: '#0C4A6E',
      border: '#0284C7',
      fontSize: 56,
    }),
    1.16,
    0.34
  );
  atmoBadge.position.set(0.0, 2.42, 0.15);
  atmoBadge.scale.setScalar(0.001);
  atmoGroup.add(atmoBadge);

  // Floating Glossy N₂ & O₂ Gas Molecule Spheres!
  const atmoMolecules = [];
  const molSpecs = [
    [-0.78, 1.92, 0.0, true],
    [0.05, 1.78, 0.05, false],
    [0.80, 1.98, -0.04, true],
    [-0.45, 1.30, 0.06, false],
    [0.48, 1.24, 0.02, true],
    [-0.82, 0.72, -0.02, true],
    [0.02, 0.78, 0.04, true],
    [0.78, 0.70, 0.0, false],
  ];
  molSpecs.forEach(([mx, my, mz, isN2], idx) => {
    const mg = new THREE.Group();
    mg.position.set(mx, my, mz);
    const decal = createBadgePlane(isN2 ? n2Tex : o2Tex, 0.42, 0.42);
    mg.add(decal);
    atmoGroup.add(mg);
    atmoMolecules.push({ mesh: mg, bx: mx, by: my, phase: idx * 1.15 });
  });

  // Shot 3B: Smooth Long Red Wave Ribbon gliding right over/through the tiny molecules!
  const redPassSegments = 64;
  const redVerts = new Float32Array((redPassSegments + 1) * 2 * 3);
  const redIdx = [];
  for (let i = 0; i < redPassSegments; i++) {
    const a = i * 2;
    redIdx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
  }
  const redPassGeo = new THREE.BufferGeometry();
  redPassGeo.setAttribute('position', new THREE.BufferAttribute(redVerts, 3));
  redPassGeo.setIndex(redIdx);
  const redPassMesh = new THREE.Mesh(
    redPassGeo,
    createFlatMaterial(0xef4444, { side: THREE.DoubleSide })
  );
  redPassMesh.position.set(0, 1.32, 0.22);
  redPassMesh.visible = false;
  atmoGroup.add(redPassMesh);

  function updateRedPassWave(phase, prog) {
    const pos = redPassGeo.attributes.position;
    const w = 2.6;
    const x0 = -1.3;
    const lenDraw = w * Math.max(0.01, Math.min(1, prog));
    const hw = 0.065;
    for (let i = 0; i <= redPassSegments; i++) {
      const u = i / redPassSegments;
      const x = x0 + u * lenDraw;
      const ang = (x / w) * Math.PI * 2 * 1.35 - phase;
      const y = Math.sin(ang) * 0.42;
      const dydx = Math.cos(ang) * 0.42 * ((Math.PI * 2 * 1.35) / w);
      const l = Math.hypot(1, dydx);
      const nx = -dydx / l;
      const ny = 1 / l;
      pos.setXYZ(i * 2, x + nx * hw, y + ny * hw, 0);
      pos.setXYZ(i * 2 + 1, x - nx * hw, y - ny * hw, 0);
    }
    pos.needsUpdate = true;
    redPassGeo.computeBoundingSphere();
  }

  // =========================================================================
  // 2. SHOT 3C: HERO VERTICAL 3D TOON PINBALL MACHINE (N₂ / O₂ BUMPERS + BLUE PHOTONS!)
  // =========================================================================
  const pinballGroup = new THREE.Group();
  pinballGroup.visible = false;
  group.add(pinballGroup);

  // Pinball playfield table tilted gently toward camera!
  const boardPivot = new THREE.Group();
  boardPivot.position.set(0, 1.32, 0.0);
  boardPivot.rotation.x = -0.16;
  pinballGroup.add(boardPivot);

  // Dark arcade playfield surface + bright cyan neon side rails!
  const playfield = new THREE.Mesh(
    new RoundedBoxGeometry(2.12, 3.05, 0.14, 3, 0.04),
    createToonMaterial(0x132038, { outlineThickness: 0.0032 })
  );
  playfield.position.set(0, 0, -0.08);
  boardPivot.add(playfield);

  const railMat = createToonMaterial(0x38bdf8, { outlineThickness: 0.0026 });
  [-1.08, 1.08].forEach((rx) => {
    const rail = new THREE.Mesh(new RoundedBoxGeometry(0.11, 3.12, 0.24, 2, 0.03), railMat);
    rail.position.set(rx, 0, 0.02);
    boardPivot.add(rail);
  });
  const topRail = new THREE.Mesh(new RoundedBoxGeometry(2.26, 0.12, 0.24, 2, 0.03), railMat);
  topRail.position.set(0, 1.54, 0.02);
  boardPivot.add(topRail);

  // 7 Glowing 3D Toon Pinball Bumpers with crisp N₂ & O₂ Molecule Caps!
  const bumperCoords = [
    [-0.55, 0.92, true],
    [0.52, 0.88, false],
    [0.0, 0.36, true],
    [-0.62, -0.14, false],
    [0.60, -0.18, true],
    [-0.18, -0.72, true],
    [0.44, -0.82, false],
  ];
  const bumpers = [];
  bumperCoords.forEach(([bx, by, isN2]) => {
    const bg = new THREE.Group();
    bg.position.set(bx, by, 0.06);

    const baseCyl = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.27, 0.12, 20),
      createToonMaterial(isN2 ? 0x3b82f6 : 0x94a3b8, { outlineThickness: 0.0026 })
    );
    baseCyl.rotation.x = Math.PI / 2;
    bg.add(baseCyl);

    // Expanding glowing neon ring when struck (sleek & arcade-sharp!)
    const hitRingMat = createFlatMaterial(0xffe055, { transparent: true, opacity: 0.0 });
    const hitRing = new THREE.Mesh(new THREE.RingGeometry(0.23, 0.29, 24), hitRingMat);
    hitRing.position.z = 0.05;
    bg.add(hitRing);

    // Molecule cap face ("N₂" or "O₂")
    const cap = createBadgePlane(isN2 ? n2Tex : o2Tex, 0.42, 0.42);
    cap.position.z = 0.075;
    bg.add(cap);

    boardPivot.add(bg);
    bumpers.push({ group: bg, hitRing, hitRingMat, x: bx, y: by });
  });

  // 6 Deterministic Ricocheting Blue Photon Balls + Glowing Trail Dots!
  // Each ball follows a crisp multi-bounce polyline hitting real bumpers!
  const ballPaths = [
    // Ball 0: top -> bumper 0 -> bumper 2 -> bumper 4 -> scatter right!
    [[-0.30, 1.48], [-0.55, 0.92], [0.0, 0.36], [0.60, -0.18], [0.95, 0.45], [0.52, 0.88], [-0.92, 0.25]],
    // Ball 1: top -> bumper 1 -> bumper 2 -> bumper 3 -> bumper 5 -> scatter!
    [[0.42, 1.48], [0.52, 0.88], [0.0, 0.36], [-0.62, -0.14], [-0.18, -0.72], [0.88, -0.55], [0.44, -0.82]],
    // Ball 2: top-center -> bumper 2 -> bumper 0 -> bumper 3 -> scatter left!
    [[0.02, 1.48], [0.0, 0.36], [-0.55, 0.92], [-0.94, 0.55], [-0.62, -0.14], [0.44, -0.82], [-0.90, -1.05]],
    // Ball 3: top-left -> bumper 0 -> bumper 1 -> bumper 4 -> scatter!
    [[-0.78, 1.46], [-0.55, 0.92], [0.52, 0.88], [0.60, -0.18], [-0.18, -0.72], [-0.88, 0.12], [0.0, 0.36]],
    // Ball 4: top-right -> bumper 1 -> bumper 4 -> bumper 6 -> scatter!
    [[0.76, 1.46], [0.52, 0.88], [0.60, -0.18], [0.44, -0.82], [-0.62, -0.14], [0.0, 0.36], [0.92, 0.72]],
    // Ball 5: center-left -> bumper 3 -> bumper 5 -> bumper 2 -> scatter!
    [[-0.22, 1.48], [-0.62, -0.14], [-0.18, -0.72], [0.0, 0.36], [0.52, 0.88], [-0.55, 0.92], [0.85, 0.10]],
  ];

  const photonBalls = [];
  const ballMat = createFlatMaterial(0x60d5ff);
  const ballHaloMat = createFlatMaterial(0x38bdf8, { transparent: true, opacity: 0.45, depthWrite: false });
  ballPaths.forEach((pts, idx) => {
    const bg = new THREE.Group();
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.095, 14, 12), ballMat);
    const halo = new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 12), ballHaloMat);
    bg.add(halo, core);
    boardPivot.add(bg);

    // 4 trailing afterimage dots per photon ball!
    const trails = [];
    for (let k = 0; k < 4; k++) {
      const td = new THREE.Mesh(
        new THREE.SphereGeometry(0.068 - k * 0.012, 10, 8),
        createFlatMaterial(0x7dd3fc, { transparent: true, opacity: 0.55 - k * 0.11 })
      );
      boardPivot.add(td);
      trails.push(td);
    }
    photonBalls.push({ group: bg, trails, pts, offset: idx * 0.28 });
  });

  // =========================================================================
  // 3. SHOT 3D: PULL-OUT TO LUSH HILL + SCATTERED BLUE SKY DOME + AMAZED PROTAGONIST!
  // =========================================================================
  const hill3dGroup = new THREE.Group();
  hill3dGroup.visible = false;
  group.add(hill3dGroup);

  const hillMesh = new THREE.Mesh(
    new THREE.SphereGeometry(4.2, 32, 22),
    createToonMaterial(0x68ab49, { outlineThickness: 0.0030 })
  );
  hillMesh.scale.set(1.25, 0.34, 1.0);
  hillMesh.position.set(0, -1.428, 0);
  hillMesh.receiveShadow = true;
  hill3dGroup.add(hillMesh);

  const protag3d = createCharacterRig({
    archetype: 'protagonist',
    shirtColor: 0x26989f,
    pantsColor: 0x2c3b4d,
    hairColor: 0x4b3121,
  });
  protag3d.root.position.set(0.0, 0.0, 0.25);
  hill3dGroup.add(protag3d.root);

  // Sparkling blue scattered light particles filling the upper sky dome!
  const blueSparkTex = createStarSparkleTexture('#BAE6FD', '#0284C7');
  const skySparks = [];
  for (let i = 0; i < 24; i++) {
    const s = createBadgePlane(blueSparkTex, 0.16, 0.16);
    const seed = (i + 1) * 1.618;
    const sx = Math.sin(seed * 11.3) * 1.45;
    const sy = 1.65 + (Math.cos(seed * 7.7) * 0.5 + 0.5) * 1.65;
    const sz = -1.6 + Math.sin(seed * 4.1) * 0.6;
    s.position.set(sx, sy, sz);
    hill3dGroup.add(s);
    skySparks.push({ mesh: s, bx: sx, by: sy, bz: sz, phase: seed * 2.1 });
  }

  function samplePolyline(pts, uNorm) {
    const segs = pts.length - 1;
    const scaled = ((uNorm % 1) + 1) % 1 * segs;
    const i = Math.min(segs - 1, Math.floor(scaled));
    const f = scaled - i;
    return [
      pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f,
      pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f,
    ];
  }

  // =========================================================================
  // DETERMINISTIC UPDATE (t in [31.60, 55.10])
  // =========================================================================
  function update(t, camera, lights, setWhipBlur) {
    // -----------------------------------------------------------------------
    // SHOT 3A (31.60 - 38.92s) & SHOT 3B (38.92 - 42.82s): Atmosphere + Molecules + Red Pass
    // -----------------------------------------------------------------------
    if (t < 42.82) {
      atmoGroup.visible = true;
      pinballGroup.visible = false;
      hill3dGroup.visible = false;
      lights.setMood('outerSpace', 1.0);

      const lt = t - 31.60;
      const inP = Math.min(1, lt / 0.28);
      const whipInX = (1 - easeInOutCubic(inP)) * -3.5;
      setWhipBlur(inP < 1 ? Math.sin(inP * Math.PI) * 26 : 0);

      camera.position.set(whipInX, 1.38, THREE.MathUtils.lerp(4.95, 4.55, easeInOutCubic(lt / 11.2)));
      camera.lookAt(whipInX * 0.65, 1.32, 0.0);

      // Pop "ATMOSFER" badge cleanly!
      const abp = easeOutBack(Math.min(1, Math.max(0, (t - 32.10) / 0.40)));
      atmoBadge.scale.setScalar(Math.max(0.001, abp));

      // Gentle floating molecules
      atmoMolecules.forEach((m) => {
        m.mesh.position.set(
          m.bx + Math.sin(t * 1.4 + m.phase) * 0.05,
          m.by + Math.cos(t * 1.8 + m.phase) * 0.05,
          0.0
        );
      });

      // Shot 3B (38.92 - 42.82s): Long Red Wave glides smoothly right past the molecules!
      if (t >= 38.92) {
        redPassMesh.visible = true;
        const rlt = t - 38.92;
        updateRedPassWave(rlt * 3.8, Math.min(1, rlt / 1.15));
      } else {
        redPassMesh.visible = false;
      }
      return;
    }

    // -----------------------------------------------------------------------
    // SHOT 3C (42.82 - 50.55s): HERO VERTICAL 3D PINBALL MACHINE (N₂ / O₂ BUMPERS!)
    // -----------------------------------------------------------------------
    if (t < 50.55) {
      atmoGroup.visible = false;
      pinballGroup.visible = true;
      hill3dGroup.visible = false;
      lights.setMood('opticalLab', 1.0);
      setWhipBlur(0);

      const lt = t - 42.82;
      camera.position.set(0.0, 1.34, THREE.MathUtils.lerp(5.22, 4.88, easeInOutCubic(lt / 7.73)));
      camera.lookAt(0.0, 1.28, 0.0);

      // Reset bumper flash energy
      const bumperHeat = bumpers.map(() => 0);

      // Animate all 6 blue photon balls ricocheting wildly across bumpers!
      photonBalls.forEach((b) => {
        const u = lt * 0.38 + b.offset;
        const [bx, by] = samplePolyline(b.pts, u);
        b.group.position.set(bx, by, 0.14);

        b.trails.forEach((td, k) => {
          const [tx, ty] = samplePolyline(b.pts, Math.max(0, u - (k + 1) * 0.014));
          td.position.set(tx, ty, 0.11);
        });

        // Check proximity to each bumper for crisp DING! light-up flash!
        bumpers.forEach((bm, bi) => {
          const dist = Math.hypot(bx - bm.x, by - bm.y);
          if (dist < 0.36) {
            bumperHeat[bi] = Math.max(bumperHeat[bi], 1.0 - dist / 0.36);
          }
        });
      });

      bumpers.forEach((bm, bi) => {
        const h = bumperHeat[bi];
        bm.group.scale.setScalar(1.0 + h * 0.18);
        bm.hitRingMat.opacity = h * 0.92;
        bm.hitRing.scale.setScalar(1.0 + h * 0.38);
      });
      return;
    }

    // -----------------------------------------------------------------------
    // SHOT 3D (50.55 - 55.10s): Pull-Out to Lush Hill + Scattered Blue Sky Dome!
    // -----------------------------------------------------------------------
    atmoGroup.visible = false;
    pinballGroup.visible = false;
    hill3dGroup.visible = true;

    const lt = t - 50.55;
    const skyFill = easeInOutCubic(Math.min(1, lt / 1.8));
    lights.setMood('skyFillBlue', skyFill);
    setWhipBlur(0);

    camera.position.set(0.0, 1.22, THREE.MathUtils.lerp(4.05, 4.68, easeInOutCubic(lt / 4.55)));
    camera.lookAt(0.0, 1.25, 0.0);

    protag3d.setExpression('aha');
    protag3d.updatePose(t, {
      headRotX: -0.30,
      rightArmX: -0.75,
      rightArmZ: -0.42,
      rightElbowX: -0.45,
      leftArmX: -0.75,
      leftArmZ: 0.42,
      leftElbowX: -0.45,
    });

    skySparks.forEach((sp) => {
      const tw = 0.45 + 0.55 * Math.sin(t * 6.5 + sp.phase);
      sp.mesh.scale.setScalar(tw);
      sp.mesh.position.set(
        sp.bx + Math.sin(t * 2.2 + sp.phase) * 0.14,
        sp.by + Math.cos(t * 1.9 + sp.phase) * 0.12,
        sp.bz
      );
      sp.mesh.rotation.z = t * 1.6 + sp.phase;
    });
  }

  return { group, update };
}
