import * as THREE from 'three';
import {
  createToonMaterial,
  createMetallicMaterial,
  createSoftContactShadow,
} from '../toonMaterials.js';
import { createArticulatedCharacterRig } from '../cabai/cabaiRig.js';
import { createOakFloorTexture, createScienceGridWallTexture } from './kucingTextures.js';
import { createCatHeadInnerEarCutaway } from './kucingRig.js';
import {
  createBrassGyroscope3D,
  createDiegeticStandSign3D,
  createWallChalkboard3D,
} from './kucingProps.js';

function clamp01(x) { return Math.max(0, Math.min(1, x)); }
function smoothstep(a, b, x) { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); }
function lerp(a, b, t) { return a + (b - a) * t; }

/**
 * ACT 2 (15.10s - 30.05s): Biology Inner-Ear & Living Gyroscope Lab Diorama.
 * - Foreground: Beveled solid oak lab cabinet bench (y top = 0.86 down to floor y = 0.000),
 *     glass test tubes rack, brass desk microscope.
 * - Midground: Cute stylized cat head cutaway (`createCatHeadInnerEarCutaway()`) showing 3 pastel
 *     semicircular canals + glowing neural pathway to brain (left), spinning Brass Gyroscope
 *     (`createBrassGyroscope3D()`) beside it (right), lab-coated Scientist pointing (`elbow bent`),
 *     plus diegetic bench plaque `REFLEKS MELURUSKAN DIRI`.
 * - Background: Flush science wall paneling, wall chalkboard lighting up `▲ ATAS` / `▼ BAWAH` (24.9s+).
 */
