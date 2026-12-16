import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { createToonMaterial, createFlatMaterial } from '../toonMaterials.js';
import { createLabelSignTexture } from '../decals.js';
import { createCharacterRig } from '../characterRig.js';
import { createPhoneScreenTexture } from './qwertyDecals.js';

/**
 * BABAK 5 (84.95s - 97.00s): Penutup — Hantu Abad ke-19 di Bawah Jempolmu
 * - Shot 5A (84.95s - 88.80s): Warm sunlit modern hero close-up of Protagonist happily tapping
 *   messages with both round thumbs on a sleek 3D smartphone (happy ^_^)!
 * - Shot 5B (88.80s - 97.00s): Signature Ghost-Cutaway Reveal! Camera orbits smoothly to an angled
 *   view as the smartphone screen turns semi-transparent blue-gold glass, revealing glowing ghostly
 *   19th-century brass typewriter typebars swinging harmoniously in sync under the modern thumbs!
 *   Clean badge "TRIK MEKANIS 1870" + warm floating golden dust motes + calm 1.2s closing hold!
 */
export function createQwertyAct5Scene() {
  const group = new THREE.Group();
  group.name = 'QwertyAct5_GhostTypebarsEnding';
  group.visible = false;

  const smoothstep = (e0, e1, x) => {
    const t = THREE.MathUtils.clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  };

  // =========================================================================
  // 1. WARM GOLDEN-HOUR MODERN BACKDROP + FLOATING DUST MOTES
  // =========================================================================
  const backWall = new THREE.Mesh(
    new THREE.BoxGeometry(10, 8, 0.25),
    createToonMaterial(0xede2cb, { outline: false })
  );
  backWall.position.set(0, 2.0, -2.5);
  group.add(backWall);

  // Soft golden feathered sunbeam glow in background
  const sbCanvas = document.createElement('canvas');
  sbCanvas.width = 128;
  sbCanvas.height = 256;
  const sbCtx = sbCanvas.getContext('2d');
  const hg = sbCtx.createLinearGradient(0, 0, 128, 0);
  hg.addColorStop(0, 'rgba(255,240,185,0)');
  hg.addColorStop(0.5, 'rgba(255,240,185,1)');
  hg.addColorStop(1, 'rgba(255,240,185,0)');
  sbCtx.fillStyle = hg;
  sbCtx.fillRect(0, 0, 128, 256);
  sbCtx.globalCompositeOperation = 'destination-in';
  const vg = sbCtx.createLinearGradient(0, 0, 0, 256);
  vg.addColorStop(0, 'rgba(255,255,255,0)');
  vg.addColorStop(0.25, 'rgba(255,255,255,0.9)');
  vg.addColorStop(0.85, 'rgba(255,255,255,0.4)');
  vg.addColorStop(1, 'rgba(255,255,255,0)');
  sbCtx.fillStyle = vg;
  sbCtx.fillRect(0, 0, 128, 256);
  const sbTex = new THREE.CanvasTexture(sbCanvas);
  sbTex.colorSpace = THREE.SRGBColorSpace;
  const sunbeamMat = createFlatMaterial(0xffffff, {
    map: sbTex,
    transparent: true,
    opacity: 0.26,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  [-0.75, 0.35].forEach((sx) => {
    const beam = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 4.8), sunbeamMat);
    beam.position.set(sx, 1.5, -1.6);
    beam.rotation.z = -0.32;
    group.add(beam);
  });

  // Floating warm dust motes
  const moteMat = createFlatMaterial(0xfff0b0, { transparent: true, opacity: 0.65, depthWrite: false });
  const motes = [];
  for (let i = 0; i < 24; i++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 6), moteMat);
    const seed = (i + 1) * 1.618;
    const bx = Math.sin(seed * 12.3) * 1.9;
    const by = -0.2 + (Math.cos(seed * 7.1) * 0.5 + 0.5) * 2.8;
    const bz = -1.2 + (Math.sin(seed * 4.9) * 0.5 + 0.5) * 2.2;
    m.position.set(bx, by, bz);
    group.add(m);
    motes.push({ mesh: m, bx, by, bz, phase: seed * 2.2 });
  }

  // =========================================================================
  // 2. PROTAGONIST HAPPY STANDING CLEARLY ABOVE HERO SMARTPHONE!
  // =========================================================================
  const protagonist = createCharacterRig({
    shirtColor: 0x24969e,
    hairColor: 0x4c3120,
    archetype: 'protagonist',
  });
  protagonist.root.position.set(0, -0.02, -0.82);
  protagonist.root.scale.setScalar(1.02);
  protagonist.setExpression('happy');
  group.add(protagonist.root);

  // =========================================================================
  // 3. HERO 3D SMARTPHONE (Compact angled scale so Protagonist's ^_^ face is
  //    100% visible above AND glowing golden ghost typebars shine cleanly through!)
  // =========================================================================
  const phoneStage = new THREE.Group();
  phoneStage.position.set(0, 0.14, 0.56);
  phoneStage.rotation.x = -0.44;
  phoneStage.scale.setScalar(0.76);
  group.add(phoneStage);

  const phoneChassisMat = createToonMaterial(0x232b38, { outlineThickness: 0.0032 });
  // Outer slim bezel frame (hollow window around glass so ghost bars shine cleanly through!)
  const rimTop = new THREE.Mesh(new RoundedBoxGeometry(1.36, 0.14, 0.14, 2, 0.02), phoneChassisMat);
  rimTop.position.set(0, 1.04, 0);
  phoneStage.add(rimTop);
  const rimBot = new THREE.Mesh(new RoundedBoxGeometry(1.36, 0.14, 0.14, 2, 0.02), phoneChassisMat);
  rimBot.position.set(0, -1.04, 0);
  phoneStage.add(rimBot);
  [-0.63, 0.63].forEach((rx) => {
    const side = new THREE.Mesh(new RoundedBoxGeometry(0.12, 2.18, 0.14, 2, 0.02), phoneChassisMat);
    side.position.set(rx, 0, 0);
    phoneStage.add(side);
  });

  // Dark inner glass chamber floor behind ghost typebars
  const backPlateMat = createToonMaterial(0x16202e, { outline: false, transparent: true, opacity: 0.92 });
  const backPlate = new THREE.Mesh(new THREE.BoxGeometry(1.16, 1.96, 0.04), backPlateMat);
  backPlate.position.set(0, 0, -0.14);
  phoneStage.add(backPlate);

  // Smartphone Glass Screen Overlay (starts opaque 1.0 -> smoothly fades to 0.34 translucent glass in Shot 5B!)
  const screenMat = createFlatMaterial(0xffffff, {
    map: createPhoneScreenTexture(),
    transparent: true,
    opacity: 1.0,
    depthWrite: false,
  });
  const screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.14, 1.94), screenMat);
  screenMesh.position.set(0, 0, 0.075);
  screenMesh.renderOrder = 8;
  phoneStage.add(screenMesh);

  // Subtle holographic cyan glass border lines when ghost mode activates
  const glassWireMat = new THREE.LineBasicMaterial({ color: 0x5be3ff, transparent: true, opacity: 0 });
  const glassWire = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1.16, 1.96, 0.16)), glassWireMat);
  phoneStage.add(glassWire);

  // =========================================================================
  // 4. GLOWING GOLDEN GHOST 19th-CENTURY BRASS TYPEBARS SHINING THROUGH PHONE GLASS!
  // =========================================================================
  const ghostGroup = new THREE.Group();
  ghostGroup.position.set(0, -0.66, 0.02);
  phoneStage.add(ghostGroup);

  const ghostBarMat = createFlatMaterial(0xffe055, {
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const ghostHeadMat = createFlatMaterial(0xffb300, {
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });

  // Ghost brass ink ribbon bar across upper center inside smartphone!
  const ghostRibbon = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.065, 0.025), ghostHeadMat);
  ghostRibbon.position.set(0, 1.12, 0.08);
  ghostRibbon.renderOrder = 11;
  ghostGroup.add(ghostRibbon);

  // 6 Luminous Golden Ghost Typebars arranged in a wide semicircle — unmistakable through glass!
  const ghostBars = [];
  const barCount = 6;
  for (let i = 0; i < barCount; i++) {
    const a = THREE.MathUtils.lerp(-0.85, 0.85, i / (barCount - 1));
    const anchor = new THREE.Group();
    anchor.position.set(Math.sin(a) * 0.44, 0.14, 0.04);
    anchor.rotation.z = -a * 0.42;

    const swingPivot = new THREE.Group();
    anchor.add(swingPivot);

    const rod = new THREE.Mesh(new RoundedBoxGeometry(0.052, 0.86, 0.032, 2, 0.008), ghostBarMat);
    rod.position.y = 0.43;
    rod.renderOrder = 10;
    swingPivot.add(rod);

    const head = new THREE.Mesh(new RoundedBoxGeometry(0.13, 0.14, 0.07, 2, 0.015), ghostHeadMat);
    head.position.y = 0.88;
    head.renderOrder = 11;
    swingPivot.add(head);

    ghostGroup.add(anchor);
    ghostBars.push({ swingPivot, idx: i });
  }

  // Two cute stylized round knob THUMBS tapping cleanly on left & right of phone QWERTY keyboard!
  const thumbSkinMat = createToonMaterial(0xf7caa4, { outlineThickness: 0.0028 });
  const leftThumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.16, 8, 14), thumbSkinMat);
  leftThumb.rotation.set(0.55, 0, -0.58);
  leftThumb.position.set(-0.46, -0.44, 0.22);
  phoneStage.add(leftThumb);

  const rightThumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.16, 8, 14), thumbSkinMat);
  rightThumb.rotation.set(0.55, 0, 0.58);
  rightThumb.position.set(0.46, -0.44, 0.22);
  phoneStage.add(rightThumb);

  // Crisp 2D Closing Hero Badge ("TRIK MEKANIS 1870") sized cleanly inside 9:16 margins!
  const ghostSignMat = createFlatMaterial(0xffffff, {
    map: createLabelSignTexture('TRIK MEKANIS 1870', { bgColor: '#FFE055', subtext: 'MASIH HIDUP DI BAWAH JEMPOLMU', width: 660, height: 192 }),
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const ghostSign = new THREE.Mesh(new THREE.PlaneGeometry(1.78, 0.52), ghostSignMat);
  ghostSign.position.set(0.0, 2.26, -0.45);
  ghostSign.renderOrder = 15;
  group.add(ghostSign);

  // =========================================================================
  // DETERMINISTIC UPDATE AT TIME t (84.95s - 97.00s)
  // =========================================================================
  function update(t, camera, lights) {
    let whipBlurPx = 0;

    // Dust motes drift gently
    motes.forEach((m) => {
      m.mesh.position.x = m.bx + Math.sin(t * 0.85 + m.phase) * 0.10;
      m.mesh.position.y = m.by + Math.cos(t * 0.65 + m.phase) * 0.12;
    });

    // Rhythmically alternating thumb taps!
    const tapRate = 3.2;
    const tapPhase = (t - 84.95) * tapRate;
    const leftTap = Math.max(0, Math.sin(tapPhase * Math.PI));
    const rightTap = Math.max(0, -Math.sin(tapPhase * Math.PI));

    leftThumb.position.set(-0.42 + leftTap * 0.10, -0.48 + leftTap * 0.06, 0.22 - leftTap * 0.08);
    rightThumb.position.set(0.42 - rightTap * 0.10, -0.48 + rightTap * 0.06, 0.22 - rightTap * 0.08);

    // Ghost Cutaway Reveal (fades smoothly ON from 88.80s -> 90.40s!)
    const ghostP = smoothstep(88.80, 90.40, t);
    screenMat.opacity = THREE.MathUtils.lerp(1.0, 0.36, ghostP);
    ghostBarMat.opacity = ghostP * 0.90;
    ghostHeadMat.opacity = ghostP * 0.96;
    glassWireMat.opacity = ghostP * 0.78;
    ghostSignMat.opacity = smoothstep(90.10, 90.90, t);

    // Harmonious alternating ghost typebar swing synced directly to thumb taps!
    // Left thumb taps -> bars on left/mid-left swing; Right thumb taps -> bars on right/mid-right swing!
    const barOrder = [0, 5, 1, 4, 2, 3];
    const stepIdx = Math.floor(Math.max(0, tapPhase)) % barOrder.length;
    const frac = tapPhase - Math.floor(tapPhase);
    ghostBars.forEach((gb) => {
      let swing = 0;
      if (barOrder[stepIdx] === gb.idx) {
        swing = Math.sin(frac * Math.PI);
      }
      // Swings gracefully upward from flat resting (-0.85 rad) to striking ribbon (+0.05 rad)!
      gb.swingPivot.rotation.x = THREE.MathUtils.lerp(-0.78, 0.06, swing * swing);
    });

    // Protagonist cheerful relaxed pose behind smartphone
    protagonist.setExpression('happy');
    protagonist.updatePose(t, {
      idleAmp: 1.0,
      headRotX: 0.14,
      headRotZ: Math.sin(t * 1.8) * 0.04,
      leftArmX: -0.75,
      rightArmX: -0.75,
      leftArmZ: 0.18,
      rightArmZ: -0.18,
      leftElbowX: -0.55,
      rightElbowX: -0.55,
    });

    // -----------------------------------------------------------------------
    // SHOT DIRECTOR CAMERA MOVES (Warm Close-Up -> Angled Ghost Cutaway + 1.2s Clean Hold!)
    // -----------------------------------------------------------------------
    if (t < 88.80) {
      // Shot 5A: Warm modern hero close-up of happy Protagonist (^_^) tapping smartphone
      const p = smoothstep(84.95, 88.80, t);
      camera.fov = 44;
      camera.position.set(
        0.0,
        THREE.MathUtils.lerp(1.52, 1.46, p),
        THREE.MathUtils.lerp(4.65, 4.15, p)
      );
      camera.lookAt(0.0, 0.76, 0.05);
      lights.setMood('goldenLobby');
    } else {
      // Shot 5B: Smooth Orbit & Push-In to Angled Ghost Typebars Cutaway -> Seals by 95.60s for 1.4s clean hold!
      const p = smoothstep(88.80, 95.60, t);
      camera.fov = 44;
      camera.position.set(
        THREE.MathUtils.lerp(0.0, 0.56, p),
        THREE.MathUtils.lerp(1.46, 1.62, p),
        THREE.MathUtils.lerp(4.15, 4.05, p)
      );
      camera.lookAt(
        THREE.MathUtils.lerp(0.0, 0.04, p),
        THREE.MathUtils.lerp(0.76, 0.86, p),
        0.02
      );
      lights.setMood('goldenLobby');
    }

    camera.updateProjectionMatrix();
    return { whipBlurPx };
  }

  return { group, update };
}
