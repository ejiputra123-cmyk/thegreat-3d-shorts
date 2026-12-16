import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { createToonMaterial, createFlatMaterial, addCrispEdges } from '../toonMaterials.js';
import { createCharacterRig } from '../characterRig.js';
import {
  getKeycapTexture,
  createPhoneScreenTexture,
  createVintageClockFaceTexture,
  createYearFlipBoardController,
  createLaptopScreenTexture,
} from './qwertyDecals.js';

/**
 * BABAK 1 (0.00s - 17.60s): Pembuka — Misteri di Depan Jari Kita
 * - Shot 1A (0.00s - 8.15s): Frame 0 Thumbnail! Warm modern study desk with Protagonist holding
 *   smartphone + oversized hero 3D keyboard showing glowing golden Q-W-E-R-T-Y row. Slow push-in +
 *   laser-synced Q-W-E-R-T-Y keycap pop-wave!
 * - Shot 1B (8.15s - 12.05s): Visual Gag! Hero keycaps POP up, flip into mint-green A-B-C-D-E,
 *   then scramble chaotically back to Q-W-E-R-T-Y while Protagonist switches to CURIOUS + 3D "?"!
 * - Shot 1C (12.05s - 17.60s): Warm vintage sepia shift -> Giant 3D antique clock rises & spins
 *   backwards while split-flap year board flips 2026 -> 1870 -> Fast horizontal whip-pan blur!
 */
