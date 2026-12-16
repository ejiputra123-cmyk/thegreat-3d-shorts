import * as THREE from 'three';
import { createToonMaterial, createFlatMaterial } from '../toonMaterials.js';
import {
  createTreeBarkTexture,
  createRockyDirtTexture,
  createCrackedWhiteTireTexture,
  createDiegeticTagTexture,
} from './banTextures.js';
import {
  createVintage1910Car,
  createCompoundTree,
  createCloudCluster,
  createDiegeticWoodSignpost,
  createVintageDriverCharacter,
  createContactShadow,
} from './banProps.js';

function clamp01(x) { return Math.max(0, Math.min(1, x)); }
function smoothstep(a, b, x) { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); }
function lerp(a, b, t) { return a + (b - a) * t; }

/**
 * ACT 2 (19.40s - 36.68s):
 * - Shot 2A (19.40s - 23.48s): Tropical Rubber Plantation Diorama (3/4 View)
 *     Thick bark-textured rubber tree + diagonal tapping incision + dripping milky-white latex
 *     into a galvanized tin cup labeled "GETAH KARET" + roots/grass foreground + layered forest sunbeams.
 * - Shot 2B (23.48s - 36.68s): Rough Rocky 1910 Dirt Road -> Weak Pure-White Tire Failure!
 *     Static rocky dirt road + 3D boulders; 1910 antique car drives forward on 4 white tires,
 *     then low 3/4 dolly reveals dark cracks, overheating red glow, rising hot steam,
 *     and POP/deflation at 35.0s while mustachioed driver jumps out panicked beside "CEPAT RUSAK!" sign!
 */
