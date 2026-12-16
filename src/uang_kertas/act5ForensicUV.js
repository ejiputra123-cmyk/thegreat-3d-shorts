import * as THREE from 'three';
import {
  createToonMaterial,
  createMetallicMaterial,
  createGlossyLiquidMaterial,
  createFlatMaterial,
  createLightHaloSprite,
  addCrispEdges,
} from '../toonMaterials.js';
import {
  createForensicWallTexture,
  createWoodGrainTexture,
  createRupiahNoteTexture,
} from './uangTextures.js';
import {
  createUangCharacterRig,
  createConnectedTactileHandRig,
} from './uangRig.js';
import {
  createWoodenTable3D,
  createFramedWallPlaque3D,
  createBanknoteUVLayer3D,
} from './uangProps.js';

function clamp01(x) { return Math.max(0, Math.min(1, x)); }
function smoothstep(a, b, x) { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); }
function lerp(a, b, t) { return a + (b - a) * t; }

/**
 * BABAK 5 (56.55s - 75.60s) — Ruang Inspeksi Forensik: 4 Fitur Anti-Pemalsuan & Sinar UV
 *
 * 4 Sequential Physical 3D Beats Synced to Audio:
 *  - Intro (56.55 - 63.35s): Forensic desk with backlit lightbox, brass articulated magnifier & overhead UV fixture.
 *  - Beat 1 (63.35 - 66.65s): WATERMARK (Tanda Air) — Lightbox backlights bright amber revealing fiber thickness watermark!
 *  - Beat 2 (66.65 - 68.98s): SECURITY THREAD (Benang Pengaman) — Brass magnifier swings over glinting 3D metallic woven ribbon!
 *  - Beat 3 (68.98 - 71.60s): TACTILE INTAGLIO (Tinta Timbul) — Physical 3D raised ink ridges felt by FULL CONNECTED
 *                             Sleeve->Forearm->Wrist->Palm->Fingers rig extending from right edge (STRICT §8!).
 *  - Beat 4 (71.60 - 75.60s): UV LIGHT (Sinar Ultraviolet) — Room dims to `brainControl`, UV tube ignites purple
 *                             (PointLight + Halo), secret neon cyan/green/orange pattern blazes across banknote!
 */
