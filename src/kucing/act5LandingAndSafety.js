import * as THREE from 'three';
import {
  createToonMaterial,
  createSoftContactShadow,
} from '../toonMaterials.js';
import { createArticulatedCharacterRig } from '../cabai/cabaiRig.js';
import {
  createLivingRoomWallpaperTexture,
  createOakFloorTexture,
  createRugTexture,
} from './kucingTextures.js';
import { createTwoSegmentCatRig } from './kucingRig.js';
import {
  createBrassShockAbsorber3D,
  createLivingRoomSofa3D,
  createFloorLamp3D,
  createDiegeticStandSign3D,
  createWallChalkboard3D,
} from './kucingProps.js';

function clamp01(x) { return Math.max(0, Math.min(1, x)); }
function smoothstep(a, b, x) { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); }
function lerp(a, b, t) { return a + (b - a) * t; }

/**
 * ACT 5 (63.76s - 78.13s):
 * - Shot 5A (63.76 - 71.33s): Low 3/4 Slow-Motion Living Room Landing — Cat arches back, descends onto
 *     rug (`pawBottomY = 0.012`), bends elbows/knees deep in sync with `createBrassShockAbsorber3D()`!
 * - Shot 5B (71.33 - 78.13s): Safety Message — Casual Protagonist gently cradles/hugs the happy cat
 *     in both bent arms supporting chest & hindquarters beside wall chalkboard `JANGAN DICOBA!`.
 */
