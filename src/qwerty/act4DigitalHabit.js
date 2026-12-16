import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { createToonMaterial, createFlatMaterial, addCrispEdges } from '../toonMaterials.js';
import { createLabelSignTexture } from '../decals.js';
import { createCharacterRig } from '../characterRig.js';
import {
  getKeycapTexture,
  createPhoneScreenTexture,
  createChalkboardTexture,
  createDvorakBadgeTexture,
  createChipTexture,
  createLaptopScreenTexture,
} from './qwertyDecals.js';

/**
 * BABAK 4 (65.70s - 84.95s): Era Digital & Kekuatan Kebiasaan (Lock-In)
 * - Shot 4A (65.70s - 70.95s): Modern studio floating slim laptop + smartphone with translucent X-ray
 *   body showing ZERO metal typebars — only a clean green silicon CHIP ("TANPA BATANG BESI!")
 * - Shot 4B (70.95s - 80.65s): Classroom Diorama "SEKOLAH MENGETIK" with 6 colorful capsule students
 *   typing in unison on QWERTY desks + glowing golden habit arcs from heads to hands!
 * - Shot 4C (80.65s - 84.95s): Comedy sight gag! Shiny cyan "DVORAK" keyboard slides in from right ->
 *   students look at it with deadpan BORED expression and calmly shove it right back off-screen!
 */