export function createBanAct2Scene() {
  const group = new THREE.Group();
  group.name = 'ban_act2_rubber_and_weak_tire';

  // =========================================================================
  // SUB-SET 2A: TROPICAL RUBBER PLANTATION (19.40s - 23.48s)
  // =========================================================================
  const forestGroup = new THREE.Group();
  group.add(forestGroup);

  const soilMat = createToonMaterial(0x7c5c3e, { outlineThickness: 0.0001 });
  const ground = new THREE.Mesh(new THREE.BoxGeometry(20, 0.3, 18), soilMat);
  ground.position.set(0, -0.15, -1.5);
  ground.receiveShadow = true;
  ground.userData.noOutline = true;
  forestGroup.add(ground);

  // Rolling background jungle hills
  const hillMat = createToonMaterial(0x4e8c49, { outlineThickness: 0.002 });
  [
    [-4.5, -9.2, 5.2, 2.4],
    [2.6, -9.8, 5.8, 2.7],
  ].forEach(([x, z, rx, ry]) => {
    const h = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), hillMat);
    h.scale.set(rx, ry, 2.5);
    h.position.set(x, -0.3, z);
    h.userData.noOutline = true;
    forestGroup.add(h);
  });

  // HERO Rubber Tree Trunk (thick compound trunk with diagonal tap groove + white latex + roots + canopy!)
  const heroBarkMat = createToonMaterial(0xffffff, {
    map: createTreeBarkTexture(true),
    outlineThickness: 0.0032,
  });
  const plainBarkMat = createToonMaterial(0xffffff, {
    map: createTreeBarkTexture(false),
    outlineThickness: 0.003,
  });

  const heroTree = new THREE.Group();
  heroTree.position.set(-0.22, 0, -0.15);
  forestGroup.add(heroTree);

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.56, 4.6, 20), heroBarkMat);
  trunk.position.y = 2.3;
  trunk.rotation.y = -Math.PI * 0.52; // Align diagonal tapping groove directly toward 3/4 camera!
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  heroTree.add(trunk);

  // Flared surface roots gripping the soil
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + 0.3;
    const rootMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.16, 0.85, 8), plainBarkMat);
    rootMesh.position.set(Math.cos(a) * 0.52, 0.14, Math.sin(a) * 0.52);
    rootMesh.rotation.z = -Math.cos(a) * 1.1;
    rootMesh.rotation.x = Math.sin(a) * 1.1;
    rootMesh.castShadow = true;
    heroTree.add(rootMesh);
  }

  // Upper leafy canopy overhanging top of frame
  const leafMat = createToonMaterial(0x3f9948, { outlineThickness: 0.0028 });
  const leafHi = createToonMaterial(0x5eb85d, { outlineThickness: 0.0026 });
  [
    [0.0, 4.5, 0.0, 1.35, leafMat],
    [-0.95, 4.1, 0.35, 0.95, leafHi],
    [0.92, 4.2, -0.25, 1.02, leafMat],
    [0.18, 4.3, 0.85, 0.88, leafHi],
  ].forEach(([x, y, z, r, m]) => {
    const p = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), m);
    p.position.set(x, y, z);
    heroTree.add(p);
  });

  // Metal tapping spout + wire band + galvanized collection tin cup filled with milky-white latex!
  const tinMat = createToonMaterial(0xbec7d1, { outlineThickness: 0.0026 });
  const wireMat = createToonMaterial(0x374151, { outlineThickness: 0.002 });
  const latexMat = createToonMaterial(0xfbf9f2, { outlineThickness: 0.0024 });

  const wireRing = new THREE.Mesh(new THREE.TorusGeometry(0.525, 0.015, 8, 24), wireMat);
  wireRing.rotation.x = Math.PI / 2;
  wireRing.position.set(0, 1.16, 0);
  heroTree.add(wireRing);

  const spout = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.03, 0.24), tinMat);
  spout.position.set(0.14, 1.56, 0.52);
  spout.rotation.x = 0.32;
  spout.rotation.y = 0.26;
  heroTree.add(spout);

  const tinCup = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.30, 16), tinMat);
  tinCup.position.set(0.19, 1.12, 0.62);
  tinCup.castShadow = true;
  heroTree.add(tinCup);

  const cupLatex = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.165, 0.05, 16), latexMat);
  cupLatex.position.set(0.19, 1.24, 0.62);
  heroTree.add(cupLatex);

  // Diegetic wooden label stake "GETAH KARET" beside tree (cleanly framed inside y = 22%-40%!)
  const latexSign = createDiegeticWoodSignpost('GETAH', 'KARET', {
    width: 0.96,
    height: 0.50,
    postHeight: 1.56,
  });
  latexSign.root.position.set(0.76, 0, -0.18);
  latexSign.root.rotation.y = -0.22;
  forestGroup.add(latexSign.root);

  // Falling milky-white latex droplets (3 cyclic drops from spout -> cup!)
  const drops = [];
  for (let i = 0; i < 3; i++) {
    const d = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 8), latexMat);
    d.scale.set(0.85, 1.35, 0.85);
    heroTree.add(d);
    drops.push(d);
  }

  // Foreground collector bucket full of white latex + grass tufts (Layer 1 depth!)
  const bucket = new THREE.Group();
  bucket.position.set(0.82, 0, 1.05);
  const bBody = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.38, 14), tinMat);
  bBody.position.y = 0.19;
  bBody.castShadow = true;
  bucket.add(bBody);
  const bFill = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.04, 14), latexMat);
  bFill.position.y = 0.34;
  bucket.add(bFill);
  const bHandle = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.014, 6, 16, Math.PI), wireMat);
  bHandle.position.y = 0.37;
  bucket.add(bHandle);
  forestGroup.add(bucket);

  const grassMat = createToonMaterial(0x4ba84f, { outlineThickness: 0.0024 });
  [
    [-1.15, 1.15, 0.9], [-0.85, 1.35, 0.7], [1.28, 1.25, 0.85],
    [-1.45, -0.85, 1.0], [1.55, -0.95, 0.95], [0.42, 1.55, 0.75],
  ].forEach(([x, z, sc]) => {
    for (let k = 0; k < 3; k++) {
      const blade = new THREE.Mesh(new THREE.ConeGeometry(0.065 * sc, 0.28 * sc, 6), grassMat);
      blade.position.set(x + (k - 1) * 0.08, 0.13 * sc, z + (k % 2) * 0.06);
      blade.rotation.z = (k - 1) * 0.28;
      forestGroup.add(blade);
    }
  });

  // Background rubber plantation trees at multiple Z-depths
  [
    [-2.5, -2.8, 0.95], [2.4, -2.6, 0.98], [-1.3, -4.8, 0.88],
    [1.4, -5.2, 0.92], [3.8, -4.6, 0.85], [-3.8, -5.0, 0.86],
  ].forEach(([x, z, sc]) => {
    const tr = createCompoundTree(sc, false);
    tr.position.set(x, 0, z);
    forestGroup.add(tr);
  });

  // Volumetric sunbeam shafts filtering through rubber canopy
  const beamMat = new THREE.MeshBasicMaterial({
    color: 0xfff3c4,
    transparent: true,
    opacity: 0.13,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  [-0.9, 1.1].forEach((bx) => {
    const bm = new THREE.Mesh(new THREE.ConeGeometry(0.95, 6.2, 14, 1, true), beamMat);
    bm.position.set(bx, 2.8, -1.6);
    bm.rotation.z = -0.34;
    bm.userData.noOutline = true;
    forestGroup.add(bm);
  });

  // =========================================================================
  // SUB-SET 2B: ROUGH ROCKY 1910 DIRT ROAD + WEAK WHITE TIRE FAILURE (23.48s - 36.68s)
  // =========================================================================
  const rockyGroup = new THREE.Group();
  rockyGroup.visible = false;
  group.add(rockyGroup);

  // Static rocky dirt road (NEVER scrolls!) + grassy shoulders
  const dirtMat = createToonMaterial(0xffffff, { map: createRockyDirtTexture(), outlineThickness: 0.0001 });
  const dirtRoad = new THREE.Mesh(new THREE.BoxGeometry(24, 0.24, 5.4), dirtMat);
  dirtRoad.position.set(0, -0.12, 0.2);
  dirtRoad.receiveShadow = true;
  dirtRoad.userData.noOutline = true;
  rockyGroup.add(dirtRoad);

  const shoulderMat = createToonMaterial(0x769e52, { outlineThickness: 0.0001 });
  const fgShoulder = new THREE.Mesh(new THREE.BoxGeometry(24, 0.22, 4.5), shoulderMat);
  fgShoulder.position.set(0, -0.11, 5.1);
  fgShoulder.receiveShadow = true;
  fgShoulder.userData.noOutline = true;
  rockyGroup.add(fgShoulder);

  const bgShoulder = new THREE.Mesh(new THREE.BoxGeometry(24, 0.22, 8.0), shoulderMat);
  bgShoulder.position.set(0, -0.11, -6.5);
  bgShoulder.receiveShadow = true;
  bgShoulder.userData.noOutline = true;
  rockyGroup.add(bgShoulder);

  // Wooden countryside fence & posts along background shoulder
  const woodMat = createToonMaterial(0x7c5838, { outlineThickness: 0.0026 });
  for (let x = -5.5; x <= 6.5; x += 1.5) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.85, 0.12), woodMat);
    post.position.set(x, 0.42, -2.45);
    post.castShadow = true;
    rockyGroup.add(post);
  }
  [0.32, 0.65].forEach((ry) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(13.5, 0.08, 0.06), woodMat);
    rail.position.set(0.5, ry, -2.40);
    rockyGroup.add(rail);
  });

  // Distant countryside hills, trees & warm clouds
  [
    [-4.8, -10.0, 5.5, 2.3],
    [3.2, -10.8, 6.2, 2.6],
  ].forEach(([x, z, rx, ry]) => {
    const h = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), createToonMaterial(0x6c9c56));
    h.scale.set(rx, ry, 2.4);
    h.position.set(x, -0.4, z);
    h.userData.noOutline = true;
    rockyGroup.add(h);
  });
  [-4.2, -0.8, 3.6, 6.0].forEach((tx, idx) => {
    const tr = createCompoundTree(0.95 + (idx % 2) * 0.12, true);
    tr.position.set(tx, 0, -3.5 - (idx % 2) * 0.8);
    rockyGroup.add(tr);
  });
  const rCloud = createCloudCluster(0.95, 0xfff3dc);
  rCloud.position.set(0.6, 4.9, -8.5);
  rockyGroup.add(rCloud);

  // 3D Sharp Jagged Rocks scattered across the dirt road & foreground!
  const rockMat = createToonMaterial(0x7c766d, { outlineThickness: 0.0026 });
  const darkRockMat = createToonMaterial(0x5e5850, { outlineThickness: 0.0024 });
  const rockCoords = [
    [-1.45, 0.05, 1.05, 0.13], [-0.45, 0.06, 0.88, 0.15], [0.55, 0.06, 1.02, 0.16],
    [1.15, 0.07, 0.96, 0.17], [1.62, 0.05, 1.15, 0.14], [-0.95, 0.05, -0.15, 0.13],
    [0.25, 0.05, -0.25, 0.14], [1.85, 0.06, 0.12, 0.15], [-0.25, 0.08, 2.35, 0.19],
    [1.45, 0.07, 2.42, 0.16],
  ];
  rockCoords.forEach(([x, y, z, r], idx) => {
    const rk = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), idx % 2 === 0 ? rockMat : darkRockMat);
    rk.position.set(x, y, z);
    rk.scale.set(1.25, 0.62, 1.05);
    rk.rotation.set(idx * 0.4, idx * 0.8, 0.1);
    rk.castShadow = true;
    rk.receiveShadow = true;
    rockyGroup.add(rk);
  });

  // Hero 1910 Vintage Car (white tires!)
  const vCar = createVintage1910Car(1.04);
  rockyGroup.add(vCar.root);

  // Cracked & overheating material swap for front-right white tire (index 0)
  const frontWheel = vCar.wheels[0];
  const crackedWhiteMat = createToonMaterial(0xffffff, {
    map: createCrackedWhiteTireTexture(false),
    outlineThickness: 0.0032,
  });
  const normalWhiteMat = frontWheel.children[0].material;

  // Rising 3D Hot Steam & Pop Burst Clouds attached near front-right wheel!
  const steamGroup = new THREE.Group();
  rockyGroup.add(steamGroup);
  const steamMat = createToonMaterial(0xf1f5f9, { transparent: true, opacity: 0.86, outlineThickness: 0.0022 });
  const popSparksMat = createFlatMaterial(0xff8c38);
  const steamPuffs = [];
  for (let i = 0; i < 6; i++) {
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.12 + (i % 3) * 0.04, 10, 8), steamMat);
    p.visible = false;
    steamGroup.add(p);
    steamPuffs.push(p);
  }
  const popBurst = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32, 0), popSparksMat);
  popBurst.visible = false;
  steamGroup.add(popBurst);

  // Articulated Panicked Mustachioed Driver standing beside the flat tire at 35.1s+!
  const panicDriver = createVintageDriverCharacter();
  panicDriver.root.position.set(1.65, 0, -0.35);
  panicDriver.root.rotation.y = 0.35;
  panicDriver.root.visible = false;
  rockyGroup.add(panicDriver.root);
  const driverShadow = createContactShadow(0.38, 0.32, 0.30);
  driverShadow.position.set(1.65, 0.015, -0.35);
  driverShadow.visible = false;
  rockyGroup.add(driverShadow);

  // Diegetic Wooden Roadside Sign: "CEPAT RUSAK!" (pops up cleanly in y = 18%-38% on tire failure!)
  const weakSign = createDiegeticWoodSignpost('CEPAT', 'RUSAK!', {
    width: 1.24,
    height: 0.64,
    postHeight: 1.48,
    vintage: true,
  });
  weakSign.root.position.set(0.45, 0, -1.35);
  weakSign.root.rotation.y = 0.22;
  weakSign.root.visible = false;
  rockyGroup.add(weakSign.root);

  // =========================================================================
  // DETERMINISTIC UPDATE (t in [19.40, 36.68])
  // =========================================================================
  function update(t, camera, lightsController, whipBlurNode) {
    const isRocky = t >= 23.48;
    forestGroup.visible = !isRocky;
    rockyGroup.visible = isRocky;

    // Brief whip-pan at 23.32s - 23.68s between Rubber Forest & Rocky Road
    const midWhip = t >= 23.30 && t <= 23.66 ? Math.sin(clamp01((t - 23.30) / 0.36) * Math.PI) : 0;
    if (whipBlurNode && midWhip > 0) {
      whipBlurNode.setAttribute('stdDeviation', `${(midWhip * 24).toFixed(1)} 0`);
    }

    if (!isRocky) {
      // -----------------------------------------------------------------
      // SHOT 2A (19.40s - 23.48s): RUBBER TREE TAPPING & MILKY-WHITE LATEX
      // -----------------------------------------------------------------
      lightsController.setMood('forestWarm');
      const lt = t - 19.40; // 0 .. 4.08s

      // Animate 3 milky-white latex droplets dripping smoothly from spout -> tin cup!
      drops.forEach((d, idx) => {
        const phase = (lt * 1.45 + idx / 3) % 1.0;
        const y = lerp(1.52, 1.24, phase * phase);
        d.position.set(0.18, y, 0.61);
        const sc = phase < 0.15 ? phase / 0.15 : 1.0;
        d.scale.set(0.82 * sc, 1.32 * sc, 0.82 * sc);
      });

      // Gentle sealed 3/4 dolly-in framing BOTH the dripping white latex tree AND full "GETAH KARET" wood sign!
      const p = smoothstep(0.0, 3.9, lt);
      camera.position.set(lerp(1.55, 1.25, p), lerp(1.88, 1.66, p), lerp(4.15, 3.45, p));
      camera.lookAt(lerp(0.24, 0.20, p), lerp(1.38, 1.32, p), lerp(0.10, 0.20, p));
    } else {
      // -----------------------------------------------------------------
      // SHOT 2B (23.48s - 36.68s): ROCKY ROAD -> CRACKED & BLOWN WHITE TIRE!
      // -----------------------------------------------------------------
      lightsController.setMood('vintage1910');
      const rt = t - 23.48; // 0 .. 13.20s

      // Car drives genuinely forward along static rocky road from x = -1.65 to x = +0.55, stopping on POP!
      const stopT = 11.45; // t = 34.93s -> POP / DOR!
      const driveProg = clamp01(rt / stopT);
      const easeDrive = driveProg < 0.82 ? driveProg / 0.82 * 0.90 : 0.90 + smoothstep(0.82, 1.0, driveProg) * 0.10;
      const carX = lerp(-1.55, 0.52, easeDrive);

      const isPopped = rt >= stopT;
      const isCracked = rt >= 7.60; // t = 31.08s ("bannya langsung retak")
      const heatProg = smoothstep(8.60, stopT, rt); // Overheats red & steams!

      vCar.root.position.set(carX, 0, 0.48);
      vCar.setSpin((carX + 1.55) / 0.33);

      // Bumpy rock suspension jolt while rolling, then tilts down-right when front white tire pops!
      const bump = isPopped ? 0 : Math.abs(Math.sin(rt * 13.5)) * 0.036;
      const tremble = !isPopped && heatProg > 0.2 ? Math.sin(rt * 55) * 0.015 * heatProg : 0;
      vCar.chassis.position.y = bump + (isPopped ? -0.10 : 0);
      vCar.chassis.rotation.z = isPopped ? -0.11 : Math.sin(rt * 9.2) * 0.018;
      vCar.chassis.rotation.x = isPopped ? 0.08 : tremble;

      // Front-right white tire cracks, overheats red-orange, then squashes flat on POP!
      frontWheel.children[0].material = isCracked ? crackedWhiteMat : normalWhiteMat;
      if (isCracked) {
        crackedWhiteMat.color.setHex(0xffffff).lerp(new THREE.Color(0xff7755), isPopped ? 0.35 : heatProg * 0.72);
      }
      if (isPopped) {
        const popAge = rt - stopT;
        frontWheel.scale.set(1.16, 0.62, 1.08);
        frontWheel.position.y = 0.21;
        // Brief explosive comic pop burst
        popBurst.visible = popAge < 0.32;
        if (popBurst.visible) {
          const bp = popAge / 0.32;
          popBurst.scale.setScalar(0.5 + bp * 1.4);
          popBurst.rotation.z = bp * 2.5;
        }
      } else {
        frontWheel.scale.set(1, 1, 1);
        frontWheel.position.y = 0.34;
        popBurst.visible = false;
      }

      // Position steam emitter at front-right wheel world position
      steamGroup.position.set(carX + 0.72 * 1.04, 0.45, 0.48 + 0.52 * 1.04);
      const showSteam = heatProg > 0.15 || isPopped;
      steamPuffs.forEach((p, idx) => {
        if (!showSteam) {
          p.visible = false;
        } else {
          p.visible = true;
          const phase = (rt * 1.35 + idx / 6) % 1.0;
          p.position.set(
            Math.sin(idx * 2.1 + rt * 3) * 0.14 + phase * 0.18,
            phase * 0.95,
            Math.cos(idx * 1.7) * 0.10
          );
          const sc = Math.sin(phase * Math.PI) * (isPopped ? 1.35 : 0.6 + heatProg * 0.7);
          p.scale.setScalar(Math.max(0.01, sc));
        }
      });

      // Panicked Driver hops out & wooden sign "CEPAT RUSAK!" pops up right after POP!
      const showAfter = rt >= stopT + 0.15;
      panicDriver.root.visible = showAfter;
      driverShadow.visible = showAfter;
      weakSign.root.visible = showAfter;
      if (showAfter) {
        const aT = rt - (stopT + 0.15);
        const popS = smoothstep(0, 0.24, aT);
        weakSign.root.scale.setScalar(Math.max(0.001, popS));
        panicDriver.root.position.set(carX + 1.05, 0, -0.35);
        driverShadow.position.set(carX + 1.05, 0.015, -0.35);
        panicDriver.setExpression('panicked');
        panicDriver.updatePose(t, {
          seated: false,
          headRotY: -0.25 + Math.sin(t * 14) * 0.08,
          rightArmX: -2.15 + Math.sin(t * 16) * 0.12, // Scratching head in panic!
          rightArmZ: -0.25,
          rightElbowX: -1.25,
          leftArmX: -0.65,
          leftArmZ: 0.45,
          leftElbowX: -0.45,
        });
      }

      // Camera:
      // 0..4.8s: 3/4 wide-medium tracking the 1910 car bouncing over static rocky road
      // 4.8..13.2s: Smooth 3/4 dolly closer to front-right white tire & breakdown reveal!
      const dolly = smoothstep(4.6, 8.2, rt);
      const widenOnPop = smoothstep(stopT, stopT + 0.55, rt);
      const focusX = lerp(carX * 0.85, carX + 0.62, dolly);
      const camX = lerp(1.85 + carX * 0.45, focusX + 1.15, dolly) + widenOnPop * 0.35;
      const camY = lerp(1.58, 1.08, dolly) + widenOnPop * 0.32;
      const camZ = lerp(5.45, 3.65, dolly) + widenOnPop * 0.95;
      camera.position.set(camX, camY, camZ);
      camera.lookAt(
        lerp(carX * 0.65, carX + 0.58, dolly),
        lerp(0.58, 0.52, dolly) + widenOnPop * 0.22,
        lerp(0.28, 0.52, dolly) - widenOnPop * 0.25
      );
    }
  }

  return { group, update };
}
