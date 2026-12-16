import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { createToonMaterial, createFlatMaterial, addCrispEdges } from '../toonMaterials.js';
import { createLabelSignTexture } from '../decals.js';
import { createCharacterRig } from '../characterRig.js';
import { getKeycapTexture, createTypewriterPaperTexture } from './qwertyDecals.js';

/**
 * BABAK 3 (45.90s - 65.70s): Eksperimen Sholes & Lahirnya QWERTY
 * - Shot 3A (45.90s - 53.30s): High-angle board redesign! Glowing 3D yellow AHA lightbulb pops above
 *   Sholes's head (aha face!) while frequent red-pair keys POP & fly cleanly to OPPOSITE sides of the board!
 * - Shot 3B (53.30s - 58.05s): Macro cutaway smooth alternating dance! Typebars from far left & far right
 *   swing smoothly without ever colliding -> paper prints "MULUS!" cleanly!
 * - Shot 3C (58.05s - 65.70s): Hero Golden Q-W-E-R-T-Y reveal + sparkling badge "LAHIRNYA QWERTY!"
 *   while Sholes nods happily (^_^) -> Fast horizontal whip-pan into the Digital Era!
 */
export function createQwertyAct3Scene() {
  const group = new THREE.Group();
  group.name = 'QwertyAct3_SholesRedesign';
  group.visible = false;

  const smoothstep = (e0, e1, x) => {
    const t = THREE.MathUtils.clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  };

  // =========================================================================
  // 1. VINTAGE INVENTOR WORKBENCH & TYPEWRITER REDESIGN BOARD
  // =========================================================================
  const wallMat = createToonMaterial(0x745438, { outline: false });
  const benchMat = createToonMaterial(0x9b6b3e, { outlineThickness: 0.0028 });
  const castIronMat = createToonMaterial(0x232832, { outlineThickness: 0.0032 });
  const brassMat = createToonMaterial(0xdba53a, { outlineThickness: 0.0028 });
  const steelBarMat = createToonMaterial(0xd0dae6, { outlineThickness: 0.0026 });
  const activeBarMat = createToonMaterial(0x59f09e, { outlineThickness: 0.0028, emissive: 0x2ecc71, emissiveIntensity: 0.3 });

  const backWall = new THREE.Mesh(new THREE.BoxGeometry(10, 8, 0.25), wallMat);
  backWall.position.set(0, 2.5, -2.5);
  group.add(backWall);

  const bench = new THREE.Mesh(new RoundedBoxGeometry(5.2, 0.20, 2.4, 3, 0.03), benchMat);
  bench.position.set(0, -0.10, 0.0);
  bench.receiveShadow = true;
  group.add(bench);

  // Typewriter assembly centered on bench (compact so Sholes + lightbulb stand 100% clear above paper!)
  const twGroup = new THREE.Group();
  twGroup.position.set(0, 0, 0.38);
  twGroup.scale.setScalar(0.84);
  group.add(twGroup);

  const twBase = new THREE.Mesh(new RoundedBoxGeometry(2.24, 0.30, 1.50, 3, 0.04), castIronMat);
  twBase.position.set(0, 0.15, 0.05);
  twGroup.add(twBase);

  const brassTrim = new THREE.Mesh(new RoundedBoxGeometry(2.28, 0.05, 1.54, 2, 0.015), brassMat);
  brassTrim.position.set(0, 0.29, 0.05);
  twGroup.add(brassTrim);

  // Paper roller + clean "MULUS!" sheet
  const platen = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 2.08, 24), createToonMaterial(0x2e3440, { outlineThickness: 0.0026 }));
  platen.rotation.z = Math.PI / 2;
  platen.position.set(0, 0.72, -0.52);
  twGroup.add(platen);

  const paperSheet = new THREE.Mesh(
    new THREE.PlaneGeometry(1.16, 0.52),
    createFlatMaterial(0xffffff, { map: createTypewriterPaperTexture('smooth'), side: THREE.DoubleSide })
  );
  paperSheet.position.set(0, 0.86, -0.56);
  paperSheet.rotation.x = -0.15;
  twGroup.add(paperSheet);

  const inkRibbon = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.075, 0.015), createToonMaterial(0x18181d, { outline: false }));
  inkRibbon.position.set(0, 0.68, -0.33);
  twGroup.add(inkRibbon);

  // =========================================================================
  // 2. ANIMATED REARRANGING KEYCAPS: FREQUENT PAIRS FLY FAR APART -> Q-W-E-R-T-Y!
  // =========================================================================
  // 6 Hero Top-Row Keys that physically swap & separate cleanly into Q - W - E - R - T - Y!
  const finalLetters = ['Q', 'W', 'E', 'R', 'T', 'Y'];
  // Starting positions before Sholes separates frequent neighbors (e.g. T next to R/E, Q/W scrambled)
  const startSlots = [3, 4, 1, 2, 0, 5]; // Permuted slots so keys arc visibly across left & right!
  const heroKeys = [];

  for (let i = 0; i < 6; i++) {
    const kGroup = new THREE.Group();
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.152, 0.156, 0.065, 22), brassMat);
    kGroup.add(rim);

    const capMat = createFlatMaterial(0xffffff, { map: getKeycapTexture(finalLetters[i], 'vintage') });
    const capTop = new THREE.Mesh(new THREE.CircleGeometry(0.136, 22), capMat);
    capTop.rotation.x = -Math.PI / 2;
    capTop.position.y = 0.036;
    kGroup.add(capTop);

    const startX = (startSlots[i] - 2.5) * 0.33;
    const endX = (i - 2.5) * 0.33;
    kGroup.position.set(startX, 0.40, 0.30);
    twGroup.add(kGroup);

    heroKeys.push({
      group: kGroup,
      capMat,
      letter: finalLetters[i],
      startX,
      endX,
      isHotPair: i === 2 || i === 3 || i === 4, // E, R, T highlight red first before separating!
      curStyle: 'vintage',
    });
  }

  // Supporting bottom row keys (A S D F G H)
  ['A', 'S', 'D', 'F', 'G', 'H'].forEach((ch, i) => {
    const kg = new THREE.Group();
    kg.position.set((i - 2.5) * 0.29, 0.34, 0.58);
    kg.add(new THREE.Mesh(new THREE.CylinderGeometry(0.118, 0.12, 0.05, 18), brassMat));
    const top = new THREE.Mesh(new THREE.CircleGeometry(0.104, 18), createFlatMaterial(0xffffff, { map: getKeycapTexture(ch, 'vintage') }));
    top.rotation.x = -Math.PI / 2;
    top.position.y = 0.028;
    kg.add(top);
    twGroup.add(kg);
  });

  // =========================================================================
  // 3. SMOOTH NON-COLLIDING TYPEBARS (Shot 3B Smooth Alternating Dance!)
  // =========================================================================
  const basketGroup = new THREE.Group();
  basketGroup.position.set(0, 0.36, -0.04);
  twGroup.add(basketGroup);

  const typebars = [];
  const barCount = 7;
  for (let i = 0; i < barCount; i++) {
    const fanAngle = THREE.MathUtils.lerp(-0.82, 0.82, i / (barCount - 1));
    const anchor = new THREE.Group();
    anchor.position.set(Math.sin(fanAngle) * 0.66, 0, Math.cos(fanAngle) * 0.22 - 0.10);
    anchor.rotation.y = -fanAngle;

    const hinge = new THREE.Group();
    anchor.add(hinge);

    const mat = steelBarMat.clone();
    mat.userData.outlineParameters = { thickness: 0.0026, color: [0.06, 0.06, 0.08], alpha: 1, visible: true, keepAlive: true };
    const arm = new THREE.Mesh(new RoundedBoxGeometry(0.042, 0.56, 0.028, 2, 0.008), mat);
    arm.position.y = 0.28;
    hinge.add(arm);
    const slug = new THREE.Mesh(new RoundedBoxGeometry(0.088, 0.10, 0.065, 2, 0.01), mat);
    slug.position.set(0, 0.58, -0.02);
    hinge.add(slug);

    hinge.rotation.x = 1.18;
    basketGroup.add(anchor);
    typebars.push({ hinge, mat, idx: i });
  }

  // =========================================================================
  // 4. SHOLES CHARACTER RIG + GLOWING 3D YELLOW "AHA!" LIGHTBULB!
  // =========================================================================
  const sholes = createCharacterRig({
    shirtColor: 0x4b3626,
    pantsColor: 0x2a2420,
    skinColor: 0xf4c7a0,
    archetype: 'sholes',
  });
  sholes.root.position.set(0.0, -0.02, -0.92);
  sholes.root.scale.setScalar(1.06);
  sholes.setExpression('aha');
  group.add(sholes.root);

  // 3D Glowing Yellow Lightbulb right beside Sholes's head (100% unobstructed!)
  const bulbGroup = new THREE.Group();
  bulbGroup.position.set(0.58, 1.78, -0.85);
  group.add(bulbGroup);

  const bulbGlass = new THREE.Mesh(
    new THREE.SphereGeometry(0.15, 20, 16),
    createToonMaterial(0xffe047, { outlineThickness: 0.0030, emissive: 0xffb300, emissiveIntensity: 0.8 })
  );
  bulbGlass.position.y = 0.14;
  bulbGroup.add(bulbGlass);
  const bulbBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.075, 0.065, 0.10, 14),
    createToonMaterial(0x526074, { outlineThickness: 0.0024 })
  );
  bulbGroup.add(bulbBase);

  const bulbRayMat = createFlatMaterial(0xffe047, { transparent: true, opacity: 0.9 });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const ray = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.026, 0.02), bulbRayMat);
    ray.position.set(Math.cos(a) * 0.26, 0.14 + Math.sin(a) * 0.26, 0);
    ray.rotation.z = a;
    bulbGroup.add(ray);
  }

  // =========================================================================
  // 5. CRISP 2D INDONESIAN CALLOUT DECALS
  // =========================================================================
  const makeSign = (tex, w, h, x, y, z) => {
    const mat = createFlatMaterial(0xffffff, { map: tex, transparent: true, opacity: 0, depthWrite: false });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    mesh.position.set(x, y, z);
    mesh.renderOrder = 14;
    group.add(mesh);
    return { mesh, mat };
  };

  const sepSign = makeSign(
    createLabelSignTexture('DIPISAH JAUH!', { bgColor: '#FFE055', subtext: 'PASANGAN HURUF SERING DIPAKAI', width: 660, height: 192 }),
    1.85, 0.54, 0.0, 2.38, -0.45
  );
  const smoothSign = makeSign(
    createLabelSignTexture('MULUS & ANTI MACET!', { bgColor: '#59F09E', subtext: 'BATANG BESI BERGANTIAN JAUH', width: 660, height: 192 }),
    1.28, 0.38, 0.0, 1.28, 0.15
  );
  const qwertyBornSign = makeSign(
    createLabelSignTexture('LAHIRNYA QWERTY!', { bgColor: '#FFD740', subtext: 'AGAR MESIN TIK TIDAK NYANGKUT', width: 660, height: 192 }),
    1.90, 0.55, 0.0, 2.38, -0.45
  );

  function setKeyStyle(k, style) {
    if (k.curStyle !== style) {
      k.curStyle = style;
      k.capMat.map = getKeycapTexture(k.letter, style);
      k.capMat.needsUpdate = true;
    }
  }

  // =========================================================================
  // DETERMINISTIC UPDATE AT TIME t (45.90s - 65.70s)
  // =========================================================================
  function update(t, camera, lights) {
    let whipBlurPx = 0;

    sepSign.mat.opacity = 0;
    smoothSign.mat.opacity = 0;
    qwertyBornSign.mat.opacity = 0;

    // Lightbulb pops on during Shot 3A (46.30s - 53.15s)!
    const bulbIn = smoothstep(46.25, 46.65, t) * (1.0 - smoothstep(52.85, 53.25, t));
    bulbGroup.visible = bulbIn > 0.02;
    bulbGroup.scale.setScalar(0.2 + 0.8 * bulbIn);
    bulbGroup.position.y = 1.78 + Math.sin(t * 5.0) * 0.04;

    // Hero Keycaps physical separation arc (48.80s -> 52.30s) -> gleaming gold QWERTY (58.05s+)!
    heroKeys.forEach((k, i) => {
      const moveStart = 48.80 + i * 0.24;
      const moveP = smoothstep(moveStart, moveStart + 1.05, t);
      const arcY = Math.sin(moveP * Math.PI) * (0.42 + (i % 2) * 0.14);
      const x = THREE.MathUtils.lerp(k.startX, k.endX, moveP);

      let glowPulseY = 0;
      if (t >= 58.10) {
        const hitDt = t - (58.30 + i * 0.14);
        if (hitDt >= 0 && hitDt < 0.45) {
          glowPulseY = Math.sin((hitDt / 0.45) * Math.PI) * 0.12;
        }
      }

      k.group.position.set(x, 0.40 + arcY + glowPulseY, 0.30);

      if (t >= 58.05) {
        setKeyStyle(k, glowPulseY > 0.02 ? 'goldActive' : 'gold');
      } else if (t >= 47.40 && t < moveStart + 0.85 && k.isHotPair) {
        setKeyStyle(k, 'red');
      } else if (moveP >= 0.85) {
        setKeyStyle(k, 'gold');
      } else {
        setKeyStyle(k, 'vintage');
      }
    });

    // Smooth alternating far-apart typebar dance during Shot 3B (53.30s - 58.05s)!
    // Order alternates FAR LEFT <-> FAR RIGHT: [0, 6, 1, 5, 2, 4] — zero adjacent strikes!
    const danceOrder = [0, 6, 1, 5, 2, 4, 0, 6];
    const danceRate = 3.2;
    typebars.forEach((tb) => {
      let strike = 0;
      if (t >= 53.30 && t < 58.20) {
        const phase = (t - 53.30) * danceRate;
        const stepIdx = Math.floor(phase) % danceOrder.length;
        const frac = phase - Math.floor(phase);
        if (danceOrder[stepIdx] === tb.idx) {
          strike = Math.sin(frac * Math.PI);
        }
      }
      tb.hinge.rotation.x = THREE.MathUtils.lerp(1.18, -0.15, strike * strike);
      if (strike > 0.35) {
        tb.mat.color.setHex(0x59f09e);
        tb.mat.emissive.setHex(0x2ecc71);
        tb.mat.emissiveIntensity = 0.35;
      } else {
        tb.mat.color.setHex(0xd0dae6);
        tb.mat.emissive.setHex(0x000000);
        tb.mat.emissiveIntensity = 0;
      }
    });

    // Paper gently scrolls upward during smooth typing
    paperSheet.position.y = 0.86 + smoothstep(53.30, 58.05, t) * 0.14;

    // Sholes expression & animation
    if (t < 53.30) {
      sholes.setExpression('aha');
      const wave = Math.sin(t * 4.5);
      sholes.updatePose(t, {
        idleAmp: 1.0,
        headRotX: 0.14,
        leftArmX: -0.75 + wave * 0.18,
        rightArmX: -0.75 - wave * 0.18,
        leftArmZ: 0.25,
        rightArmZ: -0.25,
        leftElbowX: -0.35,
        rightElbowX: -0.35,
      });
    } else {
      sholes.setExpression('happy');
      const nod = Math.sin(t * 4.0) * 0.08;
      sholes.updatePose(t, {
        idleAmp: 1.1,
        headRotX: 0.06 + nod,
        leftArmZ: 0.45,
        rightArmZ: -0.45,
        leftArmX: -0.22,
        rightArmX: -0.22,
      });
    }

    // -----------------------------------------------------------------------
    // SHOT DIRECTOR CAMERA MOVES
    // -----------------------------------------------------------------------
    if (t < 53.30) {
      // SHOT 3A: High-angle Redesign Board + Full Sholes AHA! + Lightbulb + Keys flying far apart
      const p = smoothstep(45.90, 53.00, t);
      camera.fov = 45;
      camera.position.set(
        0.0,
        THREE.MathUtils.lerp(1.92, 2.15, p),
        THREE.MathUtils.lerp(4.75, 4.45, p)
      );
      camera.lookAt(0.0, THREE.MathUtils.lerp(1.02, 0.96, p), -0.15);
      sepSign.mat.opacity = smoothstep(49.10, 49.60, t) * (1.0 - smoothstep(52.80, 53.25, t));
      lights.setMood('workshop');
    } else if (t < 58.05) {
      // SHOT 3B: Macro Cutaway Smooth Alternating Typebar Dance (badge 100% inside 9:16 frame!)
      const p = smoothstep(53.30, 54.15, t);
      camera.fov = 43;
      camera.position.set(
        0.0,
        THREE.MathUtils.lerp(2.15, 1.50, p),
        THREE.MathUtils.lerp(4.45, 3.05, p)
      );
      camera.lookAt(0.0, 0.66, 0.0);
      smoothSign.mat.opacity = smoothstep(53.95, 54.45, t) * (1.0 - smoothstep(57.60, 58.00, t));
      lights.setMood('workshop');
    } else {
      // SHOT 3C: Hero Golden QWERTY Reveal + Sholes Proud Nod -> Fast Horizontal Whip-Pan to Modern Era!
      const p = smoothstep(58.05, 65.20, t);
      let exitWhipX = 0;
      if (t >= 65.28) {
        const wp = THREE.MathUtils.clamp((t - 65.28) / 0.42, 0, 1);
        exitWhipX = smoothstep(65.28, 65.70, t) * 5.0;
        whipBlurPx = Math.sin(wp * Math.PI) * 28;
      }

      camera.fov = 45;
      camera.position.set(
        0.0 + exitWhipX,
        THREE.MathUtils.lerp(1.75, 1.68, p),
        THREE.MathUtils.lerp(4.75, 4.35, p)
      );
      camera.lookAt(0.0 + exitWhipX, 0.96, -0.15);
      qwertyBornSign.mat.opacity = smoothstep(58.45, 58.95, t);
      lights.setMood('workshop');
    }

    camera.updateProjectionMatrix();
    return { whipBlurPx };
  }

  return { group, update };
}
