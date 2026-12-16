import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { createToonMaterial, createFlatMaterial, addCrispEdges } from '../toonMaterials.js';
import { createLabelSignTexture } from '../decals.js';
import { createCharacterRig } from '../characterRig.js';
import { getKeycapTexture, createTypewriterPaperTexture } from './qwertyDecals.js';

/**
 * BABAK 2 (17.60s - 45.90s): Mesin Tik Pertama & Bencana Batang Besi Macet
 * - Shot 2A (17.60s - 28.75s): Warm 1870s vintage wood workshop with soft golden sunbeams + dust motes.
 *   Christopher Latham Sholes (vintage brown coat + mustache + spectacles + happy ^_^) stands proudly
 *   beside his black-and-brass antique 3D typewriter with round ivory A-B-C-D-E keys!
 * - Shot 2B (28.75s - 33.05s): Close-up on A-B-C-D-E keys as Sholes's hands type rapidly klak-klak-klak!
 * - Shot 2C (33.05s - 45.90s): Macro Mechanical Cutaway! Top casing fades translucent -> steel typebars
 *   swing up to strike inked ribbon & paper -> 2 adjacent red-hot typebars collide KRAK! & jam crookedly
 *   mid-air with sparks + red "MACET!" decal -> quick tilt up to Sholes PANICKED!
 */
