import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { createToonMaterial, createFlatMaterial } from '../toonMaterials.js';
import { createWoodPlankTexture, createWarungBannerTexture } from './cabaiTextures.js';
import { createMetalPanelTexture } from './act3BrainControl.js';
import { createArticulatedCharacterRig } from './cabaiRig.js';
import {
  createCabaiRawit,
  createBakwan,
  createGorenganPlate,
  createToplesKerupuk,
  createEsTehGlass,
  createWoodenStool,
  createWarungEtalase,
} from './cabaiProps.js';

function easeInOutCubic(x) {
  const t = Math.max(0, Math.min(1, x));
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function makePlateTex(text, bg, fg, border) {
  const w = 440;
  const h = 136;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = border;
  ctx.lineWidth = 12;
  ctx.strokeRect(6, 6, w - 12, h - 12);
  ctx.fillStyle = fg;
  ctx.font = '900 58px "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, w / 2, h / 2 + 2, w - 50);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createStarTex() {
  const s = 128;
  const c = document.createElement('canvas');
  c.width = s;
  c.height = s;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#FFE055';
  ctx.strokeStyle = '#78350F';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(64, 8);
  ctx.quadraticCurveTo(64, 64, 120, 64);
  ctx.quadraticCurveTo(64, 64, 64, 120);
  ctx.quadraticCurveTo(64, 64, 8, 64);
  ctx.quadraticCurveTo(64, 64, 64, 8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * BABAK 4 (42.65s - 53.98s) — HIGH-DETAIL 3D DIORAMA:
 * SHOT 4A (42.65 - 49.60s): Brain Control Room Emergency Wing — Fireman-helmet operator cranking
 *   the pressurized blue "KERINGAT" pipe valve + second operator pulling lever on gleaming glass
 *   "ENDORFIN" capsule dispenser!
 * SHOT 4B (49.60 - 53.98s): Whip-pan back to Warung Gorengan — Protagonist beaming ^_^ with
 *   golden endorphin stars orbiting head, happily reaching for a SECOND gorengan + cabai rawit!
 */
export function createCabaiAct4Scene() {
  const group = new THREE.Group();
  group.name = 'cabai_act4_emergency_endorphin';

  // =========================================================================
  // 1. SHOT 4A: BRAIN CONTROL ROOM — KERINGAT VALVE & ENDORFIN DISPENSER!
  // =========================================================================
  const wingGroup = new THREE.Group();
  group.add(wingGroup);

  const wallTex = createMetalPanelTexture('#27374D', '#16202E');
  const wallMat = createToonMaterial(0xffffff, { map: wallTex, outline: false });
  const darkMetal = createToonMaterial(0x334155, { outlineThickness: 0.0026 });

  const floor = new THREE.Mesh(new THREE.BoxGeometry(8.0, 0.2, 7.0), createToonMaterial(0x1e293b, { outline: false }));
  floor.position.set(0, -0.1, 0);
  floor.receiveShadow = true;
  wingGroup.add(floor);

  const backWall = new THREE.Mesh(new THREE.BoxGeometry(7.2, 4.8, 0.16), wallMat);
  backWall.position.set(0, 2.3, -1.55);
  wingGroup.add(backWall);

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.16, 4.8, 6.0), wallMat);
  leftWall.position.set(-2.15, 2.3, 0.8);
  wingGroup.add(leftWall);

  // LEFT STATION: Pressurized Blue "KERINGAT" Pipe + Red Crank Handwheel Valve!
  const sweatStation = new THREE.Group();
  sweatStation.position.set(-0.68, 0.0, -0.58);
  wingGroup.add(sweatStation);

  const bluePipeMat = createToonMaterial(0x0284c7, { outlineThickness: 0.0028 });
  const mainPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 2.85, 18), bluePipeMat);
  mainPipe.position.y = 1.42;
  mainPipe.castShadow = true;
  sweatStation.add(mainPipe);

  // Glass flow window showing rushing cyan sweat stream inside pipe!
  const glassBand = new THREE.Mesh(
    new THREE.CylinderGeometry(0.185, 0.185, 0.44, 18),
    createFlatMaterial(0x7dd3fc, { transparent: true, opacity: 0.52 })
  );
  glassBand.position.y = 1.85;
  sweatStation.add(glassBand);

  // Diegetic metal plate "KERINGAT" above valve!
  const sweatPlate = new THREE.Mesh(
    new THREE.PlaneGeometry(0.76, 0.24),
    createFlatMaterial(0xffffff, { map: makePlateTex('KERINGAT', '#0EA5E9', '#FFFFFF', '#0C4A6E') })
  );
  sweatPlate.position.set(0, 2.32, 0.22);
  sweatStation.add(sweatPlate);

  // Big Red Handwheel Valve mounted front-side of pipe!
  const wheelPivot = new THREE.Group();
  wheelPivot.position.set(0, 1.18, 0.24);
  sweatStation.add(wheelPivot);
  const wheelMat = createToonMaterial(0xdc2626, { outlineThickness: 0.0026 });
  const wheelRim = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.036, 10, 22), wheelMat);
  wheelPivot.add(wheelRim);
  [0, Math.PI / 2].forEach((a) => {
    const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.42, 8), wheelMat);
    spoke.rotation.z = a;
    wheelPivot.add(spoke);
  });

  // Fireman-Helmet Operator standing 3/4 side-facing so face is 100% VISIBLE while cranking KERINGAT valve!
  const fireOp = createArticulatedCharacterRig({
    archetype: 'fireman',
    shirtHex: '#DC2626',
    shirtAccentHex: '#991B1B',
    pantsColor: 0x1e293b,
  });
  fireOp.root.position.set(-0.24, 0.0, 0.12);
  fireOp.root.rotation.y = -0.62; // 3/4 view toward BOTH valve AND camera!
  fireOp.root.scale.setScalar(0.84);
  wingGroup.add(fireOp.root);

  // RIGHT STATION: Gleaming Glass "ENDORFIN" Dispenser Tank + Shooting Gold-Pink Capsules!
  const endoStation = new THREE.Group();
  endoStation.position.set(0.68, 0.0, -0.58);
  wingGroup.add(endoStation);

  const tankBase = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.42, 18), darkMetal);
  tankBase.position.y = 0.21;
  endoStation.add(tankBase);

  const tankGlass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.28, 1.25, 20),
    createFlatMaterial(0xfef08a, { transparent: true, opacity: 0.30, depthWrite: false })
  );
  tankGlass.position.y = 1.04;
  endoStation.add(tankGlass);

  const tankCap = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.30, 0.14, 18), darkMetal);
  tankCap.position.y = 1.72;
  endoStation.add(tankCap);

  // Pneumatic chute rising from dispenser top
  const chute = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.11, 1.2, 14),
    createFlatMaterial(0xfde047, { transparent: true, opacity: 0.34, depthWrite: false })
  );
  chute.position.y = 2.38;
  endoStation.add(chute);

  // Diegetic plate "ENDORFIN"
  const endoPlate = new THREE.Mesh(
    new THREE.PlaneGeometry(0.76, 0.24),
    createFlatMaterial(0xffffff, { map: makePlateTex('ENDORFIN', '#FACC15', '#422006', '#854D0E') })
  );
  endoPlate.position.set(0, 2.32, 0.22);
  endoStation.add(endoPlate);

  // 8 Glowing Gold-Pink Endorphin Capsules shooting up through tank & pneumatic tube!
  const endoCapsules = [];
  const capGold = createToonMaterial(0xfacc15, { outlineThickness: 0.0020 });
  const capPink = createToonMaterial(0xf472b6, { outlineThickness: 0.0020 });
  for (let i = 0; i < 8; i++) {
    const cap = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.09, 6, 12), i % 2 === 0 ? capGold : capPink);
    cap.rotation.z = 0.4 * (i % 3 - 1);
    endoStation.add(cap);
    endoCapsules.push({ mesh: cap, phase: i * 0.125, ox: ((i % 3) - 1) * 0.08 });
  }

  // Operator #2 standing 3/4 side-facing so beaming "aha" face is 100% VISIBLE beside ENDORFIN tank!
  const endoOp = createArticulatedCharacterRig({
    archetype: 'operator',
    shirtHex: '#0284C7',
    shirtAccentHex: '#0369A1',
    pantsColor: 0x1e293b,
  });
  endoOp.root.position.set(0.24, 0.0, 0.14);
  endoOp.root.rotation.y = 0.58; // 3/4 view toward BOTH dispenser AND camera!
  endoOp.root.scale.setScalar(0.84);
  wingGroup.add(endoOp.root);

  // =========================================================================
  // 2. SHOT 4B: WARUNG GORENGAN — HAPPY ADDICTED PROTAGONIST GRABS CHILI #2!
  // =========================================================================
  const warung4b = new THREE.Group();
  warung4b.visible = false;
  group.add(warung4b);

  const wallWoodTex = createWoodPlankTexture({ baseHex: '#B68052', grainHex: '#845530', planks: 7, repeatX: 2, repeatY: 1 });
  const wallWoodMat = createToonMaterial(0xffffff, { map: wallWoodTex, outline: false });
  const tableWoodTex = createWoodPlankTexture({ baseHex: '#A66F42', grainHex: '#734725', planks: 5, repeatX: 2, repeatY: 1 });
  const tableWoodMat = createToonMaterial(0xffffff, { map: tableWoodTex, outlineThickness: 0.0030 });
  const trimMat = createToonMaterial(0x693f20, { outlineThickness: 0.0026 });

  const wFloor = new THREE.Mesh(new THREE.BoxGeometry(8, 0.2, 7), wallWoodMat);
  wFloor.position.set(0, -0.1, 0);
  warung4b.add(wFloor);
  const wBack = new THREE.Mesh(new THREE.BoxGeometry(8, 5.2, 0.16), wallWoodMat);
  wBack.position.set(0.2, 2.5, -1.95);
  warung4b.add(wBack);
  const wLeft = new THREE.Mesh(new THREE.BoxGeometry(0.18, 5.2, 6.0), wallWoodMat);
  wLeft.position.set(-2.35, 2.5, 0.8);
  warung4b.add(wLeft);

  const wBanner = new THREE.Mesh(
    new THREE.PlaneGeometry(1.54, 0.42),
    createFlatMaterial(0xffffff, { map: createWarungBannerTexture() })
  );
  wBanner.position.set(-0.68, 2.58, -1.78);
  warung4b.add(wBanner);

  const etalase4 = createWarungEtalase();
  etalase4.position.set(-1.38, 0, -1.32);
  etalase4.rotation.y = 0.28;
  warung4b.add(etalase4);

  const stool4 = createWoodenStool();
  stool4.position.set(-0.18, 0, -0.34);
  stool4.rotation.y = 0.22;
  warung4b.add(stool4);

  const protag4 = createArticulatedCharacterRig({
    archetype: 'protagonist',
    shirtHex: '#24949B',
    shirtAccentHex: '#196C72',
  });
  protag4.root.position.set(-0.18, 0.02, -0.32);
  protag4.root.rotation.y = 0.24;
  warung4b.add(protag4.root);

  const handBakwan4 = createBakwan(1.05);
  handBakwan4.position.set(0, -0.02, 0.05);
  handBakwan4.rotation.set(0.75, 0.2, 0.3);
  protag4.leftHandMount.add(handBakwan4);

  const handChili4 = createCabaiRawit(1.18, 0xe11d24);
  handChili4.position.set(0, 0.08, 0.03);
  handChili4.rotation.set(0.25, 0.4, -0.45);
  protag4.rightHandMount.add(handChili4);

  // Orbiting Golden Endorphin Sparkle Stars around Protagonist's Happy Head!
  const starTex = createStarTex();
  const endoStars = [];
  for (let i = 0; i < 6; i++) {
    const s = new THREE.Mesh(
      new THREE.PlaneGeometry(0.18, 0.18),
      createFlatMaterial(0xffffff, { map: starTex, transparent: true, side: THREE.DoubleSide })
    );
    warung4b.add(s);
    endoStars.push({ mesh: s, ang: (i / 6) * Math.PI * 2 });
  }

  const TABLE_Y = 0.78;
  const table4 = new THREE.Mesh(new RoundedBoxGeometry(2.85, 0.11, 1.15, 3, 0.024), tableWoodMat);
  table4.position.set(0.06, TABLE_Y - 0.055, 0.42);
  table4.receiveShadow = true;
  warung4b.add(table4);
  const plate4 = createGorenganPlate();
  plate4.group.position.set(-0.24, TABLE_Y, 0.46);
  warung4b.add(plate4.group);
  const toples4 = createToplesKerupuk();
  toples4.position.set(-0.74, TABLE_Y, 0.22);
  warung4b.add(toples4);
  const esTeh4 = createEsTehGlass();
  esTeh4.position.set(0.58, TABLE_Y, 0.56);
  warung4b.add(esTeh4);
  void trimMat;

  // =========================================================================
  // DETERMINISTIC UPDATE (t in [42.65, 53.98])
  // =========================================================================
  function update(t, camera, lights, setWhipBlur) {
    // -----------------------------------------------------------------------
    // SHOT 4A (42.65 - 49.60s): KERINGAT Valve + ENDORFIN Dispenser Action!
    // -----------------------------------------------------------------------
    if (t < 49.60) {
      wingGroup.visible = true;
      warung4b.visible = false;
      lights.setMood('brainNormal', 1.0);

      const lt = t - 42.65;
      if (t >= 49.24) {
        const wp = easeInOutCubic((t - 49.24) / 0.36);
        setWhipBlur(Math.sin(wp * Math.PI) * 34);
        camera.position.set(0.92 + wp * 5.2, 1.84, 4.35);
        camera.lookAt(0.18 + wp * 3.8, 1.32, -0.25);
      } else {
        setWhipBlur(0);
        // Wider 3/4 pan framing BOTH uncropped KERINGAT/ENDORFIN plates AND expressive 3/4 faces!
        const panP = easeInOutCubic(Math.max(0, Math.min(1, (t - 45.20) / 3.20)));
        camera.position.set(
          THREE.MathUtils.lerp(-0.12, 0.88, panP),
          1.82,
          4.35
        );
        camera.lookAt(THREE.MathUtils.lerp(-0.32, 0.32, panP), 1.30, -0.28);
      }

      // Spin red KERINGAT valve vigorously!
      wheelPivot.rotation.z = -t * 5.2;
      mainPipe.position.x = Math.sin(t * 32.0) * 0.012;

      fireOp.setExpression('panicked');
      fireOp.updatePose(t, {
        bodyTiltX: 0.14,
        rightArmX: -1.22 + Math.sin(t * 10.0) * 0.16,
        rightArmZ: -0.25,
        rightElbowX: -0.65,
        leftArmX: -1.22 - Math.sin(t * 10.0) * 0.16,
        leftArmZ: 0.25,
        leftElbowX: -0.65,
      });

      // Endorphin capsules stream happily upward through gleaming glass tank & tube!
      endoCapsules.forEach((ec) => {
        const u = (t * 0.72 + ec.phase) % 1.0;
        ec.mesh.position.set(
          ec.ox * (1 - u * 0.5),
          0.55 + u * 2.25,
          Math.sin(u * 8.0) * 0.06
        );
        ec.mesh.rotation.y = t * 4.0 + ec.phase * 6;
      });

      endoOp.setExpression('aha');
      endoOp.updatePose(t, {
        rightArmX: -1.35 + Math.sin(t * 6.0) * 0.15,
        rightArmZ: -0.22,
        rightElbowX: -0.55,
        leftArmX: -0.85,
        leftArmZ: 0.25,
      });
      return;
    }

    // -----------------------------------------------------------------------
    // SHOT 4B (49.60 - 53.98s): Happy Addicted Protagonist Grabs Second Chili & Gorengan!
    // -----------------------------------------------------------------------
    wingGroup.visible = false;
    warung4b.visible = true;
    lights.setMood('warungWarm', 1.0);
    plate4.updateSteam(t);

    const lt = t - 49.60;
    let whipX = 0;
    if (lt < 0.28) {
      const p = lt / 0.28;
      whipX = (1 - easeInOutCubic(p)) * -3.5;
      setWhipBlur(Math.sin(p * Math.PI) * 26);
    } else if (t >= 53.60) {
      const wp = easeInOutCubic((t - 53.60) / 0.38);
      whipX = wp * 5.8;
      setWhipBlur(Math.sin(wp * Math.PI) * 38);
    } else {
      setWhipBlur(0);
    }

    camera.position.set(1.26 + whipX, 1.70, THREE.MathUtils.lerp(3.45, 3.12, easeInOutCubic(lt / 4.2)));
    camera.lookAt(-0.14 + whipX * 0.72, 1.24, 0.04);

    // Protagonist blushing lightly with sweat yet beaming ^_^ taking a happy SECOND bite!
    const bite2 = Math.sin(Math.min(1, Math.max(0, (lt - 0.65) / 2.2)) * Math.PI);
    protag4.setExpression('happy');
    protag4.setHeadBlush(0.32);
    protag4.setHeatFX(0, 0.38, t);
    protag4.updatePose(t, {
      seated: true,
      bodyTiltX: 0.06,
      headRotY: 0.18,
      rightArmX: -0.96 - bite2 * 0.30,
      rightArmZ: -0.18 + bite2 * 0.18,
      rightElbowX: -1.08 - bite2 * 0.28,
      leftArmX: -0.86,
      leftArmZ: 0.20,
      leftElbowX: -0.98,
    });

    // Golden endorphin sparkle stars orbiting blissfully around Protagonist's head!
    endoStars.forEach((st, idx) => {
      const a = st.ang + t * 1.9;
      st.mesh.position.set(
        -0.18 + Math.cos(a) * 0.56,
        1.64 + Math.sin(a * 2.0) * 0.12,
        -0.32 + Math.sin(a) * 0.42
      );
      st.mesh.scale.setScalar(0.75 + 0.35 * Math.sin(t * 6.0 + idx));
      st.mesh.rotation.z = t * 1.4;
    });
  }

  return { group, update };
}
