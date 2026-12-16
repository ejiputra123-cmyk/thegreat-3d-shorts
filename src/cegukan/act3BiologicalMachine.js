import * as THREE from 'three';
import {
  createToonMaterial,
  createMetallicMaterial,
  createGlossyLiquidMaterial,
  createFlatMaterial,
  createSoftContactShadow,
  createLightHaloSprite,
} from '../toonMaterials.js';
import {
  createBrushedMetalTexture,
  createWoodTexture,
  createDiegeticSignTexture,
} from './cegukanTextures.js';
import {
  enableShadows,
  createComicShockBurst3D,
} from './cegukanProps.js';

function smoothstep(e0, e1, x) {
  const t = THREE.MathUtils.clamp((x - e0) / Math.max(0.0001, e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
}

/**
 * BABAK 3 (24.40s - 50.85s) — Diorama Cutaway Pernapasan: Saraf Teriritasi, Kejang & "Pintu" Pita Suara Dibanting
 * Full 3D physical biological-machine science exhibit mounted on an exhibition workbench:
 * 1. Lower Chamber: Translucent stomach inflating with food chunks + fizzy soda bubbles -> nudges phrenic nerve cable -> red-orange electric sparks!
 * 2. Middle Chamber: Dome diaphragm muscle violently spasms downward -> sucks 24 cyan air particles rapidly down the glass trachea!
 * 3. Upper Chamber: Twin hinged 3D vocal cord valve doors SLAM shut -> acoustic shockwave rings + 3D "HIK!" callout!
 */
export function createCegukanAct3Scene() {
  const group = new THREE.Group();
  group.name = 'cegukan_act3_bio_machine';

  // =========================================================================
  // 1. SCIENCE EXHIBIT HALL SHELL (§9 Monotonic Stacking & Flush Corners)
  // =========================================================================
  const floorMat = createToonMaterial(0x1e293b, {
    map: createBrushedMetalTexture('#1f2d42', 'rgba(56,189,248,0.10)'),
    roughness: 0.78,
    outline: false,
  });
  const floor = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.12, 7.6), floorMat);
  floor.position.set(0, -0.06, 0.8);
  floor.receiveShadow = true;
  group.add(floor);

  const wallMat = createToonMaterial(0xffffff, {
    map: createBrushedMetalTexture('#162336', 'rgba(56,189,248,0.16)'),
    roughness: 0.80,
    outline: false,
  });
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(7.6, 5.2, 0.16), wallMat);
  backWall.position.set(0.2, 2.60, -2.18);
  backWall.receiveShadow = true;
  group.add(backWall);

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.16, 5.2, 6.0), wallMat);
  leftWall.position.set(-2.68, 2.60, 0.90);
  leftWall.receiveShadow = true;
  group.add(leftWall);

  // Brass architectural pipes running along back wall for rich 3-layer lab exhibit depth
  const brassMat = createMetallicMaterial(0xd4a359, { roughness: 0.28, metalness: 0.86, outlineThickness: 0.0020 });
  const steelMat = createMetallicMaterial(0x64748b, { roughness: 0.34, metalness: 0.82, outlineThickness: 0.0022 });
  const darkIron = createMetallicMaterial(0x334155, { roughness: 0.40, metalness: 0.78, outlineThickness: 0.0022 });

  [-1.35, 1.35].forEach((px) => {
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 4.4, 14), brassMat);
    pipe.position.set(px, 2.20, -1.96);
    group.add(pipe);
    for (let ry = 0.8; ry <= 3.2; ry += 0.8) {
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.06, 14), darkIron);
      collar.position.set(px, ry, -1.96);
      group.add(collar);
    }
  });

  // =========================================================================
  // 2. EXHIBITION WORKBENCH TABLE (Top at y = 0.680, solid feet on y = 0.016)
  // =========================================================================
  const FLOOR_Y = 0.016;
  const TABLE_H = 0.66;
  const TABLE_TOP_Y = FLOOR_Y + TABLE_H; // 0.676
  const PROP_Y = TABLE_TOP_Y + 0.004; // 0.680

  const woodMat = createToonMaterial(0xffffff, {
    map: createWoodTexture('#6b3f1d', '#3e210b', 4),
    roughness: 0.78,
    outlineThickness: 0.0024,
  });

  const benchGroup = new THREE.Group();
  benchGroup.position.set(0, FLOOR_Y, -0.25);
  group.add(benchGroup);

  const benchTop = new THREE.Mesh(new THREE.BoxGeometry(2.30, 0.07, 1.08), woodMat);
  benchTop.position.y = TABLE_H - 0.035;
  benchGroup.add(benchTop);

  const benchBody = new THREE.Mesh(new THREE.BoxGeometry(2.12, TABLE_H - 0.07, 0.92), darkIron);
  benchBody.position.y = (TABLE_H - 0.07) * 0.5;
  benchGroup.add(benchBody);
  enableShadows(benchGroup, true, true);

  const benchShadow = createSoftContactShadow(1.38, 0.72, 0.48);
  benchShadow.position.set(0, 0.014, -0.25);
  group.add(benchShadow);

  // Side pressure gauges on workbench left & right (compound exhibition clutter)
  [-0.86, 0.86].forEach((gx) => {
    const gUnit = new THREE.Group();
    const gBase = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.04, 16), brassMat);
    gBase.position.y = 0.02;
    const gStem = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.16, 10), steelMat);
    gStem.position.y = 0.11;
    const gDial = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.045, 20), brassMat);
    gDial.rotation.x = Math.PI / 2;
    gDial.position.y = 0.24;
    const gFace = new THREE.Mesh(new THREE.CircleGeometry(0.078, 18), createFlatMaterial(0xfef3c7));
    gFace.position.set(0, 0.24, 0.036);
    gFace.userData.noOutline = true;
    gUnit.add(gBase, gStem, gDial, gFace);
    enableShadows(gUnit, true, true);
    gUnit.position.set(gx, PROP_Y, -0.02);
    group.add(gUnit);
  });

  // =========================================================================
  // 3. HERO BIOLOGICAL MACHINE RIG (3-TIER CUTAWAY EXHIBIT, 25+ SUB-PARTS!)
  // =========================================================================
  const rig = new THREE.Group();
  rig.position.set(0.0, PROP_Y, -0.28);
  group.add(rig);

  // Heavy circular brass base plate & twin vertical steel frame pillars
  const rigBase = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.62, 0.07, 28), darkIron);
  rigBase.position.y = 0.035;
  rig.add(rigBase);

  const rigRim = new THREE.Mesh(new THREE.TorusGeometry(0.57, 0.022, 8, 32), brassMat);
  rigRim.rotation.x = Math.PI / 2;
  rigRim.position.y = 0.07;
  rig.add(rigRim);

  [-0.50, 0.50].forEach((px) => {
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 1.88, 14), brassMat);
    pillar.position.set(px, 0.98, -0.06);
    rig.add(pillar);
    [0.52, 1.24, 1.88].forEach((ry) => {
      const clamp = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.06, 12), darkIron);
      clamp.position.set(px, ry, -0.06);
      rig.add(clamp);
    });
  });

  // Top brass header crossbar + dynamic diegetic phase plaque (sits cleanly in y = 14%-26%!)
  const topBar = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.065, 0.10), darkIron);
  topBar.position.set(0, 1.92, -0.06);
  rig.add(topBar);

  const signBacking = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.28, 0.05), brassMat);
  signBacking.position.set(0, 2.08, -0.04);
  rig.add(signBacking);

  const signTex1 = createDiegeticSignTexture('SARAF TERIRITASI!', '', {
    bgTop: '#450a0a', bgBot: '#7f1d1d', border: '#f59e0b', text1: '#fef08a', height: 220,
  });
  const signTex2 = createDiegeticSignTexture('DIAFRAGMA KEJANG!', '', {
    bgTop: '#431407', bgBot: '#9a3412', border: '#fbbf24', text1: '#ffffff', height: 220,
  });
  const signTex3 = createDiegeticSignTexture('PITA SUARA MENUTUP!', '', {
    bgTop: '#1e1b4b', bgBot: '#312e81', border: '#38bdf8', text1: '#fde047', height: 220,
  });

  const signFaceMat = createFlatMaterial(0xffffff, {
    map: signTex1,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const signFace = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 0.22), signFaceMat);
  signFace.position.set(0, 2.08, 0.004); // +0.019 outward from backing front (-0.015)
  signFace.userData.noOutline = true;
  signFace.userData.noShadow = true;
  rig.add(signFace);

  // Transparent glass housing tube framing chest & throat (open front arc so internals stay razor-sharp!)
  const glassTubeMat = createGlossyLiquidMaterial(0xbae6fd, {
    transparent: true,
    opacity: 0.24,
    roughness: 0.08,
    outlineThickness: 0.0020,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const mainCylinder = new THREE.Mesh(
    new THREE.CylinderGeometry(0.38, 0.38, 1.72, 28, 1, true, Math.PI * 0.24, Math.PI * 1.52),
    glassTubeMat
  );
  mainCylinder.rotation.y = Math.PI * 0.5;
  mainCylinder.position.set(0, 0.98, -0.02);
  mainCylinder.renderOrder = 4;
  rig.add(mainCylinder);

  // Brass flange rings at chamber tiers
  [0.14, 0.62, 1.24, 1.82].forEach((fy) => {
    const flange = new THREE.Mesh(new THREE.TorusGeometry(0.385, 0.022, 8, 32), brassMat);
    flange.rotation.x = Math.PI / 2;
    flange.position.set(0, fy, -0.02);
    rig.add(flange);
  });

  // -------------------------------------------------------------------------
  // TIER 1 (Lower): BLOATING STOMACH + FOOD & FIZZY SODA BUBBLES + PHRENIC NERVE
  // -------------------------------------------------------------------------
  const stomachGroup = new THREE.Group();
  stomachGroup.position.set(-0.06, 0.36, 0.02);
  rig.add(stomachGroup);

  const stomachMat = createGlossyLiquidMaterial(0xfb923c, {
    transparent: true,
    opacity: 0.64,
    roughness: 0.22,
    outlineThickness: 0.0026,
  });
  const stomachMain = new THREE.Mesh(new THREE.SphereGeometry(0.21, 22, 18), stomachMat);
  stomachMain.scale.set(1.22, 0.86, 0.88);
  stomachGroup.add(stomachMain);

  // Internal food chunks & fizzy bubbles inside stomach
  const foodMat = createToonMaterial(0xb45309, { roughness: 0.85, outlineThickness: 0.0014 });
  const sodaBubMat = createFlatMaterial(0xfef08a, { transparent: true, opacity: 0.88 });
  const stomachBubbles = [];
  for (let i = 0; i < 6; i++) {
    const chunk = new THREE.Mesh(new THREE.DodecahedronGeometry(0.036, 0), foodMat);
    chunk.position.set(-0.10 + (i % 3) * 0.09, -0.05 + Math.floor(i / 3) * 0.05, (i % 2 - 0.5) * 0.06);
    stomachGroup.add(chunk);
  }
  for (let i = 0; i < 10; i++) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.018 + (i % 3) * 0.005, 8, 6), sodaBubMat);
    b.userData.noOutline = true;
    b.userData.noShadow = true;
    stomachGroup.add(b);
    stomachBubbles.push({ mesh: b, ph: i * 0.41, x: -0.14 + (i % 5) * 0.07, z: ((i % 3) - 1) * 0.05 });
  }

  // Phrenic Nerve Cable running vertically along right side of diaphragm & stomach!
  const nerveMat = createToonMaterial(0xfacc15, {
    roughness: 0.38,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.35,
    outlineThickness: 0.0022,
  });
  const nerveCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.28, 1.75, 0.04),
    new THREE.Vector3(0.32, 1.25, 0.08),
    new THREE.Vector3(0.26, 0.78, 0.08),
    new THREE.Vector3(0.18, 0.44, 0.06),
  ]);
  const nerveCable = new THREE.Mesh(new THREE.TubeGeometry(nerveCurve, 28, 0.022, 10, false), nerveMat);
  rig.add(nerveCable);

  // Nerve Irritation Sparks (glowing red-orange electric bolts + halo!)
  const sparkGroup = new THREE.Group();
  sparkGroup.position.set(0.24, 0.62, 0.14);
  sparkGroup.visible = false;
  rig.add(sparkGroup);
  const sparkMat = createFlatMaterial(0xff5722);
  const sparkBolts = [];
  for (let i = 0; i < 6; i++) {
    const bolt = new THREE.Mesh(new THREE.OctahedronGeometry(0.045, 0), sparkMat);
    bolt.scale.set(0.38, 1.85, 0.38);
    bolt.userData.noOutline = true;
    bolt.userData.noShadow = true;
    sparkGroup.add(bolt);
    sparkBolts.push({ mesh: bolt, ang: (i / 6) * Math.PI * 2 });
  }
  const sparkHalo = createLightHaloSprite(0xff6b2b, 0.95, 0.85);
  sparkGroup.add(sparkHalo);

  // -------------------------------------------------------------------------
  // TIER 2 (Middle): SPASMING DIAPHRAGM DOME + LUNGS + RUSHING AIR STREAM
  // -------------------------------------------------------------------------
  const diaGroup = new THREE.Group();
  diaGroup.position.set(0, 0.74, 0.02);
  rig.add(diaGroup);

  const diaMat = createToonMaterial(0xe11d48, {
    roughness: 0.52,
    emissive: 0x9f1239,
    emissiveIntensity: 0.25,
    outlineThickness: 0.0032,
  });
  const diaDome = new THREE.Mesh(
    new THREE.SphereGeometry(0.31, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.48),
    diaMat
  );
  diaDome.scale.set(1.02, 0.68, 0.92);
  diaGroup.add(diaDome);

  const diaRim = new THREE.Mesh(new THREE.TorusGeometry(0.305, 0.026, 10, 28), diaMat);
  diaRim.rotation.x = Math.PI / 2;
  diaRim.scale.set(1.02, 0.92, 1.0);
  diaRim.position.y = 0.015;
  diaGroup.add(diaRim);

  // Sculpted flanking lung lobes above diaphragm (semi-parted so central airway & air particles stay clear!)
  const lungMat = createToonMaterial(0xf472b6, { roughness: 0.64, outlineThickness: 0.0022 });
  const lungsWrap = new THREE.Group();
  lungsWrap.position.set(0, 1.02, -0.04);
  rig.add(lungsWrap);
  [-0.20, 0.20].forEach((lx) => {
    const lobe = new THREE.Mesh(new THREE.SphereGeometry(0.135, 16, 14), lungMat);
    lobe.scale.set(0.84, 1.38, 0.78);
    lobe.position.set(lx, 0, 0);
    lungsWrap.add(lobe);
  });

  // Central glass trachea windpipe leading down from top valve to lungs
  const windpipe = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.125, 0.78, 20, 1, true), glassTubeMat);
  windpipe.position.set(0, 1.40, 0.02);
  windpipe.renderOrder = 5;
  rig.add(windpipe);

  // 24 High-speed cyan air-rush particles sucked downward into the throat!
  const airMat = createFlatMaterial(0x38bdf8, { transparent: true, opacity: 0.90 });
  const airParticles = [];
  for (let i = 0; i < 24; i++) {
    const p = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.085, 8), airMat);
    p.rotation.x = Math.PI; // points downward!
    p.userData.noOutline = true;
    p.userData.noShadow = true;
    p.visible = false;
    rig.add(p);
    airParticles.push({
      mesh: p,
      phase: i / 24,
      rx: ((i % 5) - 2) * 0.032,
      rz: ((i % 3) - 1) * 0.028 + 0.03,
    });
  }

  // -------------------------------------------------------------------------
  // TIER 3 (Upper): TWIN HINGED VOCAL CORD VALVE DOORS ("PINTU PITA SUARA")
  // -------------------------------------------------------------------------
  const larynxGroup = new THREE.Group();
  larynxGroup.position.set(0, 1.54, 0.04);
  rig.add(larynxGroup);

  // Heavy brass larynx valve frame ring
  const valveFrame = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.032, 10, 28), brassMat);
  valveFrame.rotation.x = Math.PI * 0.35; // Tilted slightly forward so viewer sees the doors slamming cleanly!
  larynxGroup.add(valveFrame);

  // Twin mechanical vocal-cord doors on left & right hinges!
  const doorMat = createToonMaterial(0xfb7185, { roughness: 0.48, outlineThickness: 0.0028 });
  const doorTrimMat = createMetallicMaterial(0xfbbf24, { roughness: 0.28, metalness: 0.85, outlineThickness: 0.0018 });

  const leftDoorPivot = new THREE.Group();
  leftDoorPivot.position.set(-0.22, 0, 0.02);
  larynxGroup.add(leftDoorPivot);
  const leftDoorLeaf = new THREE.Mesh(new THREE.BoxGeometry(0.215, 0.14, 0.042), doorMat);
  leftDoorLeaf.position.set(0.108, 0, 0);
  const leftHinge = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.17, 10), doorTrimMat);
  const leftStrip = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.142, 0.048), doorTrimMat);
  leftStrip.position.set(0.208, 0, 0);
  leftDoorPivot.add(leftDoorLeaf, leftHinge, leftStrip);

  const rightDoorPivot = new THREE.Group();
  rightDoorPivot.position.set(0.22, 0, 0.02);
  larynxGroup.add(rightDoorPivot);
  const rightDoorLeaf = new THREE.Mesh(new THREE.BoxGeometry(0.215, 0.14, 0.042), doorMat);
  rightDoorLeaf.position.set(-0.108, 0, 0);
  const rightHinge = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.17, 10), doorTrimMat);
  const rightStrip = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.142, 0.048), doorTrimMat);
  rightStrip.position.set(-0.208, 0, 0);
  rightDoorPivot.add(rightDoorLeaf, rightHinge, rightStrip);

  // Expanding 3D Sound Wave Rings radiating out from the slammed vocal cord doors!
  const waveRings = [];
  for (let i = 0; i < 3; i++) {
    const rMat = createFlatMaterial(0xfef08a, { transparent: true, opacity: 0.85, depthWrite: false });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.20, 0.018, 8, 28), rMat);
    ring.position.set(0, 1.56, 0.16);
    ring.visible = false;
    ring.userData.noOutline = true;
    ring.userData.noShadow = true;
    rig.add(ring);
    waveRings.push(ring);
  }

  // 3D Comic "HIK!" Callout Burst cleanly positioned beside upper vocal cords (never blocks top header sign!)
  const hikCallout = createComicShockBurst3D('HIK!', '#FFE055', '#DC2626');
  hikCallout.group.position.set(0.32, 2.24, 0.30);
  hikCallout.group.visible = false;
  group.add(hikCallout.group);

  enableShadows(rig, true, true);

  // Practical orange-red irritation glow light inside machine
  const machineLight = new THREE.PointLight(0x38bdf8, 8.0, 6.0, 2);
  machineLight.position.set(0.15, 1.65, 0.45);
  group.add(machineLight);

  // =========================================================================
  // 4. DETERMINISTIC PER-FRAME UPDATE (24.40s -> 50.85s)
  // =========================================================================
  function update(t, camera, lights, whipBlurNode) {
    lights.setMood('innerEarLab');
    lights.keyLight.intensity = 1.56;
    lights.hemiLight.intensity = 0.24;

    const localT = Math.max(0, t - 24.40);

    // Phase 1 (24.4 -> 34.6s): Stomach inflates with food & fizzing soda -> nudges phrenic nerve -> sparks!
    const bloat = smoothstep(24.8, 30.6, t);
    const stomachScale = 0.88 + bloat * 0.44 + Math.sin(t * 5.2) * 0.025 * bloat;
    stomachGroup.scale.set(stomachScale, stomachScale * 0.96, stomachScale);
    stomachGroup.position.y = 0.36 + bloat * 0.12;
    stomachGroup.position.x = -0.06 + bloat * 0.09; // pushes right toward the phrenic nerve!

    // Fizzing soda bubbles inside stomach
    stomachBubbles.forEach((b) => {
      const cyc = (t * (1.1 + bloat * 1.4) + b.ph) % 1.0;
      b.mesh.position.set(b.x, -0.10 + cyc * 0.22, b.z);
      b.mesh.scale.setScalar(0.5 + bloat * 0.8);
    });

    // Nerve irritation electric sparks (t = 30.6 -> 38.6s)
    const irritated = t >= 30.6 && t <= 38.8;
    sparkGroup.visible = irritated;
    if (irritated) {
      const pulse = 0.65 + 0.35 * Math.sin(t * 28.0);
      nerveMat.emissive.setHex(0xff3d00);
      nerveMat.emissiveIntensity = 1.25 * pulse;
      sparkBolts.forEach((sb, idx) => {
        const a = sb.ang + t * 5.0;
        const dist = 0.09 + ((t * 3.5 + idx * 0.2) % 0.14);
        sb.mesh.position.set(Math.cos(a) * dist, Math.sin(a) * dist, 0.02);
        sb.mesh.rotation.z = a + Math.PI * 0.5;
      });
      sparkHalo.scale.setScalar(0.85 + pulse * 0.45);
      machineLight.color.setHex(0xff5722);
      machineLight.intensity = 12.0 * pulse;
    } else {
      nerveMat.emissive.setHex(0xf59e0b);
      nerveMat.emissiveIntensity = 0.35;
      machineLight.color.setHex(0x38bdf8);
      machineLight.intensity = 8.5;
    }

    // Phase 2 (34.6 -> 41.0s): Sudden violent diaphragm spasm downward & air sucked in super fast!
    // Spasm occurs cleanly at t = 35.0s, repeats gently at t = 38.6s & 42.5s & 49.4s
    const spasm1 = t >= 34.8 && t <= 38.4 ? Math.sin(smoothstep(34.8, 35.4, t) * Math.PI * 0.5) * (1.0 - smoothstep(37.6, 38.4, t)) : 0;
    const spasm2 = t >= 38.5 && t <= 42.5 ? smoothstep(38.5, 39.0, t) * (1.0 - smoothstep(41.8, 42.5, t)) : 0;
    const spasm3 = t >= 46.2 && t <= 49.9 ? smoothstep(46.2, 47.0, t) * (1.0 - smoothstep(49.5, 49.9, t)) : 0;
    const activeSpasm = Math.max(spasm1, spasm2, spasm3);
    const tremor = activeSpasm > 0.1 ? Math.sin(t * 42.0) * 0.018 * activeSpasm : 0;

    diaGroup.position.y = 0.74 - activeSpasm * 0.18 + tremor;
    diaDome.scale.set(1.02 + activeSpasm * 0.08, 0.68 - activeSpasm * 0.42, 0.92 + activeSpasm * 0.06);
    diaMat.emissiveIntensity = 0.25 + activeSpasm * 0.95;
    lungsWrap.scale.set(1.0 + activeSpasm * 0.14, 1.0 + activeSpasm * 0.10, 1.0 + activeSpasm * 0.14);

    // Rushing cyan air particles sucked down windpipe (t = 35.2 -> 49.6s)
    const doorClosed =
      (t >= 41.6 && t <= 45.9) ? smoothstep(41.6, 41.82, t) :
      (t >= 48.2 && t <= 50.6) ? smoothstep(48.2, 48.38, t) : 0;

    const airFlowActive = t >= 35.2 && t <= 49.9;
    airParticles.forEach((ap) => {
      ap.mesh.visible = airFlowActive;
      if (!airFlowActive) return;
      const cyc = (t * 2.4 + ap.phase) % 1.0;
      // When doors slam shut, air stops & collides right above the closed valve doors (y = 1.62)!
      const minY = doorClosed > 0.6 ? 1.62 : 0.86;
      const py = THREE.MathUtils.lerp(1.94, minY, cyc);
      ap.mesh.position.set(ap.rx, py, ap.rz);
      const sc = cyc < 0.15 ? cyc / 0.15 : 1.0 - Math.max(0, (cyc - 0.85) / 0.15);
      ap.mesh.scale.setScalar(Math.max(0.01, sc));
    });

    // Phase 3 (40.8 -> 50.6s): Vocal cord valve doors SLAM SHUT like a slammed door!
    // Open angle = ±1.15 rad (swung wide up/out), Closed = 0 rad (slammed flush together!)
    const openAngle = (1.0 - doorClosed) * 1.08;
    const slamShake =
      (t >= 41.80 && t <= 42.35) || (t >= 48.35 && t <= 49.95)
        ? Math.sin(t * 58.0) * 0.045
        : 0;
    leftDoorPivot.rotation.y = openAngle + slamShake;
    rightDoorPivot.rotation.y = -openAngle - slamShake;

    // Acoustic vibration wave rings radiating from slammed doors (41.8 -> 45.8s AND 48.35 -> 50.6s!)
    const waveBurstA = t >= 41.82 && t <= 45.8;
    const waveBurstB = t >= 48.35 && t <= 50.65;
    const showWaves = waveBurstA || waveBurstB;
    waveRings.forEach((ring, i) => {
      ring.visible = showWaves;
      if (!showWaves) return;
      const cyc = (t * 2.1 + i * 0.33) % 1.0;
      ring.scale.setScalar(0.55 + cyc * 1.95);
      ring.material.opacity = (1.0 - cyc) * 0.85;
    });

    // 3D "HIK!" Starburst Callout popping right at slam & "bunyi HIK yang khas!" (44.0-45.8s & 49.1-50.65s)
    const showHik = (t >= 44.1 && t <= 45.85) || (t >= 49.15 && t <= 50.68);
    hikCallout.group.visible = showHik;
    if (showHik) {
      const startRef = t < 47.0 ? 44.1 : 49.15;
      const age = t - startRef;
      const pop = age < 0.14 ? smoothstep(0, 0.14, age) * 1.15 : 1.0 + Math.sin(age * 12) * 0.05;
      hikCallout.group.scale.setScalar(Math.max(0.001, pop * 0.68));
      hikCallout.group.lookAt(camera.position);
      hikCallout.ring1.scale.setScalar(0.85 + Math.min(1.0, age * 2.0) * 0.6);
      hikCallout.ring2.scale.setScalar(1.0 + Math.min(1.0, age * 2.0) * 0.75);
    }

    // Dynamic top diegetic plaque switches cleanly per narrative phase
    if (t < 34.4) {
      if (signFaceMat.map !== signTex1) { signFaceMat.map = signTex1; signFaceMat.needsUpdate = true; }
    } else if (t < 40.6) {
      if (signFaceMat.map !== signTex2) { signFaceMat.map = signTex2; signFaceMat.needsUpdate = true; }
    } else {
      if (signFaceMat.map !== signTex3) { signFaceMat.map = signTex3; signFaceMat.needsUpdate = true; }
    }

    // Smooth 3/4 macro tracking camera:
    // Lower stomach & nerve (24.4-34.5) -> middle diaphragm spasm (34.5-40.5) -> upper vocal cords slam (40.5-50.6)
    const trackMid = smoothstep(33.5, 36.2, t);
    const trackTop = smoothstep(40.0, 42.6, t);

    let camX = THREE.MathUtils.lerp(1.18, 0.96, trackMid) - trackTop * 0.14;
    let camY = THREE.MathUtils.lerp(1.62, 1.94, trackMid) + trackTop * 0.36;
    let camZ = THREE.MathUtils.lerp(3.82, 3.45, trackMid) - trackTop * 0.14;

    let lookX = THREE.MathUtils.lerp(0.04, 0.0, trackMid);
    let lookY = THREE.MathUtils.lerp(1.42, 1.66, trackMid) + trackTop * 0.30;
    let lookZ = -0.24;

    // Subtle slam recoil right at door slam!
    if ((t >= 41.78 && t <= 42.15) || (t >= 49.35 && t <= 49.75)) {
      camY += Math.sin(t * 50) * 0.03;
    }

    if (localT < 0.25) {
      const wpIn = 1.0 - smoothstep(0.0, 0.25, localT);
      camX -= wpIn * 4.2;
      lookX -= wpIn * 5.6;
      if (whipBlurNode) whipBlurNode.setAttribute('stdDeviation', `${(wpIn * 30).toFixed(1)} 0`);
    } else if (t > 50.62) {
      const wpOut = smoothstep(50.62, 50.85, t);
      camX += wpOut * 4.8;
      lookX += wpOut * 6.4;
      if (whipBlurNode) whipBlurNode.setAttribute('stdDeviation', `${(wpOut * 34).toFixed(1)} 0`);
    }

    camera.position.set(camX, camY, camZ);
    camera.lookAt(lookX, lookY, lookZ);
  }

  return { group, update };
}
