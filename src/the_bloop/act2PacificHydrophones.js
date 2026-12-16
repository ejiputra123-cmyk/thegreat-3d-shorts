import * as THREE from 'three';
import {
  createToonMaterial,
  createMetallicMaterial,
  createFlatMaterial,
  createLightHaloSprite,
} from '../toonMaterials.js';
import { createSeabedRockTexture } from './bloopTextures.js';
import {
  createFramedDiegeticPlaque,
  createOceanCutawayTank,
  createBlueWhaleCompound,
} from './bloopProps.js';

/**
 * BABAK 2 (19.10s - 33.88s) — Diorama Samudra Pasifik Cutaway: Hidrofon 5.000 km vs Paus Biru
 * Tactile 3D miniature ocean cutaway slab with:
 * - 3 compound moored underwater hydrophones emitting synced cyan sonar wave rings
 * - Physical gantry-mounted diegetic plaque "5.000 KM" cleanly in y = 14%..24%
 * - Anatomically coherent compound Blue Whale emitting small sound ripples dwarfed by giant Bloop rings!
 * - Geological strata cutaway plinth occupying sterile subtitle lane y = 64%..76%
 */
export function createBloopAct2Scene() {
  const group = new THREE.Group();
  group.name = 'act2_pacific_hydrophones';

  // 1. TACTILE 3D OCEAN CUTAWAY TANK (width 3.9, depth 2.4, seabedHeight 0.82, waterHeight 2.55)
  const tank = createOceanCutawayTank({
    width: 3.9,
    depth: 2.4,
    seabedHeight: 0.82,
    waterHeight: 2.55,
    waterColor: 0x0b4c7a,
    waterOpacity: 0.18,
    surfaceColor: 0x38bdf8,
  });
  group.add(tank.group);

  // Subtle dark studio stage floor beneath diorama tank so nothing floats in void
  const studioTable = new THREE.Mesh(
    new THREE.BoxGeometry(11.0, 0.25, 8.5),
    createToonMaterial(0x0b1624, { roughness: 0.90, outline: false })
  );
  studioTable.position.set(0, -0.325, 0);
  studioTable.receiveShadow = true;
  group.add(studioTable);

  // 2. SEABED RELIEF BOULDERS & KELP (3-Layer Depth inside tank!)
  const rockMat = createToonMaterial(0xffffff, {
    map: createSeabedRockTexture('#2c4457', '#14222e', 1, 1),
    roughness: 0.88,
    outlineThickness: 0.0026,
  });
  const boulderSpecs = [
    [-1.42, 0.82, 0.55, 0.34],
    [-1.12, 0.82, 0.72, 0.22],
    [-0.25, 0.82, -0.58, 0.42],
    [0.12, 0.82, -0.68, 0.28],
    [1.36, 0.82, 0.48, 0.36],
    [1.06, 0.82, 0.66, 0.20],
    [0.55, 0.82, -0.62, 0.26],
  ];
  boulderSpecs.forEach(([bx, by, bz, r]) => {
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), rockMat);
    rock.scale.set(1.25, 0.68, 1.05);
    rock.position.set(bx, by + r * 0.32, bz);
    rock.castShadow = true;
    rock.receiveShadow = true;
    group.add(rock);
  });

  // Underwater kelp tufts in foreground corners
  const kelpMat = createToonMaterial(0x1e6b52, { roughness: 0.82, outlineThickness: 0.0020 });
  const kelpStalks = [];
  [[-1.58, 0.82, 0.82], [-1.46, 0.82, 0.90], [1.54, 0.82, 0.78], [1.42, 0.82, 0.88]].forEach(([kx, ky, kz], idx) => {
    const stalk = new THREE.Mesh(new THREE.CapsuleGeometry(0.032, 0.42 + (idx % 2) * 0.14, 4, 8), kelpMat);
    stalk.position.set(kx, ky + 0.24, kz);
    group.add(stalk);
    kelpStalks.push({ mesh: stalk, phase: idx * 1.4 });
  });

  // 3. DIEGETIC GANTRY PLAQUE "5.000 KM" MOUNTED PHYSICALLY ON BACK TANK POSTS (y = 14%..22%, well below TheGreat!)
  const metalPostMat = createMetallicMaterial(0x64748b, { roughness: 0.36, metalness: 0.78, outlineThickness: 0.0022 });
  [-0.82, 0.82].forEach((px) => {
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 0.56, 10), metalPostMat);
    mast.position.set(px, tank.surfaceY + 0.28, -1.16);
    group.add(mast);
  });
  const distPlaque = createFramedDiegeticPlaque('5.000 KM', 'JANGKAUAN MIKROFON BAWAH LAUT', {
    width: 1.92,
    height: 0.52,
    depth: 0.065,
    frameColor: 0x38bdf8,
    bgHex: '#0b1e33',
    borderHex: '#38bdf8',
    titleHex: '#ffe066',
    subHex: '#bae6fd',
  });
  distPlaque.position.set(0.02, tank.surfaceY + 0.44, -1.16);
  group.add(distPlaque);

  // 4. THREE COMPOUND MOORED HYDROPHONES (5+ sub-parts each: anchor, cable, sensor cage, buoy, glowing beacon!)
  const hydroGroup = new THREE.Group();
  group.add(hydroGroup);

  const buoyOrange = createToonMaterial(0xf97316, { roughness: 0.52, outlineThickness: 0.0024 });
  const hydroSteel = createMetallicMaterial(0x94a3b8, { roughness: 0.32, metalness: 0.82, outlineThickness: 0.0022 });
  const darkAnchor = createToonMaterial(0x1e293b, { roughness: 0.78, outlineThickness: 0.0024 });
  const sensorCyanMat = createToonMaterial(0x22d3ee, {
    emissive: 0x06b6d4,
    emissiveIntensity: 0.85,
    outlineThickness: 0.0020,
  });

  const hydroPositions = [
    { x: -1.32, z: -0.22, sensorY: 1.85 },
    { x: 0.04, z: -0.48, sensorY: 2.02 },
    { x: 1.32, z: -0.18, sensorY: 1.88 },
  ];

  const hydroRings = [];
  const hydroHalos = [];

  hydroPositions.forEach((hp, idx) => {
    const hUnit = new THREE.Group();
    hUnit.position.set(hp.x, tank.seabedTopY, hp.z);

    // Weighted seabed concrete anchor block
    const anchor = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.19, 0.14, 8), darkAnchor);
    anchor.position.y = 0.07;
    anchor.castShadow = true;
    hUnit.add(anchor);

    // Vertical mooring cable up to near surface
    const cableH = tank.surfaceY - tank.seabedTopY - 0.10;
    const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, cableH, 8), darkAnchor);
    cable.position.y = cableH * 0.5 + 0.07;
    hUnit.add(cable);

    // Compound midwater acoustic hydrophone sensor pod
    const relSensorY = hp.sensorY - tank.seabedTopY;
    const podTop = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.05, 14), hydroSteel);
    podTop.position.y = relSensorY + 0.13;
    hUnit.add(podTop);
    const podBot = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.05, 14), hydroSteel);
    podBot.position.y = relSensorY - 0.13;
    hUnit.add(podBot);
    const podCore = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.064, 0.22, 16), sensorCyanMat);
    podCore.position.y = relSensorY;
    hUnit.add(podCore);

    // Protective wire ribs around acoustic core
    for (let r = 0; r < 4; r++) {
      const a = (r / 4) * Math.PI * 2;
      const rib = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.24, 6), hydroSteel);
      rib.position.set(Math.cos(a) * 0.078, relSensorY, Math.sin(a) * 0.078);
      hUnit.add(rib);
    }

    // Floating surface orange NOAA sonar buoy with antenna
    const buoyY = tank.surfaceY - tank.seabedTopY - 0.04;
    const buoy = new THREE.Mesh(new THREE.SphereGeometry(0.135, 16, 12), buoyOrange);
    buoy.scale.set(1.0, 0.82, 1.0);
    buoy.position.y = buoyY;
    buoy.castShadow = true;
    hUnit.add(buoy);
    const buoyMast = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.22, 8), hydroSteel);
    buoyMast.position.y = buoyY + 0.16;
    hUnit.add(buoyMast);

    const halo = createLightHaloSprite(0x22d3ee, 0.65, 0.55);
    halo.position.set(0, relSensorY, 0);
    hUnit.add(halo);
    hydroHalos.push(halo);

    // Expanding 3D cyan sonar rings around each hydrophone!
    for (let k = 0; k < 2; k++) {
      const ringMat = createFlatMaterial(0x38f2ff, {
        transparent: true,
        opacity: 0.72,
        depthWrite: false,
      });
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.018, 8, 32), ringMat);
      ring.position.set(hp.x, hp.sensorY, hp.z);
      group.add(ring);
      hydroRings.push({ mesh: ring, phase: idx * 0.12 + k * 0.50 });
    }

    hydroGroup.add(hUnit);
  });

  // Glowing 5.000 KM distance dashed span line connecting left buoy to right buoy
  const spanDots = [];
  for (let i = 0; i <= 14; i++) {
    const f = i / 14;
    const dot = new THREE.Mesh(
      new THREE.SphereGeometry(0.032, 8, 6),
      createFlatMaterial(0xffe066, { transparent: true, opacity: 0.85 })
    );
    dot.position.set(THREE.MathUtils.lerp(-1.32, 1.32, f), tank.surfaceY + 0.04 + Math.sin(f * Math.PI) * 0.06, -0.22);
    group.add(dot);
    spanDots.push(dot);
  }

  // 5. HERO COMPOUND BLUE WHALE (Swims through midground during 26.8s - 33.8s!)
  const whale = createBlueWhaleCompound();
  whale.group.scale.setScalar(0.92);
  whale.group.position.set(-2.2, 2.38, 0.28);
  group.add(whale.group);

  // Small blue whale vocalization rings (intentionally modest so Bloop wave dwarfs them!)
  const whaleRings = [];
  for (let i = 0; i < 3; i++) {
    const wm = createFlatMaterial(0x93c5fd, { transparent: true, opacity: 0.0, depthWrite: false });
    const wr = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.014, 8, 24), wm);
    wr.rotation.y = Math.PI / 2;
    group.add(wr);
    whaleRings.push({ mesh: wr, phase: i / 3 });
  }

  // GIANT "THE BLOOP" LOW-FREQUENCY ACOUSTIC SHOCKWAVE RINGS (dwarfs the Blue Whale!)
  const bloopRings = [];
  for (let i = 0; i < 4; i++) {
    const bm = createFlatMaterial(i % 2 === 0 ? 0x22f5d8 : 0xffe055, {
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
    });
    const br = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.036, 10, 44), bm);
    br.position.set(-0.25, 1.38, -0.12);
    group.add(br);
    bloopRings.push({ mesh: br, phase: i / 4 });
  }

  const bloopSourceHalo = createLightHaloSprite(0x22f5d8, 1.6, 0.38);
  bloopSourceHalo.position.set(-0.25, 1.38, -0.12);
  group.add(bloopSourceHalo);

  // Rising underwater micro-bubbles
  const bubbles = [];
  const bubbleMat = createFlatMaterial(0xd8f3ff, { transparent: true, opacity: 0.45, depthWrite: false });
  for (let i = 0; i < 20; i++) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.022 + (i % 3) * 0.010, 8, 6), bubbleMat);
    b.userData = {
      x: -1.6 + ((i * 0.67) % 3.2),
      z: -0.8 + ((i * 0.43) % 1.6),
      speed: 0.35 + (i % 4) * 0.12,
      off: i * 0.27,
    };
    group.add(b);
    bubbles.push(b);
  }

  // -------------------------------------------------------------------------
  // 6. DETERMINISTIC ANIMATION UPDATE (19.10s - 33.88s)
  // -------------------------------------------------------------------------
  function update(t, camera, lights, whipBlurNode) {
    const lt = Math.max(0, t - 19.10);
    lights.setMood('deepSeaVent');
    // Tune underwater lighting for rich ocean turquoise key + golden-cyan contrast
    lights.keyLight.color.setHex(0xb8ecff);
    lights.keyLight.intensity = 1.48;
    lights.rimLight.color.setHex(0x38bdf8);
    lights.rimLight.intensity = 1.10;
    lights.practicalLight.color.setHex(0x22f5d8);
    lights.practicalLight.intensity = 10.5;
    lights.practicalLight.position.set(-0.25, 1.65, 0.25);

    tank.updateWaves(t);

    kelpStalks.forEach(({ mesh, phase }) => {
      mesh.rotation.z = Math.sin(t * 2.1 + phase) * 0.14;
    });

    bubbles.forEach((b) => {
      const cyc = (lt * b.userData.speed + b.userData.off) % 1.0;
      b.position.set(
        b.userData.x + Math.sin(t * 2.6 + b.userData.off) * 0.05,
        tank.seabedTopY + 0.12 + cyc * 2.35,
        b.userData.z
      );
    });

    // Synced cyan sonar pings across all 3 hydrophones!
    const hydroActive = t >= 20.2;
    hydroRings.forEach(({ mesh, phase }) => {
      if (!hydroActive) {
        mesh.visible = false;
        return;
      }
      mesh.visible = true;
      const cyc = (lt * 0.72 + phase) % 1.0;
      mesh.scale.setScalar(0.35 + cyc * 2.95);
      mesh.material.opacity = (1.0 - cyc) * 0.78;
    });
    hydroHalos.forEach((h, i) => {
      h.material.opacity = 0.35 + 0.35 * Math.sin(t * 6.0 + i);
    });

    // Span line highlights on "sejauh lima ribu kilometer!" (24.8 - 27.4s)
    const spanBoost = t >= 24.5 && t <= 27.8 ? 1.0 : 0.45;
    spanDots.forEach((d, idx) => {
      const pulse = 0.75 + 0.25 * Math.sin(t * 7.0 - idx * 0.5);
      d.scale.setScalar(spanBoost * pulse * 1.15);
      d.material.opacity = spanBoost * 0.9;
    });

    // Blue Whale glides smoothly across midground during 26.2s - 33.88s!
    const whaleP = THREE.MathUtils.clamp((t - 26.2) / 7.2, 0, 1);
    whale.group.visible = t >= 25.8;
    whale.group.position.set(
      THREE.MathUtils.lerp(-1.95, 0.95, whaleP),
      2.38 + Math.sin(t * 1.8) * 0.08,
      0.34
    );
    whale.group.rotation.y = -0.14;
    whale.animateSwim(t);

    // Small Blue Whale vocal rings (28.0s+)
    whaleRings.forEach(({ mesh, phase }) => {
      if (t < 27.6) {
        mesh.visible = false;
        return;
      }
      mesh.visible = true;
      const cyc = (lt * 1.15 + phase) % 1.0;
      mesh.position.set(whale.group.position.x + 0.56 + cyc * 0.55, whale.group.position.y + 0.02, whale.group.position.z);
      mesh.scale.setScalar(0.4 + cyc * 1.55);
      mesh.material.opacity = (1.0 - cyc) * 0.72;
    });

    // GIANT Bloop shockwave rings erupting & completely dwarfing the Blue Whale (28.2s - 33.8s!)
    const bloopStrong = t >= 28.0 ? 1.0 : 0.35;
    bloopRings.forEach(({ mesh, phase }) => {
      const cyc = (lt * 0.55 + phase) % 1.0;
      mesh.visible = true;
      mesh.scale.setScalar(0.35 + cyc * (t >= 28.0 ? 3.8 : 2.1));
      mesh.material.opacity = (1.0 - cyc) * 0.85 * bloopStrong;
    });
    bloopSourceHalo.scale.setScalar(1.3 + Math.sin(t * 5.0) * 0.35 + bloopStrong * 0.6);

    // Camera: 3/4 Slow Arc across full tactile cutaway tank (all 3 hydrophones + whale + plaque below watermark!)
    const arcP = THREE.MathUtils.clamp(lt / 14.4, 0, 1);
    const ease = arcP * arcP * (3 - 2 * arcP);
    let camX = THREE.MathUtils.lerp(1.48, 0.88, ease);
    let camY = THREE.MathUtils.lerp(2.74, 2.58, ease);
    let camZ = THREE.MathUtils.lerp(7.55, 7.12, ease);
    let lookX = THREE.MathUtils.lerp(-0.02, 0.04, ease);
    let lookY = 1.98;
    let lookZ = -0.10;

    // Fast Whip-Pan In (19.10 - 19.34s)
    if (lt < 0.24) {
      const wp = 1.0 - lt / 0.24;
      camX -= wp * wp * 2.6;
      lookX -= wp * wp * 4.8;
      if (whipBlurNode) {
        whipBlurNode.setAttribute('stdDeviation', `${(wp * 32).toFixed(1)} 0`);
      }
    }
    // Fast Whip-Pan Out (33.58 - 33.88s)
    if (t >= 33.58) {
      const wp = THREE.MathUtils.clamp((t - 33.58) / 0.30, 0, 1);
      camX += wp * wp * 2.8;
      lookX += wp * wp * 5.2;
      if (whipBlurNode) {
        whipBlurNode.setAttribute('stdDeviation', `${(Math.sin(wp * Math.PI) * 34).toFixed(1)} 0`);
      }
    }

    camera.position.set(camX, camY, camZ);
    camera.lookAt(lookX, lookY, lookZ);
  }

  return { group, update };
}
