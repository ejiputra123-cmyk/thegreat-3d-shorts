import * as THREE from 'three';
import { createToonMaterial, createFlatMaterial } from '../toonMaterials.js';
import { createCharacterRig } from '../characterRig.js';
import { createWombatRig } from './wombatRig.js';
import {
  createWombatBadgeTexture,
  createShapeMythCardTexture,
  createRedWrongStampTexture,
  createTapeMeasureTexture,
  createCalendarController,
  createBadgePlane,
} from './wombatDecals.js';

function easeOutBack(x) {
  const t = Math.max(0, Math.min(1, x));
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

function easeInOutCubic(x) {
  const t = Math.max(0, Math.min(1, x));
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/**
 * BABAK 2 (18.60s - 41.30s) — "Membongkar Mitos & Perjalanan Usus 10 Meter"
 *
 * Shot 2A (18.60 - 26.75s): Clean myth-busting diagram! Wombat beside "PERSEGI?" square frame;
 *   at 22.08s ("Padahal salah besar,"), giant red "X / SALAH BESAR!" stamp SLAMS down,
 *   then swaps at 23.60s to clean green circle card "BULAT BIASA"!
 * Shot 2B (26.75 - 32.85s): Clean X-ray translucent Wombat silhouette with neat coiled coral
 *   toon intestine inside that uncoils comically outward alongside a yellow 3D tape measure
 *   ("~10 METER!") held by an amazed Scientist!
 * Shot 2C (32.85 - 41.30s): Clean cutaway coral tube interior: moist lump glides slowly while
 *   wall calendar flips rapidly (HARI 1 -> HARI 14), blue water droplets pop out ("AIR DISERAP"),
 *   turning the lump into dry dense matte clay! Ends with crisp whip-pan (40.92 - 41.30s).
 */
export function createWombatAct2Scene() {
  const group = new THREE.Group();
  group.name = 'wombat_act2_myth_intestine';

  // =========================================================================
  // SHOT 2A: COMEDY MYTH-BUSTING DIAGRAM (18.60s - 26.75s)
  // =========================================================================
  const shot2aGroup = new THREE.Group();
  group.add(shot2aGroup);

  const floor2a = new THREE.Mesh(
    new THREE.CylinderGeometry(3.8, 3.8, 0.16, 32),
    createToonMaterial(0xdccfb8, { outline: false })
  );
  floor2a.position.set(0, -0.08, 0);
  floor2a.receiveShadow = true;
  shot2aGroup.add(floor2a);

  // Cute Wombat looking curiously toward the diagram card (framed cleanly inside viewport!)
  const wombat2a = createWombatRig({ scale: 0.84 });
  wombat2a.root.position.set(-0.48, 0.0, 0.25);
  wombat2a.root.rotation.y = 0.55;
  shot2aGroup.add(wombat2a.root);

  // Diagram Card (Square Myth -> Circle Fact!)
  const squareCard = createBadgePlane(createShapeMythCardTexture('square'), 1.10, 1.10);
  squareCard.position.set(0.32, 1.24, 0.08);
  shot2aGroup.add(squareCard);

  const circleCard = createBadgePlane(createShapeMythCardTexture('circle'), 1.12, 1.12);
  circleCard.position.set(0.32, 1.24, 0.10);
  circleCard.scale.setScalar(0.001);
  shot2aGroup.add(circleCard);

  // Red "X / SALAH BESAR!" Stamp Overlay that SLAMS onto the square card (100% inside right margin!)
  const wrongStamp = createBadgePlane(createRedWrongStampTexture(), 1.22, 0.85);
  wrongStamp.position.set(0.30, 1.24, 0.24);
  wrongStamp.rotation.z = -0.09;
  wrongStamp.scale.setScalar(0.001);
  shot2aGroup.add(wrongStamp);

  // =========================================================================
  // SHOT 2B: X-RAY WOMBAT + UNCOILING 10-METER INTESTINE + TAPE MEASURE!
  // =========================================================================
  const shot2bGroup = new THREE.Group();
  shot2bGroup.visible = false;
  group.add(shot2bGroup);

  const labFloor2b = new THREE.Mesh(
    new THREE.CylinderGeometry(4.2, 4.2, 0.16, 32),
    createToonMaterial(0x1f334a, { outline: false })
  );
  labFloor2b.position.set(0, -0.08, 0);
  shot2bGroup.add(labFloor2b);

  // Clean X-Ray Diagrammatic Translucent Wombat Shell (centered slightly right so snout stays 100% inside left margin!)
  const xrayWombat = new THREE.Group();
  xrayWombat.position.set(-0.18, 1.72, 0.0);
  xrayWombat.scale.setScalar(0.88);
  shot2bGroup.add(xrayWombat);

  const xrayGlassMat = createFlatMaterial(0x7be0ff, {
    transparent: true,
    opacity: 0.26,
    depthWrite: false,
  });
  const xrayRimMat = createFlatMaterial(0x9beeff, {
    wireframe: false,
    transparent: true,
    opacity: 0.16,
    depthWrite: false,
  });

  // Translucent capsule silhouette of Wombat in side-view
  const xBodyGeo = new THREE.CapsuleGeometry(0.42, 0.62, 12, 24);
  xBodyGeo.rotateZ(Math.PI / 2);
  const xBody = new THREE.Mesh(xBodyGeo, xrayGlassMat);
  xrayWombat.add(xBody);

  const xHead = new THREE.Mesh(new THREE.SphereGeometry(0.32, 20, 16), xrayGlassMat);
  xHead.position.set(-0.56, 0.12, 0);
  xrayWombat.add(xHead);

  // Cute silhouette ear & stubby legs on X-ray outline
  const xEar = new THREE.Mesh(new THREE.SphereGeometry(0.10, 12, 10), xrayGlassMat);
  xEar.position.set(-0.54, 0.42, 0);
  xrayWombat.add(xEar);
  [-0.36, 0.34].forEach((lx) => {
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.18, 6, 10), xrayRimMat);
    leg.position.set(lx, -0.44, 0);
    xrayWombat.add(leg);
  });

  // Clean glowing outline ring framing the X-ray body
  const xBorder = new THREE.Mesh(
    new THREE.TorusGeometry(0.76, 0.014, 8, 48),
    createFlatMaterial(0x63d8ff, { transparent: true, opacity: 0.55 })
  );
  xBorder.scale.set(1.25, 0.72, 1);
  xBorder.position.set(-0.10, 0.0, -0.05);
  xrayWombat.add(xBorder);

  // Neat Coiled Pastel-Coral Toon Intestine Tube inside X-Ray Wombat!
  const coralTubeMat = createToonMaterial(0xf0938c, { outlineThickness: 0.0026 });
  const coilPts = [];
  for (let i = 0; i <= 40; i++) {
    const u = i / 40;
    const x = -0.28 + u * 0.68;
    const y = Math.sin(u * Math.PI * 5.0) * 0.18;
    const z = Math.cos(u * Math.PI * 5.0) * 0.08;
    coilPts.push(new THREE.Vector3(x, y, z));
  }
  const coilCurve = new THREE.CatmullRomCurve3(coilPts);
  const coilMesh = new THREE.Mesh(new THREE.TubeGeometry(coilCurve, 72, 0.058, 12, false), coralTubeMat);
  coilMesh.renderOrder = 4;
  xrayWombat.add(coilMesh);

  // Uncoiled Comically Long Wavy Coral Ribbon stretching outward across frame!
  const uncoilGroup = new THREE.Group();
  uncoilGroup.position.set(0.0, 1.56, 0.14);
  shot2bGroup.add(uncoilGroup);

  const longPts = [];
  for (let i = 0; i <= 48; i++) {
    const u = i / 48;
    const x = -0.05 + u * 2.15;
    const y = Math.sin(u * Math.PI * 6.0) * 0.14 - u * 0.28;
    longPts.push(new THREE.Vector3(x, y, 0));
  }
  const longMesh = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(longPts), 80, 0.055, 12, false),
    coralTubeMat
  );
  uncoilGroup.add(longMesh);

  // Yellow 3D Tape Measure Strip ("~10 METER!") positioned cleanly unobstructed above Scientist!
  const tapeBoard = createBadgePlane(createTapeMeasureTexture(), 1.48, 0.29);
  tapeBoard.position.set(-0.08, 1.12, 0.34);
  tapeBoard.scale.setScalar(0.001);
  shot2bGroup.add(tapeBoard);

  // Amazed Scientist standing cleanly bottom-right below the tape measure!
  const sci2b = createCharacterRig({
    archetype: 'scientist',
    shirtColor: 0xf4f7fb,
    pantsColor: 0x2c3b4d,
    hairColor: 0x3b281c,
  });
  sci2b.root.position.set(0.58, -0.06, 0.12);
  sci2b.root.rotation.y = -0.35;
  sci2b.root.scale.setScalar(0.70);
  shot2bGroup.add(sci2b.root);

  // =========================================================================
  // SHOT 2C: CLEAN CUTAWAY TUBE + CALENDAR + WATER ABSORPTION ("AIR DISERAP")
  // =========================================================================
  const shot2cGroup = new THREE.Group();
  shot2cGroup.visible = false;
  group.add(shot2cGroup);

  // Clean cutaway half-pipe coral engineering channel (open front so clay lump is 100% clear!)
  const tubeOuterMat = createToonMaterial(0xea8b85, { outlineThickness: 0.0030, side: THREE.DoubleSide });
  const tubeInnerMat = createToonMaterial(0xf8bab4, { outline: false, side: THREE.DoubleSide });

  const pipeGroup = new THREE.Group();
  pipeGroup.position.set(0.0, 1.08, 0.0);
  shot2cGroup.add(pipeGroup);

  // Back half-cylinder cutaway channel running horizontally along X!
  const outerPipe = new THREE.Mesh(
    new THREE.CylinderGeometry(0.46, 0.46, 2.8, 28, 1, true, Math.PI * 0.5, Math.PI),
    tubeOuterMat
  );
  outerPipe.rotation.z = Math.PI / 2;
  pipeGroup.add(outerPipe);

  const innerPipe = new THREE.Mesh(
    new THREE.CylinderGeometry(0.39, 0.39, 2.78, 24, 1, true, Math.PI * 0.5, Math.PI),
    tubeInnerMat
  );
  innerPipe.rotation.z = Math.PI / 2;
  pipeGroup.add(innerPipe);

  // Top & bottom cutaway rim thickness bars for clean engineering cross-section look!
  const rimMat = createToonMaterial(0xd9746e, { outlineThickness: 0.0022 });
  [-0.425, 0.425].forEach((ry) => {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.075, 0.08), rimMat);
    bar.position.set(0, ry, 0.02);
    pipeGroup.add(bar);
  });

  // Gliding Clay Material Lump (transforms smoothly from soft moist olive-tan -> dry dense matte cocoa clay!)
  const lumpMat = createToonMaterial(0x9c8456, { outlineThickness: 0.0032 });
  const clayLump = new THREE.Mesh(new THREE.SphereGeometry(0.28, 22, 18), lumpMat);
  clayLump.position.set(-0.65, 1.08, 0.04);
  pipeGroup.add(clayLump);
  // Actually add clayLump to shot2cGroup so position is in shot2c coords cleanly!
  pipeGroup.remove(clayLump);
  shot2cGroup.add(clayLump);

  // 18 Bright Cyan-Blue Water Droplets that pop out through the canal walls ("AIR DISERAP"!)
  const dropMat = createToonMaterial(0x3ec6ff, { outlineThickness: 0.0020 });
  const droplets = [];
  for (let i = 0; i < 18; i++) {
    const dGroup = new THREE.Group();
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 10), dropMat);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.052, 0.09, 10), dropMat);
    tip.position.y = 0.06;
    dGroup.add(bulb);
    dGroup.add(tip);
    dGroup.visible = false;
    shot2cGroup.add(dGroup);

    const dirY = i % 2 === 0 ? 1 : -1;
    const spreadX = ((i % 7) - 3) * 0.20;
    droplets.push({
      mesh: dGroup,
      dirY,
      spreadX,
      startTime: 35.40 + (i % 9) * 0.48,
      dur: 1.05,
    });
  }

  // Flipping Calendar ("HARI KE 1" -> "14") on top-left of cutaway (with clean gap from AIR DISERAP!)
  const calCtrl = createCalendarController();
  const calPlane = createBadgePlane(calCtrl.texture, 0.56, 0.60);
  calPlane.position.set(-0.56, 2.02, 0.14);
  calPlane.scale.setScalar(0.001);
  shot2cGroup.add(calPlane);

  // Crisp "AIR DISERAP" blue pill badge on top-right of cutaway
  const waterBadge = createBadgePlane(
    createWombatBadgeTexture('AIR DISERAP', {
      bg: '#E4F7FF',
      fg: '#0D5C8A',
      border: '#13283B',
      fontSize: 56,
    }),
    1.04,
    0.31
  );
  waterBadge.position.set(0.32, 2.02, 0.14);
  waterBadge.scale.setScalar(0.001);
  shot2cGroup.add(waterBadge);

  const _wetCol = new THREE.Color(0xa6945d);
  const _dryCol = new THREE.Color(0x7c5338);

  // =========================================================================
  // DETERMINISTIC UPDATE (t in [18.60, 41.30])
  // =========================================================================
  function update(t, camera, lights, setWhipBlur) {
    // -----------------------------------------------------------------------
    // SHOT 2A (18.60 - 26.75s): Myth Busting ("SALAH BESAR!" -> "BULAT BIASA")
    // -----------------------------------------------------------------------
    if (t < 26.75) {
      shot2aGroup.visible = true;
      shot2bGroup.visible = false;
      shot2cGroup.visible = false;
      lights.setMood('warmStudio', 1.0);

      // Brief whip-in settle (18.60 -> 18.88s)
      const inP = Math.min(1, (t - 18.60) / 0.28);
      const whipInX = (1 - easeInOutCubic(inP)) * -3.5;
      setWhipBlur(inP < 1 ? Math.sin(inP * Math.PI) * 26 : 0);

      camera.position.set(whipInX, 1.26, THREE.MathUtils.lerp(5.15, 4.92, (t - 18.60) / 8.15));
      camera.lookAt(whipInX * 0.65, 1.02, 0.12);

      // Wombat reacts: curious -> proud smile once circle fact appears!
      wombat2a.setPose({
        time: t,
        expression: t < 23.60 ? 'curious' : 'happy',
        headYaw: 0.28,
        bob: t >= 23.60 ? Math.abs(Math.sin((t - 23.60) * 5.0)) * 0.03 : 0,
      });

      if (t < 22.05) {
        // Square myth card gently bobbing
        squareCard.visible = true;
        squareCard.scale.setScalar(1.0 + Math.sin(t * 4.0) * 0.025);
        wrongStamp.scale.setScalar(0.001);
        circleCard.scale.setScalar(0.001);
      } else if (t < 23.60) {
        // SLAM! Red "X / SALAH BESAR!" stamp hammers down right at 22.08s!
        squareCard.visible = true;
        const sp = Math.min(1, (t - 22.05) / 0.24);
        const slamScale = THREE.MathUtils.lerp(2.1, 1.0, easeOutBack(sp));
        wrongStamp.scale.setScalar(Math.max(0.001, slamScale));
        // Tiny screen-recoil shake on squareCard right on impact
        const shake = sp < 0.6 ? Math.sin(sp * 32) * (1 - sp) * 0.06 : 0;
        squareCard.position.x = 0.32 + shake;
        circleCard.scale.setScalar(0.001);
      } else {
        // Swap cleanly to green "BULAT BIASA" fact card!
        squareCard.visible = false;
        wrongStamp.scale.setScalar(0.001);
        const cp = easeOutBack(Math.min(1, (t - 23.60) / 0.36));
        circleCard.scale.setScalar(Math.max(0.001, cp));
        circleCard.position.y = 1.24 + Math.sin((t - 23.60) * 3.5) * 0.03;
      }
      return;
    }

    // -----------------------------------------------------------------------
    // SHOT 2B (26.75 - 32.85s): X-Ray Wombat + Uncoiling 10-Meter Intestine!
    // -----------------------------------------------------------------------
    if (t < 32.85) {
      shot2aGroup.visible = false;
      shot2bGroup.visible = true;
      shot2cGroup.visible = false;
      lights.setMood('xrayLab', 1.0);
      setWhipBlur(0);

      const lt = t - 26.75;
      // Single sealed camera pull-back to reveal the comically long 10-meter intestine!
      const camP = easeInOutCubic(lt / 6.10);
      camera.position.set(
        THREE.MathUtils.lerp(-0.12, 0.16, camP),
        THREE.MathUtils.lerp(1.42, 1.32, camP),
        THREE.MathUtils.lerp(4.45, 5.15, camP)
      );
      camera.lookAt(THREE.MathUtils.lerp(-0.18, 0.08, camP), 1.18, 0.06);

      // Gentle float on X-ray Wombat
      xrayWombat.position.y = 1.76 + Math.sin(t * 2.5) * 0.03;

      // Uncoil intestine ribbon comically outward starting at 29.40s ("yang super panjang, hampir 10 meter!")
      const uncoilP = easeInOutCubic(Math.max(0, (t - 29.35) / 2.20));
      uncoilGroup.visible = uncoilP > 0.01;
      uncoilGroup.scale.set(Math.max(0.001, uncoilP), 1, 1);

      // "~10 METER!" yellow tape measure unrolls cleanly below!
      const tapeP = easeOutBack(Math.max(0, Math.min(1, (t - 30.65) / 0.48)));
      tapeBoard.scale.set(Math.max(0.001, tapeP), Math.max(0.001, tapeP), 1);

      // Amazed Scientist looking up at the 10-meter intestine!
      sci2b.setExpression(t > 30.4 ? 'aha' : 'curious');
      sci2b.updatePose(t, {
        headRotY: -0.25,
        headRotX: -0.22,
        rightArmX: -0.95,
        rightArmZ: -0.24,
        rightElbowX: -0.55,
        leftArmX: -0.45,
        leftArmZ: 0.25,
        leftElbowX: -0.45,
      });
      return;
    }

    // -----------------------------------------------------------------------
    // SHOT 2C (32.85 - 41.30s): Cutaway Tube + Calendar + "AIR DISERAP" -> Dry Clay!
    // -----------------------------------------------------------------------
    shot2aGroup.visible = false;
    shot2bGroup.visible = false;
    shot2cGroup.visible = true;
    lights.setMood('warmStudio', 1.0);

    const lt = t - 32.85;
    // Fast horizontal whip-pan exit (40.92s -> 41.30s)
    let whipX = 0;
    if (t >= 40.92) {
      const wp = easeInOutCubic((t - 40.92) / 0.38);
      whipX = wp * 5.6;
      setWhipBlur(Math.sin(wp * Math.PI) * 36);
    } else {
      setWhipBlur(0);
    }

    const pushP = easeInOutCubic(Math.min(1, lt / 7.8));
    camera.position.set(whipX, 1.38, THREE.MathUtils.lerp(4.68, 4.28, pushP));
    camera.lookAt(whipX * 0.72, 1.24, 0.08);

    // Calendar pops & flips rapidly HARI 1 -> HARI 14 across 33.00s - 36.50s ("berlangsung berhari-hari")
    const calPop = easeOutBack(Math.min(1, lt / 0.36));
    calPlane.scale.setScalar(Math.max(0.001, calPop));
    const dayProgress = Math.max(0, Math.min(1, (t - 33.10) / 3.80));
    calCtrl.update(1 + Math.floor(dayProgress * 13.5));

    // "AIR DISERAP" badge pops cleanly at 35.30s ("hampir semua air diserap habis")
    if (t >= 35.30) {
      const wp = easeOutBack(Math.min(1, (t - 35.30) / 0.38));
      waterBadge.scale.setScalar(Math.max(0.001, wp));
    } else {
      waterBadge.scale.setScalar(0.001);
    }

    // Clay lump glides slowly left -> right inside canal, drying & firming smoothly!
    const dryP = easeInOutCubic(Math.max(0, Math.min(1, (t - 35.20) / 5.10)));
    clayLump.position.set(THREE.MathUtils.lerp(-0.72, 0.62, lt / 8.2), 1.08, 0.05);
    // Wet lumpy oblong -> dense compact clay ball
    clayLump.scale.set(
      THREE.MathUtils.lerp(1.22, 0.96, dryP),
      THREE.MathUtils.lerp(0.86, 0.96, dryP),
      0.95
    );
    lumpMat.color.copy(_wetCol).lerp(_dryCol, dryP);

    // Blue water droplets pop outward through the coral canal walls!
    droplets.forEach((d) => {
      const dt = t - d.startTime;
      if (dt < 0 || dt > d.dur) {
        d.mesh.visible = false;
      } else {
        d.mesh.visible = true;
        const p = dt / d.dur;
        const popS = p < 0.2 ? easeOutBack(p / 0.2) : 1.0 - Math.max(0, (p - 0.72) / 0.28);
        d.mesh.scale.setScalar(Math.max(0.001, popS));
        d.mesh.position.set(
          clayLump.position.x + d.spreadX * 0.55,
          1.08 + d.dirY * (0.28 + easeInOutCubic(p) * 0.58),
          0.16
        );
        d.mesh.rotation.z = d.dirY > 0 ? 0 : Math.PI;
      }
    });
  }

  return { group, update };
}
