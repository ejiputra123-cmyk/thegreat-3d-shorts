import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { createToonMaterial, createFlatMaterial } from '../toonMaterials.js';
import {
  createWombatCubeMesh,
  createWombatBadgeTexture,
  createSparkleStarTexture,
  createBadgePlane,
} from './wombatDecals.js';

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
 * BABAK 3 (41.30s - 65.35s) — "Cetakan Alami di Ujung Usus (Sisi Kaku vs. Sisi Lentur)"
 *
 * Shot 3A (41.30 - 52.35s): Macro Cross-Section Diagram of the intestine ring!
 *   4 color-coded segments facing camera: 2 thick deep-blue rigid walls ("SISI KAKU")
 *   alternating with 2 bright yellow-gold elastic arcs ("SISI LENTUR") + crisp callouts!
 * Shot 3B (52.35 - 60.25s): Hero Mechanical Morph! 5 rhythmic muscle contractions:
 *   blue "SISI KAKU" presses flat inward, yellow "SISI LENTUR" stretches into sharp 90° corners,
 *   while the center matte clay sphere procedurally vertex-morphs smoothly from Sphere -> Crisp Cube!
 * Shot 3C (60.25 - 65.35s): 3/4 Isometric mini-factory view! Neat cubes emerge in sequence from
 *   the pastel-coral intestine mold along a clean conveyor path with "CETAKAN ALAMI" stamp + sparkles!
 */
