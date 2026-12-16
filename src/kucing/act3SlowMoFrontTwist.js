import * as THREE from 'three';
import {
  createToonMaterial,
  createMetallicMaterial,
  createFlatMaterial,
} from '../toonMaterials.js';
import { createOakFloorTexture, createScienceGridWallTexture } from './kucingTextures.js';
import { createTwoSegmentCatRig } from './kucingRig.js';
import { createCurvedSpinArrow3D, createDiegeticStandSign3D } from './kucingProps.js';

function clamp01(x) { return Math.max(0, Math.min(1, x)); }
function smoothstep(a, b, x) { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); }
function lerp(a, b, t) { return a + (b - a) * t; }

/**
 * ACT 3 (30.05s - 50.86s): Slow-Motion Physics Studio — Stage 1: Front Segment Twists First!
 * - Foreground: Low studio rim markers, tripod camera light rails, floating dust motes.
 * - Midground: 2-Segment Tabby Cat suspended mid-air upside-down (`frontTwist = PI, rearTwist = PI` ->
 *     front twists to `0` while front legs tuck tightly and rear legs splay wide!). Dashed mid-plane
 *     ring visually separates `DEPAN` (cyan) and `BELAKANG` (orange). At `34.2-36.6s`, rigid gray
 *     comparison rod (`BATANG KAKU`) wobbles clumsily and gets red-X stamped.
 * - Background: Flush science measurement grid walls (`createScienceGridWallTexture`), studio tripods.
 */