export function createQwertyAct4Scene() {
  const group = new THREE.Group();
  group.name = 'QwertyAct4_DigitalAndHabit';
  group.visible = false;

  const smoothstep = (e0, e1, x) => {
    const t = THREE.MathUtils.clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  };

  // =========================================================================
  // SUB-SCENE A (65.70s - 70.95s): FLOATING X-RAY LAPTOP & SMARTPHONE ("HANYA CHIP!")
  // =========================================================================
  const techGroup = new THREE.Group();
  group.add(techGroup);

  const silverMat = createToonMaterial(0xd7e0eb, { outlineThickness: 0.0028, transparent: true, opacity: 0.32, depthWrite: false });
  const solidTrimMat = createToonMaterial(0x3a4759, { outlineThickness: 0.0028 });
  const chipMat = createFlatMaterial(0xffffff, { map: createChipTexture() });

  // Floating Slim Laptop tilted cleanly toward camera
  const laptop = new THREE.Group();
  laptop.position.set(-0.22, 0.95, 0.0);
  laptop.rotation.set(0.28, 0.18, -0.06);
  techGroup.add(laptop);

  // Translucent chassis base revealing green CHIP inside (zero metal bars!)
  const lapBase = new THREE.Mesh(new RoundedBoxGeometry(2.10, 0.14, 1.38, 2, 0.03), silverMat);
  laptop.add(lapBase);
  const lapWire = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(2.12, 0.15, 1.40)),
    new THREE.LineBasicMaterial({ color: 0x38e8ff })
  );
  laptop.add(lapWire);

  // Glowing green Silicon Chip sitting cleanly inside empty translucent laptop body!
  const chipMesh = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.06, 0.66), chipMat);
  chipMesh.position.set(0, 0.0, 0.02);
  laptop.add(chipMesh);

  // Laptop lid & screen
  const lapLid = new THREE.Mesh(new RoundedBoxGeometry(2.10, 1.32, 0.06, 2, 0.02), solidTrimMat);
  lapLid.position.set(0, 0.66, -0.68);
  lapLid.rotation.x = -0.18;
  laptop.add(lapLid);
  const lapScr = new THREE.Mesh(new THREE.PlaneGeometry(1.94, 1.18), createFlatMaterial(0xffffff, { map: createLaptopScreenTexture() }));
  lapScr.position.set(0, 0.66, -0.645);
  lapScr.rotation.x = -0.18;
  laptop.add(lapScr);

  // Floating Slim Smartphone neatly beside laptop (100% inside 9:16 frame!)
  const phone = new THREE.Group();
  phone.position.set(0.86, 0.65, 0.62);
  phone.rotation.set(0.08, -0.32, 0.08);
  techGroup.add(phone);
  const phCase = new THREE.Mesh(new RoundedBoxGeometry(0.56, 1.02, 0.08, 2, 0.02), solidTrimMat);
  phone.add(phCase);
  const phScr = new THREE.Mesh(new THREE.PlaneGeometry(0.48, 0.90), createFlatMaterial(0xffffff, { map: createPhoneScreenTexture() }));
  phScr.position.z = 0.045;
  phone.add(phScr);

  // Crisp top badge "TANPA BATANG BESI!" (100% inside 9:16 margins!)
  const noBarSignMat = createFlatMaterial(0xffffff, {
    map: createLabelSignTexture('TANPA BATANG BESI!', { bgColor: '#59F09E', subtext: 'HANYA CHIP DIGITAL RAPI', width: 660, height: 192 }),
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const noBarSign = new THREE.Mesh(new THREE.PlaneGeometry(2.05, 0.60), noBarSignMat);
  noBarSign.position.set(0.12, 2.55, 0.05);
  noBarSign.renderOrder = 14;
  techGroup.add(noBarSign);

  // =========================================================================
  // SUB-SCENE B (70.95s - 84.95s): "SEKOLAH MENGETIK" CLASSROOM + DVORAK GAG!
  // =========================================================================
  const classGroup = new THREE.Group();
  group.add(classGroup);

  const classWallMat = createToonMaterial(0xeef2e6, { outline: false });
  const classFloorMat = createToonMaterial(0xd8c3a2, { outline: false });
  const deskMat = createToonMaterial(0xc8925a, { outlineThickness: 0.0024 });
  const kbDarkMat = createToonMaterial(0x374354, { outlineThickness: 0.0024 });
  const goldKeyMat = createToonMaterial(0xffe055, { outlineThickness: 0.0020 });

  const classWall = new THREE.Mesh(new THREE.BoxGeometry(11, 7.5, 0.25), classWallMat);
  classWall.position.set(0, 2.5, -3.2);
  classGroup.add(classWall);

  const classFloor = new THREE.Mesh(new THREE.BoxGeometry(11, 0.2, 8.5), classFloorMat);
  classFloor.position.set(0, -0.1, 0.5);
  classFloor.receiveShadow = true;
  classGroup.add(classFloor);

  // Big Classic Green Chalkboard on Classroom Wall ("SEKOLAH MENGETIK — Q-W-E-R-T-Y")
  const boardMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(3.45, 1.54),
    createFlatMaterial(0xffffff, { map: createChalkboardTexture() })
  );
  boardMesh.position.set(0, 2.95, -3.02);
  classGroup.add(boardMesh);

  // 6 Colorful Capsule Students in 2 neat rows × 3 desks (Front row z = +0.55, Back row z = -1.20)
  const studentConfigs = [
    { x: -1.15, z: -1.25, shirt: 0x3b82f6, hair: 0x2a1f18 }, // Back-left Blue
    { x:  0.00, z: -1.25, shirt: 0xeab308, hair: 0x3d281a }, // Back-mid Yellow
    { x:  1.15, z: -1.25, shirt: 0xa855f7, hair: 0x1c1e26 }, // Back-right Purple
    { x: -1.15, z:  0.45, shirt: 0x2fb360, hair: 0x261d17 }, // Front-left Green
    { x:  0.00, z:  0.45, shirt: 0x24969e, hair: 0x4c3120 }, // Front-mid Protagonist Teal!
    { x:  1.15, z:  0.45, shirt: 0xe86858, hair: 0x302018 }, // Front-right Coral
  ];

  const students = [];
  const habitArcs = [];
  const habitMat = createFlatMaterial(0xffe055, { transparent: true, opacity: 0, depthWrite: false });

  studentConfigs.forEach((sc, idx) => {
    const unit = new THREE.Group();
    unit.position.set(sc.x, 0, sc.z);
    classGroup.add(unit);

    // Individual typing desk in front of student
    const dTop = new THREE.Mesh(new RoundedBoxGeometry(0.92, 0.08, 0.56, 2, 0.015), deskMat);
    dTop.position.set(0, 0.68, 0.42);
    unit.add(dTop);
    [-0.38, 0.38].forEach((lx) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.68, 0.46), kbDarkMat);
      leg.position.set(lx, 0.34, 0.42);
      unit.add(leg);
    });

    // Stylized QWERTY keyboard on each desk (with glowing golden top row!)
    const kb = new THREE.Mesh(new RoundedBoxGeometry(0.68, 0.05, 0.28, 2, 0.01), kbDarkMat);
    kb.position.set(0, 0.745, 0.40);
    kb.rotation.x = 0.14;
    unit.add(kb);
    const goldStrip = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.03, 0.075), goldKeyMat);
    goldStrip.position.set(0, 0.778, 0.34);
    goldStrip.rotation.x = 0.14;
    unit.add(goldStrip);

    // Capsule student seated cleanly behind desk
    const rig = createCharacterRig({
      shirtColor: sc.shirt,
      hairColor: sc.hair,
      archetype: 'passenger',
    });
    rig.root.position.set(0, -0.04, 0.0);
    rig.root.scale.setScalar(0.84);
    rig.setExpression('happy');
    unit.add(rig.root);

    // Subtle golden "muscle-memory habit arc" glowing from forehead down toward hands!
    const arcGeo = new THREE.TorusGeometry(0.32, 0.014, 8, 20, Math.PI * 0.75);
    const arc = new THREE.Mesh(arcGeo, habitMat);
    arc.position.set(0, 1.05, 0.30);
    arc.rotation.y = Math.PI / 2;
    arc.rotation.z = -0.45;
    unit.add(arc);
    habitArcs.push(arc);

    students.push({ rig, idx, unit });
  });

  // =========================================================================
  // COMEDY SIGHT GAG (Shot 4C): SHINY CYAN "DVORAK" KEYBOARD SLIDING IN & PUSHED AWAY!
  // =========================================================================
  const dvorakGroup = new THREE.Group();
  dvorakGroup.position.set(2.8, 0.86, 0.92);
  classGroup.add(dvorakGroup);

  const dvBodyMat = createToonMaterial(0x16384d, { outlineThickness: 0.0032, emissive: 0x0a5d7a, emissiveIntensity: 0.3 });
  const dvBody = new THREE.Mesh(new RoundedBoxGeometry(1.18, 0.09, 0.48, 2, 0.02), dvBodyMat);
  dvBody.rotation.x = 0.25;
  dvorakGroup.add(dvBody);

  // Glowing cyan DVORAK keys
  const dvKeyLetters = ['P', 'Y', 'F', 'G', 'C', 'R'];
  dvKeyLetters.forEach((ch, i) => {
    const k = new THREE.Mesh(
      new THREE.BoxGeometry(0.155, 0.055, 0.145),
      [
        createToonMaterial(0x28c7e0, { outline: false }),
        createToonMaterial(0x28c7e0, { outline: false }),
        createFlatMaterial(0xffffff, { map: getKeycapTexture(ch, 'mint') }),
        createToonMaterial(0x28c7e0, { outline: false }),
        createToonMaterial(0x28c7e0, { outline: false }),
        createToonMaterial(0x28c7e0, { outline: false }),
      ]
    );
    k.position.set((i - 2.5) * 0.175, 0.068, -0.05);
    k.rotation.x = 0.25;
    dvorakGroup.add(k);
  });

  // Crisp glowing "DVORAK ⚡" badge hovering cleanly ABOVE/RIGHT without ever covering Protagonist's bored eyes!
  const dvBadge = new THREE.Mesh(
    new THREE.PlaneGeometry(0.96, 0.30),
    createFlatMaterial(0xffffff, { map: createDvorakBadgeTexture(), transparent: true, depthWrite: false })
  );
  dvBadge.position.set(0.05, 0.28, 0.12);
  dvBadge.renderOrder = 15;
  dvorakGroup.add(dvBadge);

  // =========================================================================
  // DETERMINISTIC UPDATE AT TIME t (65.70s - 84.95s)
  // =========================================================================
  function update(t, camera, lights) {
    let whipBlurPx = 0;

    // Entry whip-pan settle (65.70s - 66.05s)
    let entryWhipX = 0;
    if (t < 66.05) {
      const wp = (t - 65.70) / 0.35;
      entryWhipX = -(1.0 - smoothstep(65.70, 66.05, t)) * 4.5;
      whipBlurPx = Math.sin((1.0 - wp) * Math.PI * 0.5) * 24;
    }

    if (t < 70.95) {
      // SHOT 4A: Modern Translucent Laptop & Smartphone ("TANPA BATANG BESI!")
      techGroup.visible = true;
      classGroup.visible = false;

      const p = smoothstep(66.00, 70.85, t);
      laptop.rotation.y = 0.20 + Math.sin((t - 65.7) * 1.1) * 0.14;
      laptop.position.y = 0.95 + Math.sin(t * 2.4) * 0.06;
      phone.position.y = 0.55 + Math.cos(t * 2.6) * 0.07;

      noBarSignMat.opacity = smoothstep(66.40, 66.95, t);

      camera.fov = 45;
      camera.position.set(
        0.12 + entryWhipX,
        THREE.MathUtils.lerp(1.58, 1.44, p),
        THREE.MathUtils.lerp(5.55, 5.05, p)
      );
      camera.lookAt(0.12 + entryWhipX, 1.15, 0.0);
      lights.setMood('digital');
    } else {
      // SHOT 4B (70.95s - 80.65s) & SHOT 4C (80.65s - 84.95s): SEKOLAH MENGETIK + DVORAK GAG!
      techGroup.visible = false;
      classGroup.visible = true;

      // Glowing habit arcs pulse brightly during 72.3s - 80.5s
      const habP = smoothstep(72.30, 73.10, t) * (1.0 - smoothstep(80.30, 80.75, t));
      habitMat.opacity = habP * (0.55 + Math.sin(t * 7.0) * 0.25);

      // Comedy Dvorak slide-in (80.65s -> 81.85s), pause (81.85s -> 82.85s), SHOVED OUT RIGHT (82.85s -> 84.45s)!
      const dvIn = smoothstep(80.65, 81.75, t);
      const dvPush = smoothstep(82.85, 84.35, t);
      dvorakGroup.visible = t >= 80.60 && t < 84.70;
      const dvX = THREE.MathUtils.lerp(2.75, 0.66, dvIn) + dvPush * 2.55;
      dvorakGroup.position.set(dvX, 0.80 + Math.sin(t * 4.0) * 0.02, 0.94);
      dvorakGroup.rotation.z = dvPush * -0.35;

      // Animate all 6 students!
      students.forEach((s) => {
        const isFrontCenter = s.idx === 4;
        const tap = Math.sin(t * 14.0 + s.idx * 1.1);

        if (t >= 81.40 && t < 84.30 && isFrontCenter) {
          // Deadpan BORED look at Dvorak, then calm shove right!
          s.rig.setExpression('bored');
          const shoveArm = smoothstep(82.60, 83.35, t) * (1.0 - smoothstep(83.90, 84.40, t));
          s.rig.updatePose(t, {
            idleAmp: 0.7,
            headRotY: 0.35 * (1.0 - shoveArm * 0.3),
            leftArmZ: 0.18 + shoveArm * 1.35,
            leftArmX: -0.65,
            leftElbowX: -0.35 * (1.0 - shoveArm),
            rightArmX: -0.55,
            rightArmZ: -0.18,
          });
        } else {
          s.rig.setExpression('happy');
          s.rig.updatePose(t, {
            idleAmp: 0.9,
            headRotX: 0.12,
            leftArmX: -0.78 + tap * 0.12,
            rightArmX: -0.78 - tap * 0.12,
            leftArmZ: 0.15,
            rightArmZ: -0.15,
            leftElbowX: -0.45,
            rightElbowX: -0.45,
          });
        }
      });

      if (t < 80.65) {
        // SHOT 4B: Crisp Vertical Pull-Out showing all 6 students + SEKOLAH MENGETIK chalkboard!
        const p = smoothstep(70.95, 79.80, t);
        camera.fov = 46;
        camera.position.set(
          0.0,
          THREE.MathUtils.lerp(2.25, 2.75, p),
          THREE.MathUtils.lerp(4.60, 6.20, p)
        );
        camera.lookAt(0.0, THREE.MathUtils.lerp(1.25, 1.55, p), -0.85);
        lights.setMood('modern');
      } else {
        // SHOT 4C: Push into Front-Center Protagonist (BORED face 100% clear!) & Shiny DVORAK Gag on right!
        const p = smoothstep(80.65, 81.45, t);
        camera.fov = 45;
        camera.position.set(
          THREE.MathUtils.lerp(0.0, 0.24, p),
          THREE.MathUtils.lerp(2.75, 1.98, p),
          THREE.MathUtils.lerp(6.20, 4.35, p)
        );
        camera.lookAt(
          THREE.MathUtils.lerp(0.0, 0.22, p),
          THREE.MathUtils.lerp(1.55, 1.05, p),
          THREE.MathUtils.lerp(-0.85, 0.55, p)
        );
        lights.setMood('modern');
      }
    }

    camera.updateProjectionMatrix();
    return { whipBlurPx };
  }

  return { group, update };
}
