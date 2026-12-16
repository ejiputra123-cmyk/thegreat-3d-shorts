import * as THREE from 'three';
import {
  createToonMaterial,
  createFlatMaterial,
  createLightHaloSprite,
  addCrispEdges,
} from '../toonMaterials.js';
import {
  createGlacierIceTexture,
  createSeabedRockTexture,
} from './bloopTextures.js';
import { createOceanCutawayTank } from './bloopProps.js';

/**
 * BABAK 5 (63.10s - 81.08s) — Patahan Gletser Antartika: Gempa Es Raksasa (Icequake)
 * Tactile 3D cross-section diorama showing:
 * - Above water: towering faceted Antarctic glacier shelf with snow caps & glowing cyan fracture seam
 * - Below water: submerged city-sized ice keel resting on rocky seabed, shearing & scraping free
 * - Climax: multi-layered concentric 3D acoustic shockwave rings racing through the deep ocean!
 */
export function createBloopAct5Scene() {
  const group = new THREE.Group();
  group.name = 'act5_antarctic_icequake';

  // 1. TACTILE OCEAN + SEABED CUTAWAY TANK (width 4.2, depth 2.5, seabed 0.78, water 2.05 -> surfaceY = 2.83)
  const tank = createOceanCutawayTank({
    width: 4.2,
    depth: 2.5,
    seabedHeight: 0.78,
    waterHeight: 2.05,
    waterColor: 0x093e66,
    waterOpacity: 0.22,
    surfaceColor: 0x67d3fa,
  });
  group.add(tank.group);

  // Dark stage base below tank
  const stageBase = new THREE.Mesh(
    new THREE.BoxGeometry(12.0, 0.25, 9.0),
    createToonMaterial(0x091321, { roughness: 0.90, outline: false })
  );
  stageBase.position.set(0, -0.325, 0);
  stageBase.receiveShadow = true;
  group.add(stageBase);

  // Background distant polar mountain peaks & sky clouds (Layer 3 Depth!)
  const distantIceMat = createToonMaterial(0x7fb8dc, { roughness: 0.85, outlineThickness: 0.0022 });
  [
    [-2.4, 3.3, -3.4, 1.3, 1.9],
    [-0.5, 3.5, -4.1, 1.6, 2.3],
    [1.9, 3.2, -3.6, 1.4, 1.8],
  ].forEach(([mx, my, mz, r, h]) => {
    const peak = new THREE.Mesh(new THREE.ConeGeometry(r, h, 5), distantIceMat);
    peak.position.set(mx, my, mz);
    group.add(peak);
  });

  // Seabed rocks under glacier keel
  const rockMat = createToonMaterial(0xffffff, {
    map: createSeabedRockTexture('#273b4d', '#111d29', 1, 1),
    roughness: 0.90,
    outlineThickness: 0.0026,
  });
  [
    [-1.45, 0.82, 0.58, 0.30],
    [-0.45, 0.82, 0.65, 0.24],
    [0.85, 0.82, 0.52, 0.34],
    [1.52, 0.82, -0.32, 0.36],
  ].forEach(([rx, ry, rz, r]) => {
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), rockMat);
    rock.scale.set(1.25, 0.62, 1.0);
    rock.position.set(rx, ry + r * 0.25, rz);
    group.add(rock);
  });

  // Materials for faceted Antarctic glacier (above-water snow + crystal ice + deep submerged keel)
  const glacierMat = createToonMaterial(0xffffff, {
    map: createGlacierIceTexture('#bce5fa', '#3d99d4', 1, 2),
    roughness: 0.64,
    outlineThickness: 0.0030,
  });
  const keelMat = createToonMaterial(0xffffff, {
    map: createGlacierIceTexture('#5fb5e3', '#1c6ca3', 1, 2),
    roughness: 0.55,
    outlineThickness: 0.0028,
  });
  const snowCapMat = createToonMaterial(0xf1f8ff, { roughness: 0.86, outlineThickness: 0.0026 });

  // 2. LEFT ANCHORED MAIN GLACIER SHELF (5+ sub-parts, grounded on seabed y = 0.78 up to y = 4.25!)
  const leftGlacier = new THREE.Group();
  leftGlacier.position.set(-1.12, tank.seabedTopY, -0.05);
  group.add(leftGlacier);

  const lKeel = new THREE.Mesh(new THREE.BoxGeometry(1.56, 2.04, 1.62), keelMat);
  lKeel.position.set(0, 1.02, 0);
  lKeel.castShadow = true;
  lKeel.receiveShadow = true;
  addCrispEdges(lKeel, 35, 0x0c2840, 0.55);
  leftGlacier.add(lKeel);

  const lUpper = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.96, 1.56), glacierMat);
  lUpper.position.set(-0.02, 2.52, 0);
  lUpper.castShadow = true;
  lUpper.receiveShadow = true;
  addCrispEdges(lUpper, 35, 0x0e2f4a, 0.55);
  leftGlacier.add(lUpper);

  const lSnow = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.18, 1.62), snowCapMat);
  lSnow.position.set(-0.02, 3.09, 0);
  lSnow.castShadow = true;
  leftGlacier.add(lSnow);

  // Faceted glacier spire ridge on top for silhouette craft
  const lSpire1 = new THREE.Mesh(new THREE.ConeGeometry(0.46, 0.66, 5), glacierMat);
  lSpire1.position.set(-0.34, 3.44, -0.22);
  lSpire1.castShadow = true;
  leftGlacier.add(lSpire1);

  const lSpire2 = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.46, 5), snowCapMat);
  lSpire2.position.set(0.28, 3.36, 0.15);
  leftGlacier.add(lSpire2);

  // Tiny orange research beacon flag atop glacier (gives "city-sized" monumental scale contrast!)
  const flagPole = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.34, 6), createToonMaterial(0x334155, { outline: false }));
  flagPole.position.set(-0.56, 3.34, 0.45);
  leftGlacier.add(flagPole);
  const flagCloth = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.09, 0.015), createToonMaterial(0xf97316, { outlineThickness: 0.0018 }));
  flagCloth.position.set(-0.48, 3.46, 0.45);
  leftGlacier.add(flagCloth);

  // 3. RIGHT CALVING CITY-SIZED ICE SLAB (Shears & scrapes free from seabed at 72.1s!)
  const calvingSlab = new THREE.Group();
  calvingSlab.position.set(0.22, tank.seabedTopY, -0.02);
  group.add(calvingSlab);

  const rKeel = new THREE.Mesh(new THREE.BoxGeometry(1.06, 2.02, 1.48), keelMat);
  rKeel.position.set(0, 1.01, 0);
  rKeel.castShadow = true;
  rKeel.receiveShadow = true;
  addCrispEdges(rKeel, 35, 0x0c2840, 0.55);
  calvingSlab.add(rKeel);

  const rUpper = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.90, 1.44), glacierMat);
  rUpper.position.set(0, 2.47, 0);
  rUpper.castShadow = true;
  addCrispEdges(rUpper, 35, 0x0e2f4a, 0.55);
  calvingSlab.add(rUpper);

  const rSnow = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.16, 1.48), snowCapMat);
  rSnow.position.set(0, 3.00, 0);
  calvingSlab.add(rSnow);

  const rPeak = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.54, 5), glacierMat);
  rPeak.position.set(0.14, 3.32, -0.16);
  rPeak.castShadow = true;
  calvingSlab.add(rPeak);

  // 4. GLOWING CYAN-WHITE FRACTURE CRACK SEAM RACING TOP-TO-BOTTOM (66.2s - 73.5s)
  const crackGroup = new THREE.Group();
  crackGroup.position.set(-0.34, tank.seabedTopY, 0.74);
  group.add(crackGroup);

  const crackMat = createFlatMaterial(0x7df9ff, { transparent: true, opacity: 0.0 });
  const crackSegs = [];
  for (let i = 0; i < 8; i++) {
    const seg = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.44, 0.055), crackMat);
    const y = 3.15 - i * 0.41;
    const xZig = (i % 2 === 0 ? -1 : 1) * 0.06;
    seg.position.set(xZig, y, 0);
    seg.rotation.z = (i % 2 === 0 ? 1 : -1) * 0.24;
    crackGroup.add(seg);
    crackSegs.push(seg);
  }
  const crackHalo = createLightHaloSprite(0x5ef8ff, 1.65, 0.0);
  crackHalo.position.set(-0.34, 2.35, 0.82);
  group.add(crackHalo);

  // 5. SEABED FRICTION IMPACT GLOW & FLOATING ICE DEBRIS CHUNKS
  const keelImpactHalo = createLightHaloSprite(0x38f2ff, 1.9, 0.0);
  keelImpactHalo.position.set(0.15, tank.seabedTopY + 0.18, 0.35);
  group.add(keelImpactHalo);

  const debrisChunks = [];
  for (let i = 0; i < 8; i++) {
    const chunk = new THREE.Mesh(new THREE.DodecahedronGeometry(0.075 + (i % 3) * 0.025, 0), glacierMat);
    chunk.visible = false;
    chunk.userData = {
      vx: 0.45 + (i % 4) * 0.28,
      vy: 0.8 + (i % 3) * 0.45,
      vz: ((i % 3) - 1) * 0.35,
      rot: 3.0 + i,
    };
    group.add(chunk);
    debrisChunks.push(chunk);
  }

  // 6. MULTI-LAYERED CONCENTRIC 3D ACOUSTIC SHOCKWAVE RINGS RACING ACROSS DEEP OCEAN!
  const shockRings = [];
  for (let i = 0; i < 5; i++) {
    const col = i % 2 === 0 ? 0x38f8ff : 0xffe066;
    const mat = createFlatMaterial(col, {
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
    });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.044, 10, 44), mat);
    ring.position.set(0.12, tank.seabedTopY + 0.72, 0.12);
    group.add(ring);
    shockRings.push({ mesh: ring, phase: i / 5 });
  }

  // -------------------------------------------------------------------------
  // 7. DETERMINISTIC ANIMATION UPDATE (63.10s - 81.08s)
  // -------------------------------------------------------------------------
  function update(t, camera, lights, whipBlurNode) {
    const lt = Math.max(0, t - 63.10);
    lights.setMood('iceRinkCool');
    lights.keyLight.color.setHex(0xe8f7ff);
    lights.keyLight.intensity = 1.62;
    lights.rimLight.color.setHex(0x38bdf8);
    lights.rimLight.intensity = 1.18;
    lights.practicalLight.color.setHex(0x38f2ff);
    lights.practicalLight.intensity = 8.5;
    lights.practicalLight.position.set(0.10, 1.55, 0.75);

    tank.updateWaves(t);

    // Phase A (66.0 - 72.1s): Glowing fracture zigzags down the glacier face!
    const crackP = THREE.MathUtils.clamp((t - 66.0) / 5.6, 0, 1);
    crackMat.opacity = crackP > 0 ? 0.92 : 0.0;
    crackSegs.forEach((seg, idx) => {
      const segThresh = idx / crackSegs.length;
      seg.visible = crackP > segThresh;
      seg.scale.setScalar(0.85 + 0.25 * Math.sin(t * 16 + idx));
    });
    crackHalo.material.opacity = crackP > 0 && t < 74.5 ? 0.35 + crackP * 0.45 : 0.0;
    crackHalo.position.y = THREE.MathUtils.lerp(3.85, 1.05, crackP);

    // Phase B (72.1 - 76.5s): Massive ice slab shears away & scrapes across seabed!
    const breakP = THREE.MathUtils.clamp((t - 72.10) / 3.4, 0, 1);
    const breakEase = 1.0 - Math.pow(1.0 - breakP, 2.2);
    const vibrate = t >= 70.5 && t < 74.6 ? Math.sin(t * 52) * 0.025 : 0;

    calvingSlab.position.set(
      0.22 + breakEase * 0.88 + vibrate,
      tank.seabedTopY + Math.sin(breakEase * Math.PI) * 0.06,
      -0.02
    );
    calvingSlab.rotation.z = -breakEase * 0.14;

    // Seabed friction impact glow peaks during scrape (72.2 - 76.8s)
    const scrapeInt = t >= 72.1 && t <= 78.5 ? Math.sin(THREE.MathUtils.clamp((t - 72.1) / 6.4, 0, 1) * Math.PI) : 0;
    keelImpactHalo.material.opacity = scrapeInt * 0.85;
    keelImpactHalo.scale.setScalar(1.4 + scrapeInt * 1.4);
    lights.practicalLight.intensity = 8.5 + scrapeInt * 14.0;

    // Splashing ice chunks flying off crack at break moment
    debrisChunks.forEach((c, idx) => {
      if (t < 72.1) {
        c.visible = false;
        return;
      }
      const dt = t - 72.1 - idx * 0.06;
      if (dt < 0 || dt > 2.4) {
        c.visible = false;
        return;
      }
      c.visible = true;
      c.position.set(
        -0.24 + c.userData.vx * dt,
        2.85 + c.userData.vy * dt - 1.15 * dt * dt,
        0.55 + c.userData.vz * dt
      );
      c.rotation.set(dt * c.userData.rot, dt * 2.1, dt * 1.4);
    });

    // Phase C (73.4 - 81.08s): Massive concentric 3D acoustic pressure rings rushing outward!
    const ringActive = t >= 73.2;
    shockRings.forEach(({ mesh, phase }) => {
      if (!ringActive) {
        mesh.visible = false;
        return;
      }
      mesh.visible = true;
      const cyc = ((t - 73.2) * 0.58 + phase) % 1.0;
      mesh.position.set(0.15 + cyc * 1.15, tank.seabedTopY + 1.15 + cyc * 0.10, 0.45);
      mesh.scale.setScalar(0.30 + cyc * 3.8);
      mesh.material.opacity = (1.0 - cyc) * 0.90;
    });

    // Camera: Wide 3/4 Cutaway framing dark polar sky above glacier (keeping TheGreat clear!) & shockwaves above subtitle lane!
    const moveP = THREE.MathUtils.clamp(lt / 17.6, 0, 1);
    const ease = moveP * moveP * (3 - 2 * moveP);
    let camX = THREE.MathUtils.lerp(1.55, 0.95, ease);
    let camY = THREE.MathUtils.lerp(2.92, 2.74, ease);
    let camZ = THREE.MathUtils.lerp(8.15, 7.65, ease);
    let lookX = THREE.MathUtils.lerp(-0.08, 0.08, ease);
    let lookY = 2.08;
    let lookZ = -0.05;

    // Micro seismic tremor on camera when the icequake breaks (72.1 - 75.0s)!
    if (t >= 72.1 && t < 75.0) {
      const shakeFade = 1.0 - (t - 72.1) / 2.9;
      camX += Math.sin(t * 58) * 0.045 * shakeFade;
      camY += Math.cos(t * 49) * 0.038 * shakeFade;
    }

    if (lt < 0.24) {
      const wp = 1.0 - lt / 0.24;
      camX -= wp * wp * 2.6;
      lookX -= wp * wp * 4.8;
      if (whipBlurNode) whipBlurNode.setAttribute('stdDeviation', `${(wp * 32).toFixed(1)} 0`);
    }
    if (t >= 80.78) {
      const wp = THREE.MathUtils.clamp((t - 80.78) / 0.30, 0, 1);
      camY += wp * wp * 1.4;
      if (whipBlurNode) whipBlurNode.setAttribute('stdDeviation', `${(Math.sin(wp * Math.PI) * 26).toFixed(1)} 0`);
    }

    camera.position.set(camX, camY, camZ);
    camera.lookAt(lookX, lookY, lookZ);
  }

  return { group, update };
}
