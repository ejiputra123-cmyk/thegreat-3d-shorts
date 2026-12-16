import * as THREE from 'three';
import {
  createToonMaterial,
  createMetallicMaterial,
  createFlatMaterial,
  createSoftContactShadow,
  createLightHaloSprite,
} from '../toonMaterials.js';
import {
  createBrushedMetalTexture,
  createCO2GaugeFaceTexture,
  createDiegeticSignTexture,
} from './cegukanTextures.js';
import { createCegukanCharacter } from './cegukanRig.js';
import {
  enableShadows,
  createFramedWallBoard3D,
} from './cegukanProps.js';

function smoothstep(e0, e1, x) {
  const t = THREE.MathUtils.clamp((x - e0) / Math.max(0.0001, e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
}

/**
 * BABAK 4 (50.85s - 62.24s) — Ruang Kontrol Otak (Brain HQ): Naikkan CO2 & Reset Saraf Vagus
 * - Full 3D sci-fi Brain HQ control room with brushed steel walls, glowing neural conduits,
 *   rotating warning siren that shifts from flashing RED to calm EMERALD GREEN!
 * - Heavy multi-part 3D console (15+ sub-parts) extending solidly to y = 0.016 (hides operator legs §8!)
 * - Large physical dial gauge labeled "CO2" with animated red needle climbing into the green zone
 * - Chunky physical lever with diegetic plaque "RESET VAGUS" pulled by the Brain HQ Operator!
 */
export function createCegukanAct4Scene() {
  const group = new THREE.Group();
  group.name = 'cegukan_act4_brain_hq';

  // =========================================================================
  // 1. BRAIN HQ CONTROL ROOM SHELL (§9 Monotonic Stacking & Flush Corners)
  // =========================================================================
  const floorMat = createToonMaterial(0xffffff, {
    map: createBrushedMetalTexture('#111c30', 'rgba(56,189,248,0.16)'),
    roughness: 0.76,
    outline: false,
  });
  const floor = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.12, 7.6), floorMat);
  floor.position.set(0, -0.06, 0.8);
  floor.receiveShadow = true;
  group.add(floor);

  const wallMat = createToonMaterial(0xffffff, {
    map: createBrushedMetalTexture('#0e172a', 'rgba(56,189,248,0.18)'),
    roughness: 0.78,
    outline: false,
  });
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(7.6, 5.0, 0.16), wallMat);
  backWall.position.set(0.2, 2.50, -2.18);
  backWall.receiveShadow = true;
  group.add(backWall);

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.16, 5.0, 6.0), wallMat);
  leftWall.position.set(-2.68, 2.50, 0.90);
  leftWall.receiveShadow = true;
  group.add(leftWall);

  const steelMat = createMetallicMaterial(0x475569, { roughness: 0.34, metalness: 0.84, outlineThickness: 0.0022 });
  const darkSteel = createMetallicMaterial(0x1e293b, { roughness: 0.42, metalness: 0.80, outlineThickness: 0.0022 });
  const brassMat = createMetallicMaterial(0xd4a359, { roughness: 0.28, metalness: 0.86, outlineThickness: 0.0020 });

  // Glowing overhead neural conduit cables curving across back wall
  const conduitMat = createToonMaterial(0x38bdf8, {
    emissive: 0x0284c7,
    emissiveIntensity: 0.65,
    roughness: 0.35,
    outlineThickness: 0.0018,
  });
  [-1.15, 1.15].forEach((cx) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(cx, 0.6, -2.02),
      new THREE.Vector3(cx, 2.0, -2.02),
      new THREE.Vector3(cx * 0.45, 2.95, -2.02),
    ]);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 20, 0.036, 10, false), conduitMat);
    group.add(tube);
  });

  // Top Header Diegetic Sign: "BRAIN HQ — RESET NAPAS" strictly in y = 14%-25%
  const hqBoard = createFramedWallBoard3D('BRAIN HQ', 'KONTROL NAPAS & VAGUS', 1.32, 0.44, {
    bgTop: '#0f172a',
    bgBot: '#1e293b',
    border: '#38bdf8',
    text1: '#38bdf8',
    text2: '#fef08a',
  });
  hqBoard.position.set(0.0, 2.58, -2.06);
  group.add(hqBoard);

  // Overhead Status Beacon Siren (flashes RED -> turns EMERALD GREEN on reset!)
  const sirenGroup = new THREE.Group();
  sirenGroup.position.set(-0.92, 2.18, -1.96);
  group.add(sirenGroup);
  const sirenBase = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.06, 16), darkSteel);
  const sirenDomeMat = createToonMaterial(0xef4444, {
    emissive: 0xef4444,
    emissiveIntensity: 1.2,
    roughness: 0.22,
    outlineThickness: 0.0020,
  });
  const sirenDome = new THREE.Mesh(new THREE.SphereGeometry(0.095, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.6), sirenDomeMat);
  sirenDome.position.y = 0.03;
  const sirenHaloRed = createLightHaloSprite(0xff3b3b, 1.25, 0.80);
  sirenHaloRed.position.y = 0.08;
  const sirenHaloGreen = createLightHaloSprite(0x22c55e, 1.35, 0.78);
  sirenHaloGreen.position.y = 0.08;
  sirenHaloGreen.visible = false;
  sirenGroup.add(sirenBase, sirenDome, sirenHaloRed, sirenHaloGreen);

  const statusLight = new THREE.PointLight(0xff3b3b, 11.0, 7.5, 2);
  statusLight.position.set(-0.75, 2.15, -1.20);
  group.add(statusLight);

  // =========================================================================
  // 2. BRAIN HQ OPERATOR (Standing cleanly behind solid console: z = -0.96 §8!)
  // =========================================================================
  const FLOOR_Y = 0.016;
  const operator = createCegukanCharacter({
    archetype: 'operator',
    shirtHex: '#1d4ed8',
    shirtAccentHex: '#facc15',
    pantsColor: 0x0f172a,
    hairColor: 0x261a14,
    clothingStyle: 'operator',
  });
  operator.root.position.set(0.0, FLOOR_Y, -0.98);
  operator.root.rotation.y = 0.08;
  group.add(operator.root);

  // =========================================================================
  // 3. HERO COMPOUND BRAIN HQ CONSOLE (Solid to floor y = 0.016, 16+ sub-parts!)
  //    Spans z = -0.72..+0.06 (counterBackZ = -0.72 -> operator at -0.98 clears by 0.26 > 0.18!)
  // =========================================================================
  const consoleGroup = new THREE.Group();
  consoleGroup.position.set(0, FLOOR_Y, -0.32);
  group.add(consoleGroup);

  // Solid base pedestal & industrial cabinet body
  const base = new THREE.Mesh(new THREE.BoxGeometry(2.10, 0.10, 0.74), darkSteel);
  base.position.y = 0.05;
  consoleGroup.add(base);

  const body = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.78, 0.72), steelMat);
  body.position.y = 0.49;
  consoleGroup.add(body);

  // Front armored trim strips & glowing status bar
  const frontPanel = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.62, 0.04), darkSteel);
  frontPanel.position.set(0, 0.48, 0.365);
  consoleGroup.add(frontPanel);

  // Slanted upper control desk deck (top surface ~y = 0.92)
  const deck = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.08, 0.82), darkSteel);
  deck.position.set(0, 0.90, 0.02);
  deck.rotation.x = 0.12;
  consoleGroup.add(deck);

  // Row of colorful physical 3D arcade buttons on center deck
  const btnCols = [0xef4444, 0xf59e0b, 0x22c55e, 0x38bdf8, 0xa855f7];
  const btnMeshes = [];
  btnCols.forEach((col, i) => {
    const bx = -0.26 + i * 0.13;
    const bMat = createToonMaterial(col, { emissive: col, emissiveIntensity: 0.35, roughness: 0.40, outlineThickness: 0.0018 });
    const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.042, 0.035, 14), bMat);
    btn.position.set(bx, 0.96, 0.18);
    btn.rotation.x = 0.12;
    consoleGroup.add(btn);
    btnMeshes.push(btn);
  });

  // -------------------------------------------------------------------------
  // LEFT HERO INSTRUMENT: PHYSICAL CIRCULAR "CO2" DIAL GAUGE (y = 1.38)
  // -------------------------------------------------------------------------
  const gaugeGroup = new THREE.Group();
  gaugeGroup.position.set(-0.46, 0.94, -0.06);
  gaugeGroup.rotation.y = 0.24;
  consoleGroup.add(gaugeGroup);

  const gPed = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.085, 0.22, 14), darkSteel);
  gPed.position.y = 0.11;
  gaugeGroup.add(gPed);

  const gCase = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.09, 28), brassMat);
  gCase.rotation.x = Math.PI / 2;
  gCase.position.set(0, 0.44, 0);
  gaugeGroup.add(gCase);

  const gFaceMat = createFlatMaterial(0xffffff, {
    map: createCO2GaugeFaceTexture(),
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const gFace = new THREE.Mesh(new THREE.CircleGeometry(0.285, 28), gFaceMat);
  gFace.position.set(0, 0.44, 0.062); // +0.017 from case front (+0.045)
  gFace.userData.noOutline = true;
  gFace.userData.noShadow = true;
  gaugeGroup.add(gFace);

  // Animated CO2 dial needle pivot
  const co2NeedlePivot = new THREE.Group();
  co2NeedlePivot.position.set(0, 0.43, 0.072);
  gaugeGroup.add(co2NeedlePivot);
  const co2Needle = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.22, 0.010), createFlatMaterial(0xdc2626));
  co2Needle.position.y = 0.085;
  co2Needle.userData.noOutline = true;
  co2NeedlePivot.add(co2Needle);
  const co2Hub = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 10), darkSteel);
  co2NeedlePivot.add(co2Hub);

  // Small physical CO2 throttle lever beside gauge
  const co2LeverPivot = new THREE.Group();
  co2LeverPivot.position.set(-0.22, 0.96, -0.02);
  consoleGroup.add(co2LeverPivot);
  const cStem = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.24, 10), steelMat);
  cStem.position.y = 0.12;
  const cKnob = new THREE.Mesh(new THREE.SphereGeometry(0.048, 14, 12), createToonMaterial(0x38bdf8, { roughness: 0.42, outlineThickness: 0.0020 }));
  cKnob.position.y = 0.25;
  co2LeverPivot.add(cStem, cKnob);

  // -------------------------------------------------------------------------
  // RIGHT HERO INSTRUMENT: CHUNKY "RESET VAGUS" LEVER + DIEGETIC PLAQUE!
  // -------------------------------------------------------------------------
  const vagusHousing = new THREE.Group();
  vagusHousing.position.set(0.46, 0.94, -0.04);
  vagusHousing.rotation.y = -0.24;
  consoleGroup.add(vagusHousing);

  const vBox = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 0.26), darkSteel);
  vBox.position.y = 0.12;
  vagusHousing.add(vBox);

  // Diegetic plaque mounted cleanly above the lever housing ("RESET VAGUS" — Hero Zone y = 32%-44%)
  const vPost = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.36, 10), brassMat);
  vPost.position.set(0, 0.38, -0.06);
  vagusHousing.add(vPost);

  const vPlaqueBack = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.24, 0.045), brassMat);
  vPlaqueBack.position.set(0, 0.56, -0.05);
  vagusHousing.add(vPlaqueBack);

  const vPlaqueFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.58, 0.19),
    createFlatMaterial(0xffffff, {
      map: createDiegeticSignTexture('RESET', 'VAGUS', {
        bgTop: '#14532d',
        bgBot: '#052e16',
        border: '#4ade80',
        text1: '#fef08a',
        text2: '#ffffff',
        width: 512,
        height: 220,
      }),
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  vPlaqueFace.position.set(0, 0.56, -0.010); // +0.0175 outward from backing front (-0.0275)
  vPlaqueFace.userData.noOutline = true;
  vPlaqueFace.userData.noShadow = true;
  vagusHousing.add(vPlaqueFace);

  // Heavy pull lever arm + red/green handle T-bar
  const vagusLeverPivot = new THREE.Group();
  vagusLeverPivot.position.set(0, 0.20, 0.02);
  vagusHousing.add(vagusLeverPivot);
  const vRod = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.022, 0.34, 12), brassMat);
  vRod.position.y = 0.17;
  const vGripMat = createToonMaterial(0xef4444, { roughness: 0.42, outlineThickness: 0.0022 });
  const vGrip = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.22, 14), vGripMat);
  vGrip.rotation.z = Math.PI / 2;
  vGrip.position.y = 0.35;
  vagusLeverPivot.add(vRod, vGrip);

  enableShadows(consoleGroup, true, true);

  const consoleShadow = createSoftContactShadow(1.36, 0.62, 0.52);
  consoleShadow.position.set(0, 0.014, -0.32);
  group.add(consoleShadow);

  // =========================================================================
  // 4. DETERMINISTIC PER-FRAME UPDATE (50.85s -> 62.24s)
  // =========================================================================
  function update(t, camera, lights, whipBlurNode) {
    lights.setMood('brainControl');
    lights.keyLight.intensity = 1.38;
    lights.hemiLight.intensity = 0.22;

    const localT = Math.max(0, t - 50.85);

    // 1) CO2 needle & throttle lever climb smoothly during 54.7s -> 59.5s ("menaikkan sedikit kadar karbon dioksida...")
    const co2Progress = smoothstep(54.7, 58.6, t);
    // Needle sweeps clockwise from +1.15 rad (left red) through 0 (top yellow) to -1.10 rad (right green!)
    co2NeedlePivot.rotation.z = THREE.MathUtils.lerp(1.15, -1.08, co2Progress);
    co2LeverPivot.rotation.x = THREE.MathUtils.lerp(-0.55, 0.48, co2Progress);

    // 2) Vagus Reset lever pulled forward during 59.8s -> 61.1s ("dan me-reset saraf vagus...")
    const vagusPull = smoothstep(59.8, 60.85, t);
    vagusLeverPivot.rotation.x = THREE.MathUtils.lerp(-0.58, 0.64, vagusPull);

    // 3) Alarm Siren transitions from flashing RED -> calm EMERALD GREEN once Vagus is reset!
    const isCalm = vagusPull > 0.55;
    if (isCalm) {
      sirenDomeMat.color.setHex(0x22c55e);
      sirenDomeMat.emissive.setHex(0x22c55e);
      sirenDomeMat.emissiveIntensity = 1.15;
      sirenHaloRed.visible = false;
      sirenHaloGreen.visible = true;
      sirenHaloGreen.scale.setScalar(1.35 + Math.sin(t * 3.5) * 0.12);
      statusLight.color.setHex(0x22c55e);
      statusLight.intensity = 12.0;
      vGripMat.color.setHex(0x22c55e);
      conduitMat.color.setHex(0x4ade80);
      conduitMat.emissive.setHex(0x16a34a);
    } else {
      const flash = 0.5 + 0.5 * Math.sin(t * 11.0);
      sirenDomeMat.color.setHex(0xef4444);
      sirenDomeMat.emissive.setHex(0xef4444);
      sirenDomeMat.emissiveIntensity = 0.65 + flash * 1.15;
      sirenHaloRed.visible = true;
      sirenHaloGreen.visible = false;
      sirenHaloRed.scale.setScalar(0.95 + flash * 0.55);
      statusLight.color.setHex(0xff3b3b);
      statusLight.intensity = 6.5 + flash * 8.5;
      vGripMat.color.setHex(0xef4444);
      conduitMat.color.setHex(0x38bdf8);
      conduitMat.emissive.setHex(0x0284c7);
    }

    // Subtle console button blink
    btnMeshes.forEach((b, i) => {
      b.material.emissiveIntensity = 0.25 + 0.45 * Math.max(0, Math.sin(t * 5.0 + i * 1.4));
    });

    // 4) Brain HQ Operator Active Acting
    let opExpr = 'curious';
    let rArmX = -0.82;
    let rArmZ = -0.26;
    let rElbowX = -0.58;
    let lArmX = -0.82;
    let lArmZ = 0.26;
    let lElbowX = -0.58;
    let headY = 0.0;

    if (t < 54.6) {
      opExpr = t < 53.2 ? 'curious' : 'aha';
      rArmX = -0.95;
      lArmX = -0.95;
      headY = Math.sin(t * 2.2) * 0.16;
    } else if (t < 59.7) {
      // Pushing CO2 throttle on operator's RIGHT side (-X)!
      opExpr = 'aha';
      rArmX = THREE.MathUtils.lerp(-1.18, -0.78, co2Progress);
      rArmZ = -0.18;
      rElbowX = -0.35;
      lArmX = -0.72;
      headY = -0.24;
    } else {
      // Pulling RESET VAGUS lever on operator's LEFT side (+X) -> triumphant grin!
      opExpr = isCalm ? 'happy' : 'aha';
      lArmX = THREE.MathUtils.lerp(-1.26, -0.68, vagusPull);
      lArmZ = 0.22;
      lElbowX = -0.32;
      rArmX = isCalm ? -1.45 : -0.78; // Raises right arm triumphantly once reset!
      rArmZ = isCalm ? -0.42 : -0.22;
      headY = isCalm ? 0.06 : 0.26;
    }

    operator.setExpression(opExpr);
    operator.updatePose(t, {
      seated: false,
      bodyTiltX: 0.05,
      headRotY: headY,
      rightArmX: rArmX,
      rightArmZ: rArmZ,
      rightElbowX: rElbowX,
      leftArmX: lArmX,
      leftArmZ: lArmZ,
      leftElbowX: lElbowX,
    });

    // 5) Camera Choreography: 3/4 Brain HQ establishing -> gentle dolly-in
    const dolly = smoothstep(0.6, 10.6, localT);
    let camX = THREE.MathUtils.lerp(1.18, 0.84, dolly);
    let camY = THREE.MathUtils.lerp(2.00, 1.86, dolly);
    let camZ = THREE.MathUtils.lerp(4.12, 3.58, dolly);

    let lookX = THREE.MathUtils.lerp(0.0, 0.04, dolly);
    let lookY = THREE.MathUtils.lerp(1.42, 1.38, dolly);
    let lookZ = -0.36;

    if (localT < 0.25) {
      const wpIn = 1.0 - smoothstep(0.0, 0.25, localT);
      camX -= wpIn * 4.2;
      lookX -= wpIn * 5.6;
      if (whipBlurNode) whipBlurNode.setAttribute('stdDeviation', `${(wpIn * 30).toFixed(1)} 0`);
    } else if (t > 62.00) {
      const wpOut = smoothstep(62.00, 62.24, t);
      camX += wpOut * 4.8;
      lookX += wpOut * 6.4;
      if (whipBlurNode) whipBlurNode.setAttribute('stdDeviation', `${(wpOut * 34).toFixed(1)} 0`);
    }

    camera.position.set(camX, camY, camZ);
    camera.lookAt(lookX, lookY, lookZ);
  }

  return { group, update };
}