export function createUangAct5Scene() {
  const group = new THREE.Group();
  group.name = 'uang_act5_forensic_uv';

  // 1. Dark Slate Floor & Flush Forensic Bank Room Walls
  const floorMat = createToonMaterial(0x1f2937, { roughness: 0.85, outlineThickness: 0.0001 });
  const floor = new THREE.Mesh(new THREE.BoxGeometry(10, 0.30, 8), floorMat);
  floor.position.set(0, -0.15, 0.8);
  floor.receiveShadow = true;
  floor.userData.noOutline = true;
  group.add(floor);

  const wallMat = createToonMaterial(0xffffff, {
    map: createForensicWallTexture(),
    roughness: 0.86,
    outlineThickness: 0.0001,
  });
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(6.6, 5.4, 0.30), wallMat);
  backWall.position.set(0.5, 2.7, -1.95);
  backWall.receiveShadow = true;
  backWall.userData.noOutline = true;
  group.add(backWall);

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.30, 5.4, 6.2), wallMat);
  leftWall.position.set(-2.65, 2.7, 1.30);
  leftWall.receiveShadow = true;
  leftWall.userData.noOutline = true;
  group.add(leftWall);

  // 2. Diegetic Forensic Sign Plaque (centered cleanly in upper hero zone y = 14%-26%)
  const plaque = createFramedWallPlaque3D('FITUR', 'ANTI PEMALSUAN', 1.38, 0.44, {
    bgHex: '#0f172a',
    borderHex: '#38bdf8',
    text1Hex: '#f8fafc',
    text2Hex: '#38bdf8',
    frameColor: 0x334155,
  });
  plaque.position.set(-0.28, 2.34, -1.77);
  group.add(plaque);

  // 3. Dark Walnut Solid-Front Forensic Inspection Desk (topY = 0.86)
  const table = createWoodenTable3D({
    width: 2.55,
    depth: 1.16,
    height: 0.86,
    solidFront: true,
    topHex: '#4f3524',
    baseHex: '#2b1c12',
  });
  table.group.position.set(0.0, 0.0, 0.04);
  group.add(table.group);
  const tableY = table.topY;

  // Scientist standing behind inspection desk during intro (`z = -0.88 < counterBackZ - 0.18 §8`)
  const scientist = createUangCharacterRig({
    archetype: 'scientist',
    hairColor: 0x2c221e,
    pantsColor: 0x1e293b,
  });
  scientist.root.position.set(-0.56, 0.0, -0.88);
  scientist.root.rotation.y = 0.24;
  group.add(scientist.root);

  // 4. HERO CENTER: Compound Forensic Backlit Lightbox (8+ sub-parts!)
  // Tilted +26° toward camera so viewer sees the banknote features cleanly in 3/4!
  const lightboxPivot = new THREE.Group();
  lightboxPivot.position.set(0.04, tableY + 0.004, 0.10);
  lightboxPivot.rotation.y = -0.10;
  group.add(lightboxPivot);

  const housingMat = createToonMaterial(0x1e293b, { roughness: 0.62, metalness: 0.30, outlineThickness: 0.0026 });
  const rubberMat = createToonMaterial(0x0f172a, { roughness: 0.90, outlineThickness: 0.0020 });
  const brassMat = createMetallicMaterial(0xdcb04c, { roughness: 0.28, metalness: 0.86 });

  // Wedge Lightbox Base Chassis
  const lbBase = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.14, 0.74), housingMat);
  lbBase.position.y = 0.07;
  lbBase.castShadow = true;
  lbBase.receiveShadow = true;
  addCrispEdges(lbBase, 28, 0x090d14, 0.75);
  lightboxPivot.add(lbBase);

  // 4 Corner Rubber Bumpers + Front Toggle Switches
  [[-0.56, -0.34], [0.56, -0.34], [-0.56, 0.34], [0.56, 0.34]].forEach(([cx, cz]) => {
    const bumper = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.15, 12), rubberMat);
    bumper.position.set(cx, 0.075, cz);
    lightboxPivot.add(bumper);
  });

  const ledBacklitMat = createFlatMaterial(0xf59e0b);
  const ledUVMat = createFlatMaterial(0x475569);
  [-0.36, -0.22].forEach((sx, i) => {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.03, 0.04), brassMat);
    sw.position.set(sx, 0.07, 0.385);
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.015, 10, 8), i === 0 ? ledBacklitMat : ledUVMat);
    led.position.set(sx, 0.11, 0.378);
    lightboxPivot.add(sw, led);
  });

  // Angled Inspection Deck holding Backlit Frosted Glass + Hero Rupiah Banknote!
  const deckGroup = new THREE.Group();
  deckGroup.position.set(0, 0.24, -0.02);
  deckGroup.rotation.x = 0.42; // Tilted toward viewer for clean 3/4 readability!
  lightboxPivot.add(deckGroup);

  const deckFrame = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.055, 0.66), housingMat);
  deckFrame.castShadow = true;
  deckFrame.receiveShadow = true;
  deckGroup.add(deckFrame);

  // Backlit Frosted Glass Panel (offset +0.016 above frame top!)
  const glassPanelMat = createToonMaterial(0xe2e8f0, {
    emissive: 0xffe49e,
    emissiveIntensity: 0.18,
    roughness: 0.38,
    outline: false,
  });
  const glassPanel = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.02, 0.56), glassPanelMat);
  glassPanel.position.y = 0.030;
  deckGroup.add(glassPanel);

  // HERO LARGE BANKNOTE resting flat atop backlit glass (y = 0.054 -> >= +0.014 clearance!)
  const noteW = 0.90;
  const noteH = 0.45;
  const stdNoteTex = createRupiahNoteTexture({ showWatermarkGlow: false });
  const wmNoteTex = createRupiahNoteTexture({ showWatermarkGlow: true });
  const heroNoteMat = createToonMaterial(0xffffff, {
    map: stdNoteTex,
    roughness: 0.78,
    emissive: 0x000000,
    emissiveIntensity: 0.0,
    outlineThickness: 0.0022,
  });
  const heroNote = new THREE.Mesh(new THREE.BoxGeometry(noteW, 0.012, noteH), heroNoteMat);
  heroNote.position.set(0, 0.052, 0);
  heroNote.castShadow = true;
  heroNote.receiveShadow = true;
  deckGroup.add(heroNote);

  // Beat 1: Subtle Backlit Watermark Halo Glow over left watermark window (`x = -0.24`)
  const wmHalo = createLightHaloSprite(0xffd27a, 0.58, 0.0);
  wmHalo.position.set(-0.24, 0.085, 0.01);
  deckGroup.add(wmHalo);

  // Beat 2: Physical 3D Metallic Woven Security Thread Segments embedded along x = -0.02!
  const threadMat = createMetallicMaterial(0xf5d061, {
    emissive: 0xd97706,
    emissiveIntensity: 0.15,
    roughness: 0.18,
    metalness: 0.92,
    outlineThickness: 0.0014,
  });
  const threadSegs = [];
  for (let i = 0; i < 6; i++) {
    const seg = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.010, 0.044), threadMat);
    seg.position.set(-0.02, 0.062, -0.17 + i * 0.068);
    deckGroup.add(seg);
    threadSegs.push(seg);
  }

  // Beat 3: Physical 3D Raised Intaglio Ink Ridges (cleanly spaced left of Rp 100 medallion — ZERO overlap!)
  const ridgeMat = createToonMaterial(0x8b1e2d, { roughness: 0.52, outlineThickness: 0.0014 });
  const intaglioGroup = new THREE.Group();
  for (let i = 0; i < 6; i++) {
    const bar = new THREE.Mesh(new THREE.CapsuleGeometry(0.006, 0.092, 4, 8), ridgeMat);
    bar.rotation.z = Math.PI / 2;
    bar.position.set(0.075, 0.064, -0.145 + i * 0.024);
    intaglioGroup.add(bar);
  }
  // Raised medallion ring on right side of banknote
  const raisedRing = new THREE.Mesh(new THREE.TorusGeometry(0.096, 0.007, 8, 22), ridgeMat);
  raisedRing.rotation.x = Math.PI / 2;
  raisedRing.position.set(0.24, 0.064, 0.01);
  intaglioGroup.add(raisedRing);
  deckGroup.add(intaglioGroup);

  // Beat 4: Secret Fluorescent UV Overlay Layer (offset +0.016 above heroNote top!)
  const uvLayer = createBanknoteUVLayer3D(noteW, noteH);
  uvLayer.mesh.rotation.x = -Math.PI / 2;
  uvLayer.mesh.position.set(0, 0.072, 0);
  deckGroup.add(uvLayer.mesh);

  // 5. Articulated Brass Magnifying Glass on Left Side of Desk (swings over Security Thread in Beat 2!)
  const magBase = new THREE.Group();
  magBase.position.set(-0.76, tableY + 0.004, 0.02);
  group.add(magBase);

  const magFoot = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.05, 16), housingMat);
  magFoot.position.y = 0.025;
  magBase.add(magFoot);
  const magStem = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.56, 12), brassMat);
  magStem.position.y = 0.30;
  magBase.add(magStem);

  const magArmPivot = new THREE.Group();
  magArmPivot.position.set(0, 0.56, 0);
  magBase.add(magArmPivot);

  const magBoom = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.66, 12), brassMat);
  magBoom.rotation.z = Math.PI / 2;
  magBoom.position.set(0.33, 0, 0);
  magArmPivot.add(magBoom);

  const magRim = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.022, 12, 26), brassMat);
  magRim.rotation.x = Math.PI / 2 + 0.38;
  magRim.position.set(0.76, -0.02, 0.06);
  magArmPivot.add(magRim);

  const magLens = new THREE.Mesh(
    new THREE.CylinderGeometry(0.17, 0.17, 0.018, 24),
    createGlossyLiquidMaterial(0xdff5ff, { transparent: true, opacity: 0.34, roughness: 0.06, outline: false })
  );
  magLens.rotation.x = 0.38;
  magLens.position.set(0.76, -0.02, 0.06);
  magArmPivot.add(magLens);

  // 6. Compound Overhead Tubular UV Lamp Fixture + Electric Violet Halo!
  const uvFixture = new THREE.Group();
  uvFixture.position.set(0.04, 2.02, 0.06);
  group.add(uvFixture);

  const uvHood = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.11, 0.22), housingMat);
  uvHood.castShadow = true;
  uvFixture.add(uvHood);

  [-0.44, 0.44].forEach((rx) => {
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.90, 8), housingMat);
    rod.position.set(rx, 0.48, 0);
    uvFixture.add(rod);
  });

  const uvTubeMat = createToonMaterial(0x6d28d9, {
    emissive: 0xa855f7,
    emissiveIntensity: 0.08,
    roughness: 0.25,
    outlineThickness: 0.0018,
  });
  const uvTube = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 1.04, 16), uvTubeMat);
  uvTube.rotation.z = Math.PI / 2;
  uvTube.position.y = -0.06;
  uvFixture.add(uvTube);

  const uvHalo = createLightHaloSprite(0xa855f7, 2.1, 0.0);
  uvHalo.position.set(0, -0.08, 0.05);
  uvFixture.add(uvHalo);

  // Soft volumetric UV beam cone (visible ONLY during Beat 4 UV!)
  const uvBeamMat = createFlatMaterial(0xa855f7, {
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  const uvBeam = new THREE.Mesh(new THREE.ConeGeometry(0.76, 1.05, 24, 1, true), uvBeamMat);
  uvBeam.position.set(0, -0.58, 0.02);
  uvFixture.add(uvBeam);

  // 7. STRICT §8 CONNECTED TACTILE HAND RIG (Beat 3: Tinta Timbul!)
  // Full sleeve -> forearm -> wrist -> palm -> 4 articulated fingers + thumb from right frame edge!
  const tactileHand = createConnectedTactileHandRig();
  tactileHand.root.scale.setScalar(1.06);
  tactileHand.root.visible = false;
  group.add(tactileHand.root);

  const _noteWhite = new THREE.Color(0xffffff);
  const _noteUVDark = new THREE.Color(0x281e48);
  const _glassLight = new THREE.Color(0xe2e8f0);
  const _glassUVDark = new THREE.Color(0x1b1334);

  // =========================================================================
  // DETERMINISTIC UPDATE (t in [56.55, 75.60])
  // =========================================================================
  function update(t, camera, lightsController, whipBlurNode) {
    // Beat intensities:
    // Beat 1: Watermark (63.35 - 66.65s)
    const wmAmt = smoothstep(63.35, 64.05, t) * (1 - smoothstep(66.25, 66.75, t));
    // Beat 2: Security Thread (66.65 - 68.98s)
    const threadAmt = smoothstep(66.65, 67.25, t) * (1 - smoothstep(68.65, 69.05, t));
    // Beat 3: Tactile Intaglio Hand (68.98 - 71.60s)
    const handIn = smoothstep(68.98, 69.55, t);
    const handOut = 1 - smoothstep(71.18, 71.65, t);
    const tactileAmt = handIn * handOut;
    // Beat 4: UV Light Neon Glow (71.60 - 75.60s)
    const uvAmt = smoothstep(71.60, 72.45, t);

    // Lighting Mood: observatoryWarm -> dramatic dark brainControl with electric purple UV PointLight!
    if (uvAmt > 0.25) {
      lightsController.setMood('brainControl');
      lightsController.keyLight.intensity = lerp(1.18, 0.24, uvAmt);
      lightsController.hemiLight.intensity = lerp(0.16, 0.06, uvAmt);
      lightsController.rimLight.color.setHex(0x9333ea);
      lightsController.rimLight.intensity = 0.85;
      lightsController.practicalLight.color.setHex(0x9333ea);
      lightsController.practicalLight.position.set(0.04, 1.88, 0.22);
      lightsController.practicalLight.intensity = 9.5 * uvAmt;
    } else {
      lightsController.setMood('observatoryWarm');
      lightsController.practicalLight.color.setHex(wmAmt > 0.2 ? 0xffcf70 : 0xffb85c);
      lightsController.practicalLight.position.set(0.04, 1.48, 0.28);
      lightsController.practicalLight.intensity = 8.5 + wmAmt * 3.5;
    }

    // --- Beat 1: Backlit Watermark (crisp golden sepia portrait contrast!) ---
    glassPanelMat.color.copy(_glassLight).lerp(_glassUVDark, uvAmt);
    glassPanelMat.emissive.setHex(uvAmt > 0.3 ? 0x3b0764 : 0xffd27a);
    glassPanelMat.emissiveIntensity = (0.16 + wmAmt * 0.72) * (1 - uvAmt * 0.65);

    heroNoteMat.map = wmAmt > 0.35 ? wmNoteTex : stdNoteTex;
    heroNoteMat.color.copy(_noteWhite).lerp(_noteUVDark, uvAmt);
    heroNoteMat.emissive.setHex(uvAmt > 0.3 ? 0x1e1344 : 0xffd680);
    heroNoteMat.emissiveIntensity = wmAmt * 0.22 + uvAmt * 0.16;
    wmHalo.material.opacity = wmAmt * 0.42;
    ledBacklitMat.color.setHex(wmAmt > 0.2 ? 0xfacc15 : 0x64748b);

    // --- Beat 2: Brass Magnifier Swings Over Metallic Security Thread ---
    magArmPivot.rotation.y = lerp(0.82, -0.02, threadAmt);
    threadMat.emissiveIntensity = 0.15 + threadAmt * (0.95 + Math.sin(t * 10) * 0.35);

    // --- Beat 3: Connected Tactile Hand Rubs Raised 3D Intaglio Ridges ---
    if (tactileAmt > 0.01) {
      tactileHand.root.visible = true;
      const rub = Math.sin((t - 69.2) * 7.5) * 0.075;
      // Enters cleanly from right edge (+X) with fingers clearly visible touching raised ink ridges!
      tactileHand.root.position.set(
        lerp(1.18, 0.46 + rub, handIn) + (1 - handOut) * 0.75,
        tableY + 0.375 + Math.abs(rub) * 0.03,
        0.13 + Math.cos((t - 69.2) * 5.0) * 0.04
      );
      tactileHand.root.rotation.set(0.05, -0.18, 0.18);
      tactileHand.fingerJoints.forEach((fj, idx) => {
        const tap = idx === 0 ? Math.sin(t * 14) * 0.06 : 0;
        fj.knuckle.rotation.z = fj.baseCurl + tap;
      });
    } else {
      tactileHand.root.visible = false;
    }

    // --- Beat 4: Overhead UV Lamp Ignites & Secret Neon Cyan/Green/Orange Pattern Blazes! ---
    uvTubeMat.emissiveIntensity = 0.08 + uvAmt * 2.2;
    uvHalo.material.opacity = uvAmt * 0.68;
    uvBeamMat.opacity = uvAmt * 0.11;
    uvLayer.mat.opacity = uvAmt * (0.96 + Math.sin(t * 8) * 0.04);
    ledUVMat.color.setHex(uvAmt > 0.2 ? 0xc084fc : 0x475569);

    // Scientist visible during Intro, softly steps aside/dimmed during close-up forensic macro beats
    scientist.root.visible = t < 63.6;
    if (scientist.root.visible) {
      scientist.setExpression('curious');
      scientist.updatePose(t, {
        bodyTiltX: 0.08,
        headRotY: 0.26,
        headRotX: 0.18,
        rightArmX: -0.95,
        rightArmY: 0.28,
        rightArmZ: -0.22,
        rightElbowX: -0.45,
        leftArmX: -0.70,
        leftArmZ: 0.28,
        leftElbowX: -0.55,
      });
    }

    // --- Camera Choreography across Intro + 4 Forensic Beats ---
    const macroP = smoothstep(62.4, 63.8, t);
    let camX = lerp(0.88, 0.36, macroP);
    let camY = lerp(1.92, 1.66, macroP);
    let camZ = lerp(3.38, 1.84, macroP);
    let lookX = lerp(-0.04, 0.04, macroP);
    let lookY = lerp(1.28, 1.12, macroP);
    let lookZ = lerp(-0.06, 0.08, macroP);

    // Shift focus gently for each forensic feature!
    camX += -0.18 * wmAmt + 0.06 * threadAmt + 0.28 * tactileAmt - 0.04 * uvAmt;
    camY += -0.06 * threadAmt - 0.18 * tactileAmt + 0.14 * uvAmt;
    camZ += -0.14 * wmAmt - 0.22 * threadAmt + 0.06 * tactileAmt + 0.32 * uvAmt;
    lookX += -0.14 * wmAmt - 0.02 * threadAmt + 0.12 * tactileAmt;
    lookY += 0.06 * uvAmt;

    if (t < 56.78) {
      const wp = 1 - smoothstep(56.55, 56.78, t);
      camX -= wp * 4.5;
      lookX -= wp * 5.2;
      if (whipBlurNode) whipBlurNode.setAttribute('stdDeviation', `${(Math.sin(wp * Math.PI) * 32).toFixed(1)} 0`);
    } else if (t >= 75.36) {
      const wp = smoothstep(75.36, 75.60, t);
      camX += wp * 4.5;
      lookX += wp * 5.2;
      if (whipBlurNode) whipBlurNode.setAttribute('stdDeviation', `${(Math.sin(wp * Math.PI) * 32).toFixed(1)} 0`);
    }

    camera.position.set(camX, camY, camZ);
    camera.lookAt(lookX, lookY, lookZ);
  }

  return { group, update };
}