export function createKucingAct2Scene() {
  const group = new THREE.Group();
  group.name = 'kucing_act2_inner_ear_lab';

  // Floor & Flush Lab Walls
  const floorMat = createToonMaterial(0xffffff, { map: createOakFloorTexture('#4a2c16'), roughness: 0.85, outlineThickness: 0.0001 });
  const floor = new THREE.Mesh(new THREE.BoxGeometry(11, 0.30, 9), floorMat);
  floor.position.set(0, -0.15, 0.8);
  floor.receiveShadow = true;
  floor.userData.noOutline = true;
  group.add(floor);

  const wallMat = createToonMaterial(0xffffff, { map: createScienceGridWallTexture(), roughness: 0.82, outlineThickness: 0.0001 });
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(11, 6.2, 0.30), wallMat);
  backWall.position.set(0, 3.0, -2.25);
  backWall.receiveShadow = true;
  backWall.userData.noOutline = true;
  group.add(backWall);

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.30, 6.2, 8.0), wallMat);
  leftWall.position.set(-3.05, 3.0, 1.60);
  leftWall.receiveShadow = true;
  leftWall.userData.noOutline = true;
  group.add(leftWall);

  // Solid Lab Cabinet Bench (top at y = 0.860, down to y = 0.000 hiding scientist legs cleanly)
  const benchTopMat = createToonMaterial(0xffffff, { map: createOakFloorTexture('#7c4a24'), roughness: 0.72, outlineThickness: 0.0024 });
  const benchBodyMat = createToonMaterial(0x1e293b, { roughness: 0.78, outlineThickness: 0.0024 });
  const benchTop = new THREE.Mesh(new THREE.BoxGeometry(3.40, 0.08, 1.24), benchTopMat);
  benchTop.position.set(0, 0.82, 0.04);
  benchTop.castShadow = true;
  benchTop.receiveShadow = true;
  group.add(benchTop);

  const benchBase = new THREE.Mesh(new THREE.BoxGeometry(3.18, 0.78, 1.06), benchBodyMat);
  benchBase.position.set(0, 0.39, 0.04);
  benchBase.receiveShadow = true;
  group.add(benchBase);

  // Lab-Coated Scientist standing behind solid bench (z = -0.84) holding pointer stick
  const scientist = createArticulatedCharacterRig({
    archetype: 'protagonist',
    shirtHex: '#f8fafc',
    shirtAccentHex: '#0284c7',
    pantsColor: 0x334155,
  });
  scientist.root.position.set(0.02, 0.0, -0.84);
  scientist.root.rotation.y = -0.10;
  group.add(scientist.root);

  const brassMat = createMetallicMaterial(0xd4a359, { roughness: 0.28, metalness: 0.86, outlineThickness: 0.0018 });
  const pointerStick = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.015, 0.75, 8), brassMat);
  pointerStick.rotation.z = Math.PI * 0.42;
  pointerStick.position.set(-0.28, 0.04, 0.04);
  scientist.rightHandMount.add(pointerStick);

  // Background Test-Tube Rack + Microscope
  const glassMat = createToonMaterial(0x93c5fd, { roughness: 0.25, transparent: true, opacity: 0.65, outlineThickness: 0.0016 });
  const rackBase = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.04, 0.14), benchTopMat);
  rackBase.position.set(-0.98, 0.88, -0.34);
  group.add(rackBase);
  [-0.14, 0, 0.14].forEach((tx, idx) => {
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.28, 10), glassMat);
    tube.position.set(-0.98 + tx, 1.03, -0.34);
    group.add(tube);
    const liq = new THREE.Mesh(
      new THREE.CylinderGeometry(0.026, 0.026, 0.12 + idx * 0.03, 10),
      createToonMaterial([0x38bdf8, 0xfb7185, 0x34d399][idx], { roughness: 0.45, outlineThickness: 0.0012 })
    );
    liq.position.set(-0.98 + tx, 0.96, -0.34);
    group.add(liq);
  });

  // Hero Left: Cute Cat Head Inner-Ear Cutaway (y = 0.864 on bench, generous left margin)
  const headShadow = createSoftContactShadow(0.30, 0.26, 0.45);
  headShadow.position.set(-0.36, 0.862, 0.12);
  group.add(headShadow);

  const catEarModel = createCatHeadInnerEarCutaway();
  catEarModel.group.scale.setScalar(0.92);
  catEarModel.group.position.set(-0.36, 0.864, 0.12);
  catEarModel.group.rotation.y = 0.22;
  group.add(catEarModel.group);

  // Hero Right: Spinning Brass Gyroscope (y = 0.864 on bench, generous right margin)
  const gyroShadow = createSoftContactShadow(0.28, 0.24, 0.45);
  gyroShadow.position.set(0.40, 0.862, 0.14);
  group.add(gyroShadow);

  const gyro = createBrassGyroscope3D();
  gyro.group.position.set(0.40, 0.864, 0.14);
  group.add(gyro.group);

  // Diegetic Wall Board lighting up ▲ ATAS / ▼ BAWAH at 24.8s+ (replaces benchSign cleanly so zero occlusion!)
  const wallBoard = createWallChalkboard3D('ATAS / BAWAH', '', 1.06, 0.50, {
    bgHex: '#0f172a',
    mode: 'updown',
  });
  wallBoard.position.set(0.02, 2.38, -2.06);
  wallBoard.visible = false;
  group.add(wallBoard);

  // Diegetic Plaque on Lab Bench (`REFLEKS MELURUSKAN DIRI`) positioned high cleanly above scientist head (15.1-24.8s)
  const benchSign = createDiegeticStandSign3D('REFLEKS', 'MELURUSKAN DIRI', 0.90, 0.32, 1.56, {
    bgTop: '#eff6ff', bgBot: '#bfdbfe', border: '#1d4ed8', text1: '#1e3a8a', text2: '#0284c7',
  });
  benchSign.position.set(0.02, 0.864, -0.58);
  group.add(benchSign);

  // =========================================================================
  // DETERMINISTIC UPDATE (t in [15.10, 30.05])
  // =========================================================================
  function update(t, camera, lightsController, whipBlurNode) {
    lightsController.setMood('innerEarLab');
    lightsController.practicalLight.position.set(-0.2, 2.1, 0.4);
    lightsController.practicalLight.intensity = 9.5;

    const dt = t - 15.10;
    // Gyroscope gimbals & flywheel spin smoothly
    gyro.rotor.rotation.x = dt * 11.0;
    gyro.innerGimbal.rotation.z = Math.sin(dt * 1.4) * 0.25;
    gyro.outerGimbal.rotation.y = Math.cos(dt * 0.9) * 0.18;

    // Gentle tilt test on cat head cutaway + pulsing blue nerve signals (18.0s+)
    catEarModel.headPivot.rotation.z = Math.sin(dt * 1.5) * 0.14;
    catEarModel.setSignalPulse(t, t >= 18.0);

    // Swap cleanly: benchSign (15.1-24.8s) -> wallBoard ▲ ATAS / ▼ BAWAH (24.8-30.05s) so zero blocking!
    benchSign.visible = t < 24.8;
    wallBoard.visible = t >= 24.8;
    if (wallBoard.visible) {
      const pop = smoothstep(24.8, 25.25, t);
      wallBoard.scale.setScalar(Math.max(0.001, pop));
    }

    // Scientist acting
    const lookGyro = smoothstep(20.6, 22.0, t);
    scientist.setExpression(t >= 25.0 ? 'aha' : 'curious');
    scientist.updatePose(t, {
      seated: false,
      headRotY: lerp(-0.28, 0.22, lookGyro),
      rightArmX: lerp(-0.92, -0.78, lookGyro),
      rightArmZ: lerp(-0.35, -0.18, lookGyro),
      rightElbowX: -0.78,
      leftArmX: -0.42,
      leftArmZ: 0.26,
      leftElbowX: -0.92,
    });

    const whipIn = t < 15.32 ? 1 - smoothstep(15.10, 15.32, t) : 0;
    const whipOut = t >= 29.83 ? smoothstep(29.83, 30.05, t) : 0;
    const whipPeak = Math.max(whipIn, whipOut);
    if (whipBlurNode) {
      whipBlurNode.setAttribute('stdDeviation', `${(whipPeak * 26).toFixed(1)} 0`);
    }

    const push = smoothstep(15.3, 28.5, t);
    const camX = lerp(1.02, 0.78, push) + (-whipIn * 2.1 + whipOut * 2.1);
    const camY = lerp(2.04, 1.94, push);
    const camZ = lerp(4.56, 4.18, push);
    camera.position.set(camX, camY, camZ);
    camera.lookAt(lerp(0.0, 0.02, push) + (-whipIn * 0.7 + whipOut * 0.7), 1.46, -0.14);
  }

  return { group, update };
}
