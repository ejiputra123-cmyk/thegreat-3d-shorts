import * as THREE from 'three';
import { createToonMaterial, createFlatMaterial } from '../toonMaterials.js';
import {
  createFactoryBrickTexture,
  createShowroomTileTexture,
  createDiegeticTagTexture,
  createAsphaltRoadTexture,
} from './banTextures.js';
import {
  createCompoundTire,
  createBrassMachinePlate,
  createAnalogGauge3D,
  createHardHatEngineer,
  createContactShadow,
} from './banProps.js';

function clamp01(x) { return Math.max(0, Math.min(1, x)); }
function smoothstep(a, b, x) { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); }
function lerp(a, b, t) { return a + (b - a) * t; }

/**
 * ACT 3 (36.68s - 51.60s):
 * - Shot 3A (36.68s - 44.55s): Industrial Rubber Factory Mixer Diorama (3/4 View)
 *     Giant riveted steel mixer vat filled with swirling milky-white rubber dough;
 *     Two articulated yellow hard-hat Engineers pour jet-black powder from a burlap sack/chute
 *     labeled "KARBON HITAM" -> rubber swirl transforms dramatically from white -> glossy JET BLACK!
 * - Shot 3B (44.55s - 51.60s): Asphalt Abrasion Lab Test Rig Diorama (3/4 View)
 *     Steel lab machine bearing brass plate "1. TAHAN GESEKAN": a black tire spins against
 *     a fast spinning rough asphalt cylinder throwing bright friction sparks & dust while
 *     staying 100% unscathed and pegging the mechanical dial needle to MAX GREEN!
 */
