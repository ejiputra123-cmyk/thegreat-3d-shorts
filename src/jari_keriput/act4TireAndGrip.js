import * as THREE from 'three';
import {
  createToonMaterial,
  createMetallicMaterial,
  createGlossyLiquidMaterial,
  createSoftContactShadow,
} from '../toonMaterials.js';
import {
  createWorkshopBrickTexture,
  createWetAsphaltTexture,
} from './jariTextures.js';
import {
  createRainTire3D,
  createBrassDeskLamp3D,
  createDiegeticBathSign,
} from './jariProps.js';

function clamp01(x) { return Math.max(0, Math.min(1, x)); }
function smoothstep(a, b, x) { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); }
function lerp(a, b, t) { return a + (b - a) * t; }

/**
 * Oversized 3D Sculpted Wrinkled Fingertip Pad showing deep parallel drainage grooves (Shot 4A).
 */
function createFingerPadModel() {
  const g = new THREE.Group();
  const skinMat = createToonMaterial(0xf5c8a2, { roughness: 0.75, outlineThickness: 0.0028 });
  const grooveMat = createToonMaterial(0xb0754e, { roughness: 0.85, outlineThickness: 0.0018 });
  const nailMat = createToonMaterial(0xfee2e2, { roughness: 0.45, outlineThickness: 0.002 });

  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.56, 10, 18), skinMat);
  body.rotation.x = Math.PI / 2;
  body.scale.set(1.12, 1.0, 0.86);
  g.add(body);

  // Subtle fingernail on top-back face
  const nail = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.20, 0.04, 14), nailMat);
  nail.position.set(0, 0.22, -0.18);
  nail.scale.set(1.0, 1.0, 1.25);
  g.add(nail);

  // 6 Pronounced parallel drainage groove ribs along finger pad surface!
  for (let i = 0; i < 6; i++) {
    const z = -0.22 + i * 0.10;
    const rib = new THREE.Mesh(new THREE.TorusGeometry(0.275, 0.022, 8, 22, Math.PI * 0.92), grooveMat);
    rib.position.set(0, 0.0, z);
    rib.rotation.z = -Math.PI * 0.04;
    g.add(rib);
  }

  g.traverse((c) => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } });
  return g;
}

/**
 * ACT 4 (45.82s - 61.50s):
 * - Shot 4A (45.82 - 53.35s): Workshop Comparison — Wrinkled Finger Grooves vs Spinning Rain Tire!
 * - Shot 4B (53.35 - 61.50s): Macro Wet River Stone Grip — Wrinkled Pincer Drains Water & Lifts Stone!
 */
