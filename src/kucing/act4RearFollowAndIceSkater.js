import * as THREE from 'three';
import {
  createToonMaterial,
  createGlossyLiquidMaterial,
  createSoftContactShadow,
  createLightHaloSprite,
  createFlatMaterial,
} from '../toonMaterials.js';
import {
  createOakFloorTexture,
  createScienceGridWallTexture,
  createIceRinkSurfaceTexture,
} from './kucingTextures.js';
import { createTwoSegmentCatRig } from './kucingRig.js';
import {
  createIceSkaterRig,
  createCurvedSpinArrow3D,
  createDiegeticStandSign3D,
} from './kucingProps.js';

function clamp01(x) { return Math.max(0, Math.min(1, x)); }
function smoothstep(a, b, x) { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); }
function lerp(a, b, t) { return a + (b - a) * t; }

/**
 * ACT 4 (50.86s - 63.76s):
 * - Shot 4A (50.86 - 59.05s): Slow-motion Physics Studio — Stage 2: Front paws spread wide while rear
 *     legs tuck in, allowing rear pelvis & tail to twist swiftly to align with front!
 * - Shot 4B (59.05 - 63.76s): Ice Skating Arena Analogy — Articulated Ice Skater spinning on glossy
 *     ice (`createGlossyLiquidMaterial`), arms out (slow spin) -> arms pulled tight to chest (fast spin!).
 */