export function createQwertyAct2Scene() {
  const group = new THREE.Group();
  group.name = 'QwertyAct2_TypewriterJam';
  group.visible = false;

  const smoothstep = (e0, e1, x) => {
    const t = THREE.MathUtils.clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  };

  // =========================================================================
  // 1. 1870s VINTAGE WOOD WORKSHOP DIORAMA + SOFT VOLUMETRIC SUNBEAMS
  // =========================================================================
  const wallWoodMat = createToonMaterial(0x7c5a3c, { outline: false });
  const benchWoodMat = createToonMaterial(0x9b6b3e, { outlineThickness: 0.0028 });
  const castIronMat = createToonMaterial(0x232832, { outlineThickness: 0.0032 });
  const brassMat = createToonMaterial(0xdba53a, { outlineThickness: 0.0028 });
  const steelBarMat = createToonMaterial(0xc8d2e0, { outlineThickness: 0.0026 });
  const jamBarMat = createToonMaterial(0xff5252, { outlineThickness: 0.0030, emissive: 0xc62828, emissiveIntensity: 0.35 });

  // Warm vintage wood plank wall backdrop
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(10, 8, 0.25), wallWoodMat);
  backWall.position.set(0, 2.5, -2.5);
  group.add(backWall);

  // Subtle horizontal wood wainscot plank seams
  for (let py = 0.2; py <= 4.2; py += 0.85) {
    const plank = new THREE.Mesh(new THREE.BoxGeometry(9.8, 0.04, 0.04), createToonMaterial(0x5c3e26, { outline: false }));
    plank.position.set(0, py, -2.36);
    group.add(plank);
  }

  // Heavy Oak Inventor's Workbench (top at y = 0.0)
  const bench = new THREE.Mesh(new RoundedBoxGeometry(5.2, 0.20, 2.4, 3, 0.03), benchWoodMat);
  bench.position.set(0, -0.10, 0.0);
  bench.receiveShadow = true;
  addCrispEdges(bench, 35, 0x3b2412, 0.65);
  group.add(bench);

  // Vintage framed wall plaque "BENGKEL 1870"
  const workshopPlaque = new THREE.Mesh(
    new THREE.PlaneGeometry(1.75, 0.52),
    createFlatMaterial(0xffffff, {
      map: createLabelSignTexture('1870 • SHOLES', { bgColor: '#F5E6C4', textColor: '#2B1F14', borderColor: '#2B1F14', subtext: 'MESIN TIK PERTAMA', width: 640, height: 192 }),
    })
  );
  workshopPlaque.position.set(0, 2.22, -2.30);
  group.add(workshopPlaque);

  // Feathered warm workshop sunbeams
  const sbCanvas = document.createElement('canvas');
  sbCanvas.width = 128;
  sbCanvas.height = 256;
  const sbCtx = sbCanvas.getContext('2d');
  const hGrad = sbCtx.createLinearGradient(0, 0, 128, 0);
  hGrad.addColorStop(0.0, 'rgba(255, 230, 160, 0)');
  hGrad.addColorStop(0.5, 'rgba(255, 230, 160, 1)');
  hGrad.addColorStop(1.0, 'rgba(255, 230, 160, 0)');
  sbCtx.fillStyle = hGrad;
  sbCtx.fillRect(0, 0, 128, 256);
  sbCtx.globalCompositeOperation = 'destination-in';
  const vGrad = sbCtx.createLinearGradient(0, 0, 0, 256);
  vGrad.addColorStop(0.0, 'rgba(255,255,255,0)');
  vGrad.addColorStop(0.2, 'rgba(255,255,255,0.9)');
  vGrad.addColorStop(0.8, 'rgba(255,255,255,0.45)');
  vGrad.addColorStop(1.0, 'rgba(255,255,255,0)');
  sbCtx.fillStyle = vGrad;
  sbCtx.fillRect(0, 0, 128, 256);
  const sbTex = new THREE.CanvasTexture(sbCanvas);
  sbTex.colorSpace = THREE.SRGBColorSpace;
  const sunbeamMat = createFlatMaterial(0xffffff, {
    map: sbTex,
    transparent: true,
    opacity: 0.24,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  [-0.9, 0.35].forEach((sx) => {
    const beam = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 4.6), sunbeamMat);
    beam.position.set(sx, 1.8, -1.65);
    beam.rotation.z = -0.34;
    group.add(beam);
  });

  // Floating vintage golden dust motes
  const motes = [];
  const moteMat = createFlatMaterial(0xffe9a8, { transparent: true, opacity: 0.6, depthWrite: false });
  for (let i = 0; i < 20; i++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), moteMat);
    const seed = (i + 1) * 1.618;
    const bx = Math.sin(seed * 11.7) * 1.9;
    const by = 0.25 + (Math.cos(seed * 8.1) * 0.5 + 0.5) * 2.4;
    const bz = -1.4 + (Math.sin(seed * 5.9) * 0.5 + 0.5) * 2.0;
    m.position.set(bx, by, bz);
    group.add(m);
    motes.push({ mesh: m, bx, by, bz, phase: seed * 2.1 });
  }

  // =========================================================================
  // 2. ANTIQUE 1870s CAST-IRON & BRASS TYPEWRITER (Compact hero scale so Sholes's
  //    mustache, spectacles & expressions stand 100% CLEAR above the paper!)
  // =========================================================================
  const twGroup = new THREE.Group();
  twGroup.position.set(0.0, 0.0, 0.36);
  twGroup.scale.setScalar(0.84);
  group.add(twGroup);

  // Lower cast-iron base chassis (always solid!)
  const twBase = new THREE.Mesh(new RoundedBoxGeometry(2.15, 0.32, 1.48, 3, 0.04), castIronMat);
  twBase.position.set(0, 0.16, 0.05);
  twBase.castShadow = true;
  twGroup.add(twBase);

  // Brass decorative front rim & side knobs
  const brassTrim = new THREE.Mesh(new RoundedBoxGeometry(2.19, 0.055, 1.52, 2, 0.015), brassMat);
  brassTrim.position.set(0, 0.30, 0.05);
  twGroup.add(brassTrim);

  // Upper Typebar Hood Casing (fades cleanly translucent during Shot 2C cutaway!)
  const hoodMat = createToonMaterial(0x1f242e, { outlineThickness: 0.0030, transparent: true, opacity: 1.0 });
  const twHood = new THREE.Mesh(new RoundedBoxGeometry(2.08, 0.42, 0.78, 3, 0.05), hoodMat);
  twHood.position.set(0, 0.50, -0.24);
  twGroup.add(twHood);

  // Cylindrical Rubber Paper Platen Roller at back + Brass Crank Knobs
  const platen = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 2.05, 24), createToonMaterial(0x2e3440, { outlineThickness: 0.0026 }));
  platen.rotation.z = Math.PI / 2;
  platen.position.set(0, 0.72, -0.52);
  twGroup.add(platen);

  [-1.12, 1.12].forEach((kx) => {
    const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.14, 16), brassMat);
    knob.rotation.z = Math.PI / 2;
    knob.position.set(kx, 0.72, -0.52);
    twGroup.add(knob);
  });

  // Inked Typewriter Ribbon Spools + Black-Red Ink Ribbon Strip directly in front of Platen!
  [-0.78, 0.78].forEach((sx) => {
    const spool = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.08, 18), brassMat);
    spool.position.set(sx, 0.56, -0.34);
    twGroup.add(spool);
  });
  const inkRibbon = new THREE.Mesh(
    new THREE.BoxGeometry(1.56, 0.08, 0.015),
    createToonMaterial(0x18181d, { outline: false })
  );
  inkRibbon.position.set(0, 0.68, -0.33);
  twGroup.add(inkRibbon);

  // Compact rolled white paper (switches from clean 1870 ABCDE to jammed only when KRAK! happens at 42.35s!)
  const cleanPaperTex = createTypewriterPaperTexture('abcde');
  const jammedPaperTex = createTypewriterPaperTexture('jammed');
  const paperMat = createFlatMaterial(0xffffff, { map: cleanPaperTex, side: THREE.DoubleSide });
  const paperSheet = new THREE.Mesh(new THREE.PlaneGeometry(1.16, 0.52), paperMat);
  paperSheet.position.set(0, 0.88, -0.56);
  paperSheet.rotation.x = -0.15;
  twGroup.add(paperSheet);

  // Antique Round Ivory Keys: TOP ROW = A - B - C - D - E - F! (Alphabetical!)
  const abcRow = ['A', 'B', 'C', 'D', 'E', 'F'];
  const row2 = ['G', 'H', 'I', 'J', 'K', 'L'];
  const keysRow1 = [];

  function makeVintageRoundKey(letter, x, y, z, isHero = false) {
    const kGroup = new THREE.Group();
    kGroup.position.set(x, y, z);

    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.14, 8), brassMat);
    stem.position.y = -0.06;
    kGroup.add(stem);

    const rim = new THREE.Mesh(
      new THREE.CylinderGeometry(isHero ? 0.145 : 0.12, isHero ? 0.148 : 0.122, 0.055, 20),
      brassMat
    );
    kGroup.add(rim);

    const capTop = new THREE.Mesh(
      new THREE.CircleGeometry(isHero ? 0.13 : 0.108, 20),
      createFlatMaterial(0xffffff, { map: getKeycapTexture(letter, isHero ? 'gold' : 'vintage') })
    );
    capTop.rotation.x = -Math.PI / 2;
    capTop.position.y = 0.030;
    kGroup.add(capTop);

    twGroup.add(kGroup);
    return { group: kGroup, baseY: y };
  }

  abcRow.forEach((ch, i) => {
    keysRow1.push(makeVintageRoundKey(ch, (i - 2.5) * 0.315, 0.42, 0.30, true));
  });
  row2.forEach((ch, i) => {
    makeVintageRoundKey(ch, (i - 2.5) * 0.285, 0.35, 0.58, false);
  });
  // Antique wooden spacebar
  const spaceBar = new THREE.Mesh(new RoundedBoxGeometry(1.15, 0.06, 0.12, 2, 0.015), createToonMaterial(0x4a2f1b, { outlineThickness: 0.0024 }));
  spaceBar.position.set(0, 0.30, 0.78);
  twGroup.add(spaceBar);

  // =========================================================================
  // 3. INTERNAL STEEL TYPEBARS ("BATANG BESI") — SEMICIRCULAR BASKET INSIDE CAVITY!
  //    7 steel arms arranged in an arc; adjacent bars #3 & #4 COLLIDE & JAM mid-air!
  // =========================================================================
  const basketGroup = new THREE.Group();
  basketGroup.position.set(0, 0.38, -0.04);
  twGroup.add(basketGroup);

  const typebars = [];
  const barCount = 7;
  for (let i = 0; i < barCount; i++) {
    // Fan angle from left (-0.75 rad) to right (+0.75 rad)
    const fanAngle = THREE.MathUtils.lerp(-0.78, 0.78, i / (barCount - 1));
    const isJamPair = i === 3 || i === 4;

    const anchor = new THREE.Group();
    anchor.position.set(Math.sin(fanAngle) * 0.62, 0, Math.cos(fanAngle) * 0.22 - 0.10);
    anchor.rotation.y = -fanAngle; // Aims straight toward center strike point at ribbon!

    const hinge = new THREE.Group();
    anchor.add(hinge);

    const mat = isJamPair ? jamBarMat : steelBarMat;
    const arm = new THREE.Mesh(new RoundedBoxGeometry(0.042, 0.56, 0.028, 2, 0.008), mat);
    arm.position.set(0, 0.28, 0);
    hinge.add(arm);

    // Hammer slug tip at top of typebar
    const slug = new THREE.Mesh(new RoundedBoxGeometry(0.088, 0.10, 0.065, 2, 0.01), mat);
    slug.position.set(0, 0.58, -0.02);
    hinge.add(slug);

    // Resting pose: tilted forward flat in basket (+1.18 rad around X)
    // Strike pose: swung upright to hit ink ribbon (-0.18 rad around X)
    hinge.rotation.x = 1.18;

    basketGroup.add(anchor);
    typebars.push({ anchor, hinge, idx: i, isJamPair, fanAngle });
  }

  // 3D Impact Spark Burst right where adjacent bars #3 & #4 collide mid-air!
  const sparkGroup = new THREE.Group();
  sparkGroup.position.set(0.04, 0.78, -0.22);
  twGroup.add(sparkGroup);
  const sparkMat = createFlatMaterial(0xffd740, { transparent: true, opacity: 0, depthWrite: false });
  const sparkRays = [];
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2;
    const r = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.036, 0.036), sparkMat);
    r.rotation.z = a;
    sparkGroup.add(r);
    sparkRays.push({ mesh: r, angle: a });
  }

  // Bold Red Comic Decal: "MACET!" sized cleanly inside 9:16 macro view!
  const macetMat = createFlatMaterial(0xffffff, {
    map: createLabelSignTexture('MACET!', { bgColor: '#E53935', textColor: '#FFFFFF', borderColor: '#FFE055', subtext: 'BATANG BESI BERTABRAKAN', width: 620, height: 196 }),
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const macetSign = new THREE.Mesh(new THREE.PlaneGeometry(1.36, 0.43), macetMat);
  macetSign.position.set(0, 1.16, 0.08);
  macetSign.renderOrder = 14;
  twGroup.add(macetSign);

  // =========================================================================
  // 4. CHRISTOPHER LATHAM SHOLES (Standing tall & 100% unobstructed behind typewriter!)
  // =========================================================================
  const sholes = createCharacterRig({
    shirtColor: 0x4b3626, // Dark vintage brown coat
    pantsColor: 0x2a2420,
    skinColor: 0xf4c7a0,
    archetype: 'sholes',
  });
  sholes.root.position.set(0.0, -0.04, -0.92);
  sholes.root.scale.setScalar(1.06);
  sholes.setExpression('happy');
  group.add(sholes.root);

  // =========================================================================
  // DETERMINISTIC UPDATE AT TIME t (17.60s - 45.90s)
  // =========================================================================
  function update(t, camera, lights) {
    let whipBlurPx = 0;

    // Dust motes drift
    motes.forEach((m) => {
      m.mesh.position.x = m.bx + Math.sin(t * 0.8 + m.phase) * 0.08;
      m.mesh.position.y = m.by + Math.cos(t * 0.65 + m.phase) * 0.10;
    });

    // Entry whip-pan settle (17.60s - 17.95s)
    let entryWhipX = 0;
    if (t < 17.95) {
      const wp = (t - 17.60) / 0.35;
      entryWhipX = -(1.0 - smoothstep(17.60, 17.95, t)) * 4.2;
      whipBlurPx = Math.sin((1.0 - wp) * Math.PI * 0.5) * 24;
    }

    // Reset transient FX
    sparkMat.opacity = 0;
    macetMat.opacity = 0;

    // Top hood fades cleanly translucent during Shot 2C cutaway (33.05s+)!
    const cutP = smoothstep(33.10, 34.10, t);
    hoodMat.opacity = THREE.MathUtils.lerp(1.0, 0.16, cutP);
    hoodMat.depthWrite = hoodMat.opacity > 0.7;
    if (hoodMat.userData?.outlineParameters) {
      hoodMat.userData.outlineParameters.visible = hoodMat.opacity > 0.7;
    }

    // -----------------------------------------------------------------------
    // KEY PRESSES & INTERNAL TYPEBAR CHOREOGRAPHY
    // -----------------------------------------------------------------------
    const isTypingFast = t >= 28.75 && t < 42.35;
    const isJammed = t >= 42.35;

    // Swap paper texture from clean to jammed right at the collision moment!
    const targetPaper = isJammed ? jammedPaperTex : cleanPaperTex;
    if (paperMat.map !== targetPaper) {
      paperMat.map = targetPaper;
      paperMat.needsUpdate = true;
    }

    // Animate round A-B-C-D-E keys tapping briskly during Shot 2B & early 2C
    keysRow1.forEach((k, idx) => {
      let press = 0;
      if (isTypingFast) {
        const speed = t < 39.0 ? 8.5 : 13.5;
        const wave = Math.sin(t * speed + idx * 1.45);
        press = wave > 0.55 ? (wave - 0.55) * 0.12 : 0;
      }
      k.group.position.y = k.baseY - press;
    });

    // Animate internal steel typebars!
    typebars.forEach((tb) => {
      if (t < 33.10) {
        tb.hinge.rotation.x = 1.18;
        tb.hinge.rotation.z = 0;
      } else if (t < 39.10) {
        // Single typebars swing cleanly one-by-one hitting ink ribbon!
        const cyc = ((t - 33.10) * 1.65) % barCount;
        const dist = Math.abs(cyc - tb.idx);
        const strike = Math.max(0, 1.0 - dist * 1.8);
        tb.hinge.rotation.x = THREE.MathUtils.lerp(1.18, -0.15, strike * strike);
        tb.hinge.rotation.z = 0;
      } else if (t < 42.35) {
        // Adjacent red bars #3 and #4 accelerate simultaneously upward toward collision!
        if (tb.isJamPair) {
          const p = smoothstep(41.20, 42.35, t);
          tb.hinge.rotation.x = THREE.MathUtils.lerp(1.18, 0.36, p);
          tb.hinge.rotation.z = 0;
        } else {
          tb.hinge.rotation.x = 1.18;
          tb.hinge.rotation.z = 0;
        }
      } else {
        // KRAK! JAMMED CROOKEDLY TOGETHER MID-AIR!
        if (tb.isJamPair) {
          const jDt = t - 42.35;
          const jitter = Math.exp(-jDt * 6.0) * Math.sin(jDt * 45.0) * 0.06;
          tb.hinge.rotation.x = 0.36 + jitter;
          // Jammed leaning into each other!
          tb.hinge.rotation.z = (tb.idx === 3 ? -0.22 : 0.22) + jitter;
        } else {
          tb.hinge.rotation.x = 1.18;
          tb.hinge.rotation.z = 0;
        }
      }
    });

    // Collision Sparks & "MACET!" Comic Sticker right at t = 42.35s!
    if (isJammed) {
      const jDt = t - 42.35;
      if (jDt < 0.70) {
        const sp = jDt / 0.70;
        sparkMat.opacity = (1.0 - sp) * 0.98;
        sparkRays.forEach((r) => {
          const d = 0.08 + sp * 0.44;
          r.mesh.position.set(Math.cos(r.angle) * d, Math.sin(r.angle) * d, 0);
        });
      }
      const mPop = smoothstep(42.35, 42.68, t);
      macetMat.opacity = mPop;
      macetSign.scale.setScalar(0.75 + 0.25 * mPop);
    }

    // -----------------------------------------------------------------------
    // SHOLES EXPRESSION & POSE
    // -----------------------------------------------------------------------
    if (t < 28.75) {
      sholes.setExpression('happy');
      sholes.updatePose(t, {
        idleAmp: 1.0,
        headRotX: 0.06,
        leftArmZ: 0.32,
        rightArmZ: -0.32,
        leftArmX: -0.25,
        rightArmX: -0.25,
      });
    } else if (t < 42.35) {
      sholes.setExpression('neutral');
      const tap = Math.sin(t * 16.0);
      sholes.updatePose(t, {
        idleAmp: 0.6,
        headRotX: 0.22,
        leftArmX: -0.82 + tap * 0.14,
        rightArmX: -0.82 - tap * 0.14,
        leftArmZ: 0.16,
        rightArmZ: -0.16,
        leftElbowX: -0.45,
        rightElbowX: -0.45,
      });
    } else {
      sholes.setExpression('panicked');
      const pP = smoothstep(42.35, 42.75, t);
      sholes.updatePose(t, {
        idleAmp: 0.4,
        bodyTiltZ: Math.sin(t * 24.0) * 0.03 * pP,
        leftArmZ: 0.20 + pP * 2.15,
        rightArmZ: -0.20 - pP * 2.15,
        leftElbowX: -0.65 * pP,
        rightElbowX: -0.65 * pP,
      });
    }

    // -----------------------------------------------------------------------
    // SHOT DIRECTOR CAMERA MOVES
    // -----------------------------------------------------------------------
    if (t < 28.75) {
      // SHOT 2A: Warm 1870s Workshop Hero Medium Shot — Full Sholes (face + mustache + glasses) + A-B-C-D-E Typewriter!
      const p = smoothstep(17.95, 28.60, t);
      camera.fov = 44;
      camera.position.set(
        THREE.MathUtils.lerp(-0.22, 0.12, p) + entryWhipX,
        THREE.MathUtils.lerp(1.72, 1.62, p),
        THREE.MathUtils.lerp(4.95, 4.35, p)
      );
      camera.lookAt(
        0.0 + entryWhipX,
        THREE.MathUtils.lerp(0.95, 0.88, p),
        -0.15
      );
      lights.setMood('workshop');
    } else if (t < 33.05) {
      // SHOT 2B: Crisp Close-Up on Rapid Typing over Round Ivory A-B-C-D-E Keys!
      const p = smoothstep(28.75, 32.95, t);
      camera.fov = 42;
      camera.position.set(
        THREE.MathUtils.lerp(0.12, 0.0, p),
        THREE.MathUtils.lerp(1.62, 1.52, p),
        THREE.MathUtils.lerp(3.55, 3.15, p)
      );
      camera.lookAt(0.0, 0.52, 0.30);
      lights.setMood('workshop');
    } else if (t < 43.75) {
      // SHOT 2C PART 1: Macro Cutaway Dive into Typebar Cavity -> Collision & "MACET!" (100% inside frame!)
      const p = smoothstep(33.05, 34.40, t);
      camera.fov = 43;
      camera.position.set(
        0.0,
        THREE.MathUtils.lerp(1.52, 1.46, p),
        THREE.MathUtils.lerp(3.15, 2.95, p)
      );
      camera.lookAt(0.0, THREE.MathUtils.lerp(0.52, 0.62, p), 0.02);
      lights.setMood('workshop');
    } else {
      // SHOT 2C PART 2 (43.75s - 45.90s): Pull back smoothly to show PANICKED Sholes + MACET! Jammed Bars!
      const p = smoothstep(43.75, 44.55, t);
      camera.fov = 45;
      camera.position.set(
        0.0,
        THREE.MathUtils.lerp(1.46, 1.72, p),
        THREE.MathUtils.lerp(2.95, 4.45, p)
      );
      camera.lookAt(0.0, THREE.MathUtils.lerp(0.62, 1.05, p), -0.35);
      lights.setMood('workshop');
    }

    camera.updateProjectionMatrix();
    return { whipBlurPx };
  }

  return { group, update };
}