export function createWombatAct3Scene() {
  const group = new THREE.Group();
  group.name = 'wombat_act3_natural_mold';

  // =========================================================================
  // SHOTS 3A & 3B: MACRO CROSS-SECTION RING + VERTEX-MORPHING CLAY CORE
  // =========================================================================
  const crossGroup = new THREE.Group();
  group.add(crossGroup);

  // Subtle clean diagram ring backdrop disc
  const backDisc = new THREE.Mesh(
    new THREE.CircleGeometry(1.55, 40),
    createFlatMaterial(0xf7efe0, { side: THREE.DoubleSide })
  );
  backDisc.position.set(0, 1.32, -0.45);
  crossGroup.add(backDisc);

  const ringPivot = new THREE.Group();
  ringPivot.position.set(0, 1.32, 0.0);
  ringPivot.scale.setScalar(0.86);
  crossGroup.add(ringPivot);

  // Materials: Deep Blue Rigid ("SISI KAKU") vs Bright Golden-Yellow Elastic ("SISI LENTUR")
  const stiffMat = createToonMaterial(0x1f5fa8, { outlineThickness: 0.0034 });
  const flexMat = createToonMaterial(0xf5c838, { outlineThickness: 0.0034 });

  // 2 Thick Rigid Blue Walls (Top & Bottom flat-pressing bars!)
  const stiffTop = new THREE.Mesh(new RoundedBoxGeometry(1.18, 0.24, 0.34, 3, 0.06), stiffMat);
  stiffTop.position.set(0, 0.72, 0);
  ringPivot.add(stiffTop);

  const stiffBottom = new THREE.Mesh(new RoundedBoxGeometry(1.18, 0.24, 0.34, 3, 0.06), stiffMat);
  stiffBottom.position.set(0, -0.72, 0);
  ringPivot.add(stiffBottom);

  // 2 Bright Yellow Elastic Curved Side Walls (Left & Right flexing corner-forming segments!)
  const flexLeft = new THREE.Mesh(new RoundedBoxGeometry(0.22, 1.16, 0.30, 3, 0.07), flexMat);
  flexLeft.position.set(-0.72, 0, 0);
  ringPivot.add(flexLeft);

  const flexRight = new THREE.Mesh(new RoundedBoxGeometry(0.22, 1.16, 0.30, 3, 0.07), flexMat);
  flexRight.position.set(0.72, 0, 0);
  ringPivot.add(flexRight);

  // 4 Corner Hinges (yellow elastic joints linking stiff & flex sides cleanly!)
  const corners = [];
  [
    [-0.58, 0.58],
    [0.58, 0.58],
    [-0.58, -0.58],
    [0.58, -0.58],
  ].forEach(([cx, cy]) => {
    const joint = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.30, 14), flexMat);
    joint.rotation.x = Math.PI / 2;
    joint.position.set(cx, cy, 0);
    ringPivot.add(joint);
    corners.push({ mesh: joint, bx: cx, by: cy });
  });

  // Procedural Vertex-Morphing Clay Core (Sphere -> Chamfered -> Crisp Matte Cube!)
  const morphGeo = new THREE.SphereGeometry(0.46, 28, 22);
  const basePosAttr = morphGeo.attributes.position.clone();
  const clayCoreMat = createToonMaterial(0x7c5338, { outlineThickness: 0.0036 });
  const clayCore = new THREE.Mesh(morphGeo, clayCoreMat);
  clayCore.position.set(0, 0, 0.04);
  ringPivot.add(clayCore);

  function setClaySquareness(sq) {
    // sq in [0, 1]: 0 = round sphere, 1 = crisp rounded-edge cube of half-size ~0.41!
    const pos = morphGeo.attributes.position;
    const targetHalf = 0.42;
    for (let i = 0; i < pos.count; i++) {
      const bx = basePosAttr.getX(i);
      const by = basePosAttr.getY(i);
      const bz = basePosAttr.getZ(i);
      const maxAbs = Math.max(Math.abs(bx), Math.abs(by), Math.abs(bz), 0.0001);
      // Project unit sphere point cleanly onto rounded cube surface!
      const cx = (bx / maxAbs) * targetHalf;
      const cy = (by / maxAbs) * targetHalf;
      const cz = (bz / maxAbs) * targetHalf;
      // Blend smoothly with slight bevel softness (0.86 max so edges stay toy-dice smooth!)
      const b = sq * 0.86;
      pos.setXYZ(
        i,
        bx + (cx - bx) * b,
        by + (cy - by) * b,
        bz + (cz - bz) * b
      );
    }
    pos.needsUpdate = true;
    morphGeo.computeVertexNormals();
  }
  setClaySquareness(0);

  // Clean 2-direction Pressure Arrows (positioned cleanly between ring & badges with zero overlap!)
  const arrowMat = createFlatMaterial(0xff5252);
  const pressArrows = [];
  [
    { x: 0, y: 0.98, rz: Math.PI }, // Top pointing down
    { x: 0, y: -0.98, rz: 0 },      // Bottom pointing up
  ].forEach((a) => {
    const ag = new THREE.Group();
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.10, 0.16, 12), arrowMat);
    cone.position.y = 0.06;
    const stem = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.11, 0.04), arrowMat);
    stem.position.y = -0.05;
    ag.add(cone, stem);
    ag.position.set(a.x, a.y, 0.18);
    ag.rotation.z = a.rz;
    ag.visible = false;
    ringPivot.add(ag);
    pressArrows.push({ mesh: ag, by: a.y });
  });

  // Crisp 2D Callout Badges: "SISI KAKU" (Top Blue, well below TheGreat!) & "SISI LENTUR" (Bottom Gold)
  const kakuBadge = createBadgePlane(
    createWombatBadgeTexture('SISI KAKU', {
      bg: '#1F5FA8',
      fg: '#FFFFFF',
      border: '#10243C',
      subtext: 'MENEKAN DINDING DATAR',
      subColor: '#CFE8FF',
      fontSize: 58,
      height: 196,
    }),
    1.22,
    0.37
  );
  kakuBadge.position.set(0.0, 2.42, 0.18);
  kakuBadge.scale.setScalar(0.001);
  crossGroup.add(kakuBadge);

  const lenturBadge = createBadgePlane(
    createWombatBadgeTexture('SISI LENTUR', {
      bg: '#FFE055',
      fg: '#1D1812',
      border: '#1D1812',
      subtext: 'MEMBENTUK SUDUT TAJAM',
      subColor: '#6B4800',
      fontSize: 56,
      height: 196,
    }),
    1.22,
    0.37
  );
  lenturBadge.position.set(0.0, 0.18, 0.18);
  lenturBadge.scale.setScalar(0.001);
  crossGroup.add(lenturBadge);

  // =========================================================================
  // SHOT 3C: 3/4 ISOMETRIC MINI-FACTORY CONVEYOR + "CETAKAN ALAMI"
  // =========================================================================
  const factoryGroup = new THREE.Group();
  factoryGroup.visible = false;
  group.add(factoryGroup);

  const floor3c = new THREE.Mesh(
    new THREE.CylinderGeometry(4.2, 4.2, 0.16, 32),
    createToonMaterial(0xe3d6c1, { outline: false })
  );
  floor3c.position.set(0, -0.08, 0);
  floor3c.receiveShadow = true;
  factoryGroup.add(floor3c);

  // Clean Coral Intestine Nozzle Mold on Left
  const nozzleMat = createToonMaterial(0xef948e, { outlineThickness: 0.0032 });
  const nozzleTube = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.48, 1.25, 24), nozzleMat);
  nozzleTube.rotation.z = Math.PI / 2;
  nozzleTube.position.set(-1.12, 1.04, 0);
  nozzleTube.castShadow = true;
  factoryGroup.add(nozzleTube);

  // Molded square aperture collar on nozzle tip!
  const collarMat = createToonMaterial(0x1f5fa8, { outlineThickness: 0.0028 });
  const collar = new THREE.Mesh(new RoundedBoxGeometry(0.18, 0.72, 0.72, 3, 0.08), collarMat);
  collar.position.set(-0.50, 1.04, 0);
  factoryGroup.add(collar);

  // Clean pastel-teal mini conveyor track underneath emerging cubes!
  const beltBase = new THREE.Mesh(
    new RoundedBoxGeometry(2.45, 0.22, 0.86, 3, 0.06),
    createToonMaterial(0x3a526a, { outlineThickness: 0.0028 })
  );
  beltBase.position.set(0.55, 0.70, 0);
  beltBase.receiveShadow = true;
  factoryGroup.add(beltBase);

  // Conveyor rollers along side edge
  const rollerMat = createToonMaterial(0xffe055, { outlineThickness: 0.0020 });
  for (let i = 0; i < 6; i++) {
    const r = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.90, 14), rollerMat);
    r.rotation.x = Math.PI / 2;
    r.position.set(-0.42 + i * 0.39, 0.70, 0);
    factoryGroup.add(r);
  }

  // 5 Marching Crisp Matte Brown Cubes emerging smoothly onto the conveyor (top of belt = y = 0.81)!
  const conveyorCubes = [];
  const CONV_S = 0.34;
  for (let i = 0; i < 5; i++) {
    const cb = createWombatCubeMesh(CONV_S, i % 2 === 0 ? 0x7c5338 : 0x865b3e, 0.0032);
    cb.position.set(-0.42 + i * 0.56, 0.81 + CONV_S / 2, 0);
    factoryGroup.add(cb);
    conveyorCubes.push({ mesh: cb, idx: i });
  }

  // Golden Sparkle Stars floating above emerging cubes!
  const starTex = createSparkleStarTexture('#FFF08A');
  const factorySparkles = [];
  [
    [-0.15, 1.56, 0.28],
    [0.45, 1.62, 0.24],
    [0.95, 1.48, 0.26],
  ].forEach(([sx, sy, sz], i) => {
    const sp = createBadgePlane(starTex, 0.20, 0.20);
    sp.position.set(sx, sy, sz);
    factoryGroup.add(sp);
    factorySparkles.push({ mesh: sp, phase: i * 1.9 });
  });

  // Crisp Emerald-Gold "CETAKAN ALAMI" Stamp Badge!
  const moldBadge = createBadgePlane(
    createWombatBadgeTexture('CETAKAN ALAMI', {
      bg: '#1E7E66',
      fg: '#FFE055',
      border: '#122E26',
      subtext: 'KUBUS SEMPURNA 90°',
      subColor: '#E6FFF7',
      fontSize: 54,
      height: 196,
    }),
    1.44,
    0.44
  );
  moldBadge.position.set(0.05, 2.24, 0.16);
  moldBadge.scale.setScalar(0.001);
  factoryGroup.add(moldBadge);

  // =========================================================================
  // DETERMINISTIC UPDATE (t in [41.30, 65.35])
  // =========================================================================
  function update(t, camera, lights, setWhipBlur) {
    // -----------------------------------------------------------------------
    // SHOT 3A (41.30 - 52.35s): Macro Cross-Section Diagram ("SISI KAKU" & "SISI LENTUR")
    // -----------------------------------------------------------------------
    if (t < 52.35) {
      crossGroup.visible = true;
      factoryGroup.visible = false;
      lights.setMood('warmStudio', 1.0);

      // Brief whip-in settle (41.30 -> 41.58s)
      const inP = Math.min(1, (t - 41.30) / 0.28);
      const whipInX = (1 - easeInOutCubic(inP)) * -3.5;
      setWhipBlur(inP < 1 ? Math.sin(inP * Math.PI) * 26 : 0);

      const camP = easeInOutCubic((t - 41.30) / 11.05);
      camera.position.set(whipInX, 1.32, THREE.MathUtils.lerp(5.15, 4.92, camP));
      camera.lookAt(whipInX * 0.65, 1.28, 0.0);

      // Neutral round clay core + gentle breathing highlight on stiff vs flex segments!
      setClaySquareness(0.0);
      stiffTop.position.y = 0.72;
      stiffBottom.position.y = -0.72;
      flexLeft.position.x = -0.72;
      flexRight.position.x = 0.72;
      corners.forEach((c) => c.mesh.position.set(c.bx, c.by, 0));
      pressArrows.forEach((a) => (a.mesh.visible = false));

      // Highlight pulse on SISI KAKU around 49.4s & SISI LENTUR around 50.9s
      const kakuGlow = t >= 49.30 && t < 50.95 ? 1.0 + Math.sin((t - 49.30) * 8) * 0.08 : 1.0;
      stiffTop.scale.setScalar(kakuGlow);
      stiffBottom.scale.setScalar(kakuGlow);

      const flexGlow = t >= 50.85 ? 1.0 + Math.sin((t - 50.85) * 8) * 0.08 : 1.0;
      flexLeft.scale.setScalar(flexGlow);
      flexRight.scale.setScalar(flexGlow);

      // Pop "SISI KAKU" badge at 49.25s ("ada dua sisi yang kaku")
      if (t >= 49.25) {
        const kp = easeOutBack(Math.min(1, (t - 49.25) / 0.36));
        kakuBadge.scale.setScalar(Math.max(0.001, kp));
      } else {
        kakuBadge.scale.setScalar(0.001);
      }

      // Pop "SISI LENTUR" badge at 50.80s ("dan dua sisi yang lentur")
      if (t >= 50.80) {
        const lp = easeOutBack(Math.min(1, (t - 50.80) / 0.36));
        lenturBadge.scale.setScalar(Math.max(0.001, lp));
      } else {
        lenturBadge.scale.setScalar(0.001);
      }
      return;
    }

    // -----------------------------------------------------------------------
    // SHOT 3B (52.35 - 60.25s): Hero 5-Pulse Contraction Morph (Sphere -> Sharp Cube!)
    // -----------------------------------------------------------------------
    if (t < 60.25) {
      crossGroup.visible = true;
      factoryGroup.visible = false;
      lights.setMood('warmStudio', 1.0);
      setWhipBlur(0);

      const lt = t - 52.35;
      const total = 7.90;
      const prog = Math.min(1, lt / total);

      camera.position.set(0.0, 1.32, THREE.MathUtils.lerp(4.92, 4.74, easeInOutCubic(prog)));
      camera.lookAt(0.0, 1.28, 0.0);

      kakuBadge.scale.setScalar(1.0);
      lenturBadge.scale.setScalar(1.0);

      // 5 rhythmic contractions over 7.90s!
      const pulsePhase = prog * 5.0;
      const squeeze = Math.pow(Math.max(0, Math.sin(pulsePhase * Math.PI)), 1.6);

      // Blue stiff walls press inward firmly on every pulse!
      const pressOffset = squeeze * 0.16;
      stiffTop.position.y = 0.72 - pressOffset;
      stiffBottom.position.y = -0.72 + pressOffset;
      stiffTop.scale.setScalar(1.0);
      stiffBottom.scale.setScalar(1.0);

      // Yellow elastic side walls bow/stretch outward slightly to form crisp 90° corners!
      const flexOffset = squeeze * 0.05;
      flexLeft.position.x = -0.72 - flexOffset;
      flexRight.position.x = 0.72 + flexOffset;
      flexLeft.scale.set(1.0 - squeeze * 0.14, 1.0 - squeeze * 0.12, 1.0);
      flexRight.scale.set(1.0 - squeeze * 0.14, 1.0 - squeeze * 0.12, 1.0);
      corners.forEach((c) => {
        c.mesh.position.set(
          c.bx + Math.sign(c.bx) * (flexOffset * 0.6),
          c.by - Math.sign(c.by) * (pressOffset * 0.8),
          0
        );
      });

      // Red inward pressure arrows pulse cleanly with stiff walls (never touching badges!)
      pressArrows.forEach((a) => {
        a.mesh.visible = squeeze > 0.15;
        a.mesh.position.y = a.by - Math.sign(a.by) * (squeeze * 0.12);
        a.mesh.scale.setScalar(0.68 + squeeze * 0.22);
      });

      // Cumulative squareness morphs step-by-step on every pulse (0 -> 1.0 crisp cube)!
      const sq = Math.min(1, easeInOutCubic(prog * 1.08));
      setClaySquareness(sq);
      clayCore.scale.set(1 + squeeze * 0.05, 1 - squeeze * 0.07, 1.0);
      clayCore.rotation.z = Math.sin(lt * 0.6) * 0.03;
      return;
    }

    // -----------------------------------------------------------------------
    // SHOT 3C (60.25 - 65.35s): 3/4 Isometric Mini-Factory Conveyor + "CETAKAN ALAMI"
    // -----------------------------------------------------------------------
    crossGroup.visible = false;
    factoryGroup.visible = true;
    lights.setMood('warmStudio', 1.0);

    const lt = t - 60.25;
    let whipX = 0;
    if (t >= 64.97) {
      const wp = easeInOutCubic((t - 64.97) / 0.38);
      whipX = wp * 5.8;
      setWhipBlur(Math.sin(wp * Math.PI) * 38);
    } else {
      setWhipBlur(0);
    }

    // Clean 3/4 isometric camera gliding smoothly right!
    const cp = easeInOutCubic(Math.min(1, lt / 4.7));
    camera.position.set(
      THREE.MathUtils.lerp(0.85, 1.25, cp) + whipX,
      THREE.MathUtils.lerp(2.32, 2.18, cp),
      THREE.MathUtils.lerp(4.45, 4.12, cp)
    );
    camera.lookAt(0.10 + whipX * 0.72, 1.18, 0.0);

    // Conveyor belt marches crisp cubes steadily out of coral mold!
    const speed = 0.42;
    conveyorCubes.forEach((c) => {
      const cycle = ((c.idx * 0.56 + lt * speed) % 2.80) - 0.50;
      c.mesh.position.x = cycle;
      // Pop cleanly as each cube exits the nozzle collar at x = -0.46!
      const exitScale = cycle < -0.22 ? Math.max(0.001, (cycle + 0.50) / 0.28) : 1.0;
      const fadeEnd = cycle > 1.85 ? Math.max(0.001, 1 - (cycle - 1.85) / 0.45) : 1.0;
      c.mesh.scale.setScalar(Math.min(exitScale, fadeEnd));
    });

    factorySparkles.forEach((sp) => {
      sp.mesh.scale.setScalar(0.65 + 0.45 * Math.sin(t * 5.8 + sp.phase));
      sp.mesh.rotation.z = t * 1.2 + sp.phase;
    });

    // "CETAKAN ALAMI" stamp pops right on cue (~61.8s -> "bekerja bak cetakan alami")
    if (t >= 61.50) {
      const mp = easeOutBack(Math.min(1, (t - 61.50) / 0.40));
      moldBadge.scale.setScalar(Math.max(0.001, mp));
      moldBadge.position.y = 2.26 + Math.sin(t * 3.0) * 0.025;
    } else {
      moldBadge.scale.setScalar(0.001);
    }
  }

  return { group, update };
}
