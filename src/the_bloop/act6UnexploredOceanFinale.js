import * as THREE from 'three';
import {
  createToonMaterial,
  createMetallicMaterial,
  createFlatMaterial,
  createLightHaloSprite,
} from '../toonMaterials.js';
import { createSeabedRockTexture } from './bloopTextures.js';
import {
  createOceanCutawayTank,
  createNOAAVesselCompound,
  createFramedDiegeticPlaque,
} from './bloopProps.js';

/**
 * BABAK 6 (81.08s - 95.50s) — Penutup: Misteri >80% Lautan Belum Terjelajahi
 * - Tall tactile vertical ocean cutaway tank:
 *   - Top (y = 16%..25%): warm golden sunset sky & miniature compound NOAA research vessel bobbing
 *   - Lower 80% (y = 26%..60%): vast mysterious deep-blue ocean abyss with physical depth-gauge frame
 *     supporting diegetic plaque ">80% BELUM TERJELAJAHI" strictly in y = 33%..44% (zero subtitle overlap!)
 *   - Climax micro-glint: faint pair of mysterious abyssal eyes/sparks blinks ONCE in deepest corner at 92.8s!
 */
export function createBloopAct6Scene() {
  const group = new THREE.Group();
  group.name = 'act6_unexplored_ocean_finale';

  // 1. TALL VERTICAL OCEAN CUTAWAY TANK (seabed 0.72, deep abyssal water column 3.28 -> surfaceY = 4.00!)
  const tank = createOceanCutawayTank({
    width: 3.8,
    depth: 2.3,
    seabedHeight: 0.72,
    waterHeight: 3.28,
    waterColor: 0x06294a,
    waterOpacity: 0.28,
    surfaceColor: 0x3898d4,
  });
  group.add(tank.group);

  // Dark stage base below tank
  const stageBase = new THREE.Mesh(
    new THREE.BoxGeometry(12.0, 0.25, 9.0),
    createToonMaterial(0x07101c, { roughness: 0.90, outline: false })
  );
  stageBase.position.set(0, -0.325, 0);
  stageBase.receiveShadow = true;
  group.add(stageBase);

  // 2. WARM GOLDEN SUNSET HORIZON BACKDROP BEHIND UPPER SURFACE (warm surface vs cold abyssal depth!)
  const sunDisc = new THREE.Mesh(
    new THREE.CircleGeometry(0.68, 28),
    createFlatMaterial(0xffc966, { transparent: true, opacity: 0.92 })
  );
  sunDisc.position.set(-0.95, 4.78, -3.4);
  group.add(sunDisc);

  const sunHalo = createLightHaloSprite(0xffa630, 3.6, 0.65);
  sunHalo.position.set(-0.95, 4.78, -3.2);
  group.add(sunHalo);

  // Warm sunset horizon glow band strictly behind surface (y = 4.0..5.2)
  const horizonGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(8.5, 1.8),
    createFlatMaterial(0xd97336, { transparent: true, opacity: 0.28, depthWrite: false })
  );
  horizonGlow.position.set(0, 4.82, -3.6);
  group.add(horizonGlow);

  // Compound 3D stylized sunset clouds (5 overlapping soft spheres each!)
  const cloudMat = createToonMaterial(0xffd29d, { roughness: 0.88, outlineThickness: 0.0020 });
  function makeCloud(x, y, z, s = 1.0) {
    const c = new THREE.Group();
    c.position.set(x, y, z);
    [[-0.36, 0, 0, 0.22], [-0.12, 0.08, 0.02, 0.28], [0.16, 0.05, 0, 0.25], [0.38, -0.02, -0.02, 0.19], [0, -0.05, 0.05, 0.22]].forEach(
      ([px, py, pz, r]) => {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(r * s, 12, 10), cloudMat);
        puff.position.set(px * s, py * s, pz * s);
        c.add(puff);
      }
    );
    return c;
  }
  const cloud1 = makeCloud(-1.15, 5.25, -2.5, 0.92);
  const cloud2 = makeCloud(1.10, 5.05, -2.8, 0.85);
  group.add(cloud1, cloud2);

  // 3. MINIATURE COMPOUND NOAA RESEARCH SHIP BOBBING ON SURFACE (y = 4.00 -> screen y = 16%..25%!)
  const ship = createNOAAVesselCompound();
  ship.group.scale.setScalar(0.95);
  ship.group.position.set(-0.32, tank.surfaceY - 0.04, 0.05);
  ship.group.rotation.y = 0.18;
  group.add(ship.group);

  // Thin vertical sonar ping line descending briefly beneath ship hull
  const beamLine = new THREE.Mesh(
    new THREE.ConeGeometry(0.45, 1.05, 16, 1, true),
    createFlatMaterial(0x38bdf8, { transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide })
  );
  beamLine.position.set(-0.32, tank.surfaceY - 0.56, 0.05);
  group.add(beamLine);

  // 4. PHYSICAL DEPTH-GAUGE POST ON RIGHT TANK EDGE + DIEGETIC PLAQUE ">80% BELUM TERJELAJAHI"
  //    Plaque positioned at y = 2.68 (cleanly inside y = 33%..44%, well clear of y = 64%..76% subtitle lane!)
  const gaugeBrass = createMetallicMaterial(0xd4a038, { roughness: 0.34, metalness: 0.80, outlineThickness: 0.0022 });
  const gaugePost = new THREE.Mesh(new THREE.BoxGeometry(0.085, 3.35, 0.085), gaugeBrass);
  gaugePost.position.set(1.94, tank.seabedTopY + 1.66, 1.15);
  group.add(gaugePost);

  // Physical brass depth tick notches along gauge post
  for (let i = 0; i < 6; i++) {
    const tick = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.032, 0.04), gaugeBrass);
    tick.position.set(1.86, tank.seabedTopY + 0.32 + i * 0.55, 1.15);
    group.add(tick);
  }

  // Horizontal mounting strut connecting depth-gauge post to the diegetic plaque!
  const strut = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.05, 0.05), gaugeBrass);
  strut.position.set(1.56, 2.74, 1.15);
  group.add(strut);

  const statPlaque = createFramedDiegeticPlaque('>80% LAUTAN', 'BELUM TERJELAJAHI', {
    width: 2.02,
    height: 0.58,
    depth: 0.068,
    frameColor: 0xd4a038,
    bgHex: '#091b2e',
    borderHex: '#f5b942',
    titleHex: '#ffe066',
    subHex: '#bae6fd',
  });
  statPlaque.position.set(0.28, 2.74, 1.15);
  group.add(statPlaque);

  // 5. DEEP ABYSSAL SEABED CANYON & MYSTERIOUS MICRO-GLINT IN DEEPEST CORNER!
  const abyssRockMat = createToonMaterial(0xffffff, {
    map: createSeabedRockTexture('#182738', '#0a121c', 1, 1),
    roughness: 0.92,
    outlineThickness: 0.0026,
  });
  [
    [-1.38, 0.72, -0.45, 0.56, 1.25],
    [-0.95, 0.72, 0.42, 0.36, 0.85],
    [0.05, 0.72, -0.62, 0.44, 0.95],
    [1.22, 0.72, -0.35, 0.62, 1.35],
    [0.85, 0.72, 0.48, 0.34, 0.78],
  ].forEach(([rx, ry, rz, r, sy], i) => {
    const mound = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), abyssRockMat);
    mound.scale.set(1.15, sy, 1.0);
    mound.position.set(rx, ry + r * sy * 0.36, rz);
    mound.rotation.y = i * 0.8;
    group.add(mound);
  });

  // Mysterious pair of tiny glowing abyssal micro-glints hidden in deepest bottom-right crevice (blinks ONCE at 92.8s!)
  const glintGroup = new THREE.Group();
  glintGroup.position.set(0.95, 1.78, 0.25);
  group.add(glintGroup);
  const glintMat = createFlatMaterial(0x5ef8ff, { transparent: true, opacity: 0.0 });
  const glintHalos = [];
  [-0.085, 0.085].forEach((gx) => {
    const gDot = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 8), glintMat);
    gDot.position.x = gx;
    glintGroup.add(gDot);
    const gh = createLightHaloSprite(0x38f2ff, 0.38, 0.0);
    gh.position.x = gx;
    glintGroup.add(gh);
    glintHalos.push(gh);
  });

  // Faint floating abyssal bioluminescent motes
  const motes = [];
  const moteMat = createFlatMaterial(0x7dd3fc, { transparent: true, opacity: 0.34, depthWrite: false });
  for (let i = 0; i < 22; i++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.020, 6, 6), moteMat);
    m.userData = {
      x: -1.55 + ((i * 0.61) % 3.1),
      y: 0.95 + ((i * 0.47) % 2.8),
      z: -0.8 + ((i * 0.37) % 1.6),
    };
    group.add(m);
    motes.push(m);
  }

  // -------------------------------------------------------------------------
  // 6. DETERMINISTIC ANIMATION UPDATE (81.08s - 95.50s)
  // -------------------------------------------------------------------------
  function update(t, camera, lights, whipBlurNode) {
    const lt = Math.max(0, t - 81.08);
    lights.setMood('deepSeaVent');
    // Warm golden sunset key illuminating the upper ship & surface + deep cold blue abyssal shadow below!
    lights.keyLight.color.setHex(0xffc978);
    lights.keyLight.intensity = 1.56;
    lights.keyLight.position.set(-2.8, 5.8, 3.2);
    lights.rimLight.color.setHex(0xff8c24);
    lights.rimLight.intensity = 1.05;
    lights.practicalLight.color.setHex(0x1d8cf8);
    lights.practicalLight.intensity = 7.5;
    lights.practicalLight.position.set(0.0, 2.2, 0.5);

    tank.updateWaves(t);

    // Gentle ship bobbing on golden surface waves
    ship.update(t);
    ship.group.position.y = tank.surfaceY - 0.04 + Math.sin(t * 2.1) * 0.04;
    ship.group.rotation.z = Math.sin(t * 1.7) * 0.045;
    beamLine.position.y = ship.group.position.y - 0.52;

    cloud1.position.x = -1.15 + Math.sin(lt * 0.14) * 0.25;
    cloud2.position.x = 1.10 - Math.sin(lt * 0.12) * 0.22;

    // Gentle abyssal motes
    motes.forEach((m, i) => {
      m.position.set(
        m.userData.x + Math.sin(t * 0.8 + i) * 0.06,
        m.userData.y + Math.cos(t * 0.6 + i) * 0.05,
        m.userData.z
      );
    });

    // Plaque scales in gently when ">80%" narration starts around 88.2s (still physically mounted & crisp before!)
    const emphasis = t >= 88.4 && t <= 92.4 ? 1.0 + Math.sin((t - 88.4) * 4.5) * 0.03 : 1.0;
    statPlaque.scale.setScalar(emphasis);

    // Mysterious micro-glint blinks ONCE in deepest corner during "siapa tahu apa lagi yang bersembunyi di bawah sana" (92.7 - 94.4s)!
    let glintAlpha = 0.0;
    if (t >= 92.65 && t <= 94.45) {
      const gp = (t - 92.65) / 1.80;
      glintAlpha = Math.sin(gp * Math.PI);
      // Tiny quick blink dip right in the middle at t = 93.55s
      const blinkDip = Math.abs(t - 93.55) < 0.12 ? 0.12 : 1.0;
      glintAlpha *= blinkDip;
    }
    glintMat.opacity = glintAlpha * 0.95;
    glintHalos.forEach((h) => {
      h.material.opacity = glintAlpha * 0.72;
    });

    // Camera: Smooth vertical crane & slow majestic dolly-out revealing warm sunset ship below TheGreat + vast unexplored 80% ocean!
    const craneP = THREE.MathUtils.clamp(lt / 13.9, 0, 1);
    const ease = craneP * craneP * (3 - 2 * craneP);
    let camX = THREE.MathUtils.lerp(1.18, 1.52, ease);
    let camY = THREE.MathUtils.lerp(3.25, 2.95, ease);
    let camZ = THREE.MathUtils.lerp(7.35, 8.20, ease);
    let lookX = THREE.MathUtils.lerp(0.02, 0.06, ease);
    let lookY = THREE.MathUtils.lerp(2.42, 2.34, ease);
    let lookZ = 0.0;

    if (lt < 0.28) {
      const wp = 1.0 - lt / 0.28;
      camY -= wp * wp * 1.2;
      if (whipBlurNode) whipBlurNode.setAttribute('stdDeviation', `${(wp * 24).toFixed(1)} 0`);
    }

    camera.position.set(camX, camY, camZ);
    camera.lookAt(lookX, lookY, lookZ);
  }

  return { group, update };
}
