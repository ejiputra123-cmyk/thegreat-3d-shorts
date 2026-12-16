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
  createTallCabinet3D,
  createLivingRoomSofa3D,
  createFloorLamp3D,
  createYarnBall3D,
  createCatBowl3D,
  createWallChalkboard3D,
} from './kucingProps.js';

function clamp01(x) { return Math.max(0, Math.min(1, x)); }
function smoothstep(a, b, x) { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); }
function lerp(a, b, t) { return a + (b - a) * t; }

/**
 * ACT 1 (0.00s - 15.10s): Cozy Living Room Diorama — Cat Slips From Tall Cabinet & Lands Like a Ninja!
 * - Foreground: Woven teal-cream area rug (y top = 0.008), cat food bowl, rolling yarn ball, coffee table.
 * - Midground: Tall walnut cabinet (`top y = 1.62`) where orange cat chases yarn ball & slips on its own
 *     (`2.45s` — ZERO human pushing!), executes 2-segment righting twist in mid-air (`4.75-6.45s`), and
 *     lands softly on all 4 paws on the rug (`6.70s+`). Casual protagonist sits behind coffee table/sofa.
 * - Background: Flush wallpapered corner walls, curtained window, floor lamp, wall chalkboard `HUKUM FISIKA?`.
 */
export function createKucingAct1Scene() {
  const group = new THREE.Group();
  group.name = 'kucing_act1_living_room_slip';

  // Oak Floor (y top = 0.000) & Flush Wallpapered Corner Walls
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

  // Cozy Window with Curtains (back-left)
  const skyPlane = new THREE.Mesh(new THREE.PlaneGeometry(1.22, 1.38), createToonMaterial(0x93c5fd, { roughness: 0.90, outlineThickness: 0.0001 }));
  skyPlane.position.set(-1.38, 2.28, -2.082);
  skyPlane.userData.noOutline = true;
  group.add(skyPlane);

  const curtainMat = createToonMaterial(0x0f766e, { roughness: 0.85, outlineThickness: 0.0020 });
  [-1.96, -0.80].forEach((cx) => {
    const drape = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 1.52, 10), curtainMat);
    drape.position.set(cx, 2.28, -2.02);
    group.add(drape);
  });

  // Woven Living Room Rug (y top = 0.008)
  const rug = new THREE.Mesh(
    new THREE.BoxGeometry(2.55, 0.008, 1.95),
    createToonMaterial(0xffffff, { map: createRugTexture(), roughness: 0.92, outlineThickness: 0.0018 })
  );
  rug.position.set(-0.04, 0.004, 0.16);
  rug.receiveShadow = true;
  group.add(rug);

  // Tall Walnut Cabinet on right-midground (top surface y = 1.620)
  const cabinet = createTallCabinet3D();
  cabinet.position.set(0.58, 0.0, -0.36);
  cabinet.rotation.y = -0.18;
  group.add(cabinet);

  // Sofa + Casual Protagonist + Low Coffee Table (hiding seated legs cleanly!)
  const sofa = createLivingRoomSofa3D();
  sofa.position.set(-0.82, 0.0, -1.24);
  sofa.rotation.y = 0.20;
  group.add(sofa);

  const protagonist = createArticulatedCharacterRig({
    archetype: 'protagonist',
    shirtHex: '#24949B',
    shirtAccentHex: '#196C72',
    pantsColor: 0x334155,
  });
  protagonist.root.position.set(-0.80, -0.04, -1.14);
  protagonist.root.rotation.y = 0.24;
  group.add(protagonist.root);

  const tableMat = createToonMaterial(0xffffff, { map: createOakFloorTexture('#6b3f1d'), roughness: 0.78, outlineThickness: 0.0022 });
  const coffeeTable = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.46, 0.46), tableMat);
  coffeeTable.position.set(-0.74, 0.23, -0.68);
  coffeeTable.rotation.y = 0.20;
  coffeeTable.castShadow = true;
  coffeeTable.receiveShadow = true;
  group.add(coffeeTable);

  // Warm Floor Lamp beside cabinet
  const lamp = createFloorLamp3D();
  lamp.position.set(1.26, 0.0, -1.48);
  group.add(lamp);

  // Cat Food Bowl in clean foreground corner
  const catBowl = createCatBowl3D();
  catBowl.position.set(0.56, 0.008, 0.68);
  group.add(catBowl);

  // Rolling Red Yarn Ball (starts on cabinet edge at y = 1.715, bounces onto rug!)
  const yarnBall = createYarnBall3D(0xf43f5e);
  yarnBall.position.set(0.18, 1.715, -0.26);
  group.add(yarnBall);

  // Diegetic Wall Chalkboard (`HUKUM FISIKA?`) appearing cleanly in upper wall zone (`y = 2.38`)
  const wallBoard = createWallChalkboard3D('HUKUM', 'FISIKA?', 1.06, 0.50, {
    bgHex: '#14332b',
    text1: '#fef08a',
    text2: '#38bdf8',
  });
  wallBoard.position.set(-0.18, 2.34, -2.06);
  wallBoard.visible = false;
  group.add(wallBoard);

  // Dynamic Contact Shadow tracking cat's landing spot on rug (`y = 0.010`)
  const catShadow = createSoftContactShadow(0.34, 0.28, 0.48);
  catShadow.position.set(0.46, 0.010, -0.18);
  group.add(catShadow);

  // Hero 2-Segment Articulated Tabby Cat
  const cat = createTwoSegmentCatRig();
  cat.root.scale.setScalar(1.08);
  cat.root.position.set(0.48, 1.622, -0.26);
  cat.root.rotation.y = Math.PI; // Facing left (-X) toward yarn ball at cabinet edge!
  group.add(cat.root);

  // =========================================================================
  // DETERMINISTIC UPDATE (t in [0, 15.10])
  // =========================================================================
  function update(t, camera, lightsController, whipBlurNode) {
    lightsController.setMood('livingRoomWarm');
    lightsController.practicalLight.position.set(1.26, 1.80, -1.34);
    lightsController.practicalLight.intensity = 9.5;

    // Yarn ball nudged by cat on cabinet edge -> rolls & bounces softly to foreground rug
    if (t < 2.25) {
      const nudge = Math.sin(t * 5.0) * 0.025;
      yarnBall.position.set(0.18 - smoothstep(0.6, 2.2, t) * 0.14, 1.715, -0.26 + nudge);
      yarnBall.rotation.z = t * 2.5;
    } else {
      const dropP = smoothstep(2.25, 4.10, t);
      const rollP = smoothstep(4.10, 6.80, t);
      const bounce = Math.abs(Math.sin(dropP * Math.PI * 1.5)) * (1 - dropP) * 0.25;
      yarnBall.position.set(
        lerp(0.04, -0.48, rollP),
        lerp(1.715, 0.103, dropP * dropP) + bounce,
        lerp(-0.26, 0.56, dropP * 0.7 + rollP * 0.3)
      );
      yarnBall.rotation.z = t * 4.2;
    }

    // Cat Slip -> Mid-air Righting Reflex -> Cushioned 4-Paw Rug Landing!
    let catX = 0.48;
    let catY = 1.622;
    let catZ = -0.26;
    let frontTwist = 0;
    let rearTwist = 0;
    let frontTuck = 0;
    let rearSpread = 0;
    let rearTuck = 0;
    let frontSpread = 0;
    let crouch = 0;
    let spineArch = 0;

    if (t < 2.35) {
      // Perching playfully on cabinet top, reaching paw for yarn
      const lean = smoothstep(0.4, 2.30, t);
      catX = lerp(0.50, 0.34, lean);
      catY = 1.622;
      crouch = 0.18 * Math.sin(t * 3.5) * 0.5 + 0.12;
      spineArch = 0.08;
    } else if (t < 3.35) {
      // Slips off edge & flips upside-down!
      const slipP = smoothstep(2.35, 3.35, t);
      catX = lerp(0.34, 0.02, slipP);
      catY = lerp(1.622, 1.16, slipP * slipP);
      catZ = lerp(-0.26, 0.04, slipP);
      frontTwist = lerp(0, Math.PI, slipP);
      rearTwist = lerp(0, Math.PI, slipP);
    } else if (t < 4.75) {
      // Dramatic slow-motion mid-air upside-down suspend!
      const drift = smoothstep(3.35, 4.75, t);
      catX = lerp(0.02, -0.04, drift);
      catY = lerp(1.16, 0.94, drift);
      catZ = lerp(0.04, 0.12, drift);
      frontTwist = Math.PI;
      rearTwist = Math.PI;
      spineArch = -0.10;
    } else if (t < 6.65) {
      // Fast 2-segment righting twist while descending to rug!
      const fallP = smoothstep(4.75, 6.65, t);
      const frontP = smoothstep(4.75, 5.75, t);
      const rearP = smoothstep(5.45, 6.45, t);
      catX = lerp(-0.04, -0.10, fallP);
      catY = lerp(0.94, 0.012, fallP);
      catZ = lerp(0.12, 0.16, fallP);
      frontTwist = lerp(Math.PI, 0, frontP);
      rearTwist = lerp(Math.PI, 0, rearP);
      frontTuck = Math.sin(frontP * Math.PI);
      rearSpread = Math.sin(frontP * Math.PI) * 0.7;
      rearTuck = Math.sin(rearP * Math.PI);
      frontSpread = Math.sin(rearP * Math.PI) * 0.6;
      spineArch = Math.sin(fallP * Math.PI) * 0.45;
    } else {
      // Landed cleanly with 4 paws on woven rug (`y = 0.012`), cushioned knee/elbow absorb -> calm stand!
      catX = -0.10;
      catY = 0.012;
      catZ = 0.16;
      const landAge = t - 6.65;
      crouch = landAge < 1.1 ? Math.sin(clamp01(landAge / 1.1) * Math.PI) * 0.92 : 0.0;
    }

    cat.root.position.set(catX, catY, catZ);
    cat.updatePose({
      frontTwist,
      rearTwist,
      spineArch,
      frontTuck,
      rearTuck,
      frontSpread,
      rearSpread,
      crouch,
      headYaw: t >= 7.6 ? -0.25 : 0,
      tailWag: t * 3.0,
    });

    // Contact shadow tracks cat XZ and sharpens as cat nears rug
    catShadow.position.set(catX, 0.010, catZ);
    const heightNorm = clamp01(catY / 1.62);
    catShadow.scale.setScalar(lerp(1.0, 0.55, heightNorm));
    catShadow.material.opacity = lerp(0.48, 0.18, heightNorm);

    // Protagonist reacting on sofa
    const expr = t >= 6.9 ? 'aha' : t >= 2.6 ? 'panicked' : 'happy';
    protagonist.setExpression(expr);
    const shock = t >= 2.6 && t < 6.9 ? 1.0 : 0.0;
    protagonist.updatePose(t, {
      seated: true,
      headRotY: lerp(0.28, 0.14, smoothstep(2.4, 7.0, t)),
      rightArmX: lerp(-0.48, -1.05, shock),
      rightElbowX: lerp(-0.84, -1.18, shock),
      leftArmX: lerp(-0.48, -1.02, shock),
      leftElbowX: lerp(-0.84, -1.18, shock),
    });

    // Wall chalkboard `HUKUM FISIKA?` appears cleanly at 11.7s+
    wallBoard.visible = t >= 11.7;
    if (wallBoard.visible) {
      wallBoard.scale.setScalar(Math.max(0.001, smoothstep(11.7, 12.15, t)));
    }

    const whipOut = t >= 14.88 ? smoothstep(14.88, 15.10, t) : 0;
    if (whipBlurNode) {
      whipBlurNode.setAttribute('stdDeviation', `${(whipOut * 26).toFixed(1)} 0`);
    }

    // Sealed 3/4 Camera: Frame 0 tall cabinet + cat -> follow cat down to rug -> include wall chalkboard!
    const followDown = smoothstep(2.6, 7.6, t);
    const toBoard = smoothstep(11.2, 13.4, t);
    const camX = lerp(lerp(1.24, 1.08, followDown), 0.96, toBoard) + whipOut * 2.1;
    const camY = lerp(lerp(2.12, 1.56, followDown), 1.82, toBoard);
    const camZ = lerp(lerp(4.42, 3.88, followDown), 4.24, toBoard);
    camera.position.set(camX, camY, camZ);
    camera.lookAt(
      lerp(-0.04, -0.10, toBoard) + whipOut * 0.7,
      lerp(lerp(1.38, 0.88, followDown), 1.24, toBoard),
      lerp(-0.22, -0.34, toBoard)
    );
  }

  return { group, update };
}
