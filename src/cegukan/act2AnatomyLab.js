import * as THREE from 'three';
import {
  createToonMaterial,
  createMetallicMaterial,
  createGlossyLiquidMaterial,
  createFlatMaterial,
  createSoftContactShadow,
  createLightHaloSprite,
} from '../toonMaterials.js';
import {
  createLabWallTexture,
  createWoodTexture,
  createCafeFloorTexture,
} from './cegukanTextures.js';
import { createCegukanCharacter } from './cegukanRig.js';
import {
  enableShadows,
  createFramedWallBoard3D,
  createPottedPlant3D,
} from './cegukanProps.js';

function smoothstep(e0, e1, x) {
  const t = THREE.MathUtils.clamp((x - e0) / Math.max(0.0001, e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
}

/**
 * BABAK 2 (13.05s - 24.40s) — Meja Lab Anatomi: Otot Kubah Diafragma & Paru-paru
 * - Solid medical lab workbench with wood top & steel cabinets down to y = 0.016 (hides legs cleanly §8)
 * - Doctor in white lab coat + glasses + stethoscope standing at z = -0.98 (< counterBackZ - 0.18) holding pointer stick
 * - Compound 3D semi-transparent cutaway torso model on walnut & brass pedestal with breathing pink lungs
 *   and smoothly oscillating coral-red dome-shaped diaphragm muscle beneath them!
 * - Diegetic framed wall board "DIAFRAGMA" strictly in y = 14%-26% (zero subtitle overlap)
 */
export function createCegukanAct2Scene() {
  const group = new THREE.Group();
  group.name = 'cegukan_act2_anatomy_lab';

  // =========================================================================
  // 1. LAB ARCHITECTURE (§9 Monotonic Stacking & Flush Corner Joinery)
  // =========================================================================
  const floorMat = createToonMaterial(0xd7e3ec, {
    map: createCafeFloorTexture(),
    roughness: 0.82,
    outline: false,
  });
  const floor = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.12, 7.6), floorMat);
  floor.position.set(0, -0.06, 0.8);
  floor.receiveShadow = true;
  group.add(floor);

  // Subtle teal lab anti-fatigue mat (top at y = 0.008)
  const matMesh = new THREE.Mesh(
    new THREE.BoxGeometry(2.7, 0.006, 1.8),
    createToonMaterial(0x1f6f78, { roughness: 0.90, outlineThickness: 0.0018 })
  );
  matMesh.position.set(0, 0.005, -0.35);
  matMesh.receiveShadow = true;
  group.add(matMesh);

  const wallMat = createToonMaterial(0xffffff, {
    map: createLabWallTexture(),
    roughness: 0.84,
    outline: false,
  });
  // Back wall front face at z = -2.10
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(7.2, 4.6, 0.16), wallMat);
  backWall.position.set(0.3, 2.30, -2.18);
  backWall.receiveShadow = true;
  group.add(backWall);

  // Left side wall flush from z = -2.10 forward (inner face at x = -2.60)
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.16, 4.6, 6.0), wallMat);
  leftWall.position.set(-2.68, 2.30, 0.90);
  leftWall.receiveShadow = true;
  group.add(leftWall);

  // Diegetic Wall Board "DIAFRAGMA" — mounted high in hero zone (y = 2.36 -> screen y = 14%-25%)
  const labBoard = createFramedWallBoard3D('DIAFRAGMA', 'OTOT KUBAH PERNAPASAN', 1.24, 0.46, {
    bgTop: '#133a38',
    bgBot: '#0c2625',
    border: '#d4a359',
    text1: '#fef08a',
    text2: '#99f6e4',
  });
  labBoard.position.set(0.06, 2.42, -2.06);
  group.add(labBoard);

  // Back wall medical shelves with specimen jars & books
  const shelfWood = createToonMaterial(0xffffff, {
    map: createWoodTexture('#7c4a24', '#4d2b12', 3),
    roughness: 0.78,
    outlineThickness: 0.0022,
  });
  const shelfL = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.05, 0.24), shelfWood);
  shelfL.position.set(-1.18, 1.88, -1.98);
  group.add(shelfL);
  const shelfR = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.05, 0.24), shelfWood);
  shelfR.position.set(1.26, 1.88, -1.98);
  group.add(shelfR);

  // Colored lab bottles on shelves
  const glassBottleMat = createGlossyLiquidMaterial(0x7dd3fc, { transparent: true, opacity: 0.55, outlineThickness: 0.0018 });
  [
    [-1.40, 0x38bdf8],
    [-1.18, 0x34d399],
    [-0.96, 0xfbbf24],
    [1.04, 0xf472b6],
    [1.26, 0x38bdf8],
  ].forEach(([bx, col]) => {
    const bGroup = new THREE.Group();
    const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.16, 12), glassBottleMat);
    jar.position.y = 0.08;
    const liq = new THREE.Mesh(new THREE.CylinderGeometry(0.040, 0.040, 0.10, 12), createToonMaterial(col, { outline: false }));
    liq.position.y = 0.055;
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.035, 10), createToonMaterial(0x334155, { outlineThickness: 0.0015 }));
    cap.position.y = 0.175;
    bGroup.add(jar, liq, cap);
    bGroup.position.set(bx, 1.909, -1.97);
    group.add(bGroup);
  });

  const labPlant = createPottedPlant3D(1.1);
  labPlant.position.set(-1.72, 0.016, -1.55);
  group.add(labPlant);

  // =========================================================================
  // 2. SOLID WOODEN & ENAMEL LAB WORKBENCH (Extends solidly to y = 0.016 §8!)
  // =========================================================================
  const FLOOR_Y = 0.016;
  const COUNTER_H = 0.86;
  const COUNTER_TOP_Y = FLOOR_Y + COUNTER_H; // 0.876
  const COUNTER_Z = -0.34; // spans z = -0.74 .. +0.06 (counterBackZ = -0.74)

  const benchGroup = new THREE.Group();
  benchGroup.position.set(0, FLOOR_Y, COUNTER_Z);
  group.add(benchGroup);

  const cabinetMat = createToonMaterial(0xe2e8f0, { roughness: 0.72, outlineThickness: 0.0024 });
  const cabinetDark = createToonMaterial(0x334155, { roughness: 0.78, outlineThickness: 0.0022 });
  const woodTopMat = createToonMaterial(0xffffff, {
    map: createWoodTexture('#966033', '#5c3618', 5),
    roughness: 0.76,
    outlineThickness: 0.0026,
  });
  const brassMat = createMetallicMaterial(0xd4a359, { roughness: 0.28, metalness: 0.86, outlineThickness: 0.0018 });

  // Solid recessed kick-plate + main cabinet body (completely hides doctor's legs!)
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.08, 0.72), cabinetDark);
  plinth.position.y = 0.04;
  benchGroup.add(plinth);

  const cabBody = new THREE.Mesh(new THREE.BoxGeometry(2.22, 0.72, 0.76), cabinetMat);
  cabBody.position.y = 0.44;
  benchGroup.add(cabBody);

  // Recessed cabinet drawer fronts + brass pulls on front face (+Z)
  [-0.70, 0.0, 0.70].forEach((dx) => {
    [0.24, 0.56].forEach((dy) => {
      const dr = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.26, 0.03), createToonMaterial(0xf8fafc, { roughness: 0.70, outlineThickness: 0.0018 }));
      dr.position.set(dx, dy, 0.392);
      benchGroup.add(dr);
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.022, 0.032), brassMat);
      handle.position.set(dx, dy + 0.04, 0.414);
      benchGroup.add(handle);
    });
  });

  // Thick beveled wooden tabletop (top at local y = 0.860)
  const tabletop = new THREE.Mesh(new THREE.BoxGeometry(2.34, 0.06, 0.84), woodTopMat);
  tabletop.position.y = 0.83;
  benchGroup.add(tabletop);
  enableShadows(benchGroup, true, true);

  const benchShadow = createSoftContactShadow(1.38, 0.62, 0.44);
  benchShadow.position.set(0, 0.014, COUNTER_Z);
  group.add(benchShadow);

  // =========================================================================
  // 3. DOCTOR CHARACTER (Standing cleanly behind solid bench: z = -0.98 < -0.92 §8!)
  // =========================================================================
  const doctor = createCegukanCharacter({
    archetype: 'doctor',
    shirtHex: '#f1f5f9',
    shirtAccentHex: '#1d8a90',
    pantsColor: 0x1e293b,
    hairColor: 0x292524,
    clothingStyle: 'labcoat',
  });
  doctor.root.position.set(-0.58, FLOOR_Y, -0.98);
  doctor.root.rotation.y = 0.26;
  group.add(doctor.root);

  // Wooden & brass pointer stick strictly attached to doctor's leftHandMount (pointing right toward diaphragm!)
  const pointerGroup = new THREE.Group();
  const pointerRod = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.008, 0.52, 8), shelfWood);
  pointerRod.rotation.x = Math.PI / 2;
  pointerRod.position.set(0, 0, 0.24);
  const pointerTip = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 8), createToonMaterial(0xef4444, { outlineThickness: 0.0014 }));
  pointerTip.position.set(0, 0, 0.50);
  pointerGroup.add(pointerRod, pointerTip);
  enableShadows(pointerGroup, true, false);
  doctor.leftHandMount.add(pointerGroup);

  // =========================================================================
  // 4. HERO PROP: COMPOUND 3D CUTAWAY TORSO MODEL WITH LUNGS & DIAPHRAGM DOME!
  //    (15+ sub-parts, grounded cleanly at propBottomY = COUNTER_TOP_Y + 0.004 = 0.880)
  // =========================================================================
  const PROP_Y = COUNTER_TOP_Y + 0.004;
  const modelGroup = new THREE.Group();
  modelGroup.position.set(0.28, PROP_Y, -0.26);
  modelGroup.rotation.y = -0.18;
  group.add(modelGroup);

  const walnutMat = createToonMaterial(0xffffff, {
    map: createWoodTexture('#5c3419', '#381e0c', 3),
    roughness: 0.76,
    outlineThickness: 0.0024,
  });

  // Stepped walnut & brass pedestal
  const pedBase1 = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.31, 0.055, 24), walnutMat);
  pedBase1.position.y = 0.0275;
  modelGroup.add(pedBase1);

  const pedTrim = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.035, 24), brassMat);
  pedTrim.position.y = 0.072;
  modelGroup.add(pedTrim);

  const pedStem = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.044, 0.22, 16), brassMat);
  pedStem.position.y = 0.19;
  modelGroup.add(pedStem);

  // Brass cradle cup supporting the torso cavity
  const cradle = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.14, 0.09, 20), brassMat);
  cradle.position.y = 0.31;
  modelGroup.add(cradle);

  // Semi-transparent cutaway torso cylinder shell (back & sides open in front so organs shine clearly!)
  const shellMat = createGlossyLiquidMaterial(0xe0f2fe, {
    transparent: true,
    opacity: 0.28,
    roughness: 0.12,
    outlineThickness: 0.0024,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const torsoShell = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.27, 0.78, 28, 1, true, Math.PI * 0.22, Math.PI * 1.56),
    shellMat
  );
  torsoShell.rotation.y = Math.PI * 0.5; // Opens wide toward +Z front viewer!
  torsoShell.position.y = 0.72;
  torsoShell.renderOrder = 4;
  modelGroup.add(torsoShell);

  // Cutaway rib arcs flanking left & right sides (adds rich anatomical craft without blocking view!)
  const boneMat = createToonMaterial(0xf5f0e1, { roughness: 0.72, outlineThickness: 0.0018 });
  for (let r = 0; r < 4; r++) {
    const ry = 0.56 + r * 0.125;
    [-1, 1].forEach((side) => {
      const rib = new THREE.Mesh(new THREE.TorusGeometry(0.285, 0.015, 8, 16, Math.PI * 0.45), boneMat);
      rib.rotation.x = Math.PI / 2;
      rib.rotation.z = side < 0 ? Math.PI * 0.75 : -Math.PI * 0.20;
      rib.position.y = ry;
      modelGroup.add(rib);
    });
  }

  // Spine column at back of cutaway cavity
  const spine = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.042, 0.78, 12), boneMat);
  spine.position.set(0, 0.72, -0.24);
  modelGroup.add(spine);

  // Trachea windpipe descending from top into both lungs
  const tracheaMat = createToonMaterial(0xfbcfe8, { roughness: 0.65, outlineThickness: 0.0020 });
  const trachea = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.048, 0.34, 16), tracheaMat);
  trachea.position.set(0, 1.02, -0.02);
  modelGroup.add(trachea);
  for (let k = 0; k < 5; k++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.007, 6, 16), boneMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(0, 0.89 + k * 0.055, -0.02);
    modelGroup.add(ring);
  }

  // Pair of Sculpted 3D Soft-Pink Lungs (Left & Right multi-lobe clusters!)
  const lungMat = createToonMaterial(0xf472b6, { roughness: 0.62, outlineThickness: 0.0026 });
  const lungsGroup = new THREE.Group();
  lungsGroup.position.set(0, 0.74, 0.0);
  modelGroup.add(lungsGroup);

  function buildLungLobe(sideSign) {
    const lg = new THREE.Group();
    const upper = new THREE.Mesh(new THREE.SphereGeometry(0.115, 18, 14), lungMat);
    upper.scale.set(0.88, 1.32, 0.82);
    upper.position.set(sideSign * 0.115, 0.08, 0);
    lg.add(upper);

    const lower = new THREE.Mesh(new THREE.SphereGeometry(0.125, 18, 14), lungMat);
    lower.scale.set(0.95, 1.15, 0.86);
    lower.position.set(sideSign * 0.135, -0.055, 0.01);
    lg.add(lower);
    return lg;
  }
  const leftLung = buildLungLobe(-1);
  const rightLung = buildLungLobe(1);
  lungsGroup.add(leftLung, rightLung);

  // HERO: 3D Dome-Shaped DIAPHRAGM MUSCLE right underneath the lungs!
  const diaphragmGroup = new THREE.Group();
  diaphragmGroup.position.set(0, 0.48, 0.01);
  modelGroup.add(diaphragmGroup);

  const diaMat = createToonMaterial(0xe11d48, {
    roughness: 0.56,
    emissive: 0x9f1239,
    emissiveIntensity: 0.22,
    outlineThickness: 0.0032,
  });
  // Dome shell (hemisphere cap with thick muscular rim)
  const diaDome = new THREE.Mesh(
    new THREE.SphereGeometry(0.245, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.46),
    diaMat
  );
  diaDome.scale.set(1.04, 0.68, 0.90);
  diaphragmGroup.add(diaDome);

  const diaRim = new THREE.Mesh(new THREE.TorusGeometry(0.236, 0.024, 10, 28), diaMat);
  diaRim.rotation.x = Math.PI / 2;
  diaRim.scale.set(1.04, 0.90, 1.0);
  diaRim.position.y = 0.015;
  diaphragmGroup.add(diaRim);

  // Soft up/down motion arrows next to diaphragm to emphasize calm breathing motion!
  const arrowMat = createToonMaterial(0x38bdf8, { roughness: 0.42, outlineThickness: 0.0020 });
  const motionArrow = new THREE.Group();
  motionArrow.position.set(0.40, 0.55, 0.08);
  modelGroup.add(motionArrow);
  const arrowShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.18, 10), arrowMat);
  const arrowTop = new THREE.Mesh(new THREE.ConeGeometry(0.044, 0.08, 12), arrowMat);
  arrowTop.position.y = 0.12;
  const arrowBot = new THREE.Mesh(new THREE.ConeGeometry(0.044, 0.08, 12), arrowMat);
  arrowBot.rotation.x = Math.PI;
  arrowBot.position.y = -0.12;
  motionArrow.add(arrowShaft, arrowTop, arrowBot);

  enableShadows(modelGroup, true, true);

  // =========================================================================
  // 5. LAB WORKBENCH CLUTTER (Desk Lamp + Clipboard + Stethoscope Case, non-overlapping!)
  // =========================================================================
  // Brass articulating lab desk lamp on left side of bench (practical PointLight + halo)
  const lampGroup = new THREE.Group();
  lampGroup.position.set(-0.84, PROP_Y, -0.14);
  lampGroup.rotation.y = 0.55;
  group.add(lampGroup);
  const lBase = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.036, 16), brassMat);
  lBase.position.y = 0.018;
  const lArm1 = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.40, 10), brassMat);
  lArm1.position.set(-0.04, 0.21, 0);
  lArm1.rotation.z = 0.22;
  const lArm2 = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.34, 10), brassMat);
  lArm2.position.set(0.06, 0.47, 0);
  lArm2.rotation.z = -0.62;
  const lShade = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.16, 18), createToonMaterial(0x0f766e, { roughness: 0.58, outlineThickness: 0.0020 }));
  lShade.position.set(0.20, 0.52, 0);
  lShade.rotation.z = -0.68;
  const lBulb = new THREE.Mesh(new THREE.SphereGeometry(0.038, 10, 8), createFlatMaterial(0xfff7cc));
  lBulb.position.set(0.22, 0.49, 0);
  lBulb.userData.noOutline = true;
  const lHalo = createLightHaloSprite(0xffe082, 0.95, 0.52);
  lHalo.position.set(0.24, 0.48, 0.08);
  lampGroup.add(lBase, lArm1, lArm2, lShade, lBulb, lHalo);
  enableShadows(lampGroup, true, true);

  // Medical clipboard flat on bench front-left (x = -0.44, z = -0.06)
  const clipGroup = new THREE.Group();
  clipGroup.position.set(-0.44, PROP_Y, -0.06);
  clipGroup.rotation.y = 0.22;
  group.add(clipGroup);
  const clipBoard = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.016, 0.32), walnutMat);
  clipBoard.position.y = 0.008;
  const clipPaper = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.006, 0.26), createToonMaterial(0xffffff, { outline: false }));
  clipPaper.position.y = 0.019;
  const clipMetal = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.022, 0.035), brassMat);
  clipMetal.position.set(0, 0.024, -0.12);
  clipGroup.add(clipBoard, clipPaper, clipMetal);
  enableShadows(clipGroup, true, true);

  // =========================================================================
  // 6. DETERMINISTIC PER-FRAME UPDATE (13.05s -> 24.40s)
  // =========================================================================
  function update(t, camera, lights, whipBlurNode) {
    lights.setMood('labBright');
    lights.keyLight.intensity = 1.54;
    lights.hemiLight.intensity = 0.26;

    const localT = Math.max(0, t - 13.05);

    // Calm rhythmic breathing cycle (~0.42 Hz: inhale -> diaphragm flattens/lowers & lungs expand!)
    const breathPhase = localT * 2.65;
    const inhale = 0.5 + 0.5 * Math.sin(breathPhase); // 0 = exhaled (dome high), 1 = inhaled (dome down & flat)

    // Diaphragm moves smoothly DOWN on inhale and UP (domed) on exhale
    diaphragmGroup.position.y = 0.50 - inhale * 0.085;
    diaDome.scale.set(1.04 + inhale * 0.05, 0.72 - inhale * 0.28, 0.90 + inhale * 0.04);
    diaMat.emissiveIntensity = 0.18 + (1.0 - inhale) * 0.22;

    // Lungs expand smoothly as diaphragm descends!
    const lungScaleX = 0.96 + inhale * 0.14;
    const lungScaleY = 0.96 + inhale * 0.10;
    const lungScaleZ = 0.96 + inhale * 0.14;
    lungsGroup.scale.set(lungScaleX, lungScaleY, lungScaleZ);
    lungsGroup.position.y = 0.74 - inhale * 0.025;

    // Motion arrow smoothly mirrors diaphragm movement during "Normalnya, diafragma bergerak naik dan turun..."
    const showArrow = localT > 5.8;
    motionArrow.visible = showArrow;
    if (showArrow) {
      const sc = smoothstep(5.8, 6.2, localT);
      motionArrow.scale.setScalar(sc);
      motionArrow.position.y = 0.54 - inhale * 0.08;
    }

    // Doctor pointing actively at the diaphragm dome
    doctor.setExpression(localT < 5.5 ? 'aha' : 'happy');
    doctor.updatePose(t, {
      seated: false,
      bodyTiltX: 0.04,
      headRotY: 0.24 + Math.sin(localT * 1.4) * 0.04,
      headRotX: 0.05,
      // Left arm extended across toward diaphragm holding pointer stick!
      leftArmX: -1.08 + Math.sin(localT * 2.6) * 0.08,
      leftArmY: -0.35,
      leftArmZ: 0.22,
      leftElbowX: -0.38,
      rightArmX: -0.42,
      rightArmZ: -0.26,
      rightElbowX: -0.58,
    });

    // Camera choreography:
    // Whip-pan settle in (13.05 -> 13.30s) -> 3/4 lab bench establishing -> smooth dolly-in on diaphragm (18.5 -> 24.1s) -> whip-pan out
    const dolly = smoothstep(4.2, 10.6, localT);
    let camX = THREE.MathUtils.lerp(1.36, 0.92, dolly);
    let camY = THREE.MathUtils.lerp(1.98, 1.72, dolly);
    let camZ = THREE.MathUtils.lerp(4.05, 3.02, dolly);

    let lookX = THREE.MathUtils.lerp(-0.04, 0.16, dolly);
    let lookY = THREE.MathUtils.lerp(1.32, 1.30, dolly);
    let lookZ = -0.36;

    if (localT < 0.26) {
      const wpIn = 1.0 - smoothstep(0.0, 0.26, localT);
      camX -= wpIn * 4.2;
      lookX -= wpIn * 5.6;
      if (whipBlurNode) whipBlurNode.setAttribute('stdDeviation', `${(wpIn * 30).toFixed(1)} 0`);
    } else if (t > 24.16) {
      const wpOut = smoothstep(24.16, 24.40, t);
      camX += wpOut * 4.8;
      lookX += wpOut * 6.4;
      if (whipBlurNode) whipBlurNode.setAttribute('stdDeviation', `${(wpOut * 34).toFixed(1)} 0`);
    }

    camera.position.set(camX, camY, camZ);
    camera.lookAt(lookX, lookY, lookZ);
  }

  return { group, update };
}