export function createKucingAct4Scene() {
  const group = new THREE.Group();
  group.name = 'kucing_act4_rear_follow_and_skater';

  // =========================================================================
  // SHOT 4A: STUDIO STAGE 2 (50.86 - 59.05s)
  // =========================================================================
  const studioStage = new THREE.Group();
  group.add(studioStage);

  const floorMat = createToonMaterial(0xffffff, { map: createOakFloorTexture('#3d2614'), roughness: 0.85, outlineThickness: 0.0001 });
  const studioFloor = new THREE.Mesh(new THREE.BoxGeometry(11, 0.30, 9), floorMat);
  studioFloor.position.set(0, -0.15, 0.8);
  studioFloor.receiveShadow = true;
  studioFloor.userData.noOutline = true;
  studioStage.add(studioFloor);

  const gridMat = createToonMaterial(0xffffff, { map: createScienceGridWallTexture(), roughness: 0.82, outlineThickness: 0.0001 });
  const gridWall = new THREE.Mesh(new THREE.BoxGeometry(11, 6.2, 0.30), gridMat);
  gridWall.position.set(0, 3.0, -2.35);
  gridWall.receiveShadow = true;
  gridWall.userData.noOutline = true;
  studioStage.add(gridWall);

  const cat = createTwoSegmentCatRig();
  cat.root.scale.setScalar(1.38);
  cat.root.position.set(0.0, 0.72, 0.0);
  studioStage.add(cat.root);

  const rearArrow = createCurvedSpinArrow3D(0.42, 0xf97316, false);
  rearArrow.position.set(-0.36, 1.22, 0.0);
  rearArrow.rotation.y = Math.PI / 2;
  studioStage.add(rearArrow);

  const stage2Sign = createDiegeticStandSign3D('BELAKANG', 'IKUT MENYUSUL', 0.96, 0.34, 1.88, {
    bgTop: '#fff7ed', bgBot: '#fed7aa', border: '#c2410c', text1: '#9a3412', text2: '#ea580c',
  });
  stage2Sign.position.set(0.0, 0.0, -0.68);
  studioStage.add(stage2Sign);

  // =========================================================================
  // SHOT 4B: ICE SKATING ARENA ANALOGY (59.05 - 63.76s)
  // =========================================================================
  const rinkStage = new THREE.Group();
  rinkStage.visible = false;
  group.add(rinkStage);

  const iceMat = createGlossyLiquidMaterial(0xffffff, {
    map: createIceRinkSurfaceTexture(),
    roughness: 0.14,
    clearcoat: 1.0,
    metalness: 0.05,
  });
  const iceSheet = new THREE.Mesh(new THREE.BoxGeometry(11, 0.30, 9), iceMat);
  iceSheet.position.set(0, -0.15, 0.8);
  iceSheet.receiveShadow = true;
  iceSheet.userData.noOutline = true;
  rinkStage.add(iceSheet);

  // Arena Dasher Board + Background Bleachers + Spotlights
  const dashMat = createToonMaterial(0xf8fafc, { roughness: 0.65, outlineThickness: 0.0022 });
  const railMat = createToonMaterial(0xef4444, { roughness: 0.55, outlineThickness: 0.0020 });
  const dashBoard = new THREE.Mesh(new THREE.BoxGeometry(10, 0.68, 0.18), dashMat);
  dashBoard.position.set(0, 0.34, -1.75);
  rinkStage.add(dashBoard);

  const dashCap = new THREE.Mesh(new THREE.BoxGeometry(10, 0.07, 0.22), railMat);
  dashCap.position.set(0, 0.70, -1.75);
  rinkStage.add(dashCap);

  const bleacherMat = createToonMaterial(0x1e3a8a, { roughness: 0.82, outlineThickness: 0.0001 });
  [0, 1, 2].forEach((tier) => {
    const step = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.42, 0.65), bleacherMat);
    step.position.set(0, 0.90 + tier * 0.42, -2.25 - tier * 0.55);
    step.userData.noOutline = true;
    rinkStage.add(step);
  });

  // Arena Overhead Spotlights + Halos
  [-1.1, 1.1].forEach((sx) => {
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), createFlatMaterial(0xe0f2fe));
    lamp.position.set(sx, 2.85, -1.65);
    lamp.userData.noOutline = true;
    rinkStage.add(lamp);
    const halo = createLightHaloSprite('#bae6fd', 1.45, 0.70);
    halo.position.set(sx, 2.85, -1.60);
    rinkStage.add(halo);
  });

  // Diegetic Arena Sign (`TARIK = CEPAT / RENTANG = LAMBAT`) mounted cleanly ABOVE skater's head!
  const rinkSign = createDiegeticStandSign3D('TARIK = CEPAT', 'RENTANG = LAMBAT', 0.96, 0.34, 2.26, {
    bgTop: '#eff6ff', bgBot: '#bae6fd', border: '#0369a1', text1: '#0c4a6e', text2: '#0284c7',
  });
  rinkSign.position.set(0.0, 0.0, -1.42);
  rinkStage.add(rinkSign);

  // Articulated Ice Skater standing cleanly on ice surface (`y = 0.004`, blade bottom at 0.000)
  const skaterShadow = createSoftContactShadow(0.32, 0.28, 0.42);
  skaterShadow.position.set(0.0, 0.003, 0.0);
  rinkStage.add(skaterShadow);

  const skater = createIceSkaterRig();
  skater.root.position.set(0.0, 0.044, 0.0); // Slight raise for metallic skate blades resting on y=0.000!
  rinkStage.add(skater.root);

  // =========================================================================
  // DETERMINISTIC UPDATE (t in [50.86, 63.76])
  // =========================================================================
  function update(t, camera, lightsController, whipBlurNode) {
    const isRink = t >= 59.05;
    studioStage.visible = !isRink;
    rinkStage.visible = isRink;

    const whipIn = t < 51.08 ? 1 - smoothstep(50.86, 51.08, t) : 0;
    const whipMid = (t >= 58.85 && t < 59.27)
      ? Math.sin(clamp01((t - 58.85) / 0.42) * Math.PI)
      : 0;
    const whipOut = t >= 63.54 ? smoothstep(63.54, 63.76, t) : 0;
    const whipPeak = Math.max(whipIn, whipMid, whipOut);
    if (whipBlurNode) {
      whipBlurNode.setAttribute('stdDeviation', `${(whipPeak * 26).toFixed(1)} 0`);
    }

    if (!isRink) {
      lightsController.setMood('innerEarLab');
      lightsController.practicalLight.position.set(0.8, 2.2, 0.4);
      lightsController.practicalLight.intensity = 9.0;

      // 50.86 - 58.95: Swap! Spread front legs wide, tuck rear legs in, twist rear segment -> 0!
      const swapP = smoothstep(51.40, 53.60, t);
      const rearTwistP = smoothstep(53.40, 57.60, t);
      const rearTwist = lerp(Math.PI - 0.22, 0.0, rearTwistP);

      cat.updatePose({
        frontTwist: 0.0,
        rearTwist,
        spineArch: 0.14 * (1 - rearTwistP),
        frontTuck: 1.0 - swapP,
        frontSpread: swapP * 0.92,
        rearTuck: swapP,
        rearSpread: (1.0 - swapP) * 0.95,
        headPitch: 0.12,
        tailWag: t * 2.5,
      });
      rearArrow.rotation.x = (t - 50.86) * 2.8;

      const camX = lerp(0.70, 0.56, rearTwistP) + (-whipIn * 2.1 + whipMid * 1.9);
      camera.position.set(camX, 1.66, 3.88);
      camera.lookAt(0.0, 1.28, -0.10);
    } else {
      lightsController.setMood('iceRinkCool');
      lightsController.practicalLight.position.set(0.0, 3.2, -1.0);
      lightsController.practicalLight.intensity = 11.5;

      // 59.05 - 61.20: Arms stretched wide -> slow spin (starting angled cleanly toward camera!)
      // 61.20 - 63.76: Arms pulled tight to chest -> fast spin (8.8 rad/s)
      const pullIn = smoothstep(61.05, 61.95, t);
      const startYaw = -1.85;
      const spinAngle = (t < 61.20)
        ? startYaw + (t - 59.05) * 1.85
        : startYaw + (61.20 - 59.05) * 1.85 + (t - 61.20) * 8.6;

      skater.root.rotation.y = spinAngle;
      skater.setExpression(pullIn > 0.5 ? 'happy' : 'curious');
      skater.updatePose(t, {
        seated: false,
        rightArmX: lerp(-0.15, -0.82, pullIn),
        rightArmZ: lerp(-1.38, -0.26, pullIn),
        rightElbowX: lerp(-0.10, -1.28, pullIn),
        leftArmX: lerp(-0.15, -0.82, pullIn),
        leftArmZ: lerp(1.38, 0.26, pullIn),
        leftElbowX: lerp(-0.10, -1.28, pullIn),
      });

      const camX = 0.82 + (-whipMid * 1.9 + whipOut * 2.1);
      camera.position.set(camX, 1.80, 4.18);
      camera.lookAt(0.0, 1.24, -0.14);
    }
  }

  return { group, update };
}
