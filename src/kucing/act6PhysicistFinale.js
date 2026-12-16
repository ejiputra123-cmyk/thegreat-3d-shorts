import * as THREE from 'three';
import {
  createToonMaterial,
  createSoftContactShadow,
  createFlatMaterial,
} from '../toonMaterials.js';
import { createArticulatedCharacterRig } from '../cabai/cabaiRig.js';
import {
  createLivingRoomWallpaperTexture,
  createOakFloorTexture,
  createRugTexture,
} from './kucingTextures.js';
import { createTwoSegmentCatRig } from './kucingRig.js';
import {
  createLivingRoomSofa3D,
  createFloorLamp3D,
  createWallChalkboard3D,
} from './kucingProps.js';

function clamp01(x) { return Math.max(0, Math.min(1, x)); }
function smoothstep(a, b, x) { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); }
function lerp(a, b, t) { return a + (b - a) * t; }

/**
 * ACT 6 (78.13s - 87.60s): Golden-Hour Living Room Finale — "Fisikawan Mungil".
 * - Foreground: Woven teal-cream area rug (y=0.008), floating golden dust motes in window sunbeam.
 * - Midground: Scholar Cat wearing round gold spectacles + red bow tie (`sit = 1`, `showScholarGear = true`)
 *     seated cleanly on the rug beside mini easel chalkboard (`FISIKAWAN MUNGIL!`), while Protagonist
 *     in casual home sweater smiles warmly (`happy ^_^`) from the solid-base living room sofa.
 * - Background: Flush wallpapered corner walls, angled golden-hour sunbeam window, floor lamp.
 */
