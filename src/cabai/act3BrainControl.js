import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { createToonMaterial, createFlatMaterial } from '../toonMaterials.js';
import { createWoodPlankTexture } from './cabaiTextures.js';
import { createArticulatedCharacterRig } from './cabaiRig.js';

function easeInOutCubic(x) {
  const t = Math.max(0, Math.min(1, x));
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function makeTex(canvas) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Riveted metallic Brain Control Room wall panel texture!
 */
export function createMetalPanelTexture(baseHex = '#2C3A4E', seamHex = '#1B2533') {
  const s = 512;
  const c = document.createElement('canvas');
  c.width = s;
  c.height = s;
  const ctx = c.getContext('2d');
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, s, s);
  ctx.strokeStyle = seamHex;
  ctx.lineWidth = 8;
  for (let x = 0; x < s; x += 256) {
    for (let y = 0; y < s; y += 256) {
      ctx.strokeRect(x + 4, y + 4, 248, 248);
      ctx.fillStyle = '#475569';
      [[x + 22, y + 22], [x + 234, y + 22], [x + 22, y + 234], [x + 234, y + 234]].forEach(([rx, ry]) => {
        ctx.beginPath();
        ctx.arc(rx, ry, 6, 0, Math.PI * 2);
        ctx.fill();
      });
    }
  }
  const tex = makeTex(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

/**
 * Giant 3D CRT Monitor Screen Texture: Flashing Red "BAHAYA! KEBAKARAN!" + Cartoon Flame!
 */
function createCRTAlarmTexture(flashBright = true) {
  const w = 640;
  const h = 420;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');

  ctx.fillStyle = flashBright ? '#7F1D1D' : '#3B0A0A';
  ctx.fillRect(0, 0, w, h);

  // Subtle CRT scanlines
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  for (let y = 0; y < h; y += 8) ctx.fillRect(0, y, w, 3);

  // Red hazard frame
  ctx.strokeStyle = flashBright ? '#FACC15' : '#EF4444';
  ctx.lineWidth = 14;
  ctx.strokeRect(14, 14, w - 28, h - 28);

  // Cartoon Fire Icon centered top
  ctx.save();
  ctx.translate(w / 2, 126);
  ctx.fillStyle = '#F97316';
  ctx.beginPath();
  ctx.moveTo(0, -76);
  ctx.bezierCurveTo(64, -18, 62, 54, 0, 62);
  ctx.bezierCurveTo(-62, 54, -64, -18, 0, -76);
  ctx.fill();
  ctx.fillStyle = '#FDE047';
  ctx.beginPath();
  ctx.moveTo(0, -36);
  ctx.bezierCurveTo(34, 4, 34, 48, 0, 54);
  ctx.bezierCurveTo(-34, 48, -34, 4, 0, -36);
  ctx.fill();
  ctx.restore();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#FEF08A';
  ctx.font = '900 64px "Arial Black", sans-serif';
  ctx.fillText('BAHAYA!', w / 2, 256, w - 70);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 58px "Arial Black", sans-serif';
  ctx.fillText('KEBAKARAN!', w / 2, 336, w - 70);

  return makeTex(c);
}

/**
 * Diegetic Enamel Thermometer Plate Texture ("37°C NORMAL")!
 */
function createThermometerScaleTexture() {
  const w = 320;
  const h = 540;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#FFFDF5';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 14;
  ctx.strokeRect(7, 7, w - 14, h - 14);

  // Temperature zone color strips (top red hot, middle green normal!)
  ctx.fillStyle = '#FECACA';
  ctx.fillRect(24, 32, 70, 180);
  ctx.fillStyle = '#BBF7D0';
  ctx.fillRect(24, 212, 70, 290);

  // Tick marks & numbers
  ctx.fillStyle = '#1E293B';
  ctx.font = '900 32px "Segoe UI", sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  [
    ['100°', 64],
    ['60°', 164],
    ['37°C', 280],
    ['20°', 420],
  ].forEach(([lbl, y]) => {
    ctx.fillRect(24, y - 3, 56, 6);
    ctx.fillText(lbl, 108, y);
  });

  // Green pill highlight on 37°C NORMAL!
  ctx.fillStyle = '#16A34A';
  ctx.beginPath();
  ctx.roundRect(96, 320, 200, 74, 16);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 38px "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('NORMAL', 196, 358);

  return makeTex(c);
}

/**
 * BABAK 3 (33.05s - 42.65s) — HIGH-DETAIL 3D DIORAMA:
 * SHOT 3A (33.05 - 39.95s): BRAIN CONTROL ROOM HQ (3/4 over-the-shoulder console, 2 panicked
 *   operators pulling lever, giant CRT flashing "BAHAYA! KEBAKARAN!", spinning ceiling sirens!).
 * SHOT 3B (39.95 - 42.65s): Quick 3/4 cut to Warung table with 3D Glass Thermometer calm at "37°C NORMAL"!
 */
export function createCabaiAct3Scene() {
  const group = new THREE.Group();
  group.name = 'cabai_act3_brain_control';

  // =========================================================================
  // 1. SHOT 3A: BRAIN CONTROL ROOM HQ (3-LAYER HIGH-DETAIL 3/4 DIORAMA!)
  // =========================================================================
  const hqGroup = new THREE.Group();
  group.add(hqGroup);

  const wallTex = createMetalPanelTexture('#2A394E', '#192230');
  const wallMat = createToonMaterial(0xffffff, { map: wallTex, outline: false });
  const floorMat = createToonMaterial(0x1e293b, { outline: false });
  const darkMetal = createToonMaterial(0x334155, { outlineThickness: 0.0028 });
  const yellowPipeMat = createToonMaterial(0xeab308, { outlineThickness: 0.0024 });

  // Floor + 90-degree corner metal walls (visible clearly in 3/4 perspective!)
  const floor = new THREE.Mesh(new THREE.BoxGeometry(8.0, 0.2, 7.0), floorMat);
  floor.position.set(0, -0.1, 0);
  floor.receiveShadow = true;
  hqGroup.add(floor);

  const backWall = new THREE.Mesh(new THREE.BoxGeometry(7.2, 4.8, 0.16), wallMat);
  backWall.position.set(0, 2.3, -1.75);
  backWall.receiveShadow = true;
  hqGroup.add(backWall);

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.16, 4.8, 6.0), wallMat);
  leftWall.position.set(-2.25, 2.3, 0.8);
  hqGroup.add(leftWall);

  // Yellow industrial ceiling pipes & blinking server rack on left corner
  const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 6.8, 14), yellowPipeMat);
  pipe.rotation.z = Math.PI / 2;
  pipe.position.set(0, 3.15, -1.55);
  hqGroup.add(pipe);

  const serverRack = new THREE.Mesh(new RoundedBoxGeometry(0.68, 2.15, 0.56, 2, 0.03), darkMetal);
  serverRack.position.set(-1.72, 1.07, -1.25);
  serverRack.castShadow = true;
  hqGroup.add(serverRack);
  for (let i = 0; i < 6; i++) {
    const led = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.055, 0.04),
      createFlatMaterial(i % 2 === 0 ? 0xef4444 : 0x38bdf8)
    );
    led.position.set(-1.72, 0.55 + i * 0.26, -0.95);
    hqGroup.add(led);
  }

  // GIANT 3D CRT WALL MONITOR (strictly inside y=14%-44% Hero Zone!)
  const crtGroup = new THREE.Group();
  crtGroup.position.set(0.05, 2.24, -1.42);
  hqGroup.add(crtGroup);

  const crtCase = new THREE.Mesh(new RoundedBoxGeometry(1.78, 1.18, 0.44, 3, 0.05), darkMetal);
  crtCase.castShadow = true;
  crtGroup.add(crtCase);

  const crtTexBright = createCRTAlarmTexture(true);
  const crtTexDim = createCRTAlarmTexture(false);
  const crtScreenMat = createFlatMaterial(0xffffff, { map: crtTexBright });
  const crtScreen = new THREE.Mesh(new THREE.PlaneGeometry(1.56, 1.00), crtScreenMat);
  crtScreen.position.z = 0.225;
  crtGroup.add(crtScreen);

  // Two Spinning Red Emergency Ceiling Sirens with sweeping light cones!
  const sirens = [];
  [-0.95, 1.05].forEach((sx) => {
    const sg = new THREE.Group();
    sg.position.set(sx, 3.04, -1.15);
    hqGroup.add(sg);

    const sBase = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 0.09, 14), darkMetal);
    sg.add(sBase);
    const sDome = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 16, 12, 0, Math.PI * 2, Math.PI * 0.4, Math.PI * 0.6),
      createFlatMaterial(0xff2e2e)
    );
    sDome.position.y = -0.05;
    sg.add(sDome);

    const beamSpin = new THREE.Group();
    beamSpin.position.y = -0.10;
    const beamMat = createFlatMaterial(0xff3b30, { transparent: true, opacity: 0.28, depthWrite: false, side: THREE.DoubleSide });
    [-1, 1].forEach((dir) => {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.35, 12, 1, true), beamMat);
      cone.rotation.z = dir * Math.PI * 0.42;
      cone.position.x = dir * 0.65;
      beamSpin.add(cone);
    });
    sg.add(beamSpin);
    sirens.push(beamSpin);
  });

  // Curved Compound 3D Control Console (14+ sub-parts: desk, colorful buttons, dials, red lever, mug!)
  const consoleGroup = new THREE.Group();
  consoleGroup.position.set(0.05, 0.0, 0.28);
  hqGroup.add(consoleGroup);

  const deskBody = new THREE.Mesh(new RoundedBoxGeometry(2.35, 0.88, 0.72, 3, 0.04), darkMetal);
  deskBody.position.y = 0.44;
  deskBody.castShadow = true;
  deskBody.receiveShadow = true;
  consoleGroup.add(deskBody);

  const deskPanel = new THREE.Mesh(new RoundedBoxGeometry(2.22, 0.12, 0.62, 2, 0.02), createToonMaterial(0x475569, { outlineThickness: 0.0024 }));
  deskPanel.position.set(0, 0.90, 0.02);
  deskPanel.rotation.x = 0.16;
  consoleGroup.add(deskPanel);

  // Row of colorful glowing arcade/control buttons!
  const btnCols = [0xef4444, 0xfacc15, 0x22c55e, 0x38bdf8, 0xef4444, 0xf97316, 0x38bdf8, 0xfacc15];
  btnCols.forEach((col, i) => {
    const b = new THREE.Mesh(
      new THREE.CylinderGeometry(0.052, 0.058, 0.06, 12),
      createToonMaterial(col, { outlineThickness: 0.0018 })
    );
    b.position.set(-0.82 + i * 0.22, 0.96, 0.10 - (i % 2) * 0.14);
    consoleGroup.add(b);
  });

  // Big Red Emergency Pull-Lever on Right Console!
  const leverBase = new THREE.Mesh(new RoundedBoxGeometry(0.18, 0.10, 0.24, 2, 0.02), darkMetal);
  leverBase.position.set(0.66, 0.96, -0.04);
  consoleGroup.add(leverBase);
  const leverPivot = new THREE.Group();
  leverPivot.position.set(0.66, 0.98, -0.04);
  consoleGroup.add(leverPivot);
  const leverStick = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.36, 10), createToonMaterial(0xcbd5e1, { outlineThickness: 0.0018 }));
  leverStick.position.y = 0.18;
  leverPivot.add(leverStick);
  const leverKnob = new THREE.Mesh(new THREE.SphereGeometry(0.072, 12, 10), createToonMaterial(0xef4444, { outlineThickness: 0.0022 }));
  leverKnob.position.y = 0.36;
  leverPivot.add(leverKnob);

  // Rattling Operator Coffee Mug on foreground left of console!
  const mugGroup = new THREE.Group();
  mugGroup.position.set(-0.88, 0.96, 0.18);
  const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.058, 0.13, 12), createToonMaterial(0xfef3c7, { outlineThickness: 0.0020 }));
  mug.position.y = 0.065;
  mugGroup.add(mug);
  consoleGroup.add(mugGroup);

  // 2 Articulated Brain-Operator Characters (lab blue-white shirts + boom-mic headsets!)
  const opLeft = createArticulatedCharacterRig({
    archetype: 'operator',
    shirtHex: '#2563EB',
    shirtAccentHex: '#1D4ED8',
    pantsColor: 0x1e293b,
    hairColor: 0x3b281c,
  });
  opLeft.root.position.set(-0.56, 0.0, -0.34);
  opLeft.root.rotation.y = 0.26;
  opLeft.root.scale.setScalar(0.92);
  hqGroup.add(opLeft.root);

  const opRight = createArticulatedCharacterRig({
    archetype: 'operator',
    shirtHex: '#0284C7',
    shirtAccentHex: '#0369A1',
    pantsColor: 0x1e293b,
    hairColor: 0x1f2937,
  });
  opRight.root.position.set(0.56, 0.0, -0.34);
  opRight.root.rotation.y = -0.28;
  opRight.root.scale.setScalar(0.92);
  hqGroup.add(opRight.root);

  // =========================================================================
  // 2. SHOT 3B: WARUNG TABLE THERMOMETER ("37°C NORMAL" — 3/4 CLOSE-UP!)
  // =========================================================================
  const thermoGroup = new THREE.Group();
  thermoGroup.visible = false;
  group.add(thermoGroup);

  const woodTex = createWoodPlankTexture({ baseHex: '#A87449', grainHex: '#7A4E2D', planks: 5, repeatX: 2, repeatY: 1 });
  const woodMat = createToonMaterial(0xffffff, { map: woodTex, outline: false });
  const wall3b = new THREE.Mesh(new THREE.BoxGeometry(7.0, 5.0, 0.16), woodMat);
  wall3b.position.set(0, 2.2, -1.6);
  thermoGroup.add(wall3b);

  const table3b = new THREE.Mesh(new RoundedBoxGeometry(3.2, 0.14, 1.4, 3, 0.03), woodMat);
  table3b.position.set(0, 0.72, 0.25);
  table3b.receiveShadow = true;
  thermoGroup.add(table3b);

  // Blushing Protagonist seated behind left side of table holding cheeks!
  const protag3b = createArticulatedCharacterRig({
    archetype: 'protagonist',
    shirtHex: '#24949B',
    shirtAccentHex: '#196C72',
  });
  protag3b.root.position.set(-0.48, 0.02, -0.35);
  protag3b.root.rotation.y = 0.28;
  thermoGroup.add(protag3b.root);

  // Detailed 3D Glass Thermometer on Brass Desk Stand ("37°C NORMAL") cleanly on right side!
  const tStand = new THREE.Group();
  tStand.position.set(0.46, 0.79, 0.18);
  tStand.rotation.y = -0.28;
  thermoGroup.add(tStand);

  const brassStandBase = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.08, 18), createToonMaterial(0xd99b26, { outlineThickness: 0.0026 }));
  brassStandBase.position.y = 0.04;
  tStand.add(brassStandBase);

  const scaleBoard = new THREE.Mesh(
    new RoundedBoxGeometry(0.58, 0.98, 0.07, 2, 0.02),
    createToonMaterial(0x334155, { outlineThickness: 0.0026 })
  );
  scaleBoard.position.set(0, 0.56, 0);
  scaleBoard.castShadow = true;
  tStand.add(scaleBoard);

  const scaleFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.52, 0.90),
    createFlatMaterial(0xffffff, { map: createThermometerScaleTexture() })
  );
  scaleFace.position.set(0, 0.56, 0.040);
  tStand.add(scaleFace);

  // 3D Glass Tube + Calm Green-Red Mercury Column sitting rock-steady at 37°C!
  const glassTube = new THREE.Mesh(
    new THREE.CylinderGeometry(0.036, 0.036, 0.78, 12),
    createFlatMaterial(0xe0f2fe, { transparent: true, opacity: 0.42 })
  );
  glassTube.position.set(-0.14, 0.58, 0.075);
  tStand.add(glassTube);

  const mercuryBulb = new THREE.Mesh(new THREE.SphereGeometry(0.068, 14, 12), createToonMaterial(0x16a34a, { outlineThickness: 0.0022 }));
  mercuryBulb.position.set(-0.14, 0.22, 0.075);
  tStand.add(mercuryBulb);

  const mercuryCol = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.34, 10), createToonMaterial(0x16a34a, { outline: false }));
  mercuryCol.position.set(-0.14, 0.39, 0.075);
  tStand.add(mercuryCol);

  // =========================================================================
  // DETERMINISTIC UPDATE (t in [33.05, 42.65])
  // =========================================================================
  function update(t, camera, lights, setWhipBlur) {
    // -----------------------------------------------------------------------
    // SHOT 3A (33.05 - 39.95s): Brain Control Room HQ Alarm!
    // -----------------------------------------------------------------------
    if (t < 39.95) {
      hqGroup.visible = true;
      thermoGroup.visible = false;

      const lt = t - 33.05;
      const inP = Math.min(1, lt / 0.28);
      const whipInX = (1 - easeInOutCubic(inP)) * -3.5;
      setWhipBlur(inP < 1 ? Math.sin(inP * Math.PI) * 26 : 0);

      const alarmPulse = 0.5 + 0.5 * Math.sin(t * 10.0);
      lights.setMood('brainAlarm', alarmPulse);

      // 3/4 over-the-console dynamic angle showing BOTH CRT monitor, sirens & panicked operators!
      const camP = easeInOutCubic(lt / 6.90);
      camera.position.set(
        THREE.MathUtils.lerp(1.18, 0.88, camP) + whipInX,
        THREE.MathUtils.lerp(1.96, 1.82, camP),
        THREE.MathUtils.lerp(3.58, 3.18, camP)
      );
      camera.lookAt(whipInX * 0.65, 1.48, -0.35);

      // Spin emergency sirens & flash giant CRT monitor!
      sirens.forEach((s, idx) => {
        s.rotation.y = t * (idx === 0 ? 7.5 : -7.5);
      });
      crtScreenMat.map = Math.floor(t * 4.5) % 2 === 0 ? crtTexBright : crtTexDim;
      crtScreenMat.needsUpdate = true;

      // Coffee mug rattles on console from alarm vibration!
      mugGroup.position.x = -0.88 + Math.sin(t * 36.0) * 0.015;

      // Operators panic & right operator yanks the red emergency lever!
      const leverPull = easeInOutCubic(Math.max(0, Math.min(1, (t - 36.20) / 0.75)));
      leverPivot.rotation.x = THREE.MathUtils.lerp(-0.45, 0.62, leverPull);

      opLeft.setExpression('panicked');
      opLeft.updatePose(t, {
        headRotY: Math.sin(t * 10.0) * 0.16,
        rightArmX: -2.45 + Math.sin(t * 14.0) * 0.18,
        rightArmZ: -0.32,
        rightElbowX: -0.45,
        leftArmX: -2.35 - Math.sin(t * 14.0) * 0.18,
        leftArmZ: 0.32,
        leftElbowX: -0.45,
      });

      opRight.setExpression('panicked');
      opRight.updatePose(t, {
        bodyTiltX: 0.14 * leverPull,
        headRotY: -0.22,
        rightArmX: -1.15 - leverPull * 0.35,
        rightArmZ: -0.15,
        rightElbowX: -0.45,
        leftArmX: -1.75,
        leftArmZ: 0.35,
      });
      return;
    }

    // -----------------------------------------------------------------------
    // SHOT 3B (39.95 - 42.65s): Quick 3/4 Cut Back to Warung — Thermometer Calm at "37°C NORMAL"!
    // -----------------------------------------------------------------------
    hqGroup.visible = false;
    thermoGroup.visible = true;
    lights.setMood('warungWarm', 1.0);
    setWhipBlur(0);

    const lt = t - 39.95;
    camera.position.set(0.92, 1.56, THREE.MathUtils.lerp(3.15, 2.88, easeInOutCubic(lt / 2.70)));
    camera.lookAt(0.08, 1.26, 0.05);

    protag3b.setExpression('curious');
    protag3b.setHeadBlush(0.55);
    protag3b.setHeatFX(0, 0.4, t);
    protag3b.updatePose(t, {
      seated: true,
      headRotY: 0.36,
      rightArmX: -1.05,
      rightArmZ: -0.22,
      rightElbowX: -1.15,
      leftArmX: -0.95,
      leftArmZ: 0.24,
      leftElbowX: -1.05,
    });
  }

  return { group, update };
}