export function createKucingAct5Scene() {
  const group = new THREE.Group();
  group.name = 'kucing_act5_landing_and_safety';

  const floorMat = createToonMaterial(0xffffff, { map: createOakFloorTexture('#8d5b34'), roughness: 0.84, outlineThickness: 0.0001 });
  const floor = new THREE.Mesh(new THREE.BoxGeometry(11, 0.30, 9), floorMat);
  floor.position.set(0, -0.15, 0.8);
  floor.receiveShadow = true;
  floor.userData.noOutline = true;
  group.add(floor);

  const wallMat = createToonMaterial(0xffffff, { map: createLivingRoomWallpaperTexture(), roughness: 0.85, outlineThickness: 0.0001 });
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(10.5, 6.2, 0.30), wallMat);
  backWall.position.set(0, 3.0, -2.25);
  backWall.receiveShadow = true;
  backWall.userData.noOutline = true;
  group.add(backWall);

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.30, 6.2, 8.0), wallMat);
  leftWall.position.set(-2.95, 3.0, 1.60);
  leftWall.receiveShadow = true;
  leftWall.userData.noOutline = true;
  group.add(leftWall);

  // Woven Area Rug
  const rug = new THREE.Mesh(
    new THREE.BoxGeometry(2.55, 0.008, 1.95),
    createToonMaterial(0xffffff, { map: createRugTexture(), roughness: 0.92, outlineThickness: 0.0018 })
  );
  rug.position.set(0.0, 0.004, 0.14);
  rug.receiveShadow = true;
  group.add(rug);

  const lamp = createFloorLamp3D();
  lamp.position.set(1.25, 0.0, -1.45);
  group.add(lamp);

  // =========================================================================
  // SHOT 5A GROUP: LOW-ANGLE SLOW-MO LANDING + BRASS SHOCK ABSORBER
  // =========================================================================
  const landingGroup = new THREE.Group();
  group.add(landingGroup);

  const catShadow = createSoftContactShadow(0.36, 0.28, 0.48);
  catShadow.position.set(-0.22, 0.010, 0.14);
  landingGroup.add(catShadow);

  const landCat = createTwoSegmentCatRig();
  landCat.root.scale.setScalar(1.18);
  landCat.root.position.set(-0.22, 0.48, 0.14);
  landCat.root.rotation.y = -0.25;
  landingGroup.add(landCat.root);

  const damperShadow = createSoftContactShadow(0.24, 0.22, 0.45);
  damperShadow.position.set(0.46, 0.010, 0.14);
  landingGroup.add(damperShadow);

  const damper = createBrassShockAbsorber3D();
  damper.group.scale.setScalar(1.22);
  damper.group.position.set(0.46, 0.012, 0.14);
  landingGroup.add(damper.group);

  const damperSign = createDiegeticStandSign3D('PEREDAM', 'KEJUT!', 0.88, 0.32, 1.28, {
    bgTop: '#fefce8', bgBot: '#fde68a', border: '#854d0e', text1: '#713f12', text2: '#b45309',
  });
  damperSign.position.set(0.14, 0.008, -0.52);
  landingGroup.add(damperSign);

  // =========================================================================
  // SHOT 5B GROUP: SAFE GENTLE HUG + "JANGAN DICOBA!" WALL CHALKBOARD
  // =========================================================================
  const safetyGroup = new THREE.Group();
  safetyGroup.visible = false;
  group.add(safetyGroup);

  const sofa = createLivingRoomSofa3D();
  sofa.position.set(-0.18, 0.0, -1.16);
  sofa.rotation.y = 0.08;
  safetyGroup.add(sofa);

  const protagonist = createArticulatedCharacterRig({
    archetype: 'protagonist',
    shirtHex: '#24949B',
    shirtAccentHex: '#196C72',
    pantsColor: 0x334155,
  });
  protagonist.root.position.set(-0.18, -0.04, -1.06);
  protagonist.root.rotation.y = 0.10;
  safetyGroup.add(protagonist.root);

  const tableMat = createToonMaterial(0xffffff, { map: createOakFloorTexture('#6b3f1d'), roughness: 0.78, outlineThickness: 0.0022 });
  const coffeeTable = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.46, 0.46), tableMat);
  coffeeTable.position.set(-0.16, 0.23, -0.60);
  coffeeTable.rotation.y = 0.08;
  coffeeTable.castShadow = true;
  coffeeTable.receiveShadow = true;
  safetyGroup.add(coffeeTable);

  // Cradled Happy Cat held snugly against chest in both bent arms (cleanly BELOW protagonist chin!)
  const hugCat = createTwoSegmentCatRig();
  hugCat.root.scale.setScalar(0.76);
  hugCat.root.position.set(-0.02, 0.28, 0.30);
  hugCat.root.rotation.y = -0.28;
  protagonist.bodyPivot.add(hugCat.root);

  const safetyBoard = createWallChalkboard3D('JANGAN', 'DICOBA!', 1.12, 0.54, {
    bgHex: '#1e1b2e',
    mode: 'safety',
  });
  safetyBoard.position.set(0.08, 2.28, -2.06);
  safetyGroup.add(safetyBoard);

  // =========================================================================
  // DETERMINISTIC UPDATE (t in [63.76, 78.13])
  // =========================================================================
  function update(t, camera, lightsController, whipBlurNode) {
    lightsController.setMood('livingRoomWarm');
    lightsController.practicalLight.position.set(1.25, 1.80, -1.32);
    lightsController.practicalLight.intensity = 9.8;

    const isSafety = t >= 71.33;
    landingGroup.visible = !isSafety;
    safetyGroup.visible = isSafety;

    const whipIn = t < 63.98 ? 1 - smoothstep(63.76, 63.98, t) : 0;
    const whipMid = (t >= 71.11 && t < 71.55)
      ? Math.sin(clamp01((t - 71.11) / 0.44) * Math.PI)
      : 0;
    const whipOut = t >= 77.91 ? smoothstep(77.91, 78.13, t) : 0;
    const whipPeak = Math.max(whipIn, whipMid, whipOut);
    if (whipBlurNode) {
      whipBlurNode.setAttribute('stdDeviation', `${(whipPeak * 26).toFixed(1)} 0`);
    }

    if (!isSafety) {
      // 63.76 - 67.10: Slow-motion parachute-arch descent onto rug
      // 67.10 - 71.33: 4 paws touch rug, knees/elbows bend deep -> Brass Shock Absorber compresses in sync!
      const dropP = smoothstep(63.95, 67.15, t);
      const touchY = lerp(0.52, 0.012, dropP);
      const absorb = t >= 67.15 ? Math.sin(smoothstep(67.15, 70.60, t) * Math.PI) * 0.94 : 0;
      const arch = (1 - dropP) * 0.85;

      landCat.root.position.y = touchY;
      landCat.updatePose({
        spineArch: arch,
        crouch: absorb,
        headPitch: -0.10,
        tailWag: t * 2.2,
      });

      catShadow.scale.setScalar(lerp(0.62, 1.0, dropP));
      catShadow.material.opacity = lerp(0.22, 0.48, dropP);

      damper.setCompression(absorb);

      const camX = lerp(0.92, 0.78, dropP) + (-whipIn * 2.1 + whipMid * 1.9);
      camera.position.set(camX, lerp(1.18, 1.08, dropP), lerp(3.48, 3.22, dropP));
      camera.lookAt(0.10, lerp(0.86, 0.68, dropP), -0.04);
    } else {
      // Protagonist tenderly cradles happy cat in bent arms beside `JANGAN DICOBA!` board
      hugCat.updatePose({
        crouch: 0.35,
        headPitch: -0.05,
        headYaw: 0.25,
        tailWag: t * 2.4,
      });

      protagonist.setExpression('relieved');
      protagonist.updatePose(t, {
        seated: true,
        headRotX: 0.12,
        headRotY: 0.08,
        rightArmX: -0.82,
        rightArmY: 0.24,
        rightArmZ: -0.22,
        rightElbowX: -1.10,
        leftArmX: -0.82,
        leftArmY: -0.24,
        leftArmZ: 0.22,
        leftElbowX: -1.10,
      });

      const push = smoothstep(71.4, 77.6, t);
      const camX = lerp(0.84, 0.68, push) + (-whipMid * 1.9 + whipOut * 2.1);
      camera.position.set(camX, 1.88, lerp(3.98, 3.74, push));
      camera.lookAt(-0.08 + whipOut * 0.7, 1.38, -0.45);
    }
  }

  return { group, update };
}
