import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { createToonMaterial, createFlatMaterial } from '../toonMaterials.js';
import { createWombatRig } from './wombatRig.js';
import {
  createWombatCubeMesh,
  createWoodenSignTexture,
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
 * BABAK 4 (65.35s - 86.55s) — "Alasan Evolusi: Papan Pengumuman Wilayah"
 *
 * Shot 4A (65.35 - 76.15s): Rocky Australian hillside + fallen log! Nearsighted Wombat
 *   wearing comical thick blurry spiral glasses (squinting > <), then sniffs soft green-gold
 *   3D scent ribbons wafting up from a neat cube perched on a log/rock!
 * Shot 4B (76.15 - 78.80s): Visual Comparison Gag! Close-up slanted sandstone boulder:
 *   a round brown sphere lands and IMMEDIATELY rolls off fast into the ravine below!
 * Shot 4C (78.80 - 86.55s): Hero Punchline! Same slanted boulder: a matte brown CUBE drops
 *   THUD! with dust puffs and stays 100% ROCK SOLID! Proud Wombat steps beside it as a 3D
 *   wooden stake sign pops cleanly: "INI WILAYAHKU!" Ends in crisp whip-pan (86.18 - 86.55s).
 */
export function createWombatAct4Scene() {
  const group = new THREE.Group();
  group.name = 'wombat_act4_territory_sign';

  // =========================================================================
  // SHARED AUSTRALIAN ROCKY HILLSIDE BACKDROP (All of Act 4)
  // =========================================================================
  const groundMat = createToonMaterial(0xd78958, { outline: false });
  const ground = new THREE.Mesh(new THREE.CylinderGeometry(8.2, 8.6, 0.4, 36), groundMat);
  ground.position.set(0, -0.2, 0);
  ground.receiveShadow = true;
  group.add(ground);

  const hillGreen = createToonMaterial(0x7ca25a, { outlineThickness: 0.0024 });
  const hillOchre = createToonMaterial(0xc57245, { outlineThickness: 0.0024 });
  [
    { x: -2.2, y: -0.25, z: -4.2, sx: 2.8, sy: 1.5, sz: 1.6, mat: hillGreen },
    { x: 2.2, y: -0.2, z: -4.5, sx: 3.0, sy: 1.65, sz: 1.6, mat: hillOchre },
  ].forEach((h) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(1.0, 20, 14), h.mat);
    m.position.set(h.x, h.y, h.z);
    m.scale.set(h.sx, h.sy, h.sz);
    group.add(m);
  });

  // =========================================================================
  // SHOT 4A: FALLEN LOG + SQUINTING WOMBAT + GREEN-GOLD SCENT RIBBONS!
  // =========================================================================
  const shot4aGroup = new THREE.Group();
  group.add(shot4aGroup);

  // Fallen hollow outback eucalyptus log on right side (top surface ~y = 0.62!)
  const logMat = createToonMaterial(0x8a6142, { outlineThickness: 0.0032 });
  const logEndMat = createToonMaterial(0xd5b288, { outline: false });
  const fallenLog = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.35, 1.48, 20), logMat);
  fallenLog.rotation.z = Math.PI / 2;
  fallenLog.rotation.y = -0.18;
  fallenLog.position.set(0.45, 0.31, 0.05);
  fallenLog.castShadow = true;
  fallenLog.receiveShadow = true;
  shot4aGroup.add(fallenLog);

  const logCap = new THREE.Mesh(new THREE.CircleGeometry(0.30, 18), logEndMat);
  logCap.position.set(-0.28, 0.31, 0.18);
  logCap.rotation.y = -Math.PI / 2 - 0.18;
  shot4aGroup.add(logCap);

  // Neat territory marker cube sitting flush atop fallen log!
  const logCube = createWombatCubeMesh(0.28, 0x7c5338, 0.0032);
  logCube.position.set(0.42, 0.76, 0.05);
  logCube.rotation.y = 0.35;
  shot4aGroup.add(logCube);

  // 3 Soft Luminous Green-Gold Wavy 3D Scent Ribbons rising gracefully from logCube!
  const scentRibbons = [];
  const scentMat = createFlatMaterial(0xaef578, {
    transparent: true,
    opacity: 0.78,
  });
  [-0.14, 0.0, 0.15].forEach((ox, idx) => {
    const pts = [];
    for (let i = 0; i <= 20; i++) {
      const u = i / 20;
      pts.push(new THREE.Vector3(
        Math.sin(u * Math.PI * 3.0 + idx * 1.4) * 0.10,
        u * 0.95,
        Math.cos(u * Math.PI * 2.5 + idx) * 0.06
      ));
    }
    const mesh = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 28, 0.024, 8, false),
      scentMat
    );
    mesh.position.set(0.42 + ox, 0.92, 0.05);
    shot4aGroup.add(mesh);
    scentRibbons.push({ mesh, phase: idx * 1.8 });
  });

  // Wombat in Shot 4A (wears comical thick blurry glasses briefly while squinting!)
  const wombat4a = createWombatRig({ scale: 0.92 });
  wombat4a.root.position.set(-0.52, 0.0, 0.42);
  wombat4a.root.rotation.y = 0.65;
  shot4aGroup.add(wombat4a.root);

  // =========================================================================
  // SHOTS 4B & 4C: SLANTED SANDSTONE BOULDER (SPHERE ROLLS OFF vs CUBE STAYS!)
  // =========================================================================
  const slopeGroup = new THREE.Group();
  slopeGroup.visible = false;
  group.add(slopeGroup);

  const SLOPE_ANGLE = -0.26; // ~15 degrees tilted down to the RIGHT (+X)!
  const rockMat = createToonMaterial(0xb4967c, { outlineThickness: 0.0034 });

  // Pivoted slanted boulder so anything placed in slopeLocal coords sits EXACTLY flush on the tilted face!
  const rockPivot = new THREE.Group();
  rockPivot.position.set(-0.10, 0.56, 0.0);
  rockPivot.rotation.z = SLOPE_ANGLE;
  slopeGroup.add(rockPivot);

  const ROCK_H = 0.72;
  const ROCK_TOP_LOCAL = ROCK_H * 0.5; // +0.36 in rockPivot local Y!
  const slantedRock = new THREE.Mesh(new RoundedBoxGeometry(1.78, ROCK_H, 1.24, 4, 0.12), rockMat);
  slantedRock.castShadow = true;
  slantedRock.receiveShadow = true;
  rockPivot.add(slantedRock);

  // Shot 4B: Smooth Round Brown Sphere (falls onto slope & immediately rolls off right!)
  const BALL_R = 0.21;
  const roundBall = new THREE.Mesh(
    new THREE.SphereGeometry(BALL_R, 22, 18),
    createToonMaterial(0x7c5338, { outlineThickness: 0.0034 })
  );
  roundBall.castShadow = true;
  roundBall.visible = false;
  rockPivot.add(roundBall);

  // Shot 4C: Crisp Matte Brown CUBE (drops THUD! onto exact same slope & stays ROCK SOLID!)
  const HERO_CUBE_S = 0.38;
  const sturdyCube = createWombatCubeMesh(HERO_CUBE_S, 0x7c5338, 0.0036);
  sturdyCube.visible = false;
  rockPivot.add(sturdyCube);

  // Tiny Cartoon Dust Impact Puffs when Cube lands THUD!
  const dustMat = createFlatMaterial(0xf7ead6, { transparent: true, opacity: 0.85 });
  const dustPuffs = [];
  [-0.24, 0.24, -0.12, 0.12].forEach((dx, idx) => {
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), dustMat);
    p.visible = false;
    rockPivot.add(p);
    dustPuffs.push({ mesh: p, dx, dz: idx < 2 ? 0.16 : -0.16 });
  });

  // Cute 3D Wooden Stake Sign ("INI WILAYAHKU!") popping beside the sturdy cube!
  const signGroup = new THREE.Group();
  // Positioned cleanly in world space right beside the boulder top so text reads upright & horizontal!
  signGroup.position.set(0.32, 0.85, 0.16);
  signGroup.scale.setScalar(0.001);
  slopeGroup.add(signGroup);

  const postMat = createToonMaterial(0x6e4726, { outlineThickness: 0.0028 });
  const signPost = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.052, 0.92, 10), postMat);
  signPost.position.set(0, 0.44, 0);
  signGroup.add(signPost);

  const signBoardBacking = new THREE.Mesh(
    new RoundedBoxGeometry(1.18, 0.46, 0.07, 2, 0.02),
    createToonMaterial(0x7e5028, { outlineThickness: 0.0028 })
  );
  signBoardBacking.position.set(0, 0.96, 0);
  signGroup.add(signBoardBacking);

  const signFront = createBadgePlane(createWoodenSignTexture(), 1.14, 0.43);
  signFront.position.set(0, 0.96, 0.040);
  signGroup.add(signFront);

  // Proud Wombat stepping up beside the boulder in Shot 4C!
  const wombat4c = createWombatRig({ scale: 0.88 });
  wombat4c.root.position.set(-0.62, 0.0, 0.95);
  wombat4c.root.rotation.y = 0.36;
  slopeGroup.add(wombat4c.root);

  // =========================================================================
  // DETERMINISTIC UPDATE (t in [65.35, 86.55])
  // =========================================================================
  function update(t, camera, lights, setWhipBlur) {
    // -----------------------------------------------------------------------
    // SHOT 4A (65.35 - 76.15s): Nearsighted Wombat + Scent Ribbons on Log!
    // -----------------------------------------------------------------------
    if (t < 76.15) {
      shot4aGroup.visible = true;
      slopeGroup.visible = false;
      lights.setMood('outbackDay', 1.0);

      // Brief whip-in settle (65.35 -> 65.65s)
      const inP = Math.min(1, (t - 65.35) / 0.30);
      const whipInX = (1 - easeInOutCubic(inP)) * -3.5;
      setWhipBlur(inP < 1 ? Math.sin(inP * Math.PI) * 26 : 0);

      const camP = easeInOutCubic((t - 65.35) / 10.80);
      camera.position.set(
        THREE.MathUtils.lerp(-0.15, 0.12, camP) + whipInX,
        THREE.MathUtils.lerp(1.52, 1.38, camP),
        THREE.MathUtils.lerp(4.95, 4.48, camP)
      );
      camera.lookAt(whipInX * 0.65, 0.82, 0.15);

      // Wombat wears thick blurry glasses & squints during 68.8s - 71.2s ("penglihatan wombat buruk"),
      // then sniffs happily toward the fragrant cube on the log!
      const showGlasses = t >= 68.80 && t < 71.35;
      const isSniffing = t >= 71.35;
      wombat4a.root.position.set(
        THREE.MathUtils.lerp(-0.78, -0.44, Math.min(1, (t - 65.35) / 3.2)),
        0.0,
        0.48
      );
      wombat4a.setPose({
        time: t,
        walkPhase: t * 9.0,
        walkAmp: t < 68.55 ? 0.8 : 0.0,
        expression: showGlasses ? 'squinting' : isSniffing ? 'happy' : 'curious',
        glasses: showGlasses,
        headYaw: showGlasses ? Math.sin(t * 6.0) * 0.22 : 0.24,
        headPitch: isSniffing ? -0.14 + Math.sin(t * 8.0) * 0.05 : 0.0,
      });

      // Soft luminous scent ribbons rise cleanly once aroma narration begins (70.8s+)!
      const scentP = Math.max(0, Math.min(1, (t - 70.60) / 0.90));
      scentRibbons.forEach((sr) => {
        sr.mesh.visible = scentP > 0.01;
        sr.mesh.scale.set(scentP, scentP, scentP);
        sr.mesh.position.y = 0.88 + Math.sin(t * 2.8 + sr.phase) * 0.08;
        sr.mesh.rotation.y = t * 1.4 + sr.phase;
      });
      return;
    }

    // -----------------------------------------------------------------------
    // SHOT 4B (76.15 - 78.80s): Comedy Gag — Round Ball Rolls Off Slanted Rock!
    // -----------------------------------------------------------------------
    if (t < 78.80) {
      shot4aGroup.visible = false;
      slopeGroup.visible = true;
      roundBall.visible = true;
      sturdyCube.visible = false;
      dustPuffs.forEach((d) => (d.mesh.visible = false));
      signGroup.scale.setScalar(0.001);
      wombat4c.root.visible = false;

      lights.setMood('outbackDay', 1.0);
      setWhipBlur(0);

      camera.position.set(0.08, 1.38, 4.35);
      camera.lookAt(0.06, 0.85, 0.05);

      const lt = t - 76.15;
      // 0.0 -> 0.45s: Ball drops onto upper-left of slanted boulder
      if (lt < 0.45) {
        const dp = lt / 0.45;
        roundBall.position.set(-0.34, ROCK_TOP_LOCAL + BALL_R + (1 - dp * dp) * 1.15, 0.0);
      } else if (lt < 1.55) {
        // 0.45 -> 1.55s: Accelerates rolling right down the slope!
        const rp = (lt - 0.45) / 1.10;
        const dist = rp * rp * 1.32;
        roundBall.position.set(-0.34 + dist, ROCK_TOP_LOCAL + BALL_R, 0.0);
        roundBall.rotation.z = -dist / BALL_R;
      } else {
        // 1.55 -> 2.65s: Flies off right edge of rock & plunges down out of view!
        const fp = lt - 1.55;
        roundBall.position.set(
          0.98 + fp * 1.45,
          ROCK_TOP_LOCAL + BALL_R - fp * fp * 4.2,
          0.0
        );
        roundBall.rotation.z = -(1.32 + fp * 1.45) / BALL_R;
      }
      return;
    }

    // -----------------------------------------------------------------------
    // SHOT 4C (78.80 - 86.55s): Hero Cube Lands THUD! + Proud Wombat + "INI WILAYAHKU!"
    // -----------------------------------------------------------------------
    shot4aGroup.visible = false;
    slopeGroup.visible = true;
    roundBall.visible = false;
    sturdyCube.visible = true;
    wombat4c.root.visible = true;
    lights.setMood('outbackDay', 1.0);

    const lt = t - 78.80;
    let whipX = 0;
    if (t >= 86.17) {
      const wp = easeInOutCubic((t - 86.17) / 0.38);
      whipX = wp * 5.8;
      setWhipBlur(Math.sin(wp * Math.PI) * 38);
    } else {
      setWhipBlur(0);
    }

    // Smooth crane-back to frame sturdy cube + proud wombat + "INI WILAYAHKU!" wooden sign!
    const cp = easeInOutCubic(Math.min(1, lt / 5.5));
    camera.position.set(
      THREE.MathUtils.lerp(0.08, 0.0, cp) + whipX,
      THREE.MathUtils.lerp(1.38, 1.54, cp),
      THREE.MathUtils.lerp(4.35, 5.15, cp)
    );
    camera.lookAt(whipX * 0.72, 1.02, 0.08);

    // Cube drops cleanly onto rock (0.0 -> 0.42s), lands THUD! with tiny squash, then stays 100% IMMOVABLE!
    const landY = ROCK_TOP_LOCAL + HERO_CUBE_S * 0.5;
    if (lt < 0.42) {
      const dp = lt / 0.42;
      sturdyCube.position.set(-0.22, landY + (1 - dp * dp) * 1.25, 0.0);
      sturdyCube.scale.set(1, 1, 1);
    } else if (lt < 0.68) {
      const sqP = (lt - 0.42) / 0.26;
      const bounce = Math.sin(sqP * Math.PI);
      sturdyCube.position.set(-0.22, landY - bounce * 0.03, 0.0);
      sturdyCube.scale.set(1 + bounce * 0.14, 1 - bounce * 0.18, 1 + bounce * 0.14);
    } else {
      sturdyCube.position.set(-0.22, landY, 0.0);
      sturdyCube.scale.set(1, 1, 1);
    }

    // Impact dust puffs right at THUD (lt in 0.42 -> 0.92s)
    dustPuffs.forEach((d) => {
      if (lt >= 0.42 && lt < 0.96) {
        const p = (lt - 0.42) / 0.54;
        d.mesh.visible = true;
        d.mesh.position.set(
          -0.22 + d.dx * (0.7 + p * 1.6),
          ROCK_TOP_LOCAL + 0.06 + p * 0.18,
          d.dz * (0.7 + p * 1.4)
        );
        d.mesh.scale.setScalar(Math.max(0.001, (1 - p) * 1.15));
      } else {
        d.mesh.visible = false;
      }
    });

    // Proud Wombat trots in cleanly from left and strikes a joyful proud pose!
    const wIn = Math.min(1, Math.max(0, (lt - 1.10) / 1.20));
    wombat4c.root.position.set(THREE.MathUtils.lerp(-2.15, -0.56, easeInOutCubic(wIn)), 0.0, 0.98);
    wombat4c.root.rotation.y = THREE.MathUtils.lerp(1.05, 0.34, wIn);
    wombat4c.setPose({
      time: t,
      walkPhase: t * 12.0,
      walkAmp: wIn < 1 ? 0.9 : 0.0,
      bob: wIn >= 1 ? Math.abs(Math.sin(t * 4.5)) * 0.03 : 0,
      expression: 'proud',
    });

    // 3D Wooden Stake Sign "INI WILAYAHKU!" POPS in right on cue (83.6s -> "'Ini wilayahku!'")!
    if (t >= 83.60) {
      const sp = easeOutBack(Math.min(1, (t - 83.60) / 0.38));
      signGroup.scale.setScalar(Math.max(0.001, sp));
      signGroup.position.set(0.36, 0.86, 0.12);
    } else {
      signGroup.scale.setScalar(0.001);
    }
  }

  return { group, update };
}