export function createJariAct4Scene() {
  const group = new THREE.Group();
  group.name = 'jari_act4_tire_and_grip';

  // Shared Industrial Brick Workshop Walls + Steel-Wood Bench
  const brickMat = createToonMaterial(0xffffff, {
    map: createWorkshopBrickTexture(),
    roughness: 0.84,
    outlineThickness: 0.0001,
  });
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(11, 6.2, 0.3), brickMat);
  backWall.position.set(0, 2.8, -2.25);
  backWall.receiveShadow = true;
  backWall.userData.noOutline = true;
  group.add(backWall);

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.3, 6.2, 9), brickMat);
  leftWall.position.set(-2.95, 2.8, 1.0);
  leftWall.receiveShadow = true;
  leftWall.userData.noOutline = true;
  group.add(leftWall);

  const benchMat = createToonMaterial(0x7c5438, { roughness: 0.78, outlineThickness: 0.0028 });
  const steelMat = createMetallicMaterial(0x475569, { roughness: 0.38, metalness: 0.80 });
  const tableTop = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.14, 2.1), benchMat);
  tableTop.position.set(0, 0.86, 0.15);
  tableTop.castShadow = true;
  tableTop.receiveShadow = true;
  group.add(tableTop);

  // Foreground Workshop Wrench + Warm Practical Brass Lamp
  const deskLamp = createBrassDeskLamp3D(7.8);
  deskLamp.group.position.set(-1.45, 0.93, -0.35);
  deskLamp.group.rotation.y = -0.35;
  group.add(deskLamp.group);

  const wrench = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.035, 0.08), steelMat);
  wrench.position.set(-0.98, 0.945, 0.82);
  wrench.rotation.y = 0.42;
  wrench.castShadow = true;
  group.add(wrench);

  // Glossy Clearcoat Water Puddle Sheen across Bench Center
  const puddleMat = createGlossyLiquidMaterial(0x38bdf8, {
    transparent: true,
    opacity: 0.42,
    clearcoat: 1.0,
    roughness: 0.06,
    outline: false,
  });
  const puddle = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.05, 0.015, 22), puddleMat);
  puddle.scale.set(1.25, 1.0, 0.78);
  puddle.position.set(0.05, 0.938, 0.25);
  puddle.userData.noOutline = true;
  group.add(puddle);

  // =========================================================================
  // SUB-SCENE 4A: SIDE-BY-SIDE ALUR JARI vs ALUR BAN HUJAN (45.82 - 53.35s)
  // =========================================================================
  const compGroup = new THREE.Group();
  group.add(compGroup);

  // Left Pedestal: Wrinkled Finger Pad Model
  const leftPed = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.16, 16), steelMat);
  leftPed.position.set(-0.44, 1.01, 0.12);
  leftPed.castShadow = true;
  compGroup.add(leftPed);

  const fingerPad = createFingerPadModel();
  fingerPad.position.set(-0.44, 1.32, 0.12);
  fingerPad.rotation.set(0.35, 0.28, 0.05);
  fingerPad.scale.setScalar(0.84);
  compGroup.add(fingerPad);

  // Right Pedestal: Wet Asphalt Block + Spinning Rain Tire
  const asphaltMat = createToonMaterial(0xffffff, {
    map: createWetAsphaltTexture(),
    roughness: 0.32,
    envMapIntensity: 0.85,
    outlineThickness: 0.0024,
  });
  const asphaltBlock = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.16, 0.66), asphaltMat);
  asphaltBlock.position.set(0.46, 1.01, 0.12);
  asphaltBlock.castShadow = true;
  asphaltBlock.receiveShadow = true;
  compGroup.add(asphaltBlock);

  const rainTire = createRainTire3D();
  rainTire.position.set(0.46, 1.48, 0.12);
  rainTire.rotation.y = -0.35;
  rainTire.scale.setScalar(0.76);
  compGroup.add(rainTire);

  // Diegetic Signs cleanly in top zone y = 16%-30% inside frame margins
  const signLeft = createDiegeticBathSign('ALUR JARI', '', 0.78, 0.34, {
    bgTop: '#fff7ed', bgBot: '#fed7aa', border: '#9a3412', text1: '#7c2d12',
  });
  signLeft.position.set(-0.46, 2.18, -0.32);
  signLeft.rotation.y = 0.12;
  compGroup.add(signLeft);

  const signRight = createDiegeticBathSign('ALUR BAN', 'HUJAN', 0.78, 0.38, {
    bgTop: '#f0f9ff', bgBot: '#bae6fd', border: '#0369a1', text1: '#0f172a', text2: '#0284c7',
  });
  signRight.position.set(0.46, 2.18, -0.32);
  signRight.rotation.y = -0.14;
  compGroup.add(signRight);

  // 20 Glossy Blue Water Particles streaming down & draining sideways out of both groove sets!
  const dropMat = createGlossyLiquidMaterial(0x38bdf8, {
    transparent: true,
    opacity: 0.86,
    clearcoat: 1.0,
    outlineThickness: 0.0018,
  });
  const streamDrops = [];
  for (let i = 0; i < 20; i++) {
    const d = new THREE.Mesh(new THREE.SphereGeometry(0.038, 10, 8), dropMat);
    compGroup.add(d);
    streamDrops.push({ mesh: d, isTire: i >= 10, side: i % 2 === 0 ? -1 : 1, phase: (i % 10) / 10 });
  }

  // =========================================================================
  // SUB-SCENE 4B: MACRO WET RIVER STONE GRIP DEMO (53.35 - 61.50s)
  // =========================================================================
  const gripGroup = new THREE.Group();
  gripGroup.visible = false;
  group.add(gripGroup);

  const stoneShadow = createSoftContactShadow(0.62, 0.50, 0.52);
  stoneShadow.position.set(0.05, 0.942, 0.14);
  gripGroup.add(stoneShadow);

  // Glossy Wet Dark-Slate River Stone
  const stoneMat = createGlossyLiquidMaterial(0x475569, {
    roughness: 0.14,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    outlineThickness: 0.0030,
  });
  const riverStone = new THREE.Mesh(new THREE.SphereGeometry(0.36, 22, 16), stoneMat);
  riverStone.scale.set(1.22, 0.68, 1.02);
  riverStone.position.set(0.05, 1.18, 0.14);
  riverStone.castShadow = true;
  riverStone.receiveShadow = true;
  gripGroup.add(riverStone);

  // Articulated 3D Wrinkled Pincer (Thumb + Index Finger gripping stone!)
  const pincerGroup = new THREE.Group();
  pincerGroup.position.set(0.05, 1.85, 0.14);
  gripGroup.add(pincerGroup);

  const skinMat = createToonMaterial(0xf5c8a2, { roughness: 0.76, outlineThickness: 0.0028 });
  const ridgeMat = createToonMaterial(0xb0754e, { roughness: 0.85, outlineThickness: 0.002 });

  function buildPincerFinger(xOff, rotZ) {
    const fg = new THREE.Group();
    fg.position.set(xOff, 0.28, 0);
    fg.rotation.z = rotZ;
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.105, 0.42, 8, 14), skinMat);
    arm.position.y = -0.18;
    arm.castShadow = true;
    fg.add(arm);
    [0.14, 0.22, 0.30].forEach((ry) => {
      const gr = new THREE.Mesh(new THREE.TorusGeometry(0.108, 0.015, 6, 16), ridgeMat);
      gr.rotation.x = Math.PI / 2;
      gr.position.y = -ry;
      fg.add(gr);
    });
    return fg;
  }

  const leftFinger = buildPincerFinger(-0.46, 0.14);
  const rightFinger = buildPincerFinger(0.46, -0.14);
  pincerGroup.add(leftFinger, rightFinger);

  // Diegetic Sign: "CENGKERAMAN KUAT!" positioned clearly above raised pincer in y = 14%-26%
  const gripSign = createDiegeticBathSign('CENGKERAMAN', 'KUAT!', 1.10, 0.44, {
    bgTop: '#ecfdf5', bgBot: '#a7f3d0', border: '#047857', text1: '#064e3b', text2: '#059669',
  });
  gripSign.position.set(0.06, 2.54, -0.52);
  gripSign.rotation.y = -0.10;
  gripGroup.add(gripSign);

  // 16 Glossy Blue Water Drops Squeezed Outward Through Grooves!
  const squeezeDrops = [];
  for (let i = 0; i < 16; i++) {
    const d = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), dropMat);
    d.visible = false;
    gripGroup.add(d);
    squeezeDrops.push(d);
  }

  // =========================================================================
  // DETERMINISTIC UPDATE (t in [45.82, 61.50])
  // =========================================================================
  function update(t, camera, lightsController, whipBlurNode) {
    lightsController.setMood('labBright');
    deskLamp.lampLight.intensity = 7.8 + Math.sin(t * 7.0) * 0.2;

    const isGrip = t >= 53.35;
    compGroup.visible = !isGrip;
    gripGroup.visible = isGrip;

    let whipPeak = 0;
    if (t <= 46.02) whipPeak = 1.0 - smoothstep(45.82, 46.02, t);
    else if (t >= 53.18 && t <= 53.54) whipPeak = Math.sin(((t - 53.18) / 0.36) * Math.PI);
    else if (t >= 61.28) whipPeak = smoothstep(61.28, 61.50, t);
    if (whipBlurNode) {
      whipBlurNode.setAttribute('stdDeviation', `${(whipPeak * 26).toFixed(1)} 0`);
    }

    if (!isGrip) {
      const u = clamp01((t - 45.82) / (53.35 - 45.82));
      // Spin rain tire continuously so rain channels pump water outward
      rainTire.rotation.z = -(t - 45.82) * 2.8;

      streamDrops.forEach((sd) => {
        const ph = (t * 0.95 + sd.phase) % 1.0;
        const baseX = sd.isTire ? 0.46 : -0.44;
        const baseY = sd.isTire ? 1.66 : 1.52;
        if (ph < 0.45) {
          const f = ph / 0.45;
          sd.mesh.position.set(baseX + sd.side * 0.08 * f, lerp(baseY + 0.42, baseY, f), 0.14 + (sd.phase - 0.5) * 0.12);
          sd.mesh.scale.setScalar(0.95);
        } else {
          const f = (ph - 0.45) / 0.55;
          sd.mesh.position.set(
            baseX + sd.side * (0.08 + f * 0.36),
            baseY - f * f * 0.46,
            0.14 + (sd.phase - 0.5) * 0.22
          );
          sd.mesh.scale.setScalar(Math.max(0.05, 0.95 * (1.0 - f * 0.55)));
        }
      });

      const whipSlideIn = t <= 46.02 ? (1.0 - smoothstep(45.82, 46.02, t)) * -1.8 : 0;
      camera.position.set(lerp(1.28, 1.06, u) + whipSlideIn, lerp(2.08, 1.94, u), lerp(4.78, 4.35, u));
      camera.lookAt(0.02 + whipSlideIn * 0.4, 1.48, 0.05);
    } else {
      const u = clamp01((t - 53.35) / (61.50 - 53.35));
      const descend = smoothstep(53.6, 55.6, t);
      const clampClose = smoothstep(55.2, 56.6, t);
      const liftUp = smoothstep(57.2, 60.4, t);

      const pincerY = lerp(1.92, 1.42, descend) + liftUp * 0.38;
      pincerGroup.position.y = pincerY;
      leftFinger.position.x = lerp(-0.50, -0.35, clampClose);
      rightFinger.position.x = lerp(0.50, 0.35, clampClose);

      // Stone rises solidly inside the wrinkled grip without blocking sign above!
      riverStone.position.y = 1.18 + liftUp * 0.38;
      stoneShadow.scale.setScalar(lerp(1.0, 0.72, liftUp));
      stoneShadow.material.opacity = lerp(0.52, 0.25, liftUp);

      gripSign.visible = t >= 57.3;
      const gs = smoothstep(57.3, 57.7, t);
      gripSign.scale.setScalar(Math.max(0.001, gs));

      // Water droplets squeezed out sideways between 55.8s and 58.6s
      squeezeDrops.forEach((d, idx) => {
        if (t >= 55.8 && t <= 58.8) {
          d.visible = true;
          const st = ((t - 55.8) * 1.1 + idx * 0.12) % 1.0;
          const ang = (idx / 16) * Math.PI * 2;
          const rad = 0.28 + st * 0.68;
          d.position.set(
            0.05 + Math.cos(ang) * rad,
            Math.max(0.95, 1.24 + Math.sin(st * Math.PI) * 0.16 - st * 0.32),
            0.14 + Math.sin(ang) * rad * 0.72
          );
          d.scale.setScalar(Math.max(0.05, 1.0 - st * 0.7));
        } else {
          d.visible = false;
        }
      });

      const whipSlideOut = t >= 61.28 ? smoothstep(61.28, 61.50, t) * 2.2 : 0;
      camera.position.set(lerp(1.36, 1.08, u) + whipSlideOut, lerp(2.04, 1.94, u), lerp(4.24, 3.82, u));
      camera.lookAt(0.05 + whipSlideOut * 0.4, lerp(1.38, 1.56, liftUp), 0.08);
    }
  }

  return { group, update };
}
