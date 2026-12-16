import * as THREE from 'three';
import { createToonMaterial, createFlatMaterial } from '../toonMaterials.js';
import {
  createShowroomTileTexture,
  createCrackedWhiteTireTexture,
  createDiegeticTagTexture,
} from './banTextures.js';
import {
  createCompoundTire,
  createBrassMachinePlate,
  createAnalogGauge3D,
  createCompoundTree,
  createCloudCluster,
} from './banProps.js';

function clamp01(x) { return Math.max(0, Math.min(1, x)); }
function smoothstep(a, b, x) { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); }
function lerp(a, b, t) { return a + (b - a) * t; }

/**
 * ACT 4 (51.60s - 65.22s):
 * - Shot 4A (51.60s - 58.95s): High-Speed Thermal Dynamometer Lab Diorama (3/4 View)
 *     Rig bearing brass plate "2. PENDINGIN ALAMI": spinning black tire on twin steel rollers;
 *     red-orange contact heat radiates evenly into glowing thermal bands around the whole tire
 *     and cools smoothly back to safe temperature while analog thermometer stays in GREEN SAFE zone!
 * - Shot 4B (58.95s - 65.22s): Outdoor Sun-Test UV Terrace Diorama (3/4 View)
 *     3D Sun overhead firing violet "SINAR UV" rays onto two mounted tires:
 *     Left = white rubber tire dries yellowish & cracks apart;
 *     Right = black tire above "3. PELINDUNG UV" plate activates a translucent hexagonal shield
 *     deflecting UV rays with bright TING! glints!
 */