export function createQwertyAct1Scene() {
  const group = new THREE.Group();
  group.name = 'QwertyAct1_ModernDeskAndRewind';

  const smoothstep = (e0, e1, x) => {
    const t = THREE.MathUtils.clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  };

  // =========================================================================
  // 1. WARM MODERN STUDY DESK DIORAMA
  // =========================================================================
  const wallMat = createToonMaterial(0xf0e6d2, { outline: false });
  const deskWoodMat = createToonMaterial(0xc9925a, { outlineThickness: 0.0028 });
  const deskLegMat = createToonMaterial(0x3a4352, { outlineThickness: 0.0026 });
  const deskMatPad = createToonMaterial(0x314054, { outlineThickness: 0.0022 });
  const kbChassisMat = createToonMaterial(0x384354, { outlineThickness: 0.0032 });

  // Cozy back wall & wood shelf behind Protagonist
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(10, 7, 0.25), wallMat);
  backWall.position.set(0, 2.4, -2.35);
  backWall.receiveShadow = true;
  group.add(backWall);

  // Subtle decorative wall wood wainscot strip
  const backTrim = new THREE.Mesh(
    new THREE.BoxGeometry(10, 0.12, 0.08),
    createToonMaterial(0x9a6b3d, { outline: false })
  );
  backTrim.position.set(0, 1.35, -2.20);
  group.add(backTrim);

  // Warm Oak Desk Top (y = 0.0 is exact desk top surface!)
  const deskTop = new THREE.Mesh(new RoundedBoxGeometry(4.8, 0.16, 2.2, 3, 0.03), deskWoodMat);
  deskTop.position.set(0, -0.08, 0.0);
  deskTop.receiveShadow = true;
  addCrispEdges(deskTop, 35, 0x3a2514, 0.55);
  group.add(deskTop);

  // Dark slate desk mat pad beneath keyboard
  const deskPad = new THREE.Mesh(new RoundedBoxGeometry(2.65, 0.025, 1.25, 2, 0.01), deskMatPad);
  deskPad.position.set(0, 0.012, 0.28);
  deskPad.receiveShadow = true;
  group.add(deskPad);

  // Desk side legs
  [-2.05, 2.05].forEach((lx) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.8, 1.8), deskLegMat);
    leg.position.set(lx, -1.06, 0);
    group.add(leg);
  });

  // Cozy Desk Props: Terracotta Succulent Pot (left) + Ceramic Coffee Mug (right) + Mini Laptop (back-left)
  const potGroup = new THREE.Group();
  potGroup.position.set(-1.38, 0.0, -0.42);
  group.add(potGroup);
  const potMat = createToonMaterial(0xc96c45, { outlineThickness: 0.0028 });
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.11, 0.22, 16), potMat);
  pot.position.y = 0.11;
  pot.castShadow = true;
  potGroup.add(pot);
  const leafMat = createToonMaterial(0x42aa61, { outlineThickness: 0.0026 });
  [
    [0, 0.30, 0, 0.14, 0.20, 0.14],
    [-0.10, 0.26, 0.06, 0.11, 0.15, 0.11],
    [0.10, 0.25, 0.04, 0.10, 0.14, 0.10],
  ].forEach(([x, y, z, sx, sy, sz]) => {
    const lf = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 10), leafMat);
    lf.position.set(x, y, z);
    lf.scale.set(sx, sy, sz);
    potGroup.add(lf);
  });

  // Ceramic Teal Mug on Right Side of Desk
  const mugGroup = new THREE.Group();
  mugGroup.position.set(1.32, 0.0, -0.25);
  group.add(mugGroup);
  const mugMat = createToonMaterial(0xf5e9d4, { outlineThickness: 0.0028 });
  const mugBody = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.10, 0.22, 18), mugMat);
  mugBody.position.y = 0.11;
  mugBody.castShadow = true;
  mugGroup.add(mugBody);
  const mugHandle = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.02, 8, 16, Math.PI), mugMat);
  mugHandle.rotation.z = -Math.PI / 2;
  mugHandle.position.set(0.11, 0.11, 0);
  mugGroup.add(mugHandle);
  const coffeeTop = new THREE.Mesh(new THREE.CircleGeometry(0.095, 16), createFlatMaterial(0x4b2e1e));
  coffeeTop.rotation.x = -Math.PI / 2;
  coffeeTop.position.y = 0.221;
  mugGroup.add(coffeeTop);

  // Subtle Monitor/Laptop Screen angled neatly on back-left desk edge (adds modern work context!)
  const laptopGroup = new THREE.Group();
  laptopGroup.position.set(-1.15, 0.0, -0.78);
  laptopGroup.rotation.y = 0.32;
  group.add(laptopGroup);
  const lapBase = new THREE.Mesh(new RoundedBoxGeometry(0.86, 0.04, 0.56, 2, 0.01), kbChassisMat);
  lapBase.position.y = 0.02;
  laptopGroup.add(lapBase);
  const lapLid = new THREE.Mesh(new RoundedBoxGeometry(0.86, 0.56, 0.035, 2, 0.01), kbChassisMat);
  lapLid.position.set(0, 0.30, -0.27);
  lapLid.rotation.x = -0.14;
  laptopGroup.add(lapLid);
  const lapScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.78, 0.48),
    createFlatMaterial(0xffffff, { map: createLaptopScreenTexture() })
  );
  lapScreen.position.set(0, 0.30, -0.248);
  lapScreen.rotation.x = -0.14;
  laptopGroup.add(lapScreen);

  // =========================================================================
  // 2. HERO 3D MECHANICAL KEYBOARD (Sized so all 6 keys Q-W-E-R-T-Y / A-B-C-D-E-F
  //    stay 100% inside 9:16 margins at every beat!)
  // =========================================================================
  const kbGroup = new THREE.Group();
  kbGroup.position.set(0.0, 0.13, 0.42);
  kbGroup.rotation.x = 0.36; // Crisp top-face angle for phone readability
  kbGroup.scale.setScalar(0.84);
  group.add(kbGroup);

  // Keyboard base frame
  const kbFrame = new THREE.Mesh(new RoundedBoxGeometry(2.38, 0.14, 1.08, 3, 0.035), kbChassisMat);
  kbFrame.castShadow = true;
  kbFrame.receiveShadow = true;
  addCrispEdges(kbFrame, 35, 0x10141c, 0.75);
  kbGroup.add(kbFrame);

  // Helper to build a single crisp 3D keycap with swappable top CanvasTexture!
  // BoxGeometry material array order: [+x, -x, +y (TOP!), -y, +z, -z]
  function createKeycapMesh(w, h, d, sideHex, topTexture) {
    const sideMat = createToonMaterial(sideHex, { outlineThickness: 0.0024 });
    const topMat = createFlatMaterial(0xffffff, { map: topTexture });
    const geo = new THREE.BoxGeometry(w, h, d);
    const mesh = new THREE.Mesh(geo, [sideMat, sideMat, topMat, sideMat, sideMat, sideMat]);
    mesh.castShadow = true;
    return { mesh, topMat, sideMat };
  }

  // HERO TOP ROW: 6 Oversized Animated Keycaps: Q - W - E - R - T - Y  <->  A - B - C - D - E - F!
  const qwertyLetters = ['Q', 'W', 'E', 'R', 'T', 'Y'];
  const abcdeLetters = ['A', 'B', 'C', 'D', 'E', 'F'];
  const heroKeySpacing = 0.355;
  const heroKeys = [];

  for (let i = 0; i < 6; i++) {
    const baseX = (i - 2.5) * heroKeySpacing;
    const baseY = 0.125;
    const baseZ = -0.24;

    const kObj = createKeycapMesh(
      0.315, 0.12, 0.315,
      0xd9a825,
      getKeycapTexture(qwertyLetters[i], 'gold')
    );
    kObj.mesh.position.set(baseX, baseY, baseZ);
    kbGroup.add(kObj.mesh);

    heroKeys.push({
      ...kObj,
      idx: i,
      qwerty: qwertyLetters[i],
      abcde: abcdeLetters[i],
      basePos: new THREE.Vector3(baseX, baseY, baseZ),
      currentTexKey: '',
    });
  }

  // Row 2 (A S D F G H J) & Row 3 (Z X C V B N + Spacebar) — clean supporting rows!
  const row2Letters = ['A', 'S', 'D', 'F', 'G', 'H', 'J'];
  row2Letters.forEach((ch, i) => {
    const k = createKeycapMesh(0.265, 0.10, 0.24, 0xc9c0ae, getKeycapTexture(ch, 'normal'));
    k.mesh.position.set((i - 3) * 0.30, 0.11, 0.09);
    kbGroup.add(k.mesh);
  });

  // Spacebar row
  const spaceMesh = createKeycapMesh(1.32, 0.10, 0.21, 0xb8af9d, getKeycapTexture('', 'normal'));
  spaceMesh.mesh.position.set(0, 0.11, 0.36);
  kbGroup.add(spaceMesh.mesh);
  [-0.90, 0.90].forEach((sx) => {
    const mod = createKeycapMesh(0.32, 0.10, 0.21, 0x455266, getKeycapTexture('', 'dark'));
    mod.mesh.position.set(sx, 0.11, 0.36);
    kbGroup.add(mod.mesh);
  });

  // =========================================================================
  // 3. PROTAGONIST SEATED AT MODERN DESK + 3D SMARTPHONE IN LEFT HAND
  // =========================================================================
  const protagonist = createCharacterRig({
    shirtColor: 0x24969e,
    pantsColor: 0x2c3a4c,
    skinColor: 0xf7caa4,
    hairColor: 0x4c3120,
    archetype: 'protagonist',
  });
  // Seated cleanly behind the desk so upper torso, head, arms & smartphone are framed heroically!
  protagonist.root.position.set(0.0, -0.58, -0.68);
  protagonist.root.scale.setScalar(1.06);
  group.add(protagonist.root);

  // Stylized 3D Smartphone mounted cleanly to Protagonist's left hand!
  const phoneGroup = new THREE.Group();
  const phoneBody = new THREE.Mesh(
    new RoundedBoxGeometry(0.28, 0.50, 0.038, 2, 0.015),
    createToonMaterial(0x232a36, { outlineThickness: 0.0028 })
  );
  phoneGroup.add(phoneBody);
  const phoneScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.24, 0.44),
    createFlatMaterial(0xffffff, { map: createPhoneScreenTexture() })
  );
  phoneScreen.position.z = 0.022;
  phoneGroup.add(phoneScreen);
  // Position smartphone directly beside Protagonist's right-of-frame (character left) hand!
  phoneGroup.position.set(0.58, 0.48, -0.18);
  phoneGroup.rotation.set(-0.22, -0.35, -0.12);
  group.add(phoneGroup);

  // =========================================================================
  // 4. FLOATING 3D "?" QUESTION MARK ICON ABOVE PROTAGONIST HEAD (Shot 1B!)
  // =========================================================================
  const qMarkGroup = new THREE.Group();
  qMarkGroup.position.set(0.46, 1.38, -0.55);
  group.add(qMarkGroup);

  const qMat = createToonMaterial(0xffe055, {
    outlineThickness: 0.0032,
    emissive: 0xffa800,
    emissiveIntensity: 0.35,
  });
  // Curved hook of "?" smoothly joined to vertical stem
  const qArc = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.042, 10, 24, Math.PI * 1.48), qMat);
  qArc.position.set(0, 0.23, 0);
  qArc.rotation.z = -Math.PI * 0.48;
  qMarkGroup.add(qArc);
  const qStem = new THREE.Mesh(new THREE.CapsuleGeometry(0.040, 0.065, 6, 10), qMat);
  qStem.position.set(0.0, 0.085, 0);
  qMarkGroup.add(qStem);
  const qDot = new THREE.Mesh(new THREE.SphereGeometry(0.048, 12, 10), qMat);
  qDot.position.set(0.0, -0.055, 0);
  qMarkGroup.add(qDot);
  qMarkGroup.visible = false;

  // =========================================================================
  // 5. SHOT 1C TIME-TRAVEL REWIND PROPS: CLEAN VERTICAL 9:16 STACK
  //    Top: Split-Flap Year Board (2026 -> 1870) — 100% UNOBSTRUCTED!
  //    Mid: Giant Spinning Vintage Brass Clock right behind Protagonist!
  // =========================================================================
  const timeTravelGroup = new THREE.Group();
  timeTravelGroup.position.set(0, 1.30, -1.35);
  group.add(timeTravelGroup);

  // Giant brass-framed vintage clock
  const clockGroup = new THREE.Group();
  clockGroup.position.set(0, -0.05, 0);
  clockGroup.scale.setScalar(0.82);
  timeTravelGroup.add(clockGroup);

  const brassMat = createToonMaterial(0xd9a23b, { outlineThickness: 0.0034 });
  const clockRim = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.22, 0.24, 36), brassMat);
  clockRim.rotation.x = Math.PI / 2;
  clockGroup.add(clockRim);

  const clockFace = new THREE.Mesh(
    new THREE.CircleGeometry(1.06, 36),
    createFlatMaterial(0xffffff, { map: createVintageClockFaceTexture() })
  );
  clockFace.position.z = 0.125;
  clockGroup.add(clockFace);

  // Clock hands (spin rapidly COUNTER-CLOCKWISE during rewind!)
  const handMat = createToonMaterial(0x1b1612, { outlineThickness: 0.0020 });
  const hourHandPivot = new THREE.Group();
  hourHandPivot.position.z = 0.155;
  clockGroup.add(hourHandPivot);
  const hourHand = new THREE.Mesh(new RoundedBoxGeometry(0.09, 0.62, 0.04, 2, 0.015), handMat);
  hourHand.position.y = 0.24;
  hourHandPivot.add(hourHand);

  const minHandPivot = new THREE.Group();
  minHandPivot.position.z = 0.18;
  clockGroup.add(minHandPivot);
  const minHand = new THREE.Mesh(new RoundedBoxGeometry(0.065, 0.88, 0.035, 2, 0.012), handMat);
  minHand.position.y = 0.36;
  minHandPivot.add(minHand);

  const centerPin = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.08, 16), brassMat);
  centerPin.rotation.x = Math.PI / 2;
  centerPin.position.z = 0.20;
  clockGroup.add(centerPin);

  // Split-Flap Vintage Year Board ("2026" -> "1870") mounted cleanly ABOVE the clock (100% unobstructed!)
  const yearBoardCtrl = createYearFlipBoardController();
  const yearBoardMat = createFlatMaterial(0xffffff, {
    map: yearBoardCtrl.texture,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const yearBoardMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.05, 0.80), yearBoardMat);
  yearBoardMesh.position.set(0, 1.36, 0.35);
  yearBoardMesh.renderOrder = 14;
  timeTravelGroup.add(yearBoardMesh);

  // Floating golden vintage dust motes (bloom during Shot 1C sepia shift!)
  const moteMat = createFlatMaterial(0xffe9a8, { transparent: true, opacity: 0.25, depthWrite: false });
  const motes = [];
  for (let i = 0; i < 24; i++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 6), moteMat);
    const seed = (i + 1) * 1.618;
    const bx = (Math.sin(seed * 13.1) * 1.85);
    const by = 0.2 + (Math.cos(seed * 7.7) * 0.5 + 0.5) * 2.5;
    const bz = -1.2 + (Math.sin(seed * 5.3) * 0.5 + 0.5) * 2.2;
    m.position.set(bx, by, bz);
    group.add(m);
    motes.push({ mesh: m, bx, by, bz, phase: seed * 2.4 });
  }

  // Helper to update a keycap's top CanvasTexture without redundant uploads
  function setKeycapVisual(k, letter, style, sideHex) {
    const tKey = `${letter}|${style}`;
    if (k.currentTexKey !== tKey) {
      k.currentTexKey = tKey;
      k.topMat.map = getKeycapTexture(letter, style);
      k.topMat.needsUpdate = true;
      k.sideMat.color.setHex(sideHex);
    }
  }

  // =========================================================================
  // DETERMINISTIC UPDATE AT TIME t (0.00s - 17.60s)
  // =========================================================================
  function update(t, camera, lights) {
    let whipBlurPx = 0;

    // Gentle floating dust motes
    motes.forEach((m) => {
      m.mesh.position.x = m.bx + Math.sin(t * 0.9 + m.phase) * 0.08;
      m.mesh.position.y = m.by + Math.cos(t * 0.7 + m.phase) * 0.10;
    });

    // -----------------------------------------------------------------------
    // 1. HERO KEYCAP CHOREOGRAPHY (Q-W-E-R-T-Y wave -> A-B-C-D-E pop -> scramble back!)
    // -----------------------------------------------------------------------
    // Exact spoken timestamps for Q, W, E, R, T, Y:
    const qwertyHitTimes = [5.46, 5.92, 6.50, 6.96, 7.42, 7.74];
    // Exact spoken window for A, B, C, D, E:
    const abcdeStart = 8.45;
    const abcdeHitTimes = [10.18, 10.44, 10.70, 10.96, 11.22, 11.45];
    const scrambleStart = 11.42;
    const scrambleEnd = 12.15;

    heroKeys.forEach((k, i) => {
      let dy = 0;
      let rotX = 0;
      let rotZ = 0;
      let dx = 0;

      if (t < abcdeStart) {
        // SHOT 1A: Golden Q-W-E-R-T-Y with crisp individual press-pop wave on each spelled letter!
        const dt = t - qwertyHitTimes[i];
        let activeGlow = false;
        if (dt >= 0 && dt < 0.42) {
          const p = dt / 0.42;
          dy = Math.sin(p * Math.PI) * 0.13;
          activeGlow = true;
        }
        setKeycapVisual(k, k.qwerty, activeGlow ? 'goldActive' : 'gold', activeGlow ? 0xffb300 : 0xd9a825);
      } else if (t < scrambleStart) {
        // SHOT 1B PART 1: Keycaps POP into air, flip 360° smoothly into crisp mint-green A-B-C-D-E-F!
        const flipDelay = i * 0.08;
        const flipP = smoothstep(abcdeStart + flipDelay, abcdeStart + flipDelay + 0.52, t);
        dy = Math.sin(flipP * Math.PI) * 0.34;
        rotX = flipP * Math.PI * 2;

        // Extra little bounce wave as narrator says "A, B, C, D, E"
        const hDt = t - abcdeHitTimes[i];
        if (hDt >= 0 && hDt < 0.30) {
          dy += Math.sin((hDt / 0.30) * Math.PI) * 0.12;
        }

        if (flipP < 0.5) {
          setKeycapVisual(k, k.qwerty, 'gold', 0xd9a825);
        } else {
          setKeycapVisual(k, k.abcde, 'mint', 0x2ebd78);
        }
      } else {
        // SHOT 1B PART 2 -> 1C: Chaotic playful scramble bounce back into golden Q-W-E-R-T-Y!
        const sp = smoothstep(scrambleStart, scrambleEnd, t);
        if (sp < 1.0) {
          const env = Math.sin(sp * Math.PI);
          dy = env * 0.32;
          dx = Math.sin(sp * Math.PI * 3 + i * 1.4) * 0.16 * env;
          rotZ = Math.cos(sp * Math.PI * 2 + i) * 0.35 * env;
          rotX = sp * Math.PI * 2;
        }
        if (sp < 0.5) {
          setKeycapVisual(k, k.abcde, 'mint', 0x2ebd78);
        } else {
          setKeycapVisual(k, k.qwerty, 'gold', 0xd9a825);
        }
      }

      k.mesh.position.set(k.basePos.x + dx, k.basePos.y + dy, k.basePos.z);
      k.mesh.rotation.set(rotX, 0, rotZ);
    });

    // -----------------------------------------------------------------------
    // 2. PROTAGONIST POSE, SMARTPHONE LIFT & CURIOUS "?" ICON
    // -----------------------------------------------------------------------
    // Smartphone lifts slightly when narrator says "atau layar HP di tanganmu sekarang" (1.45s - 3.55s)!
    const phoneLift = smoothstep(1.45, 1.95, t) * (1.0 - smoothstep(3.25, 3.85, t));
    const rewindFade = smoothstep(12.25, 13.30, t);

    phoneGroup.visible = rewindFade < 0.98;
    phoneGroup.position.set(
      THREE.MathUtils.lerp(0.68, 0.52, phoneLift),
      THREE.MathUtils.lerp(0.42, 0.62, phoneLift) - rewindFade * 0.6,
      THREE.MathUtils.lerp(-0.18, -0.02, phoneLift)
    );
    phoneGroup.rotation.set(
      -0.18 + phoneLift * 0.12,
      -0.36 + phoneLift * 0.18,
      -0.10 + Math.sin(t * 2.5) * 0.03
    );

    if (t < 8.30) {
      protagonist.setExpression('neutral');
      protagonist.updatePose(t, {
        idleAmp: 1.0,
        headRotX: 0.16 - phoneLift * 0.08, // Looking down at keyboard / phone!
        headRotY: phoneLift * 0.28,        // Glances toward smartphone in left hand!
        leftArmX: -0.65 - phoneLift * 0.35,
        leftArmZ: 0.25 + phoneLift * 0.12,
        leftElbowX: -0.55 - phoneLift * 0.25,
        rightArmX: -0.45,
        rightArmZ: -0.18,
        rightElbowX: -0.42,
      });
      qMarkGroup.visible = false;
    } else if (t < 12.60) {
      // Curious confused expression + bouncing 3D "?" icon!
      protagonist.setExpression('curious');
      const curP = smoothstep(8.35, 8.85, t);
      protagonist.updatePose(t, {
        idleAmp: 1.0,
        headRotX: 0.12,
        headRotZ: -0.11 * curP,
        rightArmX: -1.02 * curP,
        rightArmZ: -0.22 + 0.12 * curP,
        rightElbowX: -1.15 * curP,
        leftArmX: -0.55,
        leftArmZ: 0.25,
        leftElbowX: -0.45,
      });

      const qIn = smoothstep(9.10, 9.45, t) * (1.0 - smoothstep(12.10, 12.50, t));
      qMarkGroup.visible = qIn > 0.02;
      qMarkGroup.scale.setScalar(0.3 + 0.7 * qIn);
      qMarkGroup.position.y = 1.34 + Math.sin(t * 5.2) * 0.05;
      qMarkGroup.rotation.y = Math.sin(t * 3.0) * 0.28;
    } else {
      // Looking up in awe as time rewinds 150 years back!
      protagonist.setExpression('curious');
      protagonist.updatePose(t, {
        idleAmp: 0.9,
        headRotX: -0.24,
        leftArmZ: 0.28,
        rightArmZ: -0.28,
      });
      qMarkGroup.visible = false;
    }

    // -----------------------------------------------------------------------
    // 3. SHOT 1C TIME-TRAVEL CLOCK & SPLIT-FLAP YEAR BOARD (2026 -> 1870)
    // -----------------------------------------------------------------------
    const ttIn = smoothstep(12.15, 13.20, t);
    timeTravelGroup.visible = ttIn > 0.01;
    timeTravelGroup.position.y = THREE.MathUtils.lerp(3.40, 1.55, ttIn);
    timeTravelGroup.scale.setScalar(0.72 + 0.28 * ttIn);
    yearBoardMat.opacity = smoothstep(12.55, 13.15, t);

    // Accelerate clock hands COUNTER-CLOCKWISE (positive Z rotation in Three.js!)
    const rewindElapsed = Math.max(0, t - 12.20);
    const spinAngle = rewindElapsed * 1.4 + rewindElapsed * rewindElapsed * 2.2;
    minHandPivot.rotation.z = spinAngle;
    hourHandPivot.rotation.z = spinAngle * 0.18;

    // Year flips rapidly backwards 2026 -> 1870 between 12.90s and 16.45s, locks on 1870!
    const yrP = smoothstep(12.90, 16.45, t);
    const curYear = Math.round(THREE.MathUtils.lerp(2026, 1870, yrP));
    const yrLabel = curYear <= 1872 ? 'ABAD KE-19 • AWAL MESIN TIK' : 'KEMBALI 150+ TAHUN LALU...';
    yearBoardCtrl.update(curYear, yrLabel);

    moteMat.opacity = THREE.MathUtils.lerp(0.22, 0.72, ttIn);

    // -----------------------------------------------------------------------
    // 4. SHOT DIRECTOR CAMERA MOVES (Sealed Start -> End, 9:16 Vertical Framing!)
    // -----------------------------------------------------------------------
    if (t < 8.15) {
      // SHOT 1A: Frame 0 Thumbnail -> Smooth Sealed Push-In onto Hero Q-W-E-R-T-Y Keyboard & Protagonist!
      const p = smoothstep(0.0, 8.10, t);
      camera.fov = 44;
      camera.position.set(
        0.0,
        THREE.MathUtils.lerp(1.58, 1.46, p),
        THREE.MathUtils.lerp(4.75, 4.18, p)
      );
      camera.lookAt(
        0.0,
        THREE.MathUtils.lerp(0.42, 0.38, p),
        0.05
      );
      lights.setMood('modern');
    } else if (t < 12.05) {
      // SHOT 1B: Hold hero medium-close framing ALL 6 A-B-C-D-E-F keycaps AND curious Protagonist + "?"!
      const p = smoothstep(8.15, 12.00, t);
      camera.fov = 44;
      camera.position.set(
        THREE.MathUtils.lerp(0.0, 0.04, p),
        THREE.MathUtils.lerp(1.46, 1.54, p),
        THREE.MathUtils.lerp(4.18, 4.48, p)
      );
      camera.lookAt(
        0.02,
        THREE.MathUtils.lerp(0.38, 0.50, p),
        0.0
      );
      lights.setMood('modern');
    } else {
      // SHOT 1C: Smooth Tilt/Pedestal Up framing Year Board (2026->1870) + Giant Clock + Protagonist + Keyboard!
      const p = smoothstep(12.05, 14.30, t);
      const sepiaBlend = smoothstep(12.10, 14.20, t);

      // Fast horizontal whip-pan exit at 17.15s -> 17.58s!
      let whipOffsetX = 0;
      if (t >= 17.15) {
        const wp = THREE.MathUtils.clamp((t - 17.15) / 0.43, 0, 1);
        whipOffsetX = smoothstep(17.15, 17.58, t) * 4.8;
        whipBlurPx = Math.sin(wp * Math.PI) * 28;
      }

      camera.fov = 45;
      camera.position.set(
        THREE.MathUtils.lerp(0.04, 0.0, p) + whipOffsetX,
        THREE.MathUtils.lerp(1.54, 1.56, p),
        THREE.MathUtils.lerp(4.48, 5.15, p)
      );
      camera.lookAt(
        THREE.MathUtils.lerp(0.02, 0.0, p) + whipOffsetX,
        THREE.MathUtils.lerp(0.50, 1.32, p),
        -0.95
      );
      lights.setMood('sepia', sepiaBlend);
    }

    camera.updateProjectionMatrix();
    return { whipBlurPx };
  }

  return { group, update };
}