export function createKucingAct3Scene() {
  const group = new THREE.Group();
  group.name = 'kucing_act3_slowmo_front_twist';

  // Studio Floor & Science Grid Walls
  const floorMat = createToonMaterial(0xffffff, { map: createOakFloorTexture('#3d2614'), roughness: 0.85, outlineThickness: 0.0001 });
  const floor = new THREE.Mesh(new THREE.BoxGeometry(11, 0.30, 9), floorMat);
  floor.position.set(0, -0.15, 0.8);
  floor.receiveShadow = true;
  floor.userData.noOutline = true;
  group.add(floor);

  const wallMat = createToonMaterial(0xffffff, { map: createScienceGridWallTexture(), roughness: 0.82, outlineThickness: 0.0001 });
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(11, 6.2, 0.30), wallMat);
  backWall.position.set(0, 3.0, -2.35);
  backWall.receiveShadow = true;
  backWall.userData.noOutline = true;
  group.add(backWall);

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.30, 6.2, 8.0), wallMat);
  leftWall.position.set(-3.05, 3.0, 1.60);
  leftWall.receiveShadow = true;
  leftWall.userData.noOutline = true;
  group.add(leftWall);

  // Background Studio Light Stand (right corner)
  const metalMat = createMetallicMaterial(0x94a3b8, { roughness: 0.35, metalness: 0.85, outlineThickness: 0.0018 });
  const standPole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, 2.2, 10), metalMat);
  standPole.position.set(1.22, 1.1, -1.65);
  group.add(standPole);
  const lampHead = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.24, 0.16), createToonMaterial(0x334155, { outlineThickness: 0.0020 }));
  lampHead.position.set(1.16, 2.22, -1.58);
  lampHead.rotation.y = -0.5;
  group.add(lampHead);

  // Midground Hero Cat (suspended cleanly at y = 1.12 above floor)
  const cat = createTwoSegmentCatRig();
  cat.root.scale.setScalar(1.38);
  cat.root.position.set(0.0, 0.72, 0.0);
  group.add(cat.root);

  // Dashed mid-body plane divider ring around spinePivot
  const dividerGroup = new THREE.Group();
  dividerGroup.position.set(0.0, 1.22, 0.0);
  group.add(dividerGroup);
  const dashMat = createFlatMaterial(0xfacc15);
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    const dash = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.05, 0.018), dashMat);
    dash.position.set(0, Math.sin(a) * 0.30, Math.cos(a) * 0.30);
    dash.rotation.x = a;
    dash.userData.noOutline = true;
    dividerGroup.add(dash);
  }

  // Cyan spin arrow around Front Segment showing rapid front twist!
  const frontArrow = createCurvedSpinArrow3D(0.42, 0x38bdf8, false);
  frontArrow.position.set(0.36, 1.22, 0.0);
  frontArrow.rotation.y = Math.PI / 2;
  frontArrow.visible = false;
  group.add(frontArrow);

  // Rigid Comparison Bar (`BATANG KAKU`) + Red X Stamp (`34.2 - 36.6s`) positioned cleanly ABOVE cat!
  const rigidGroup = new THREE.Group();
  rigidGroup.position.set(0.0, 2.06, -0.20);
  rigidGroup.visible = false;
  group.add(rigidGroup);

  const rigidBar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.075, 0.075, 0.88, 16),
    createToonMaterial(0x94a3b8, { roughness: 0.65, outlineThickness: 0.0022 })
  );
  rigidBar.rotation.z = Math.PI / 2;
  rigidGroup.add(rigidBar);

  const redXGroup = new THREE.Group();
  redXGroup.position.set(0, 0, 0.14);
  redXGroup.visible = false;
  rigidGroup.add(redXGroup);
  const redMat = createToonMaterial(0xef4444, { roughness: 0.45, outlineThickness: 0.0020 });
  [-1, 1].forEach((s) => {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.075, 0.045), redMat);
    bar.rotation.z = s * 0.78;
    redXGroup.add(bar);
  });

  // Floor-Mounted Diegetic Signs (`DEPAN` cyan & `BELAKANG` orange) cleanly above cat with zero pole overlap
  const signRear = createDiegeticStandSign3D('BELAKANG', 'TERENTANG', 0.74, 0.28, 2.08, {
    bgTop: '#fff7ed', bgBot: '#fed7aa', border: '#c2410c', text1: '#9a3412', text2: '#ea580c',
  });
  signRear.position.set(-0.44, 0.0, -0.92);
  group.add(signRear);

  const signFront = createDiegeticStandSign3D('DEPAN', 'PUTAR CEPAT', 0.74, 0.28, 2.08, {
    bgTop: '#eff6ff', bgBot: '#bfdbfe', border: '#1d4ed8', text1: '#1e3a8a', text2: '#0284c7',
  });
  signFront.position.set(0.44, 0.0, -0.92);
  group.add(signFront);

  // =========================================================================
  // DETERMINISTIC UPDATE (t in [30.05, 50.86])
  // =========================================================================
  function update(t, camera, lightsController, whipBlurNode) {
    lightsController.setMood('innerEarLab');
    lightsController.practicalLight.position.set(0.8, 2.2, 0.4);
    lightsController.practicalLight.intensity = 9.0;

    // Divider visible from 36.7s onward
    dividerGroup.visible = t >= 36.6;

    // Rigid bar comparison (`34.15 - 36.85s`)
    if (t >= 34.15 && t < 36.85) {
      rigidGroup.visible = true;
      rigidBar.rotation.x = Math.sin((t - 34.15) * 6.0) * 0.28;
      redXGroup.visible = t >= 35.3;
      const pop = t >= 35.3 ? smoothstep(35.3, 35.6, t) : 0;
      redXGroup.scale.setScalar(Math.max(0.001, pop));
    } else {
      rigidGroup.visible = false;
    }

    // Two-Segment Cat Physics Choreography:
    // 30.05 - 40.70s: Upside down (`frontTwist = PI, rearTwist = PI`), gentle floating motion
    // 40.70 - 46.80s: Tuck front paws tightly (`frontTuck -> 1`), splay rear legs wide (`rearSpread -> 1`),
    //                 front segment twists swiftly from PI -> 0 while rear barely rotates (~PI -> PI - 0.22)!
    const tuckFront = smoothstep(40.70, 42.10, t);
    const splayRear = smoothstep(46.20, 47.60, t);
    const twistFrontP = smoothstep(42.20, 46.40, t);

    const frontTwist = lerp(Math.PI, 0.0, twistFrontP);
    const rearTwist = lerp(Math.PI, Math.PI - 0.22, twistFrontP);

    cat.updatePose({
      frontTwist,
      rearTwist,
      spineArch: Math.sin(t * 2.0) * 0.08,
      frontTuck: tuckFront,
      rearTuck: 0,
      frontSpread: 0,
      rearSpread: splayRear,
      crouch: 0,
      sit: 0,
      headPitch: 0.14,
      tailWag: t * 2.6,
    });
    cat.root.position.y = 0.72 + Math.sin(t * 2.1) * 0.03;

    frontArrow.visible = t >= 42.1 && t < 50.6;
    if (frontArrow.visible) {
      frontArrow.rotation.x = (t - 42.1) * 2.6;
    }

    signFront.visible = t >= 36.8;
    signRear.visible = t >= 36.8;

    const whipIn = t < 30.27 ? 1 - smoothstep(30.05, 30.27, t) : 0;
    const whipOut = t >= 50.64 ? smoothstep(50.64, 50.86, t) : 0;
    const whipPeak = Math.max(whipIn, whipOut);
    if (whipBlurNode) {
      whipBlurNode.setAttribute('stdDeviation', `${(whipPeak * 26).toFixed(1)} 0`);
    }

    const push = smoothstep(30.5, 48.0, t);
    const camX = lerp(0.86, 0.68, push) + (-whipIn * 2.1 + whipOut * 2.1);
    const camY = lerp(1.76, 1.66, push);
    const camZ = lerp(4.15, 3.85, push);
    camera.position.set(camX, camY, camZ);
    camera.lookAt(0.0 + (-whipIn * 0.7 + whipOut * 0.7), 1.30, -0.10);
  }

  return { group, update };
}