export function createBanAct3Scene() {
  const group = new THREE.Group();
  group.name = 'ban_act3_factory_and_wear_test';

  // =========================================================================
  // SUB-SET 3A: INDUSTRIAL FACTORY CARBON-BLACK MIXER (36.68s - 44.55s)
  // =========================================================================
  const factoryGroup = new THREE.Group();
  group.add(factoryGroup);

  const floorMat = createToonMaterial(0xffffff, {
    map: createShowroomTileTexture('#737b86', '#505761'),
    outlineThickness: 0.0001,
  });
  const floor = new THREE.Mesh(new THREE.BoxGeometry(16, 0.24, 14), floorMat);
  floor.position.set(0, -0.12, 0);
  floor.receiveShadow = true;
  floor.userData.noOutline = true;
  factoryGroup.add(floor);

  // Industrial red-brown brick back & left corner walls (true 3/4 room depth!)
  const brickMat = createToonMaterial(0xffffff, {
    map: createFactoryBrickTexture(),
    outlineThickness: 0.0001,
  });
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(14, 7.2, 0.3), brickMat);
  backWall.position.set(0, 3.6, -3.4);
  backWall.receiveShadow = true;
  backWall.userData.noOutline = true;
  factoryGroup.add(backWall);

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.3, 7.2, 12), brickMat);
  leftWall.position.set(-4.2, 3.6, 1.0);
  leftWall.receiveShadow = true;
  leftWall.userData.noOutline = true;
  factoryGroup.add(leftWall);

  // Tall steel-framed factory window + warm sunbeam on back wall
  const steelMat = createToonMaterial(0x475569, { outlineThickness: 0.0026 });
  const darkSteelMat = createToonMaterial(0x334155, { outlineThickness: 0.0026 });
  const brassMat = createToonMaterial(0xd4a648, { outlineThickness: 0.0024 });
  const warnYellowMat = createToonMaterial(0xfacc15, { outlineThickness: 0.0024 });

  const winFrame = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.0, 0.14), darkSteelMat);
  winFrame.position.set(-1.35, 3.55, -3.22);
  factoryGroup.add(winFrame);
  const winGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.98, 1.78), createFlatMaterial(0xfff3cf));
  winGlass.position.set(-1.35, 3.55, -3.14);
  winGlass.userData.noOutline = true;
  factoryGroup.add(winGlass);

  // Background industrial pipes & hanging lamp
  const pipeV = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 5.5, 12), steelMat);
  pipeV.position.set(2.1, 2.75, -3.0);
  factoryGroup.add(pipeV);
  const pipeH = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.10, 6.2, 12), steelMat);
  pipeH.rotation.z = Math.PI / 2;
  pipeH.position.set(0.5, 4.15, -2.95);
  factoryGroup.add(pipeH);

  // GIANT COMPOUND RIVETED MIXER VAT (14+ sub-parts!)
  const mixer = new THREE.Group();
  mixer.position.set(0.05, 0, -0.35);
  factoryGroup.add(mixer);

  const vatShadow = createContactShadow(1.38, 1.25, 0.36);
  vatShadow.position.y = 0.015;
  mixer.add(vatShadow);

  // Heavy cylindrical vat body + flanged top/bottom rims + bolted steel legs
  const vatBody = new THREE.Mesh(new THREE.CylinderGeometry(1.06, 0.98, 1.22, 24), steelMat);
  vatBody.position.y = 0.78;
  vatBody.castShadow = true;
  vatBody.receiveShadow = true;
  mixer.add(vatBody);

  [1.38, 0.24].forEach((ry) => {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(1.06, 0.065, 10, 28), darkSteelMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = ry;
    mixer.add(rim);
  });

  // Rivets around top ring
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const rv = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), brassMat);
    rv.position.set(Math.cos(a) * 1.09, 1.22, Math.sin(a) * 1.09);
    mixer.add(rv);
  }

  // 4 steel support legs
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.28, 0.18), darkSteelMat);
    leg.position.set(Math.cos(a) * 0.86, 0.14, Math.sin(a) * 0.86);
    mixer.add(leg);
  }

  // SWIRLING RUBBER DOUGH SURFACE inside the vat (transforms milky white -> glossy JET BLACK!)
  const doughMat = createToonMaterial(0xf4efe4, { outlineThickness: 0.0022 });
  const doughGroup = new THREE.Group();
  doughGroup.position.y = 1.32;
  mixer.add(doughGroup);

  const doughBase = new THREE.Mesh(new THREE.CylinderGeometry(0.98, 0.98, 0.12, 24), doughMat);
  doughGroup.add(doughBase);
  // Sculpted spiral wave blobs on top of dough so rotation reads clearly!
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const blob = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), doughMat);
    blob.scale.set(1.4, 0.42, 0.85);
    blob.position.set(Math.cos(a) * 0.52, 0.05, Math.sin(a) * 0.52);
    blob.rotation.y = -a;
    doughGroup.add(blob);
  }

  // Central spinning steel mixer paddle shaft + blades
  const paddleGroup = new THREE.Group();
  paddleGroup.position.y = 1.38;
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.55, 12), brassMat);
  shaft.position.y = 0.22;
  paddleGroup.add(shaft);
  [-1, 1].forEach((side) => {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.07, 0.12), darkSteelMat);
    blade.position.set(side * 0.36, 0.04, 0);
    blade.rotation.x = side * 0.35;
    paddleGroup.add(blade);
  });
  mixer.add(paddleGroup);

  // Overhead / Tilting Diegetic Sack & Chute labeled "KARBON HITAM" pouring jet-black powder!
  const pourRig = new THREE.Group();
  pourRig.position.set(0.46, 2.52, -0.22);
  factoryGroup.add(pourRig);

  const sackMat = createToonMaterial(0xffffff, {
    map: createDiegeticTagTexture('KARBON', 'HITAM', { bg: '#d8be92', border: '#3d2a16', text1: '#18181b', text2: '#0f172a' }),
    outlineThickness: 0.0028,
  });
  const sackSideMat = createToonMaterial(0xcab082, { outlineThickness: 0.0028 });
  const sackMesh = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.66, 0.44), [
    sackSideMat, sackSideMat, sackSideMat, sackSideMat, sackMat, sackSideMat,
  ]);
  sackMesh.castShadow = true;
  pourRig.add(sackMesh);

  // Chute nozzle tip
  const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.10, 0.24, 12), darkSteelMat);
  nozzle.rotation.z = Math.PI / 2;
  nozzle.position.set(-0.62, -0.10, 0);
  pourRig.add(nozzle);

  // Cascading Jet-Black Carbon Powder Particle Stream!
  const powderMat = createToonMaterial(0x14171f, { outlineThickness: 0.002 });
  const powderParticles = [];
  for (let i = 0; i < 20; i++) {
    const p = new THREE.Mesh(new THREE.DodecahedronGeometry(0.055 + (i % 3) * 0.016, 0), powderMat);
    p.visible = false;
    factoryGroup.add(p);
    powderParticles.push(p);
  }

  // Two Articulated Yellow Hard-Hat Engineers operating the mixer (fully framed 3/4!)
  const engLeft = createHardHatEngineer({ shirtHex: '#2563eb' });
  engLeft.root.position.set(-1.12, 0, 0.42);
  engLeft.root.rotation.y = 0.52;
  factoryGroup.add(engLeft.root);

  const engRight = createHardHatEngineer({ shirtHex: '#0d9488' });
  engRight.root.position.set(1.16, 0, 0.25);
  engRight.root.rotation.y = -0.48;
  factoryGroup.add(engRight.root);

  // Foreground safety yellow-black guardrail & stacked sacks (Layer 1 depth!)
  [-1.65, 1.65].forEach((px) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.72, 8), warnYellowMat);
    post.position.set(px, 0.36, 1.95);
    factoryGroup.add(post);
  });
  const guardRail = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.08, 0.06), warnYellowMat);
  guardRail.position.set(0, 0.65, 1.95);
  factoryGroup.add(guardRail);

  // =========================================================================
  // SUB-SET 3B: ASPHALT ABRASION LAB TEST RIG (44.55s - 51.60s)
  // =========================================================================
  const wearLabGroup = new THREE.Group();
  wearLabGroup.visible = false;
  group.add(wearLabGroup);

  const labTileMat = createToonMaterial(0xffffff, {
    map: createShowroomTileTexture('#dde4ed', '#a6b3c2'),
    outlineThickness: 0.0001,
  });
  const labFloor = new THREE.Mesh(new THREE.BoxGeometry(16, 0.24, 14), labTileMat);
  labFloor.position.set(0, -0.12, 0);
  labFloor.receiveShadow = true;
  labFloor.userData.noOutline = true;
  wearLabGroup.add(labFloor);

  const labWallMat = createToonMaterial(0xc8d4e0, { outlineThickness: 0.0001 });
  const labBack = new THREE.Mesh(new THREE.BoxGeometry(14, 7, 0.3), labWallMat);
  labBack.position.set(0, 3.5, -3.2);
  labBack.receiveShadow = true;
  labBack.userData.noOutline = true;
  wearLabGroup.add(labBack);

  const labLeft = new THREE.Mesh(new THREE.BoxGeometry(0.3, 7, 12), labWallMat);
  labLeft.position.set(-4.0, 3.5, 1.0);
  labLeft.receiveShadow = true;
  labLeft.userData.noOutline = true;
  wearLabGroup.add(labLeft);

  // Heavy Steel Lab Workbench Table (Midground foundation)
  const benchMat = createToonMaterial(0x526071, { outlineThickness: 0.0028 });
  const benchTopMat = createToonMaterial(0x8896a8, { outlineThickness: 0.0028 });
  const benchTop = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.16, 1.95), benchTopMat);
  benchTop.position.set(0, 0.86, 0);
  benchTop.castShadow = true;
  benchTop.receiveShadow = true;
  wearLabGroup.add(benchTop);

  [[-1.6, -0.8], [1.6, -0.8], [-1.6, 0.8], [1.6, 0.8]].forEach(([x, z]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.86, 0.14), benchMat);
    leg.position.set(x, 0.43, z);
    wearLabGroup.add(leg);
  });

  // Heavy Bolted Abrasion Test Rig Machine on Bench
  const rigFrame = new THREE.Group();
  rigFrame.position.set(-0.22, 0.94, 0);
  wearLabGroup.add(rigFrame);

  // Machine gantry pillars & crossbar
  [-0.68, 0.68].forEach((px) => {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.55, 0.24), steelMat);
    col.position.set(px, 0.78, -0.15);
    col.castShadow = true;
    rigFrame.add(col);
  });
  const topBar = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.18, 0.28), darkSteelMat);
  topBar.position.set(0, 1.56, -0.15);
  rigFrame.add(topBar);

  // Diegetic Riveted Brass Machine Plate: "1. TAHAN GESEKAN" (cleanly inside y = 18%-34%!)
  const plate1 = createBrassMachinePlate('1. TAHAN GESEKAN', 1.62, 0.44);
  plate1.position.set(0, 1.88, -0.02);
  rigFrame.add(plate1);

  // Lower Spinning Rough Asphalt Drum!
  const drumMat = createToonMaterial(0xffffff, { map: createAsphaltRoadTexture(), outlineThickness: 0.0028 });
  const asphaltDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.56, 24), drumMat);
  asphaltDrum.rotation.x = Math.PI / 2;
  asphaltDrum.position.set(0, 0.42, 0.08);
  asphaltDrum.castShadow = true;
  rigFrame.add(asphaltDrum);

  // Upper Hero Compound BLACK Tire pressing firmly onto the spinning asphalt drum!
  const testTire = createCompoundTire({ radius: 0.34, tube: 0.115, tireColor: 0x181c24, rimColor: 0xdbe3ec, spokeCount: 5 });
  testTire.position.set(0, 1.12, 0.08);
  rigFrame.add(testTire);

  // Hydraulic press arm holding test tire axle
  const pressRod = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.46, 10), brassMat);
  pressRod.position.set(0, 1.38, -0.12);
  rigFrame.add(pressRod);

  // Bright Orange-Yellow Friction Sparks flying out of tire-asphalt contact patch!
  const sparkMat = createFlatMaterial(0xffb830);
  const sparks = [];
  for (let i = 0; i < 14; i++) {
    const sp = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.025, 0.025), sparkMat);
    sp.userData.noOutline = true;
    rigFrame.add(sp);
    sparks.push(sp);
  }

  // Physical Mechanical Dial Gauge beside rig ("DAYA TAHAN") swinging smoothly to MAX GREEN!
  const durGauge = createAnalogGauge3D('DAYA TAHAN', 0.92);
  durGauge.root.position.set(0.96, 0.94, 0.14);
  durGauge.root.rotation.y = -0.26;
  wearLabGroup.add(durGauge.root);

  // Proud Engineer giving cheerful reaction behind/beside workbench!
  const labEng = createHardHatEngineer({ shirtHex: '#2563eb' });
  labEng.root.position.set(1.02, 0.25, -1.05);
  labEng.root.rotation.y = -0.32;
  wearLabGroup.add(labEng.root);

  // Foreground wrench & rubber sample puck on front table edge (Layer 1 depth!)
  const wrench = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.04, 0.09), steelMat);
  wrench.position.set(-1.12, 0.96, 0.68);
  wrench.rotation.y = 0.42;
  wearLabGroup.add(wrench);

  // =========================================================================
  // DETERMINISTIC UPDATE (t in [36.68, 51.60])
  // =========================================================================
  const whiteCol = new THREE.Color(0xf4efe4);
  const blackCol = new THREE.Color(0x1a1e26);

  function update(t, camera, lightsController, whipBlurNode) {
    const isWearLab = t >= 44.55;
    factoryGroup.visible = !isWearLab;
    wearLabGroup.visible = isWearLab;

    // Brief whip-pan at 44.38s - 44.74s
    const midWhip = t >= 44.36 && t <= 44.74 ? Math.sin(clamp01((t - 44.36) / 0.38) * Math.PI) : 0;
    if (whipBlurNode && midWhip > 0) {
      whipBlurNode.setAttribute('stdDeviation', `${(midWhip * 24).toFixed(1)} 0`);
    }

    if (!isWearLab) {
      // -----------------------------------------------------------------
      // SHOT 3A (36.68s - 44.55s): CARBON BLACK MIXER TRANSFORMATION!
      // -----------------------------------------------------------------
      lightsController.setMood('factoryWarm');
      const ft = t - 36.68; // 0 .. 7.87s

      // Swirling paddle & rubber dough
      paddleGroup.rotation.y = ft * 3.8;
      doughGroup.rotation.y = ft * 2.4;

      // Sack tilts down to pour black carbon powder from ft = 1.6s -> 6.5s
      const pourTilt = smoothstep(1.4, 2.3, ft) * (1 - smoothstep(6.2, 7.2, ft));
      pourRig.rotation.z = lerp(0.08, 0.56, pourTilt);

      // Black powder particles fall from nozzle into swirling dough!
      const pouring = ft >= 1.75 && ft <= 6.75;
      powderParticles.forEach((p, idx) => {
        if (!pouring) {
          p.visible = false;
        } else {
          p.visible = true;
          const phase = (ft * 2.1 + idx / 20) % 1.0;
          const spread = (idx % 5 - 2) * 0.06 * phase;
          p.position.set(
            lerp(0.14, 0.02 + spread, phase),
            lerp(2.26, 1.38, phase * phase),
            -0.25 + Math.sin(idx * 1.9) * 0.09 * phase
          );
          p.rotation.set(ft * 6 + idx, ft * 4, idx);
        }
      });

      // Rubber dough color transforms dramatically: milky white -> deep glossy JET BLACK!
      const blackMix = smoothstep(2.4, 6.2, ft);
      doughMat.color.copy(whiteCol).lerp(blackCol, blackMix);

      // Articulated Engineers: left monitoring, right helping lift/guide chute, both celebrate "Hasilnya luar biasa!"
      const celebrate = ft >= 6.15;
      engLeft.setExpression(celebrate ? 'aha' : 'curious');
      engLeft.updatePose(t, {
        seated: false,
        headRotY: 0.22,
        rightArmX: celebrate ? -1.45 : -0.82,
        rightElbowX: -0.55,
        leftArmX: -0.45,
        leftElbowX: -0.45,
      });

      engRight.setExpression(celebrate ? 'happy' : 'neutral');
      engRight.updatePose(t, {
        seated: false,
        headRotY: -0.26,
        leftArmX: -1.42 - pourTilt * 0.35,
        leftElbowX: -0.45,
        rightArmX: celebrate ? -1.45 : -0.95,
        rightElbowX: -0.52,
      });

      // Sealed 3/4 industrial diorama camera framing BOTH yellow-hat Engineers + mixer vat + "KARBON HITAM" sack!
      const p = smoothstep(0.0, 7.5, ft);
      camera.position.set(lerp(2.15, 1.75, p), lerp(2.72, 2.48, p), lerp(5.95, 5.25, p));
      camera.lookAt(0.05, lerp(1.32, 1.28, p), -0.15);
    } else {
      // -----------------------------------------------------------------
      // SHOT 3B (44.55s - 51.60s): 1. TAHAN GESEKAN ABRASION TEST RIG!
      // -----------------------------------------------------------------
      lightsController.setMood('labBright');
      const wt = t - 44.55; // 0 .. 7.05s

      // High-speed counter-rotating black tire & rough asphalt drum!
      testTire.rotation.z = -wt * 14.0;
      asphaltDrum.rotation.y = wt * 11.5;

      // Flying orange-yellow friction sparks spraying rightward out of contact zone!
      sparks.forEach((sp, idx) => {
        const phase = (wt * 3.4 + idx / 14) % 1.0;
        const speed = 0.75 + (idx % 4) * 0.25;
        const lift = 0.28 + (idx % 3) * 0.16;
        sp.position.set(
          0.16 + phase * speed,
          0.78 + lift * phase - 0.55 * phase * phase,
          0.12 + ((idx % 5) - 2) * 0.08 * phase
        );
        sp.rotation.z = 0.35 - phase * 0.9;
        sp.scale.setScalar(1 - phase * 0.75);
      });

      // Mechanical dial needle climbs decisively into GREEN MAX zone (left-to-right or safe high)!
      // Note: green arc on gauge is left (0..0.35), wait -> let's point needle firmly into GREEN (0.14) or let's swing from 0.85 -> 0.14!
      // Wait: on a "DAYA TAHAN" meter, let's check gauge arc colors: green is left (0..0.35), red is right.
      // Better: swing smoothly from yellow-mid (0.50) straight into bright GREEN (0.16) with gentle lively vibration!
      const needleVal = lerp(0.55, 0.16, smoothstep(0.6, 3.2, wt)) + Math.sin(wt * 22) * 0.015;
      durGauge.setValue(needleVal);

      // Engineer cheers with raised thumbs-up pose!
      labEng.setExpression(wt > 2.2 ? 'aha' : 'happy');
      labEng.updatePose(t, {
        seated: false,
        headRotY: -0.22,
        rightArmX: -1.35 + Math.sin(wt * 6) * 0.08,
        rightArmZ: -0.22,
        rightElbowX: -0.65,
        leftArmX: -0.45,
        leftElbowX: -0.50,
      });

      // Sealed 3/4 lab workbench dolly-in framing FULL abrasion rig + brass plate + FULL analog dial gauge!
      const p = smoothstep(0.0, 6.8, wt);
      camera.position.set(lerp(2.05, 1.68, p), lerp(2.28, 2.08, p), lerp(5.48, 4.92, p));
      camera.lookAt(lerp(0.24, 0.20, p), lerp(1.48, 1.44, p), 0.0);
    }
  }

  return { group, update };
}
