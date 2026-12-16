import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { createToonMaterial, createFlatMaterial, addCrispEdges } from '../toonMaterials.js';
import { createLabelSignTexture, createIconBadgeTexture } from '../decals.js';
import { createCharacterRig } from '../characterRig.js';

/**
 * BABAK 2 (15.80s - 34.05s): Kabel Baja & Katrol Puncak Gedung
 * - Shot 2A (15.80s - 21.60s): Empty shaft below cabin ("TIDAK DIDORONG DARI BAWAH") -> smooth tilt/pedestal up to steel cables
 * - Shot 2B (21.60s - 25.68s): Fast pedestal up to rooftop machine room revealing giant spinning KATROL UTAMA
 * - Shot 2C (25.68s - 34.05s): Metaphor gag — 1 glowing GOLD steel cable easily holds cabin packed with 4 capsule passengers,
 *   then 5 extra cables POP in while yellow-helmet Engineer gives an enthusiastic thumbs-up!
 */
export function createAct2Scene() {
  const group = new THREE.Group();
  group.name = 'Act2_CablesAndPulley';
  group.visible = false;

  const smoothstep = (e0, e1, x) => {
    const t = THREE.MathUtils.clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  };

  // Shared materials
  const shaftBackMat = createToonMaterial(0x222c3c, { outline: false });
  const shaftSideMat = createToonMaterial(0x2d3a4f, { outline: false });
  const beamMat = createToonMaterial(0x3f4e66, { outlineThickness: 0.0024 });
  const railMat = createToonMaterial(0x7c8ca3, { outlineThickness: 0.0026 });
  const cabinOuterMat = createToonMaterial(0x526176, { outlineThickness: 0.0030 });
  const cabinInnerMat = createToonMaterial(0xc4d0de, { outlineThickness: 0.0018 });
  const hitchMat = createToonMaterial(0xe5a935, { outlineThickness: 0.0030 });
  const steelCableMat = createToonMaterial(0xd0d9e6, { outlineThickness: 0.0030 });
  const goldCableMat = createToonMaterial(0xffd740, {
    outlineThickness: 0.0034,
    emissive: 0xffa000,
    emissiveIntensity: 0.55,
  });
  const sheaveSteelMat = createToonMaterial(0x586980, { outlineThickness: 0.0032 });
  const sheaveAccentMat = createToonMaterial(0xebaa34, { outlineThickness: 0.0030 });
  const machineFloorMat = createToonMaterial(0x465469, { outlineThickness: 0.0025 });

  // =========================================================================
  // 1. TOWERING SHAFT & ROOFTOP MACHINE ROOM (y = -7 to y = +17)
  // =========================================================================
  const shaftBack = new THREE.Mesh(new THREE.BoxGeometry(7.2, 26, 0.3), shaftBackMat);
  shaftBack.position.set(0.5, 5.0, -2.2);
  shaftBack.receiveShadow = true;
  group.add(shaftBack);

  const shaftLeft = new THREE.Mesh(new THREE.BoxGeometry(0.3, 26, 2.8), shaftSideMat);
  shaftLeft.position.set(-2.6, 5.0, -0.9);
  group.add(shaftLeft);

  const shaftRight = new THREE.Mesh(new THREE.BoxGeometry(0.3, 26, 2.8), shaftSideMat);
  shaftRight.position.set(3.6, 5.0, -0.9);
  group.add(shaftRight);

  // Horizontal steel floor divider beams every 2.8m
  for (let fy = -5.0; fy <= 11.5; fy += 2.75) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.16, 0.24), beamMat);
    beam.position.set(0.5, fy, -1.96);
    group.add(beam);
  }

  // Twin vertical cabin guide rails
  [-1.22, 1.22].forEach((rx) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.11, 20, 0.14), railMat);
    rail.position.set(rx, 2.2, -0.82);
    group.add(rail);
  });

  // Concrete Machine Room Slab at y = 11.4 with cable pass-through slot
  const slabLeft = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.36, 2.6), machineFloorMat);
  slabLeft.position.set(-1.35, 11.4, -0.82);
  addCrispEdges(slabLeft, 30, 0x10141c, 0.8);
  group.add(slabLeft);

  const slabRight = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.36, 2.6), machineFloorMat);
  slabRight.position.set(2.55, 11.4, -0.82);
  addCrispEdges(slabRight, 30, 0x10141c, 0.8);
  group.add(slabRight);

  // =========================================================================
  // 2. GIANT ROOFTOP TRACTION PULLEY ("KATROL UTAMA") at y = 13.45
  // =========================================================================
  const pulleyAnchor = new THREE.Group();
  pulleyAnchor.position.set(0.75, 13.45, -0.82);
  group.add(pulleyAnchor);

  // Heavy A-frame pedestal stands supporting pulley axle
  [-0.55, 0.55].forEach((pz) => {
    const stand = new THREE.Mesh(new RoundedBoxGeometry(0.45, 2.1, 0.20, 2, 0.03), beamMat);
    stand.position.set(0, -1.0, pz);
    pulleyAnchor.add(stand);
  });

  const pulleyWheel = new THREE.Group();
  pulleyAnchor.add(pulleyWheel);

  // Main giant grooved drum (radius = 1.15m!)
  const wheelOuter = new THREE.Mesh(
    new THREE.CylinderGeometry(1.16, 1.16, 0.72, 32),
    sheaveSteelMat
  );
  wheelOuter.rotation.x = Math.PI / 2;
  pulleyWheel.add(wheelOuter);

  // Deep machined cable groove rings on rim
  const grooveMat = createToonMaterial(0x2d3748, { outline: false });
  for (let gz = -0.24; gz <= 0.241; gz += 0.12) {
    const groove = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.032, 8, 32), grooveMat);
    groove.position.z = gz;
    pulleyWheel.add(groove);
  }

  // Yellow industrial spokes & center hub so spinning motion reads unmistakably!
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.86, 20), sheaveAccentMat);
  hub.rotation.x = Math.PI / 2;
  pulleyWheel.add(hub);

  const hubCap = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.94, 14), beamMat);
  hubCap.rotation.x = Math.PI / 2;
  pulleyWheel.add(hubCap);

  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const spoke = new THREE.Mesh(new RoundedBoxGeometry(0.18, 1.95, 0.14, 2, 0.02), sheaveAccentMat);
    spoke.rotation.z = a;
    spoke.position.z = 0.36;
    pulleyWheel.add(spoke);
  }

  // Cable loops curving cleanly over the top arc of the giant pulley
  const topCableArcs = [];
  [-0.24, -0.12, 0, 0.12, 0.24].forEach((cz) => {
    const arc = new THREE.Mesh(
      new THREE.TorusGeometry(1.18, 0.032, 8, 28, Math.PI),
      steelCableMat
    );
    arc.position.set(0, 0, cz);
    pulleyAnchor.add(arc);
    topCableArcs.push(arc);
  });

  // Counterweight side cables descending from right side of pulley (x = 0.75 + 1.18 = 1.93)
  [-0.18, 0, 0.18].forEach((ox) => {
    const cwDrop = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 15, 8), steelCableMat);
    cwDrop.position.set(1.93, 6.0, -0.82 + ox);
    group.add(cwDrop);
  });

  // =========================================================================
  // 3. ELEVATOR CABIN (Cutaway front, roomy for 4 capsule passengers in Shot 2C!)
  // =========================================================================
  const cabinGroup = new THREE.Group();
  cabinGroup.position.set(-0.42, 0.6, 0); // Left side aligned directly under pulley left edge (0.75 - 1.17 = -0.42!)
  group.add(cabinGroup);

  const cabinFloor = new THREE.Mesh(new RoundedBoxGeometry(2.30, 0.18, 1.80, 2, 0.02), createToonMaterial(0x465264, { outlineThickness: 0.0024 }));
  cabinFloor.position.set(0, -0.09, -0.82);
  cabinFloor.receiveShadow = true;
  cabinGroup.add(cabinFloor);

  const cabinRoof = new THREE.Mesh(new RoundedBoxGeometry(2.34, 0.18, 1.84, 2, 0.02), cabinOuterMat);
  cabinRoof.position.set(0, 2.50, -0.82);
  cabinGroup.add(cabinRoof);

  const cabinBack = new THREE.Mesh(new RoundedBoxGeometry(2.28, 2.50, 0.12, 2, 0.015), cabinInnerMat);
  cabinBack.position.set(0, 1.21, -1.68);
  cabinGroup.add(cabinBack);

  const cabinLeft = new THREE.Mesh(new RoundedBoxGeometry(0.12, 2.50, 1.80, 2, 0.015), cabinInnerMat);
  cabinLeft.position.set(-1.10, 1.21, -0.82);
  cabinGroup.add(cabinLeft);

  const cabinRight = new THREE.Mesh(new RoundedBoxGeometry(0.12, 2.50, 1.80, 2, 0.015), cabinInnerMat);
  cabinRight.position.set(1.10, 1.21, -0.82);
  cabinGroup.add(cabinRight);

  // Roof hitch beam
  const hitchBeam = new THREE.Mesh(new RoundedBoxGeometry(1.42, 0.22, 0.44, 3, 0.03), hitchMat);
  hitchBeam.position.set(0, 2.68, -0.82);
  cabinGroup.add(hitchBeam);

  // Subtle glowing underside steel frame so empty space beneath cabin looks unmistakable!
  const underFrame = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.12, 1.5), cabinOuterMat);
  underFrame.position.set(0, -0.24, -0.82);
  cabinGroup.add(underFrame);

  // 6 Steel Hoist Cables above Cabin:
  // Index 0 (center-left) is the HERO cable (turns glowing gold in Shot 2C!),
  // Indices 1..5 are the 5 backup safety cables that POP in during Shot 2C!
  const cableOffsetsX = [0.0, -0.46, -0.23, 0.23, 0.46, 0.68];
  const heroCableGroup = new THREE.Group();
  cabinGroup.add(heroCableGroup);

  const cables = [];
  cableOffsetsX.forEach((ox, idx) => {
    const cGroup = new THREE.Group();
    cGroup.position.set(ox, 2.80, -0.82);

    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.058, 0.15, 12), cabinOuterMat);
    cGroup.add(collar);

    const rodMat = idx === 0 ? steelCableMat.clone() : steelCableMat;
    if (idx === 0) {
      rodMat.userData.outlineParameters = { thickness: 0.0032, color: [0.06, 0.06, 0.08], alpha: 1.0, visible: true, keepAlive: true };
    }
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 11.2, 10), rodMat);
    rod.position.y = 5.6;
    cGroup.add(rod);

    // Pop ring FX for backup cables
    const ringMat = createFlatMaterial(0x5bf5a4, { transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.06, 0.13, 20), ringMat);
    ring.position.set(0, 0.75, 0.06);
    cGroup.add(ring);

    heroCableGroup.add(cGroup);
    cables.push({ group: cGroup, rod, rodMat, ring, ringMat, idx });
  });

  // =========================================================================
  // 4. FOUR CAPSULE PASSENGERS INSIDE CABIN (Metaphor Gag in Shot 2C!)
  // =========================================================================
  const passengerSpecs = [
    { x: -0.68, z: -0.92, shirt: 0x24969e, hair: 0x4c3120, scale: 0.86, expr: 'happy' },   // Protagonist
    { x: -0.22, z: -1.16, shirt: 0xc9a96e, hair: 0x2c221e, scale: 0.84, expr: 'happy' },   // Khaki PNS
    { x: 0.24,  z: -0.94, shirt: 0x2fb360, hair: 0x1e222a, scale: 0.85, expr: 'happy' },   // Green Ojol
    { x: 0.68,  z: -1.14, shirt: 0xe36b5b, hair: 0x3a251c, scale: 0.82, expr: 'happy' },   // Coral passenger
  ];
  const passengers = passengerSpecs.map((spec) => {
    const rig = createCharacterRig({
      shirtColor: spec.shirt,
      hairColor: spec.hair,
      archetype: 'passenger',
    });
    rig.root.position.set(spec.x, 0, spec.z);
    rig.root.scale.setScalar(spec.scale);
    rig.setExpression(spec.expr);
    cabinGroup.add(rig.root);
    return { rig, spec };
  });

  // =========================================================================
  // 5. ENGINEER CHARACTER ON STEEL CATWALK (Yellow Hard Hat + Thumbs-Up!)
  // =========================================================================
  const catwalkGroup = new THREE.Group();
  catwalkGroup.position.set(1.85, 0.60, -0.35);
  group.add(catwalkGroup);

  const catwalkDeck = new THREE.Mesh(new RoundedBoxGeometry(1.55, 0.14, 1.10, 2, 0.02), beamMat);
  catwalkDeck.position.set(0, -0.07, 0);
  catwalkGroup.add(catwalkDeck);

  // Yellow safety railing on catwalk
  const catRail = new THREE.Mesh(new THREE.BoxGeometry(1.50, 0.06, 0.06), hitchMat);
  catRail.position.set(0, 0.72, 0.48);
  catwalkGroup.add(catRail);
  [-0.68, 0.68].forEach((px) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.76, 0.06), hitchMat);
    post.position.set(px, 0.36, 0.48);
    catwalkGroup.add(post);
  });

  const engineer = createCharacterRig({
    shirtColor: 0xff7a29, // Safety orange vest
    pantsColor: 0x2c3e55,
    archetype: 'engineer',
  });
  engineer.root.position.set(-0.05, 0, 0.02);
  engineer.root.rotation.y = -0.35;
  engineer.setExpression('happy');
  catwalkGroup.add(engineer.root);

  // =========================================================================
  // 6. CRISP 2D INDONESIAN CALLOUT DECALS
  // =========================================================================
  const makeSign = (tex, w, h, x, y, z) => {
    const mat = createFlatMaterial(0xffffff, { map: tex, transparent: true, opacity: 0, depthWrite: false });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    mesh.position.set(x, y, z);
    mesh.renderOrder = 10;
    group.add(mesh);
    return { mesh, mat };
  };

  const noPistonSign = makeSign(createIconBadgeTexture('no_piston'), 2.05, 0.80, -0.35, -0.45, 0.35);
  const katrolSign = makeSign(
    createLabelSignTexture('KATROL UTAMA', { bgColor: '#FFE055', subtext: 'DI PUNCAK GEDUNG', width: 640, height: 196 }),
    2.15, 0.66, 0.45, 15.15, 0.15
  );
  const oneCableSign = makeSign(
    createLabelSignTexture('1 KABEL = KUAT!', { bgColor: '#FFD740', subtext: 'TAHAN SELURUH LIFT + PENUMPANG', width: 680, height: 196 }),
    2.10, 0.60, -0.32, 4.48, 0.25
  );
  const sixCableSign = makeSign(
    createLabelSignTexture('6 KABEL BAJA!', { bgColor: '#5BF5A4', subtext: 'PENGAMAN BERLAPIS INSINYUR', width: 680, height: 196 }),
    2.20, 0.62, 0.35, 4.58, 0.25
  );

  // =========================================================================
  // DETERMINISTIC UPDATE AT TIME t (15.80s - 34.05s)
  // =========================================================================
  function update(t, camera, lights) {
    let whipBlurPx = 0;

    // Continuous smooth rotation of rooftop traction pulley
    pulleyWheel.rotation.z = -(t - 15.80) * 1.45;

    // Reset transient decals
    noPistonSign.mat.opacity = 0;
    katrolSign.mat.opacity = 0;
    oneCableSign.mat.opacity = 0;
    sixCableSign.mat.opacity = 0;

    // Subtle cabin alive hover
    const cabinHover = Math.sin(t * 2.2) * 0.04;
    cabinGroup.position.y = 0.60 + cabinHover;

    // Keep passengers visible only during Shot 2C (or Protagonist always inside, extra 3 pop in at 25.8s!)
    passengers.forEach((p, idx) => {
      if (idx === 0) {
        p.rig.root.visible = true;
        p.rig.setExpression(t < 25.7 ? 'curious' : 'happy');
        p.rig.updatePose(t, {
          idleAmp: 1.0,
          leftArmZ: t >= 25.8 ? 0.45 : 0.15,
          rightArmZ: t >= 25.8 ? -0.45 : -0.15,
        });
      } else {
        const popP = smoothstep(25.85 + idx * 0.16, 26.20 + idx * 0.16, t);
        p.rig.root.visible = popP > 0.01;
        p.rig.root.scale.setScalar(p.spec.scale * (0.2 + 0.8 * popP));
        p.rig.updatePose(t + idx * 0.7, {
          idleAmp: 1.2,
          floatY: Math.abs(Math.sin((t + idx * 0.4) * 5.0)) * 0.05 * popP,
          leftArmZ: 0.48,
          rightArmZ: -0.48,
        });
      }
    });

    // Cable states:
    // Before 25.68s: all 6 steel cables visible normally
    // 25.68s - 30.35s: ONLY center cable (idx=0) visible & glowing GOLD!
    // 30.35s+: backup 5 cables POP in one by one!
    cables.forEach((c) => {
      c.ringMat.opacity = 0;
      if (t < 25.68) {
        c.group.visible = true;
        c.group.scale.setScalar(1);
        if (c.idx === 0) {
          c.rodMat.color.setHex(0xd0d9e6);
          c.rodMat.emissive.setHex(0x000000);
          c.rodMat.emissiveIntensity = 0;
        }
      } else if (t < 30.35) {
        if (c.idx === 0) {
          c.group.visible = true;
          const glowP = smoothstep(25.75, 26.40, t);
          c.rodMat.color.setHex(0xffd740);
          c.rodMat.emissive.setHex(0xff9800);
          c.rodMat.emissiveIntensity = 0.55 + Math.sin(t * 9.0) * 0.15 * glowP;
          c.group.scale.set(1.22, 1.0, 1.22);
        } else {
          c.group.visible = false;
        }
      } else {
        if (c.idx === 0) {
          c.group.visible = true;
          c.rodMat.color.setHex(0xffd740);
          c.rodMat.emissive.setHex(0xff9800);
          c.rodMat.emissiveIntensity = 0.40;
          c.group.scale.setScalar(1.08);
        } else {
          const popStart = 30.40 + (c.idx - 1) * 0.22;
          const popP = smoothstep(popStart, popStart + 0.22, t);
          c.group.visible = popP > 0.01;
          c.group.scale.set(popP, 1.0, popP);
          if (t >= popStart && t < popStart + 0.50) {
            const rp = (t - popStart) / 0.50;
            c.ringMat.opacity = (1.0 - rp) * 0.95;
            c.ring.scale.setScalar(1.0 + rp * 2.4);
          }
        }
      }
    });

    // Engineer entrance on catwalk at t >= 30.45s
    const engP = smoothstep(30.45, 31.15, t);
    catwalkGroup.visible = engP > 0.01;
    catwalkGroup.position.x = THREE.MathUtils.lerp(4.4, 1.80, engP);
    engineer.updatePose(t, {
      idleAmp: 1.15,
      // Enthusiastic raised thumbs-up / cheer arm!
      rightArmZ: -0.18 - engP * 1.65,
      rightArmX: -0.35 * engP,
      rightElbowX: -0.75 * engP,
      leftArmZ: 0.22,
      headRotY: -0.15,
    });

    // -----------------------------------------------------------------------
    // SHOT DIRECTOR CAMERA MOVES (Sealed start -> end per shot!)
    // -----------------------------------------------------------------------
    // Entry whip-pan settle (15.80s - 16.12s)
    let entryWhipX = 0;
    if (t < 16.12) {
      const wp = (t - 15.80) / 0.32;
      entryWhipX = -(1.0 - smoothstep(15.80, 16.12, t)) * 3.8;
      whipBlurPx = Math.sin((1.0 - wp) * Math.PI * 0.5) * 22;
    }

    if (t < 21.60) {
      // SHOT 2A: Hold clearly on empty bottom shaft ("TIDAK DIDORONG DARI BAWAH") -> Smooth Tilt/Pedestal Up to Cables!
      const tiltP = smoothstep(19.40, 21.55, t);
      const driftP = smoothstep(16.15, 19.40, t);
      camera.fov = 44;
      camera.position.set(
        -0.35 + entryWhipX,
        THREE.MathUtils.lerp(-0.45, 0.30, driftP) + tiltP * 3.35,
        THREE.MathUtils.lerp(6.80, 6.40, driftP) - tiltP * 0.20
      );
      camera.lookAt(
        -0.35 + entryWhipX,
        THREE.MathUtils.lerp(-0.35, 0.25, driftP) + tiltP * 3.05,
        -0.82
      );

      // Show "TIDAK DIDORONG DARI BAWAH!" badge cleanly right below cabin during 17.5s - 20.3s
      const npIn = smoothstep(17.40, 17.80, t);
      const npOut = 1.0 - smoothstep(19.85, 20.35, t);
      noPistonSign.mat.opacity = npIn * npOut;
      lights.setMood('shaft');
    } else if (t < 25.68) {
      // SHOT 2B: Fast Pedestal Up to Rooftop Machine Room & Giant Spinning KATROL UTAMA!
      const p = smoothstep(21.60, 23.60, t);
      const holdPush = smoothstep(23.60, 25.60, t);
      camera.fov = 43;
      camera.position.set(
        THREE.MathUtils.lerp(-0.35, 0.55, p),
        THREE.MathUtils.lerp(3.65, 13.55, p),
        THREE.MathUtils.lerp(6.20, 6.40, p) - holdPush * 0.55
      );
      camera.lookAt(
        THREE.MathUtils.lerp(-0.35, 0.55, p),
        THREE.MathUtils.lerp(3.30, 13.65, p),
        -0.82
      );

      const ksP = smoothstep(22.90, 23.40, t);
      katrolSign.mat.opacity = ksP;
      katrolSign.mesh.scale.setScalar(0.8 + 0.2 * ksP);
      lights.setMood('machine');
    } else {
      // SHOT 2C: Metaphor Gag (1 Gold Cable + 4 Passengers -> Pop 5 Extra Cables + Engineer!)
      const pShift = smoothstep(30.35, 31.30, t);
      let exitWhipX = 0;
      if (t >= 33.72) {
        const wp = (t - 33.72) / 0.33;
        exitWhipX = smoothstep(33.72, 34.05, t) * 4.5;
        whipBlurPx = Math.max(whipBlurPx, Math.sin(wp * Math.PI) * 26);
      }

      camera.fov = 45;
      camera.position.set(
        THREE.MathUtils.lerp(-0.32, 0.42, pShift) + exitWhipX,
        THREE.MathUtils.lerp(2.45, 2.55, pShift),
        THREE.MathUtils.lerp(6.85, 7.65, pShift)
      );
      camera.lookAt(
        THREE.MathUtils.lerp(-0.32, 0.42, pShift) + exitWhipX,
        2.35,
        -0.65
      );

      if (t < 30.35) {
        const bp = smoothstep(26.20, 26.65, t);
        oneCableSign.mat.opacity = bp;
        oneCableSign.mesh.scale.setScalar(0.82 + 0.18 * bp);
      } else {
        const bp = smoothstep(30.75, 31.20, t);
        sixCableSign.mat.opacity = bp;
        sixCableSign.mesh.scale.setScalar(0.82 + 0.18 * bp);
      }
      lights.setMood('shaft');
    }

    camera.updateProjectionMatrix();
    return { whipBlurPx };
  }

  return { group, update };
}