export function createBanAct4Scene() {
  const group = new THREE.Group();
  group.name = 'ban_act4_thermal_and_uv_lab';

  // =========================================================================
  // SUB-SET 4A: HIGH-SPEED THERMAL DYNAMOMETER LAB (51.60s - 58.95s)
  // =========================================================================
  const thermoGroup = new THREE.Group();
  group.add(thermoGroup);

  const labFloorMat = createToonMaterial(0xffffff, {
    map: createShowroomTileTexture('#cdd7e3', '#96a5b8'),
    outlineThickness: 0.0001,
  });
  const labFloor = new THREE.Mesh(new THREE.BoxGeometry(16, 0.24, 14), labFloorMat);
  labFloor.position.set(0, -0.12, 0);
  labFloor.receiveShadow = true;
  labFloor.userData.noOutline = true;
  thermoGroup.add(labFloor);

  const wallMat = createToonMaterial(0x2d3b4e, { outlineThickness: 0.0001 });
  const backW = new THREE.Mesh(new THREE.BoxGeometry(14, 7.2, 0.3), wallMat);
  backW.position.set(0, 3.6, -3.2);
  backW.receiveShadow = true;
  backW.userData.noOutline = true;
  thermoGroup.add(backW);

  const leftW = new THREE.Mesh(new THREE.BoxGeometry(0.3, 7.2, 12), wallMat);
  leftW.position.set(-4.0, 3.6, 1.0);
  leftW.userData.noOutline = true;
  thermoGroup.add(leftW);

  // Background Lab Oscilloscope Monitor CRT & Tool Rack (Layer 3 depth!)
  const steelMat = createToonMaterial(0x526071, { outlineThickness: 0.0026 });
  const darkSteelMat = createToonMaterial(0x334155, { outlineThickness: 0.0026 });
  const cyanGlowMat = createFlatMaterial(0x38bdf8);

  const monitorBox = new THREE.Mesh(new THREE.BoxGeometry(1.55, 1.05, 0.36), darkSteelMat);
  monitorBox.position.set(-1.35, 3.15, -2.95);
  thermoGroup.add(monitorBox);
  const crtScreen = new THREE.Mesh(new THREE.PlaneGeometry(1.32, 0.80), createFlatMaterial(0x0f293a));
  crtScreen.position.set(-1.35, 3.15, -2.76);
  crtScreen.userData.noOutline = true;
  thermoGroup.add(crtScreen);
  const waveLine = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.04, 0.02), createFlatMaterial(0x34d399));
  waveLine.position.set(-1.35, 3.15, -2.74);
  waveLine.userData.noOutline = true;
  thermoGroup.add(waveLine);

  // Heavy Dynamometer Workbench & Twin Steel Speed Rollers
  const bench = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.92, 2.0), darkSteelMat);
  bench.position.set(0, 0.46, 0);
  bench.castShadow = true;
  bench.receiveShadow = true;
  thermoGroup.add(bench);

  const dynoRig = new THREE.Group();
  dynoRig.position.set(-0.22, 0.92, 0);
  thermoGroup.add(dynoRig);

  // Twin steel rollers spinning under the black tire
  const rollers = [];
  [-0.30, 0.30].forEach((rx) => {
    const roller = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.56, 16), steelMat);
    roller.rotation.x = Math.PI / 2;
    roller.position.set(rx, 0.18, 0.08);
    dynoRig.add(roller);
    rollers.push(roller);
  });

  // Support A-frame behind tire
  const frameBack = new THREE.Mesh(new THREE.BoxGeometry(1.38, 1.48, 0.16), steelMat);
  frameBack.position.set(0, 0.74, -0.32);
  frameBack.castShadow = true;
  dynoRig.add(frameBack);

  // Diegetic Brass Machine Plate: "2. PENDINGIN ALAMI" (cleanly inside y = 18%-34%!)
  const plate2 = createBrassMachinePlate('2. PENDINGIN ALAMI', 1.68, 0.44);
  plate2.position.set(0, 1.78, -0.22);
  dynoRig.add(plate2);

  // Hero High-Speed Black Tire on Dynamometer Rollers
  const dynoTire = createCompoundTire({ radius: 0.42, tube: 0.135, tireColor: 0x191d26, rimColor: 0xdbe3ec, spokeCount: 5 });
  dynoTire.position.set(0, 0.68, 0.08);
  dynoRig.add(dynoTire);

  // Thermal Heat-Spreading Visual Rings + Glowing Cooling Air Ribbons!
  // Orange-red hotspot at bottom contact patch -> spreads evenly around ring -> cools to calm sky-cyan!
  const hotspotMat = new THREE.MeshBasicMaterial({ color: 0xff5a1f, transparent: true, opacity: 0.85, depthWrite: false });
  const hotspot = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), hotspotMat);
  hotspot.scale.set(1.6, 0.65, 1.15);
  hotspot.position.set(0, 0.28, 0.12);
  hotspot.userData.noOutline = true;
  dynoRig.add(hotspot);

  // 8 Thermal Conducting Arcs around tire perimeter that light up smoothly bottom -> top -> cool cyan!
  const thermalBeads = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
    const mat = new THREE.MeshBasicMaterial({ color: 0xff6b2b, transparent: true, opacity: 0.78, depthWrite: false });
    const bead = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 8), mat);
    bead.position.set(Math.cos(a) * 0.48, 0.68 + Math.sin(a) * 0.48, 0.18);
    bead.userData.noOutline = true;
    dynoRig.add(bead);
    thermalBeads.push({ mesh: bead, mat, distFromBottom: Math.abs(Math.sin((a + Math.PI / 2) * 0.5)) });
  }

  // Cool air-dissipation wisps drifting outward from cooled tire!
  const coolWisps = [];
  for (let i = 0; i < 6; i++) {
    const w = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.018, 6, 14, Math.PI * 1.1), cyanGlowMat);
    w.userData.noOutline = true;
    dynoRig.add(w);
    coolWisps.push(w);
  }

  // Physical Analog Thermometer Gauge ("SUHU AMAN") staying safely in GREEN zone!
  const tempGauge = createAnalogGauge3D('SUHU AMAN', 0.92);
  tempGauge.root.position.set(0.96, 0.92, 0.14);
  tempGauge.root.rotation.y = -0.26;
  thermoGroup.add(tempGauge.root);

  // Foreground cable conduit on bench front (Layer 1 depth!)
  const cableMat = createToonMaterial(0xf59e0b, { outlineThickness: 0.0022 });
  const cable = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.032, 8, 18, Math.PI), cableMat);
  cable.rotation.x = Math.PI / 2;
  cable.position.set(-1.15, 0.94, 0.65);
  thermoGroup.add(cable);

  // =========================================================================
  // SUB-SET 4B: OUTDOOR SUN-TEST UV TERRACE (58.95s - 65.22s)
  // =========================================================================
  const uvGroup = new THREE.Group();
  uvGroup.visible = false;
  group.add(uvGroup);

  // Sunlit Concrete Outdoor Testing Deck + Safety Railing + Hills & Trees!
  const deckMat = createToonMaterial(0xffffff, {
    map: createShowroomTileTexture('#cfc9be', '#9e978b'),
    outlineThickness: 0.0001,
  });
  const deck = new THREE.Mesh(new THREE.BoxGeometry(14, 0.35, 10), deckMat);
  deck.position.set(0, -0.175, 0);
  deck.receiveShadow = true;
  deck.userData.noOutline = true;
  uvGroup.add(deck);

  // Terrace iron railing along back edge
  const railMat = createToonMaterial(0x475569, { outlineThickness: 0.0024 });
  for (let x = -4.2; x <= 4.2; x += 1.4) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.95, 8), railMat);
    p.position.set(x, 0.48, -2.55);
    uvGroup.add(p);
  }
  const topRail = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.07, 0.08), railMat);
  topRail.position.set(0, 0.95, -2.55);
  uvGroup.add(topRail);

  // Distant outdoor hills, trees & bright clouds behind terrace
  [[-4.2, -9.5, 5.2, 2.2], [3.5, -10.2, 5.8, 2.5]].forEach(([x, z, rx, ry]) => {
    const h = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), createToonMaterial(0x6ebd68));
    h.scale.set(rx, ry, 2.5);
    h.position.set(x, -0.6, z);
    h.userData.noOutline = true;
    uvGroup.add(h);
  });
  [-3.2, 3.1].forEach((tx) => {
    const tr = createCompoundTree(0.88, false);
    tr.position.set(tx, -0.3, -4.6);
    uvGroup.add(tr);
  });
  const uvCloud = createCloudCluster(0.85, 0xffffff);
  uvCloud.position.set(-2.3, 4.4, -7.8);
  uvGroup.add(uvCloud);

  // BRIGHT 3D STYLIZED SUN OVERHEAD + DIEGETIC HANGING TAG "SINAR UV"
  const sunGroup = new THREE.Group();
  sunGroup.position.set(0.0, 3.32, -1.25);
  uvGroup.add(sunGroup);
  const sunCore = new THREE.Mesh(new THREE.SphereGeometry(0.42, 18, 16), createFlatMaterial(0xffe14d));
  sunGroup.add(sunCore);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const ray = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.26, 6), createFlatMaterial(0xffb830));
    ray.position.set(Math.cos(a) * 0.56, Math.sin(a) * 0.56, 0);
    ray.rotation.z = a - Math.PI / 2;
    sunGroup.add(ray);
  }

  // Diegetic sign right beside sun beams: "SINAR UV" (cleanly centered inside y = 16%-26%!)
  const uvTagMat = createToonMaterial(0xffffff, {
    map: createDiegeticTagTexture('SINAR UV', '', { bg: '#6d28d9', border: '#c4b5fd', text1: '#ffffff' }),
    outlineThickness: 0.0024,
  });
  const uvTag = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.40, 0.07), uvTagMat);
  uvTag.position.set(-0.52, 2.68, -0.45);
  uvTag.rotation.y = 0.16;
  uvGroup.add(uvTag);

  // TWO CONCRETE TEST STANDS: LEFT = WHITE TIRE (CRACKS!), RIGHT = BLACK TIRE ("3. PELINDUNG UV"!)
  const concreteMat = createToonMaterial(0x9ca3af, { outlineThickness: 0.0028 });

  // Left Concrete Pedestal + White Tire (ages & cracks!)
  const leftPed = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.62, 0.78), concreteMat);
  leftPed.position.set(-0.68, 0.31, 0.10);
  leftPed.castShadow = true;
  leftPed.receiveShadow = true;
  uvGroup.add(leftPed);

  const uvWhiteTire = createCompoundTire({ radius: 0.34, tube: 0.11, tireColor: 0xf2ede0, rimColor: 0xd9a638, spokeCount: 8, vintage: true });
  uvWhiteTire.position.set(-0.68, 1.00, 0.12);
  uvWhiteTire.rotation.y = 0.22;
  uvGroup.add(uvWhiteTire);
  const uvCrackedMat = createToonMaterial(0xffffff, { map: createCrackedWhiteTireTexture(true), outlineThickness: 0.0032 });

  // Crumbling dry white rubber flakes falling off the left UV-damaged tire!
  const flakes = [];
  const flakeMat = createToonMaterial(0xd6c8a2, { outlineThickness: 0.002 });
  for (let i = 0; i < 6; i++) {
    const fl = new THREE.Mesh(new THREE.DodecahedronGeometry(0.042, 0), flakeMat);
    fl.visible = false;
    uvGroup.add(fl);
    flakes.push(fl);
  }

  // Right Concrete Pedestal + Black Tire + Brass Plate "3. PELINDUNG UV" + Hex Shield!
  const rightPed = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.62, 0.80), concreteMat);
  rightPed.position.set(0.68, 0.31, 0.10);
  rightPed.castShadow = true;
  rightPed.receiveShadow = true;
  uvGroup.add(rightPed);

  const plate3 = createBrassMachinePlate('3. PELINDUNG UV', 1.30, 0.36);
  plate3.position.set(0.62, 1.98, -0.05);
  plate3.rotation.y = -0.16;
  uvGroup.add(plate3);

  const uvBlackTire = createCompoundTire({ radius: 0.34, tube: 0.11, tireColor: 0x181c24, rimColor: 0xdbe3ec, spokeCount: 5 });
  uvBlackTire.position.set(0.68, 1.00, 0.12);
  uvBlackTire.rotation.y = -0.22;
  uvGroup.add(uvBlackTire);

  // Translucent 3D Hexagonal UV Shield Dome surrounding the Black Tire!
  const shieldMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    wireframe: true,
    transparent: true,
    opacity: 0.72,
  });
  const shieldDome = new THREE.Mesh(new THREE.IcosahedronGeometry(0.52, 1), shieldMat);
  shieldDome.position.set(0.68, 1.02, 0.12);
  shieldDome.userData.noOutline = true;
  uvGroup.add(shieldDome);

  const shieldGlowMat = new THREE.MeshBasicMaterial({
    color: 0x7dd3fc,
    transparent: true,
    opacity: 0.16,
    depthWrite: false,
  });
  const shieldShell = new THREE.Mesh(new THREE.IcosahedronGeometry(0.51, 1), shieldGlowMat);
  shieldShell.position.copy(shieldDome.position);
  shieldShell.userData.noOutline = true;
  uvGroup.add(shieldShell);

  // Violet UV Beams shooting down from Sun -> hitting Left Tire & BOUNCING off Right Shield!
  const uvRayMat = new THREE.MeshBasicMaterial({ color: 0xa855f7, transparent: true, opacity: 0.78, depthWrite: false });
  const leftBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.11, 2.15, 10), uvRayMat);
  leftBeam.position.set(-0.36, 2.12, -0.45);
  leftBeam.rotation.z = -0.32;
  leftBeam.userData.noOutline = true;
  uvGroup.add(leftBeam);

  const rightInBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 1.65, 10), uvRayMat);
  rightInBeam.position.set(0.32, 2.38, -0.45);
  rightInBeam.rotation.z = 0.28;
  rightInBeam.userData.noOutline = true;
  uvGroup.add(rightInBeam);

  // Deflected UV bounce beam shooting cleanly up-right off the black tire shield + TING! star glint!
  const bounceBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.08, 1.15, 10), createFlatMaterial(0xc084fc));
  bounceBeam.position.set(1.16, 1.68, 0.25);
  bounceBeam.rotation.z = -0.75;
  bounceBeam.userData.noOutline = true;
  uvGroup.add(bounceBeam);

  const tingStar = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), createFlatMaterial(0xfff59d));
  tingStar.position.set(0.70, 1.52, 0.28);
  tingStar.userData.noOutline = true;
  uvGroup.add(tingStar);

  // =========================================================================
  // DETERMINISTIC UPDATE (t in [51.60, 65.22])
  // =========================================================================
  const hotCol = new THREE.Color(0xff521b);
  const coolCol = new THREE.Color(0x38bdf8);

  function update(t, camera, lightsController, whipBlurNode) {
    const isUV = t >= 58.95;
    thermoGroup.visible = !isUV;
    uvGroup.visible = isUV;

    const midWhip = t >= 58.78 && t <= 59.16 ? Math.sin(clamp01((t - 58.78) / 0.38) * Math.PI) : 0;
    if (whipBlurNode && midWhip > 0) {
      whipBlurNode.setAttribute('stdDeviation', `${(midWhip * 24).toFixed(1)} 0`);
    }

    if (!isUV) {
      // -----------------------------------------------------------------
      // SHOT 4A (51.60s - 58.95s): THERMAL DYNAMOMETER & HEAT DISPERSION!
      // -----------------------------------------------------------------
      lightsController.setMood('labDark');
      const tt = t - 51.60; // 0 .. 7.35s

      // High-speed black tire + twin rollers
      dynoTire.rotation.z = -tt * 16.0;
      rollers.forEach((r) => { r.rotation.y = tt * 24.0; });

      // Animated oscilloscope green bar pulse
      waveLine.scale.y = 1.0 + Math.sin(tt * 14) * 0.45;

      // Thermal dispersion cycle: hotspot heats briefly, then spreads evenly & cools into cyan!
      const spreadCycle = smoothstep(0.6, 4.2, tt);
      hotspotMat.opacity = lerp(0.90, 0.42, spreadCycle) + Math.sin(tt * 10) * 0.08;
      hotspotMat.color.copy(hotCol).lerp(coolCol, spreadCycle * 0.65);

      thermalBeads.forEach((tb, idx) => {
        const wave = clamp01((tt * 0.72) - tb.distFromBottom * 0.85);
        tb.mat.color.copy(hotCol).lerp(coolCol, clamp01(wave * 1.1));
        tb.mat.opacity = 0.25 + 0.65 * Math.sin(clamp01(wave) * Math.PI * 0.75 + 0.25);
        tb.mesh.scale.setScalar(0.8 + Math.sin(tt * 7 + idx) * 0.18);
      });

      // Cooling cyan air swirls dissipating gently upward/outward
      coolWisps.forEach((w, idx) => {
        const ph = (tt * 1.15 + idx / 6) % 1.0;
        const ang = (idx / 6) * Math.PI * 2 + tt * 0.5;
        const rad = 0.55 + ph * 0.45;
        w.position.set(Math.cos(ang) * rad, 0.68 + Math.sin(ang) * rad, 0.22);
        w.rotation.z = ang;
        w.scale.setScalar(Math.sin(ph * Math.PI) * 1.15);
      });

      // Analog thermometer needle stays calmly inside GREEN SAFE zone (0.18 -> 0.24)!
      tempGauge.setValue(0.20 + Math.sin(tt * 5) * 0.03);

      const p = smoothstep(0.0, 7.0, tt);
      camera.position.set(lerp(2.15, 1.72, p), lerp(2.22, 2.02, p), lerp(5.45, 4.88, p));
      camera.lookAt(0.22, 1.38, 0.0);
    } else {
      // -----------------------------------------------------------------
      // SHOT 4B (58.95s - 65.22s): OUTDOOR UV TERRACE — WHITE CRACKS vs BLACK SHIELD!
      // -----------------------------------------------------------------
      lightsController.setMood('streetBright');
      const ut = t - 58.95; // 0 .. 6.27s

      sunGroup.rotation.z = ut * 0.45;

      // Left White Tire cracks under UV rays from ut >= 1.6s & sheds dry flakes!
      const isDamaged = ut >= 1.65;
      uvWhiteTire.children[0].material = isDamaged ? uvCrackedMat : uvWhiteTire.children[0].material;
      if (isDamaged) {
        uvWhiteTire.rotation.z = Math.sin(ut * 18) * 0.025;
      }
      flakes.forEach((fl, idx) => {
        if (!isDamaged) {
          fl.visible = false;
        } else {
          fl.visible = true;
          const ph = ((ut - 1.65) * 0.95 + idx / 6) % 1.0;
          fl.position.set(-0.68 + (idx - 2.5) * 0.12, lerp(1.02, 0.64, ph * ph), 0.30 + (idx % 2) * 0.08);
          fl.rotation.set(ut * 5 + idx, ut * 3, idx);
        }
      });

      // Right Black Tire hexagonal UV shield pulses & deflects UV beam with TING! glint!
      shieldDome.rotation.y = ut * 0.75;
      shieldDome.rotation.x = ut * 0.35;
      shieldShell.rotation.copy(shieldDome.rotation);
      const pulse = 0.5 + 0.5 * Math.sin(ut * 8.5);
      shieldMat.opacity = 0.58 + pulse * 0.25;
      tingStar.scale.setScalar(0.65 + pulse * 0.75);
      tingStar.rotation.z = ut * 4.5;

      const p = smoothstep(0.0, 5.9, ut);
      camera.position.set(lerp(1.42, 0.86, p), lerp(2.18, 1.98, p), lerp(5.92, 5.45, p));
      camera.lookAt(0.0, 1.32, 0.0);
    }
  }

  return { group, update };
}
