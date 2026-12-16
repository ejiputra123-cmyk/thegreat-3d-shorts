import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { createToonMaterial, createFlatMaterial, addCrispEdges } from '../toonMaterials.js';
import {
  createLabelSignTexture,
  createIconBadgeTexture,
  createHazardStripeTexture,
} from '../decals.js';
import { createCharacterRig } from '../characterRig.js';

/**
 * BABAK 4 (58.00s - 79.95s): Skenario Terburuk — Kabel Putus & Rem Darurat Mekanis
 * - Shot 4A (58.00s - 64.50s): Flashing red DARURAT! alarm -> 6 steel cables SNAP one by one with 3D sparks ->
 *   Protagonist switches instantly to PANICKED expression!
 * - Shot 4B (64.50s - 75.75s): Macro mechanical close-up on side rail & overspeed GOVERNOR wheel + TANPA LISTRIK badge ->
 *   Governor flyweights lock CLANK! -> Steel REM MEKANIS wedge clamps grip rail with sparks -> Cabin halts & Protagonist turns RELIEVED!
 * - Shot 4C (75.75s - 79.95s): Pedestal down into dramatic shaft pit revealing 2 giant yellow-black hazard hydraulic PEREDAM KEJUT buffers!
 */
export function createAct4Scene() {
  const group = new THREE.Group();
  group.name = 'Act4_EmergencyBrakeAndPit';
  group.visible = false;

  const smoothstep = (e0, e1, x) => {
    const t = THREE.MathUtils.clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  };

  const shaftBackMat = createToonMaterial(0x1b212e, { outline: false });
  const shaftSideMat = createToonMaterial(0x262f42, { outline: false });
  const beamMat = createToonMaterial(0x394459, { outlineThickness: 0.0024 });
  const railMat = createToonMaterial(0x8898b0, { outlineThickness: 0.0028 });
  const cabinOuterMat = createToonMaterial(0x4b586d, { outlineThickness: 0.0030 });
  const cabinInnerMat = createToonMaterial(0xbfc9d6, { outlineThickness: 0.0018 });
  const steelCableMat = createToonMaterial(0xd0d9e6, { outlineThickness: 0.0030 });
  const hitchMat = createToonMaterial(0xe5a935, { outlineThickness: 0.0028 });
  const brakeOrangeMat = createToonMaterial(0xf56a2c, { outlineThickness: 0.0032 });
  const govGoldMat = createToonMaterial(0xffca28, { outlineThickness: 0.0030 });
  const darkMetalMat = createToonMaterial(0x28303d, { outlineThickness: 0.0026 });

  // =========================================================================
  // 1. DARK DRAMATIC VERTICAL SHAFT & CONCRETE PIT FLOOR (y = -8.5 to +12)
  // =========================================================================
  const shaftBack = new THREE.Mesh(new THREE.BoxGeometry(6.8, 22, 0.3), shaftBackMat);
  shaftBack.position.set(0, 1.5, -2.1);
  group.add(shaftBack);

  const shaftLeft = new THREE.Mesh(new THREE.BoxGeometry(0.3, 22, 2.8), shaftSideMat);
  shaftLeft.position.set(-2.9, 1.5, -0.8);
  group.add(shaftLeft);

  const shaftRight = new THREE.Mesh(new THREE.BoxGeometry(0.3, 22, 2.8), shaftSideMat);
  shaftRight.position.set(2.9, 1.5, -0.8);
  group.add(shaftRight);

  // Horizontal steel beams along shaft
  for (let fy = -6.0; fy <= 10.5; fy += 2.6) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.14, 0.22), beamMat);
    beam.position.set(0, fy, -1.88);
    group.add(beam);
  }

  // Heavy T-profile vertical steel guide rails (Left x = -1.24, Right x = +1.24)
  [-1.24, 1.24].forEach((rx) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 21.0, 0.18), railMat);
    rail.position.set(rx, 1.8, -0.82);
    addCrispEdges(rail, 35, 0x10141c, 0.7);
    group.add(rail);
  });

  // =========================================================================
  // 2. EMERGENCY CABIN + SNAPPING 6 STEEL CABLES + MECHANICAL BRAKE ASSEMBLY
  // =========================================================================
  const cabinGroup = new THREE.Group();
  cabinGroup.position.set(0, 1.8, 0);
  group.add(cabinGroup);

  const cFloor = new THREE.Mesh(new RoundedBoxGeometry(2.14, 0.18, 1.76, 2, 0.02), darkMetalMat);
  cFloor.position.set(0, -0.09, -0.82);
  cabinGroup.add(cFloor);

  const cRoof = new THREE.Mesh(new RoundedBoxGeometry(2.18, 0.18, 1.80, 2, 0.02), cabinOuterMat);
  cRoof.position.set(0, 2.48, -0.82);
  cabinGroup.add(cRoof);

  const cBack = new THREE.Mesh(new RoundedBoxGeometry(2.12, 2.48, 0.12, 2, 0.015), cabinInnerMat);
  cBack.position.set(0, 1.20, -1.66);
  cabinGroup.add(cBack);

  const cLeft = new THREE.Mesh(new RoundedBoxGeometry(0.12, 2.48, 1.76, 2, 0.015), cabinInnerMat);
  cLeft.position.set(-1.02, 1.20, -0.82);
  cabinGroup.add(cLeft);

  const cRight = new THREE.Mesh(new RoundedBoxGeometry(0.12, 2.48, 1.76, 2, 0.015), cabinInnerMat);
  cRight.position.set(1.02, 1.20, -0.82);
  cabinGroup.add(cRight);

  const hitch = new THREE.Mesh(new RoundedBoxGeometry(1.36, 0.22, 0.42, 3, 0.03), hitchMat);
  hitch.position.set(0, 2.66, -0.82);
  cabinGroup.add(hitch);

  // Red rotating/flashing emergency siren dome on top of cabin roof!
  const sirenBase = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.20, 0.09, 16), darkMetalMat);
  sirenBase.position.set(-0.78, 2.62, -0.22);
  cabinGroup.add(sirenBase);

  const sirenMat = createToonMaterial(0xff2e2e, {
    outlineThickness: 0.0026,
    emissive: 0xff1111,
    emissiveIntensity: 0.9,
  });
  const sirenDome = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.65), sirenMat);
  sirenDome.position.set(-0.78, 2.66, -0.22);
  cabinGroup.add(sirenDome);

  // Protagonist inside cabin (switches neutral -> panicked -> relieved!)
  const protagonist = createCharacterRig({ archetype: 'protagonist' });
  protagonist.root.position.set(0, 0, -0.82);
  protagonist.setExpression('panicked');
  cabinGroup.add(protagonist.root);

  // 6 Steel Cables that SNAP sequentially (each has lower stub on hitch + upper recoiling section + spark burst!)
  const cableXs = [-0.50, -0.30, -0.10, 0.10, 0.30, 0.50];
  const snapTimes = [58.42, 58.78, 59.12, 59.46, 59.80, 60.15];
  const snapCables = [];

  cableXs.forEach((cx, idx) => {
    const lowStub = new THREE.Group();
    lowStub.position.set(cx, 2.76, -0.82);
    const lowRod = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.95, 8), steelCableMat);
    lowRod.position.y = 0.475;
    lowStub.add(lowRod);
    cabinGroup.add(lowStub);

    const upperRod = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 7.2, 8), steelCableMat);
    upperRod.position.set(cx, 2.76 + 0.95 + 3.6, -0.82);
    cabinGroup.add(upperRod);

    // 3D Spark starburst particles at snap joint
    const sparkGroup = new THREE.Group();
    sparkGroup.position.set(cx, 3.70, -0.78);
    cabinGroup.add(sparkGroup);
    const sparkMat = createFlatMaterial(0xffc93c, { transparent: true, opacity: 0, depthWrite: false });
    const rays = [];
    for (let k = 0; k < 7; k++) {
      const a = (k / 7) * Math.PI * 2 + idx * 0.4;
      const r = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.045, 0.045), sparkMat);
      r.rotation.z = a;
      sparkGroup.add(r);
      rays.push({ mesh: r, angle: a });
    }

    snapCables.push({
      cx,
      snapTime: snapTimes[idx],
      lowStub,
      upperRod,
      sparkMat,
      rays,
      whipDir: idx % 2 === 0 ? -1 : 1,
    });
  });

  // =========================================================================
  // 3. MACRO MECHANICAL SAFETY ASSEMBLY ON RIGHT SIDE OF CABIN (x = +1.24)
  //    - Overspeed GOVERNOR flywheel with centrifugal flyweights & outer ratchet ring
  //    - Vertical actuator linkage rod
  //    - Heavy angled steel REM MEKANIS wedge jaws gripping the vertical guide rail!
  // =========================================================================
  const brakeMechGroup = new THREE.Group();
  brakeMechGroup.position.set(1.24, 1.35, -0.58);
  cabinGroup.add(brakeMechGroup);

  // Steel mounting housing bolted to cabin side
  const mechPlate = new THREE.Mesh(new RoundedBoxGeometry(0.76, 1.75, 0.16, 2, 0.02), darkMetalMat);
  mechPlate.position.set(0.08, 0, -0.14);
  brakeMechGroup.add(mechPlate);

  // Overspeed GOVERNOR Wheel Assembly (upper part of mechPlate, y = +0.44)
  const govHousing = new THREE.Group();
  govHousing.position.set(0.18, 0.46, 0.02);
  brakeMechGroup.add(govHousing);

  // Outer notched ratchet ring
  const ratchetRing = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.048, 8, 24), darkMetalMat);
  govHousing.add(ratchetRing);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 0.09), darkMetalMat);
    tooth.position.set(Math.cos(a) * 0.31, Math.sin(a) * 0.31, 0);
    tooth.rotation.z = a;
    govHousing.add(tooth);
  }

  // Spinning golden governor wheel + 2 centrifugal locking flyweights!
  const govRotor = new THREE.Group();
  govHousing.add(govRotor);

  const govDisk = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.08, 20), govGoldMat);
  govDisk.rotation.x = Math.PI / 2;
  govRotor.add(govDisk);

  const govHub = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.14, 14), darkMetalMat);
  govHub.rotation.x = Math.PI / 2;
  govRotor.add(govHub);

  // Two hinged centrifugal flyweight pawls that swing outward and LOCK at overspeed!
  const flyweights = [-1, 1].map((sign) => {
    const pivot = new THREE.Group();
    pivot.position.set(0, sign * 0.12, 0.06);
    const pawl = new THREE.Mesh(new RoundedBoxGeometry(0.17, 0.07, 0.07, 2, 0.015), brakeOrangeMat);
    pawl.position.set(sign * 0.08, 0, 0);
    pivot.add(pawl);
    govRotor.add(pivot);
    return { pivot, sign };
  });

  // CLANK! Lock flash ring around governor
  const clankRingMat = createFlatMaterial(0xffe055, { transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false });
  const clankRing = new THREE.Mesh(new THREE.RingGeometry(0.36, 0.48, 28), clankRingMat);
  clankRing.position.z = 0.12;
  govHousing.add(clankRing);

  // Actuator linkage rod pulling wedge brake jaws upward
  const linkageRod = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.92, 10), govGoldMat);
  linkageRod.position.set(0.18, -0.05, 0.06);
  brakeMechGroup.add(linkageRod);

  // REM MEKANIS Wedge Clamp Housing (straddling rail at local x = 0, y = -0.58)
  const clampBox = new THREE.Mesh(new RoundedBoxGeometry(0.68, 0.44, 0.34, 2, 0.02), cabinOuterMat);
  clampBox.position.set(0.0, -0.58, -0.10);
  brakeMechGroup.add(clampBox);

  // Left & Right heavy angled orange-steel wedge jaws that slam inward onto the steel rail!
  const leftJaw = new THREE.Mesh(new RoundedBoxGeometry(0.18, 0.38, 0.26, 2, 0.02), brakeOrangeMat);
  leftJaw.position.set(-0.22, -0.62, -0.04);
  leftJaw.rotation.z = -0.18;
  brakeMechGroup.add(leftJaw);

  const rightJaw = new THREE.Mesh(new RoundedBoxGeometry(0.18, 0.38, 0.26, 2, 0.02), brakeOrangeMat);
  rightJaw.position.set(0.22, -0.62, -0.04);
  rightJaw.rotation.z = 0.18;
  brakeMechGroup.add(rightJaw);

  // Friction sparks flying downward/outward as jaws clamp rail!
  const frictionSparkMat = createFlatMaterial(0xffb833, { transparent: true, opacity: 0, depthWrite: false });
  const frictionSparks = [];
  for (let i = 0; i < 14; i++) {
    const sp = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.16, 0.045), frictionSparkMat);
    sp.position.set(0, -0.65, 0.08);
    brakeMechGroup.add(sp);
    const seed = (i + 1) * 1.73;
    frictionSparks.push({
      mesh: sp,
      vx: (Math.sin(seed * 9.1) * 0.75),
      vy: 0.35 + (Math.cos(seed * 5.3) * 0.5 + 0.5) * 1.15,
      phase: (i / 14),
    });
  }

  // =========================================================================
  // 4. SHAFT PIT HYDRAULIC BUFFERS ("PEREDAM KEJUT") at y = -8.4 (Shot 4C!)
  // =========================================================================
  const pitFloor = new THREE.Mesh(
    new THREE.BoxGeometry(6.2, 0.45, 2.8),
    createToonMaterial(0x3a4250, { outlineThickness: 0.0024 })
  );
  pitFloor.position.set(0, -8.62, -0.82);
  pitFloor.receiveShadow = true;
  group.add(pitFloor);

  const hazardTex = createHazardStripeTexture();
  hazardTex.repeat.set(2, 1);
  const hazardMat = createToonMaterial(0xffffff, { map: hazardTex, outlineThickness: 0.0030 });
  const springCoilMat = createToonMaterial(0xffca28, { outlineThickness: 0.0028 });
  const pistonChromeMat = createToonMaterial(0xcbd5e1, { outlineThickness: 0.0028 });

  // Build TWO massive yellow-and-black coil-spring hydraulic buffers bolted to pit floor!
  [-0.78, 0.78].forEach((bx) => {
    const buf = new THREE.Group();
    buf.position.set(bx, -8.40, -0.82);
    group.add(buf);

    // Heavy bolted steel base plate
    const base = new THREE.Mesh(new RoundedBoxGeometry(0.95, 0.24, 0.95, 2, 0.03), darkMetalMat);
    base.position.y = 0.12;
    buf.add(base);

    // Lower hydraulic hazard-striped cylinder
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.34, 1.25, 20), hazardMat);
    cyl.position.y = 0.85;
    buf.add(cyl);

    // Inner chrome hydraulic rod
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 1.35, 16), pistonChromeMat);
    rod.position.y = 1.95;
    buf.add(rod);

    // Heavy helical coil rings wrapping around upper rod!
    for (let r = 0; r < 5; r++) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.30, 0.068, 10, 24), springCoilMat);
      ring.rotation.x = Math.PI / 2 + 0.08;
      ring.position.y = 1.58 + r * 0.22;
      buf.add(ring);
    }

    // Top rubber-steel impact cap
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.35, 0.22, 20), darkMetalMat);
    cap.position.y = 2.68;
    buf.add(cap);
  });

  // =========================================================================
  // 5. CRISP 2D INDONESIAN CALLOUT DECALS
  // =========================================================================
  const makeSign = (tex, w, h, x, y, z, parent = group) => {
    const mat = createFlatMaterial(0xffffff, { map: tex, transparent: true, opacity: 0, depthWrite: false });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    mesh.position.set(x, y, z);
    mesh.renderOrder = 12;
    parent.add(mesh);
    return { mesh, mat };
  };

  const daruratSign = makeSign(createIconBadgeTexture('darurat'), 2.08, 0.78, 0.0, 4.35, 0.35, cabinGroup);
  const noElectricSign = makeSign(createIconBadgeTexture('no_electric'), 1.56, 0.60, 1.32, 2.52, 0.25, cabinGroup);
  const govSign = makeSign(
    createLabelSignTexture('GOVERNOR', { bgColor: '#FFE055', subtext: 'PENGATUR KECEPATAN', width: 620, height: 190 }),
    1.34, 0.42, 1.35, 2.48, 0.25, cabinGroup
  );
  const remSign = makeSign(
    createLabelSignTexture('REM MEKANIS', { bgColor: '#FF7043', textColor: '#FFFFFF', subtext: 'MENCENGKRAM REL BAJA', width: 640, height: 190 }),
    1.38, 0.42, 1.35, 0.22, 0.25, cabinGroup
  );
  const bufferSign = makeSign(
    createLabelSignTexture('PEREDAM KEJUT', { bgColor: '#FFE055', subtext: 'PENJAGA TERAKHIR DI DASAR', width: 660, height: 196 }),
    2.25, 0.68, 0.0, -5.18, 0.35, group
  );

  // =========================================================================
  // DETERMINISTIC UPDATE AT TIME t (58.00s - 79.95s)
  // =========================================================================
  function update(t, camera, lights) {
    let whipBlurPx = 0;

    // Reset transient decals
    daruratSign.mat.opacity = 0;
    noElectricSign.mat.opacity = 0;
    govSign.mat.opacity = 0;
    remSign.mat.opacity = 0;
    bufferSign.mat.opacity = 0;
    clankRingMat.opacity = 0;
    frictionSparkMat.opacity = 0;

    // -----------------------------------------------------------------------
    // CABIN FALL -> MECHANICAL BRAKE CLAMP -> HARD STOP TIMELINE
    // -----------------------------------------------------------------------
    // 58.00s - 60.20s: Cables snap sequentially -> tiny tremor
    // 60.20s - 71.85s: Accelerating slide down shaft (from y = 2.0 down to y = -2.2)
    // 71.85s - 72.55s: Brakes clamp HARD -> stops dead at y = -2.35 with sharp dampened jolt!
    let cabinY = 2.0;
    let shakeX = 0;
    let shakeY = 0;
    if (t >= 60.20 && t < 71.85) {
      const fp = (t - 60.20) / (71.85 - 60.20);
      cabinY = 2.0 - (fp * fp) * 4.20;
      shakeX = Math.sin(t * 42.0) * 0.03 * fp;
    } else if (t >= 71.85) {
      const stopDt = t - 71.85;
      // Sharp damped impact bounce on emergency stop!
      const jolt = Math.exp(-stopDt * 7.5) * Math.sin(stopDt * 32.0) * 0.14;
      cabinY = -2.20 - 0.15 * smoothstep(71.85, 72.10, t) + jolt;
      shakeX = Math.exp(-stopDt * 8.0) * Math.sin(stopDt * 45.0) * 0.04;
      shakeY = jolt * 0.35;
    }
    cabinGroup.position.set(shakeX, cabinY + shakeY, 0);

    // Flashing red alarm light before brake lock (58.0s - 72.3s), calm safe green after!
    const alarmFlash = t < 72.25 ? (Math.sin(t * 14.0) * 0.5 + 0.5) : 0;
    if (t < 72.25) {
      sirenMat.color.setHex(0xff2e2e);
      sirenMat.emissive.setHex(0xff1111);
      sirenMat.emissiveIntensity = 0.25 + alarmFlash * 1.1;
    } else {
      sirenMat.color.setHex(0x47e88a);
      sirenMat.emissive.setHex(0x2ecc71);
      sirenMat.emissiveIntensity = 0.65;
    }

    // Snap cables sequentially + 3D sparks!
    snapCables.forEach((sc) => {
      sc.sparkMat.opacity = 0;
      if (t < sc.snapTime) {
        sc.lowStub.rotation.z = 0;
        sc.upperRod.position.y = 2.76 + 0.95 + 3.6;
        sc.upperRod.rotation.z = 0;
      } else {
        const dt = t - sc.snapTime;
        const whip = Math.min(1, dt / 0.25);
        sc.lowStub.rotation.z = sc.whipDir * (0.45 * whip + Math.sin(dt * 18.0) * 0.12 * Math.exp(-dt * 2.0));
        sc.upperRod.position.y = 2.76 + 0.95 + 3.6 + Math.min(2.6, dt * 4.5);
        sc.upperRod.rotation.z = -sc.whipDir * 0.22 * whip;

        if (dt < 0.42) {
          const sp = dt / 0.42;
          sc.sparkMat.opacity = (1.0 - sp) * 0.98;
          sc.rays.forEach((r) => {
            const dist = 0.08 + sp * 0.48;
            r.mesh.position.set(Math.cos(r.angle) * dist, Math.sin(r.angle) * dist, 0);
            r.mesh.scale.set(1.0 - sp * 0.5, 1.0, 1.0);
          });
        }
      }
    });

    // Overspeed Governor spin -> CLANK! lock at t = 70.15s -> Wedge Jaws clamp at 70.40s - 71.85s!
    if (t < 70.15) {
      const speedPhase = Math.max(0, t - 60.20);
      govRotor.rotation.z = -(speedPhase * 3.0 + speedPhase * speedPhase * 1.15);
      const fling = smoothstep(67.80, 70.15, t);
      flyweights.forEach((fw) => {
        fw.pivot.rotation.z = fw.sign * fling * 0.52;
      });
    } else {
      // Locked solid!
      govRotor.rotation.z = -(9.95 * 3.0 + 9.95 * 9.95 * 1.15);
      flyweights.forEach((fw) => {
        fw.pivot.rotation.z = fw.sign * 0.62;
      });
      const clankDt = t - 70.15;
      if (clankDt < 0.55) {
        const cp = clankDt / 0.55;
        clankRingMat.opacity = (1.0 - cp) * 0.98;
        clankRing.scale.setScalar(0.95 + cp * 1.35);
      }
    }

    // Wedge jaws clamping inward onto rail + linkage pull + friction sparks!
    const clampP = smoothstep(70.35, 71.85, t);
    linkageRod.position.y = -0.05 + clampP * 0.26;
    leftJaw.position.set(THREE.MathUtils.lerp(-0.24, -0.145, clampP), THREE.MathUtils.lerp(-0.64, -0.52, clampP), -0.04);
    rightJaw.position.set(THREE.MathUtils.lerp(0.24, 0.145, clampP), THREE.MathUtils.lerp(-0.64, -0.52, clampP), -0.04);

    if (t >= 71.05 && t < 72.55) {
      const env = Math.sin(((t - 71.05) / 1.50) * Math.PI);
      frictionSparkMat.opacity = env * 0.95;
      frictionSparks.forEach((fs) => {
        const cyc = ((t * 4.5 + fs.phase) % 1.0);
        fs.mesh.position.set(fs.vx * cyc * 0.85, -0.55 + fs.vy * cyc * 0.75 - cyc * cyc * 0.55, 0.14);
        fs.mesh.rotation.z = fs.vx * 1.5;
      });
    }

    // Protagonist emotion & pose!
    if (t < 72.30) {
      protagonist.setExpression('panicked');
      const panicAmp = smoothstep(58.50, 59.30, t);
      protagonist.updatePose(t, {
        idleAmp: 0.4,
        floatY: Math.abs(Math.sin(t * 22.0)) * 0.04 * panicAmp,
        bodyTiltZ: Math.sin(t * 28.0) * 0.05 * panicAmp,
        leftArmZ: 0.20 + panicAmp * 2.25,
        rightArmZ: -0.20 - panicAmp * 2.25,
        leftElbowX: -0.45 * panicAmp,
        rightElbowX: -0.45 * panicAmp,
      });
    } else {
      protagonist.setExpression('relieved');
      const relP = smoothstep(72.30, 72.85, t);
      protagonist.updatePose(t, {
        idleAmp: 1.0,
        headRotX: 0.08 * relP,
        leftArmZ: 0.18,
        rightArmZ: -0.18,
      });
    }

    // -----------------------------------------------------------------------
    // SHOT DIRECTOR CAMERA MOVES
    // -----------------------------------------------------------------------
    let entryWhipX = 0;
    if (t < 58.34) {
      const wp = (t - 58.00) / 0.34;
      entryWhipX = -(1.0 - smoothstep(58.00, 58.34, t)) * 4.2;
      whipBlurPx = Math.sin((1.0 - wp) * Math.PI * 0.5) * 26;
    }

    if (t < 64.50) {
      // SHOT 4A: Dramatic cables snapping + flashing DARURAT! + Panicked protagonist
      const p = smoothstep(58.35, 64.20, t);
      camera.fov = 44;
      camera.position.set(
        THREE.MathUtils.lerp(0.0, 0.32, p) + entryWhipX,
        cabinY + THREE.MathUtils.lerp(2.45, 1.95, p),
        THREE.MathUtils.lerp(6.90, 6.20, p)
      );
      camera.lookAt(
        THREE.MathUtils.lerp(0.0, 0.25, p) + entryWhipX,
        cabinY + THREE.MathUtils.lerp(2.15, 1.75, p),
        -0.75
      );
      // Flashing red DARURAT! decal
      daruratSign.mat.opacity = t >= 58.35 ? (0.55 + alarmFlash * 0.45) : 0;
      lights.setMood('emergency', alarmFlash);
    } else if (t < 75.75) {
      // SHOT 4B: Macro Mechanical Close-Up on Governor & Wedge Brake -> Pulls back to Relieved Protagonist!
      const zoomIn = smoothstep(64.50, 66.00, t);
      const revealRelieved = smoothstep(72.65, 73.75, t);
      camera.fov = 42;
      camera.position.set(
        THREE.MathUtils.lerp(0.32, 1.35, zoomIn) * (1.0 - revealRelieved * 0.78),
        cabinY + THREE.MathUtils.lerp(1.95, 1.42, zoomIn),
        THREE.MathUtils.lerp(6.20, 4.05, zoomIn) + revealRelieved * 1.65
      );
      camera.lookAt(
        THREE.MathUtils.lerp(0.25, 1.32, zoomIn) * (1.0 - revealRelieved * 0.80),
        cabinY + THREE.MathUtils.lerp(1.75, 1.38, zoomIn),
        -0.55
      );

      // Show "TANPA LISTRIK!" (64.6s - 67.4s), then "GOVERNOR" (67.5s - 72.8s) + "REM MEKANIS" (70.4s - 73.5s)
      noElectricSign.mat.opacity = smoothstep(64.60, 65.00, t) * (1.0 - smoothstep(67.05, 67.45, t));
      govSign.mat.opacity = smoothstep(67.55, 67.95, t) * (1.0 - smoothstep(72.60, 73.00, t));
      remSign.mat.opacity = smoothstep(70.40, 70.80, t) * (1.0 - smoothstep(73.40, 73.85, t));

      if (t < 72.25) {
        lights.setMood('emergency', alarmFlash * 0.7);
      } else {
        lights.setMood('safe');
      }
    } else {
      // SHOT 4C: Pedestal down into Shaft Pit revealing Giant Yellow-Black Hydraulic PEREDAM KEJUT Buffers!
      const p = smoothstep(75.75, 77.20, t);
      const holdPush = smoothstep(77.20, 79.80, t);
      camera.fov = 44;
      camera.position.set(
        0.0,
        THREE.MathUtils.lerp(cabinY + 1.48, -6.55, p),
        THREE.MathUtils.lerp(5.30, 5.85, p) - holdPush * 0.45
      );
      camera.lookAt(
        0.0,
        THREE.MathUtils.lerp(cabinY + 1.35, -6.85, p),
        -0.82
      );

      bufferSign.mat.opacity = smoothstep(76.60, 77.10, t);
      lights.setMood('pit');
    }

    camera.updateProjectionMatrix();
    return { whipBlurPx };
  }

  return { group, update };
}
