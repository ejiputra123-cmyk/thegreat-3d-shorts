import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { createToonMaterial, createFlatMaterial, addCrispEdges } from '../toonMaterials.js';
import {
  createLabelSignTexture,
  createIconBadgeTexture,
  createCounterweightStencilTexture,
} from '../decals.js';
import { createCharacterRig } from '../characterRig.js';

/**
 * BABAK 3 (34.05s - 58.00s): Rahasia Beban Penyeimbang (Jungkat-Jungkit Raksasa)
 * - Shot 3A (34.05s - 40.45s): Whip-pan onto opposite side of pulley -> reveal heavy BEBAN PENYEIMBANG iron block
 * - Shot 3B (40.45s - 49.95s): Wide vertical side-by-side cutaway of entire twin-track shaft!
 *   Cabin on left rises while Counterweight on right drops (and reverses), with 3D green/yellow arrows & balance decal
 * - Shot 3C (49.95s - 58.00s): Close-up on compact, calm MOTOR LISTRIK spinning effortlessly with glowing eco lightning & emerald particles!
 */
export function createAct3Scene() {
  const group = new THREE.Group();
  group.name = 'Act3_CounterweightAndMotor';
  group.visible = false;

  const smoothstep = (e0, e1, x) => {
    const t = THREE.MathUtils.clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  };

  const shaftBackMat = createToonMaterial(0x1f2a3a, { outline: false });
  const shaftSideMat = createToonMaterial(0x2c3b52, { outline: false });
  const beamMat = createToonMaterial(0x415169, { outlineThickness: 0.0024 });
  const railMat = createToonMaterial(0x7d8ea6, { outlineThickness: 0.0024 });
  const steelCableMat = createToonMaterial(0xd0d9e6, { outlineThickness: 0.0028 });
  const sheaveSteelMat = createToonMaterial(0x55677f, { outlineThickness: 0.0032 });
  const sheaveGoldMat = createToonMaterial(0xebaa34, { outlineThickness: 0.0028 });
  const cabinOuterMat = createToonMaterial(0x526176, { outlineThickness: 0.0030 });
  const cabinInnerMat = createToonMaterial(0xc4d0de, { outlineThickness: 0.0018 });
  const motorGreenMat = createToonMaterial(0x28966e, { outlineThickness: 0.0032 });
  const motorDarkMat = createToonMaterial(0x273242, { outlineThickness: 0.0028 });

  // =========================================================================
  // 1. TWIN-TRACK TOWER SHAFT (Left Track x = -1.25, Right Track x = +1.25)
  // =========================================================================
  const shaftBack = new THREE.Mesh(new THREE.BoxGeometry(7.0, 20, 0.3), shaftBackMat);
  shaftBack.position.set(0, 5.2, -2.1);
  shaftBack.receiveShadow = true;
  group.add(shaftBack);

  const shaftLeft = new THREE.Mesh(new THREE.BoxGeometry(0.28, 20, 2.5), shaftSideMat);
  shaftLeft.position.set(-3.2, 5.2, -0.9);
  group.add(shaftLeft);

  const shaftRight = new THREE.Mesh(new THREE.BoxGeometry(0.28, 20, 2.5), shaftSideMat);
  shaftRight.position.set(3.2, 5.2, -0.9);
  group.add(shaftRight);

  // Horizontal structural divider beams
  for (let fy = -1.5; fy <= 11.5; fy += 2.6) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(6.3, 0.14, 0.22), beamMat);
    beam.position.set(0, fy, -1.88);
    group.add(beam);
  }

  // Guide rails for Left (Cabin) and Right (Counterweight)
  [-2.20, -0.30, 0.65, 1.85].forEach((rx) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.09, 13.5, 0.12), railMat);
    rail.position.set(rx, 4.0, -0.85);
    group.add(rail);
  });

  // Machine room slab at y = 9.8
  const slabLeft = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.30, 2.4), beamMat);
  slabLeft.position.set(-2.45, 9.8, -0.85);
  group.add(slabLeft);
  const slabMid = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.30, 2.4), beamMat);
  slabMid.position.set(0.0, 9.8, -0.85);
  group.add(slabMid);
  const slabRight = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.30, 2.4), beamMat);
  slabRight.position.set(2.45, 9.8, -0.85);
  group.add(slabRight);

  // =========================================================================
  // 2. GIANT TRACTION PULLEY (Centered at x = 0, y = 11.55, radius = 1.25)
  //    Left rim drops straight at x = -1.25 (Cabin), Right rim at x = +1.25 (Counterweight)!
  // =========================================================================
  const pulleyCenter = new THREE.Group();
  pulleyCenter.position.set(0, 11.55, -0.85);
  group.add(pulleyCenter);

  const pulleyWheel = new THREE.Group();
  pulleyCenter.add(pulleyWheel);

  const wheelDrum = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 0.68, 36), sheaveSteelMat);
  wheelDrum.rotation.x = Math.PI / 2;
  pulleyWheel.add(wheelDrum);

  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.80, 20), sheaveGoldMat);
  hub.rotation.x = Math.PI / 2;
  pulleyWheel.add(hub);

  for (let i = 0; i < 6; i++) {
    const spoke = new THREE.Mesh(new RoundedBoxGeometry(0.18, 2.15, 0.14, 2, 0.02), sheaveGoldMat);
    spoke.rotation.z = (i / 6) * Math.PI * 2;
    spoke.position.z = 0.34;
    pulleyWheel.add(spoke);
  }

  // Cable wrap over top half of pulley
  [-0.18, 0, 0.18].forEach((cz) => {
    const arc = new THREE.Mesh(new THREE.TorusGeometry(1.27, 0.032, 8, 32, Math.PI), steelCableMat);
    arc.position.z = cz;
    pulleyCenter.add(arc);
  });

  // =========================================================================
  // 3. COMPACT ECO-FRIENDLY MOTOR LISTRIK (Mounted neatly beside pulley at x = -1.65, y = 11.55)
  // =========================================================================
  const motorGroup = new THREE.Group();
  motorGroup.position.set(-1.68, 11.15, -0.35);
  group.add(motorGroup);

  // Motor pedestal mount
  const motorBase = new THREE.Mesh(new RoundedBoxGeometry(1.25, 0.35, 0.95, 2, 0.03), motorDarkMat);
  motorBase.position.set(0, -0.62, 0);
  motorGroup.add(motorBase);

  // Compact cylindrical motor housing (sleek emerald-teal)
  const motorBody = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.54, 1.12, 24), motorGreenMat);
  motorBody.rotation.z = Math.PI / 2;
  motorGroup.add(motorBody);

  // Cooling fins around motor housing
  for (let fx = -0.38; fx <= 0.381; fx += 0.15) {
    const fin = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.035, 8, 24), motorDarkMat);
    fin.rotation.y = Math.PI / 2;
    fin.position.x = fx;
    motorGroup.add(fin);
  }

  // Drive shaft connecting motor smoothly into pulley axle
  const driveShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 1.35, 16), sheaveGoldMat);
  driveShaft.rotation.z = Math.PI / 2;
  driveShaft.position.set(0.88, 0.25, -0.22);
  motorGroup.add(driveShaft);

  // Small spinning eco-fan rotor visible on left face of motor!
  const motorRotor = new THREE.Group();
  motorRotor.position.set(-0.60, 0, 0);
  motorGroup.add(motorRotor);

  const rotorHub = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.12, 16), sheaveGoldMat);
  rotorHub.rotation.z = Math.PI / 2;
  motorRotor.add(rotorHub);

  for (let i = 0; i < 4; i++) {
    const blade = new THREE.Mesh(new RoundedBoxGeometry(0.06, 0.72, 0.12, 2, 0.015), createToonMaterial(0x5bf5a4, { outlineThickness: 0.0024 }));
    blade.rotation.x = (i / 4) * Math.PI;
    motorRotor.add(blade);
  }

  // Soft floating emerald eco-energy particles around motor
  const ecoParticles = [];
  const ecoMat = createFlatMaterial(0x5bf5a4, { transparent: true, opacity: 0, depthWrite: false });
  for (let i = 0; i < 16; i++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), ecoMat);
    motorGroup.add(m);
    ecoParticles.push({ mesh: m, angle: (i / 16) * Math.PI * 2, rad: 0.72 + (i % 3) * 0.22, speed: 1.2 + (i % 4) * 0.35 });
  }

  // =========================================================================
  // 4. LEFT TRACK: ELEVATOR CABIN + DYNAMIC CABLES
  // =========================================================================
  const cabinGroup = new THREE.Group();
  cabinGroup.position.set(-1.25, 3.6, -0.85);
  group.add(cabinGroup);

  const cFloor = new THREE.Mesh(new RoundedBoxGeometry(1.72, 0.16, 1.48, 2, 0.02), motorDarkMat);
  cFloor.position.y = -0.08;
  cabinGroup.add(cFloor);
  const cRoof = new THREE.Mesh(new RoundedBoxGeometry(1.76, 0.16, 1.52, 2, 0.02), cabinOuterMat);
  cRoof.position.y = 2.18;
  cabinGroup.add(cRoof);
  const cBack = new THREE.Mesh(new RoundedBoxGeometry(1.70, 2.18, 0.10, 2, 0.015), cabinInnerMat);
  cBack.position.set(0, 1.05, -0.70);
  cabinGroup.add(cBack);
  const cLeft = new THREE.Mesh(new RoundedBoxGeometry(0.10, 2.18, 1.48, 2, 0.015), cabinInnerMat);
  cLeft.position.set(-0.82, 1.05, 0);
  cabinGroup.add(cLeft);
  const cRight = new THREE.Mesh(new RoundedBoxGeometry(0.10, 2.18, 1.48, 2, 0.015), cabinInnerMat);
  cRight.position.set(0.82, 1.05, 0);
  cabinGroup.add(cRight);
  const cHitch = new THREE.Mesh(new RoundedBoxGeometry(0.95, 0.18, 0.36, 2, 0.02), sheaveGoldMat);
  cHitch.position.y = 2.34;
  cabinGroup.add(cHitch);

  const protagonist = createCharacterRig({ archetype: 'protagonist' });
  protagonist.root.scale.setScalar(0.82);
  protagonist.setExpression('happy');
  cabinGroup.add(protagonist.root);

  // Dynamic steel cables connecting Pulley Left (-1.25, 11.55) to Cabin Roof
  const leftCables = [-0.18, 0, 0.18].map((cz) => {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.0, 8), steelCableMat);
    mesh.position.set(-1.25, 7.0, -0.85 + cz);
    group.add(mesh);
    return mesh;
  });

  // =========================================================================
  // 5. RIGHT TRACK: HEAVY IRON COUNTERWEIGHT ("BEBAN PENYEIMBANG")
  // =========================================================================
  const cwGroup = new THREE.Group();
  cwGroup.position.set(1.25, 4.6, -0.85);
  group.add(cwGroup);

  const cwBodyMat = createToonMaterial(0x374151, { outlineThickness: 0.0034 });
  const cwBlock = new THREE.Mesh(new RoundedBoxGeometry(1.12, 2.55, 0.62, 3, 0.04), cwBodyMat);
  cwBlock.position.y = 1.28;
  addCrispEdges(cwBlock, 30, 0x0d1017, 0.85);
  cwGroup.add(cwBlock);

  // Crisp front stencil decal "BEBAN PENYEIMBANG" on counterweight face
  const cwFace = new THREE.Mesh(
    new THREE.PlaneGeometry(1.02, 2.36),
    createFlatMaterial(0xffffff, { map: createCounterweightStencilTexture() })
  );
  cwFace.position.set(0, 1.28, 0.32);
  cwGroup.add(cwFace);

  const cwHitch = new THREE.Mesh(new RoundedBoxGeometry(0.82, 0.20, 0.42, 2, 0.02), sheaveGoldMat);
  cwHitch.position.y = 2.66;
  cwGroup.add(cwHitch);

  // Dynamic steel cables connecting Pulley Right (+1.25, 11.55) to Counterweight Roof
  const rightCables = [-0.18, 0, 0.18].map((cz) => {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.0, 8), steelCableMat);
    mesh.position.set(1.25, 7.0, -0.85 + cz);
    group.add(mesh);
    return mesh;
  });

  // =========================================================================
  // 6. 3D DIRECTION ARROWS (Green UP / Yellow DOWN) + CRISP 2D DECALS
  // =========================================================================
  function buildArrow3D(color) {
    const g = new THREE.Group();
    const mat = createToonMaterial(color, { outlineThickness: 0.0032, emissive: color, emissiveIntensity: 0.25 });
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.72, 12), mat);
    shaft.position.y = -0.18;
    g.add(shaft);
    const head = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.48, 12), mat);
    head.position.y = 0.38;
    g.add(head);
    return { group: g, mat };
  }

  const leftArrow = buildArrow3D(0x47e88a);
  leftArrow.group.position.set(-2.55, 5.0, -0.1);
  group.add(leftArrow.group);

  const rightArrow = buildArrow3D(0xffd740);
  rightArrow.group.position.set(2.55, 5.0, -0.1);
  group.add(rightArrow.group);

  const makeSign = (tex, w, h, x, y, z) => {
    const mat = createFlatMaterial(0xffffff, { map: tex, transparent: true, opacity: 0, depthWrite: false });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    mesh.position.set(x, y, z);
    mesh.renderOrder = 10;
    group.add(mesh);
    return { mesh, mat };
  };

  const balanceSign = makeSign(createIconBadgeTexture('balance'), 3.30, 1.02, 0.0, 2.35, 0.72);
  const motorSign = makeSign(
    createLabelSignTexture('MOTOR LISTRIK', { bgColor: '#5BF5A4', subtext: 'KOMPAK & EFISIEN', width: 640, height: 196 }),
    1.80, 0.55, -1.15, 12.68, 0.72
  );
  const ecoSign = makeSign(createIconBadgeTexture('eco_bolt'), 1.88, 0.74, -1.15, 9.75, 0.72);

  // =========================================================================
  // DETERMINISTIC UPDATE AT TIME t (34.05s - 58.00s)
  // =========================================================================
  function update(t, camera, lights) {
    let whipBlurPx = 0;

    // Seesaw motion coordinate s in [-1, +1]:
    // s > 0 -> Cabin UP, Counterweight DOWN
    // s < 0 -> Cabin DOWN, Counterweight UP
    let s = -0.35;
    if (t < 42.80) {
      s = -0.35 + Math.sin((t - 34.05) * 0.9) * 0.12;
    } else if (t < 45.00) {
      // "Saat lift naik, beban ini turun"
      s = THREE.MathUtils.lerp(-0.45, 0.85, smoothstep(43.00, 44.85, t));
    } else if (t < 47.00) {
      // "Saat lift turun, dia naik"
      s = THREE.MathUtils.lerp(0.85, -0.70, smoothstep(45.05, 46.85, t));
    } else {
      // Gentle smooth balanced oscillation!
      s = -0.70 + smoothstep(47.00, 49.00, t) * 0.70 + Math.sin((t - 49.0) * 1.6) * 0.45;
    }

    const midY = 4.25;
    const travel = 2.15;
    const cabinY = midY + s * travel;
    const cwY = midY - s * travel;

    cabinGroup.position.y = cabinY;
    cwGroup.position.y = cwY;

    // Keep pulley & motor rotor strictly coupled to cable displacement!
    pulleyWheel.rotation.z = -s * 1.75;
    motorRotor.rotation.x = (t - 34.05) * 4.2;

    // Stretch left & right cables cleanly between pulley tangent (y=11.55) and hitch tops
    const leftTop = 11.55;
    const leftBot = cabinY + 2.38;
    const leftLen = Math.max(0.2, leftTop - leftBot);
    leftCables.forEach((c) => {
      c.scale.y = leftLen;
      c.position.y = leftBot + leftLen * 0.5;
    });

    const rightTop = 11.55;
    const rightBot = cwY + 2.68;
    const rightLen = Math.max(0.2, rightTop - rightBot);
    rightCables.forEach((c) => {
      c.scale.y = rightLen;
      c.position.y = rightBot + rightLen * 0.5;
    });

    // Protagonist waving inside cabin
    protagonist.updatePose(t, {
      idleAmp: 1.0,
      leftArmZ: 0.25 + Math.sin(t * 4.5) * 0.15,
      rightArmZ: -0.25 - Math.sin(t * 4.5) * 0.15,
    });

    // Reset transient overlays
    leftArrow.group.visible = false;
    rightArrow.group.visible = false;
    balanceSign.mat.opacity = 0;
    motorSign.mat.opacity = 0;
    ecoSign.mat.opacity = 0;
    ecoMat.opacity = 0;

    // Entry whip-pan settle (34.05s - 34.38s)
    let entryWhipX = 0;
    if (t < 34.38) {
      const wp = (t - 34.05) / 0.33;
      entryWhipX = -(1.0 - smoothstep(34.05, 34.38, t)) * 3.8;
      whipBlurPx = Math.sin((1.0 - wp) * Math.PI * 0.5) * 24;
    }

    if (t < 40.45) {
      // SHOT 3A: Reveal opposite side of pulley -> tilt gently down onto BEBAN PENYEIMBANG
      const p = smoothstep(34.50, 39.80, t);
      camera.fov = 42;
      camera.position.set(
        THREE.MathUtils.lerp(1.15, 1.25, p) + entryWhipX,
        THREE.MathUtils.lerp(10.80, 6.20, p),
        THREE.MathUtils.lerp(5.80, 5.45, p)
      );
      camera.lookAt(
        1.20 + entryWhipX,
        THREE.MathUtils.lerp(10.20, 6.00, p),
        -0.85
      );
      lights.setMood('shaft');
    } else if (t < 49.95) {
      // SHOT 3B: Wide Vertical Side-by-Side Seesaw Cutaway!
      const p = smoothstep(40.45, 41.35, t);
      camera.fov = 48;
      camera.position.set(
        THREE.MathUtils.lerp(1.25, 0.0, p),
        THREE.MathUtils.lerp(6.20, 6.50, p),
        THREE.MathUtils.lerp(5.45, 12.20, p)
      );
      camera.lookAt(0.0, 6.35, -0.85);

      // Show dynamic UP/DOWN 3D arrows during 43.0s - 47.0s
      if (t >= 42.95 && t < 47.10) {
        const upPhase = t < 45.00;
        leftArrow.group.visible = true;
        rightArrow.group.visible = true;
        const pulse = Math.sin(t * 10.0) * 0.14;
        leftArrow.group.position.y = cabinY + 1.15 + (upPhase ? pulse : -pulse);
        leftArrow.group.rotation.z = upPhase ? 0 : Math.PI;
        rightArrow.group.position.y = cwY + 1.25 + (upPhase ? -pulse : pulse);
        rightArrow.group.rotation.z = upPhase ? Math.PI : 0;
      }

      // Show Balance Formula Decal during 46.96s - 49.85s
      if (t >= 46.96) {
        const bp = smoothstep(46.96, 47.40, t) * (1.0 - smoothstep(49.55, 49.92, t));
        balanceSign.mat.opacity = bp;
        balanceSign.mesh.scale.setScalar(0.88 + 0.12 * bp);
      }
      lights.setMood('shaft');
    } else {
      // SHOT 3C: Close-Up Compact MOTOR LISTRIK + Eco Lightning Particles!
      const p = smoothstep(49.95, 51.35, t);
      const gentlePush = smoothstep(51.35, 57.50, t);

      let exitWhipX = 0;
      if (t >= 57.66) {
        const wp = (t - 57.66) / 0.34;
        exitWhipX = smoothstep(57.66, 58.00, t) * 4.8;
        whipBlurPx = Math.max(whipBlurPx, Math.sin(wp * Math.PI) * 28);
      }

      camera.fov = 44;
      camera.position.set(
        THREE.MathUtils.lerp(0.0, -1.12, p) + exitWhipX,
        THREE.MathUtils.lerp(6.50, 11.25, p),
        THREE.MathUtils.lerp(12.20, 6.20, p) - gentlePush * 0.45
      );
      camera.lookAt(
        THREE.MathUtils.lerp(0.0, -1.12, p) + exitWhipX,
        THREE.MathUtils.lerp(6.35, 11.20, p),
        -0.45
      );

      const mFade = smoothstep(50.65, 51.20, t);
      motorSign.mat.opacity = mFade;
      const eFade = smoothstep(53.40, 54.00, t);
      ecoSign.mat.opacity = eFade;
      ecoMat.opacity = mFade * 0.85;

      ecoParticles.forEach((ep) => {
        const a = ep.angle + t * ep.speed;
        ep.mesh.position.set(
          Math.cos(a) * ep.rad * 0.9,
          Math.sin(a) * ep.rad * 0.75,
          0.35 + Math.sin(a * 2.0) * 0.25
        );
      });

      lights.setMood('eco');
    }

    camera.updateProjectionMatrix();
    return { whipBlurPx };
  }

  return { group, update };
}