export function createKucingAct6Scene() {
  const group = new THREE.Group();
  group.name = 'kucing_act6_physicist_finale';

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

  // Golden Sunset Window on back-left wall + volumetric sunbeam cone
  const winGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.38, 1.55), createFlatMaterial(0xfde68a));
  winGlass.position.set(-1.30, 2.15, -2.082);
  winGlass.userData.noOutline = true;
  group.add(winGlass);

  const frameMat = createToonMaterial(0xffffff, { map: createOakFloorTexture('#5c3419'), roughness: 0.78, outlineThickness: 0.0022 });
  const winFrame = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.10, 0.10), frameMat);
  winFrame.position.set(-1.30, 2.94, -2.06);
  group.add(winFrame);
  const winSill = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.10, 0.14), frameMat);
  winSill.position.set(-1.30, 1.36, -2.04);
  group.add(winSill);

  const sunbeam = new THREE.Mesh(
    new THREE.ConeGeometry(1.35, 3.4, 16, 1, true),
    createFlatMaterial(0xfef08a, { transparent: true, opacity: 0.08, depthWrite: false, side: THREE.DoubleSide })
  );
  sunbeam.position.set(-0.45, 1.45, -0.70);
  sunbeam.rotation.set(0.45, 0, -0.45);
  sunbeam.userData.noOutline = true;
  group.add(sunbeam);

  // Floating golden dust motes
  const motes = [];
  const moteMat = createFlatMaterial(0xfef08a, { transparent: true, opacity: 0.65 });
  for (let i = 0; i < 14; i++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.015, 6, 6), moteMat);
    m.position.set(-0.9 + (i % 5) * 0.42, 0.45 + (i % 4) * 0.36, -0.6 + (i % 3) * 0.45);
    m.userData.baseY = m.position.y;
    m.userData.idx = i;
    m.userData.noOutline = true;
    group.add(m);
    motes.push(m);
  }

  // Woven Living Room Rug (y top = 0.008)
  const rug = new THREE.Mesh(
    new THREE.BoxGeometry(2.35, 0.008, 1.75),
    createToonMaterial(0xffffff, { map: createRugTexture(), roughness: 0.92, outlineThickness: 0.0018 })
  );
  rug.position.set(0.05, 0.004, 0.12);
  rug.receiveShadow = true;
  group.add(rug);

  // Background Floor Lamp + Sofa
  const lamp = createFloorLamp3D();
  lamp.position.set(1.18, 0.004, -1.45);
  group.add(lamp);

  const sofa = createLivingRoomSofa3D();
  sofa.position.set(-0.56, 0.004, -1.18);
  sofa.rotation.y = 0.22;
  group.add(sofa);

  // Casual-clothed Protagonist seated cleanly behind/on sofa cushion (y=0.22 raises torso to cushion level; solid coffee table in front)
  const protagonist = createArticulatedCharacterRig({
    archetype: 'protagonist',
    shirtHex: '#24949B',
    shirtAccentHex: '#196C72',
    pantsColor: 0x334155,
  });
  protagonist.root.position.set(-0.54, -0.04, -1.10);
  protagonist.root.rotation.y = 0.22;
  group.add(protagonist.root);

  // Low solid wooden coffee table cleanly in front of sofa hiding legs completely!
  const tableMat = createToonMaterial(0xffffff, { map: createOakFloorTexture('#6b3f1d'), roughness: 0.78, outlineThickness: 0.0022 });
  const coffeeTable = new THREE.Mesh(new THREE.BoxGeometry(1.10, 0.46, 0.46), tableMat);
  coffeeTable.position.set(-0.52, 0.23, -0.64);
  coffeeTable.rotation.y = 0.22;
  coffeeTable.castShadow = true;
  coffeeTable.receiveShadow = true;
  group.add(coffeeTable);

  // Scholar Cat Seated Proudly on Rug (`y = 0.012`, `sit = 1`, `showScholarGear = true`)
  const catShadow = createSoftContactShadow(0.32, 0.26, 0.45);
  catShadow.position.set(-0.22, 0.011, 0.24);
  group.add(catShadow);

  const cat = createTwoSegmentCatRig();
  cat.root.scale.setScalar(1.22);
  cat.root.position.set(-0.22, 0.012, 0.24);
  cat.root.rotation.y = -0.35;
  group.add(cat.root);

  // Mini Floor Easel Chalkboard (`FISIKAWAN MUNGIL!`) standing beside Scholar Cat
  const easelGroup = new THREE.Group();
  easelGroup.position.set(0.46, 0.008, -0.08);
  easelGroup.rotation.y = -0.24;
  group.add(easelGroup);

  [-0.26, 0.26].forEach((lx) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.024, 1.35, 8), frameMat);
    leg.position.set(lx, 0.66, 0);
    leg.rotation.x = -0.14;
    easelGroup.add(leg);
  });
  const backLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.024, 1.30, 8), frameMat);
  backLeg.position.set(0, 0.62, -0.26);
  backLeg.rotation.x = 0.32;
  easelGroup.add(backLeg);

  const scholarBoard = createWallChalkboard3D('FISIKAWAN', 'MUNGIL!', 0.90, 0.46, {
    bgHex: '#14332b',
    mode: 'scholar',
  });
  scholarBoard.position.set(0, 1.08, 0.08);
  easelGroup.add(scholarBoard);

  // =========================================================================
  // DETERMINISTIC UPDATE (t in [78.13, 87.60])
  // =========================================================================
  function update(t, camera, lightsController, whipBlurNode) {
    lightsController.setMood('livingRoomGolden');
    lightsController.practicalLight.position.set(1.18, 1.80, -1.32);
    lightsController.practicalLight.intensity = 10.5;

    motes.forEach((m) => {
      m.position.y = m.userData.baseY + Math.sin(t * 1.2 + m.userData.idx) * 0.06;
    });

    cat.updatePose({
      sit: 1.0,
      showScholarGear: true,
      headYaw: Math.sin(t * 1.1) * 0.08,
      headPitch: 0.04,
      tailWag: t * 2.2,
    });

    protagonist.setExpression('happy');
    protagonist.updatePose(t, {
      seated: true,
      headRotY: 0.14,
      headRotX: 0.06,
      rightArmX: -0.58,
      rightArmZ: -0.24,
      rightElbowX: -0.82,
      leftArmX: -0.52,
      leftArmZ: 0.28,
      leftElbowX: -0.86,
    });

    const whipIn = t < 78.35 ? 1 - smoothstep(78.13, 78.35, t) : 0;
    if (whipBlurNode) {
      whipBlurNode.setAttribute('stdDeviation', `${(whipIn * 26).toFixed(1)} 0`);
    }

    const push = smoothstep(78.3, 86.2, t);
    const camX = lerp(1.06, 0.86, push) - whipIn * 2.1;
    const camY = lerp(1.64, 1.54, push);
    const camZ = lerp(3.96, 3.62, push);
    camera.position.set(camX, camY, camZ);
    camera.lookAt(lerp(0.02, 0.06, push) - whipIn * 0.65, 0.86, -0.18);
  }

  return { group, update };
}
