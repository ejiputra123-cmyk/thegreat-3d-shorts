import * as THREE from 'three';
import {
  createToonMaterial,
  createMetallicMaterial,
  createGlossyLiquidMaterial,
  createSoftContactShadow,
  createFlatMaterial,
} from '../toonMaterials.js';
import { createLabWallTexture } from './jariTextures.js';
import {
  createTestTubeRack3D,
  createBrassDeskLamp3D,
  createDiegeticBathSign,
} from './jariProps.js';

function clamp01(x) { return Math.max(0, Math.min(1, x)); }
function smoothstep(a, b, x) { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); }
function lerp(a, b, t) { return a + (b - a) * t; }

/**
 * ACT 3 (28.86s - 45.82s): Microscopic 3D Fingertip Cutaway Diorama!
 * - Foreground: Beveled wood/glass bench edge, spare glass pipette/drops, soft contact shadow.
 * - Midground: Sleek 3-layer fingertip cutaway on glass & brass plinth:
 *     1) Bottom Chamber: 2 glossy red blood vessels + blood cells + electric cyan nerve rings
 *        that constrict vessels (1.0 -> 0.42) when nerve fires (32.8 - 36.8s).
 *     2) Middle Layer: Pastel pink subdermal tissue cushion shrinking (scale.y 1.0 -> 0.56).
 *     3) Top Layer: Subdivided 3D skin slab deforming smoothly into 5 parallel 3D prune ridges!
 * - Background: Glazed lab panel walls, wooden test tube rack, articulated brass lamp, framed chart.
 */
export function createJariAct3Scene() {
  const group = new THREE.Group();
  group.name = 'jari_act3_finger_cutaway';

  // Background Lab Walls
  const labWallMat = createToonMaterial(0xffffff, {
    map: createLabWallTexture(),
    roughness: 0.78,
    outlineThickness: 0.0001,
  });
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(11, 6.2, 0.3), labWallMat);
  backWall.position.set(0, 2.8, -2.25);
  backWall.receiveShadow = true;
  backWall.userData.noOutline = true;
  group.add(backWall);

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.3, 6.2, 9), labWallMat);
  leftWall.position.set(-2.95, 2.8, 1.0);
  leftWall.receiveShadow = true;
  leftWall.userData.noOutline = true;
  group.add(leftWall);

  // Background Wall Shelf + Test Tube Rack + Framed Skin Diagram
  const woodMat = createToonMaterial(0xb47b48, { roughness: 0.78, outlineThickness: 0.0028 });
  const shelf = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.08, 0.42), woodMat);
  shelf.position.set(0.92, 2.45, -1.88);
  group.add(shelf);

  const rack = createTestTubeRack3D();
  rack.position.set(0.95, 2.49, -1.86);
  rack.rotation.y = -0.25;
  group.add(rack);

  // Foreground + Midground Lab Table
  const metalMat = createMetallicMaterial(0x64748b, { roughness: 0.35, metalness: 0.80 });
  const tableTop = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.14, 2.0), woodMat);
  tableTop.position.set(0, 0.86, 0.15);
  tableTop.castShadow = true;
  tableTop.receiveShadow = true;
  group.add(tableTop);

  // Warm Practical Brass Desk Lamp on Left
  const deskLamp = createBrassDeskLamp3D(7.2);
  deskLamp.group.position.set(-1.32, 0.93, -0.22);
  deskLamp.group.rotation.y = -0.38;
  group.add(deskLamp.group);

  // Specimen Plinth Base under Cutaway
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.10, 1.32), metalMat);
  plinth.position.set(0.08, 0.98, 0.08);
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  group.add(plinth);

  const plinthShadow = createSoftContactShadow(1.15, 0.78, 0.48);
  plinthShadow.position.set(0.08, 0.935, 0.08);
  group.add(plinthShadow);

  // =========================================================================
  // HERO 3-LAYER FINGERTIP CUTAWAY BLOCK (Clean Scientific Model, Yaw ~18deg)
  // =========================================================================
  const cutaway = new THREE.Group();
  cutaway.position.set(0.08, 1.05, 0.08);
  cutaway.rotation.y = -0.18;
  group.add(cutaway);

  const shellMat = createToonMaterial(0xf7d7bd, { roughness: 0.76, outlineThickness: 0.0028 });
  const darkCavityMat = createToonMaterial(0x7c2d3a, { roughness: 0.85, outlineThickness: 0.002 });

  // Cutaway floor tray + back & side cutaway walls (front +Z left open for clear cross-section!)
  const trayBase = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.12, 1.14), shellMat);
  trayBase.position.y = 0.06;
  trayBase.castShadow = true;
  trayBase.receiveShadow = true;
  cutaway.add(trayBase);

  const cavityBack = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.78, 0.09), darkCavityMat);
  cavityBack.position.set(0, 0.48, -0.50);
  cutaway.add(cavityBack);

  [-0.84, 0.84].forEach((sx) => {
    const sideWall = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.78, 1.08), shellMat);
    sideWall.position.set(sx, 0.48, 0);
    cutaway.add(sideWall);
  });

  // LAYER 1: 2 Glossy Red Blood Vessels + Flowing Blood Cells + Electric Cyan Nerve Rings!
  const vesselMat = createGlossyLiquidMaterial(0xdc2626, {
    roughness: 0.16,
    clearcoat: 1.0,
    outlineThickness: 0.0024,
  });
  const vessels = [];
  [-0.22, 0.18].forEach((vz) => {
    const v = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 1.60, 18), vesselMat);
    v.rotation.z = Math.PI / 2;
    v.position.set(0, 0.25, vz);
    v.castShadow = true;
    cutaway.add(v);
    vessels.push(v);
  });

  const cellMat = createToonMaterial(0xfca5a5, {
    emissive: 0xef4444,
    emissiveIntensity: 0.25,
    outlineThickness: 0.0014,
  });
  const bloodCells = [];
  for (let i = 0; i < 10; i++) {
    const cell = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 8), cellMat);
    cell.scale.set(1.25, 0.78, 0.78);
    cutaway.add(cell);
    bloodCells.push({ mesh: cell, lane: i % 2 === 0 ? -0.22 : 0.18, phase: i * 0.2 });
  }

  // Electric Cyan Nerve Coils wrapping the vessels!
  const nerveRingMat = createToonMaterial(0x38bdf8, {
    emissive: 0x0ea5e9,
    emissiveIntensity: 0.45,
    outlineThickness: 0.002,
  });
  const nerveRings = [];
  [-0.45, -0.15, 0.15, 0.45].forEach((nx, idx) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.132, 0.018, 8, 18), nerveRingMat);
    ring.rotation.y = Math.PI / 2;
    ring.position.set(nx, 0.25, idx % 2 === 0 ? 0.18 : -0.22);
    cutaway.add(ring);
    nerveRings.push(ring);
  });

  // LAYER 2: Pastel Pink Subdermal Tissue Cushion (compresses downward as vessels narrow!)
  const tissueMat = createToonMaterial(0xfda4af, { roughness: 0.80, outlineThickness: 0.0024 });
  const tissueMesh = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.30, 0.96), tissueMat);
  tissueMesh.position.set(0, 0.56, 0.03);
  tissueMesh.castShadow = true;
  tissueMesh.receiveShadow = true;
  cutaway.add(tissueMesh);

  // LAYER 3: Deformable 3D Epidermis Skin Slab (flat -> 5 crisp parallel 3D prune ridges!)
  const skinGeo = new THREE.BoxGeometry(1.66, 0.16, 1.06, 48, 2, 16);
  const skinPos = skinGeo.attributes.position;
  const baseSkinCoords = new Float32Array(skinPos.count * 3);
  for (let i = 0; i < skinPos.count; i++) {
    baseSkinCoords[i * 3] = skinPos.getX(i);
    baseSkinCoords[i * 3 + 1] = skinPos.getY(i);
    baseSkinCoords[i * 3 + 2] = skinPos.getZ(i);
  }
  const skinTopMat = createToonMaterial(0xf5c8a2, { roughness: 0.74, outlineThickness: 0.0028 });
  const skinSlab = new THREE.Mesh(skinGeo, skinTopMat);
  skinSlab.position.set(0, 0.78, 0.03);
  skinSlab.castShadow = true;
  skinSlab.receiveShadow = true;
  cutaway.add(skinSlab);

  // Glossy Clearcoat Water Beads resting on top of skin slab
  const dropMat = createGlossyLiquidMaterial(0x7dd3fc, {
    transparent: true,
    opacity: 0.84,
    clearcoat: 1.0,
    outlineThickness: 0.0018,
  });
  const topDrops = [];
  [[-0.50, -0.18], [-0.22, 0.22], [0.05, -0.14], [0.34, 0.18], [0.56, -0.10], [-0.36, 0.04]].forEach(([dx, dz]) => {
    const d = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 8), dropMat);
    d.scale.set(1.15, 0.68, 1.15);
    cutaway.add(d);
    topDrops.push({ mesh: d, bx: dx, bz: dz });
  });

  // Diegetic Brass-Stand Lab Signs cleanly toggled inside y = 14%-28% with generous side margins
  const signNormal = createDiegeticBathSign('PEMBULUH DARAH', 'NORMAL', 1.16, 0.44, {
    bgTop: '#fff7ed', bgBot: '#fed7aa', border: '#9a3412', text1: '#7c2d12', text2: '#15803d',
  });
  const signConstrict = createDiegeticBathSign('PEMBULUH DARAH', 'MENYEMPIT!', 1.16, 0.44, {
    bgTop: '#fef2f2', bgBot: '#fecaca', border: '#991b1b', text1: '#7f1d1d', text2: '#dc2626',
  });
  const signWrinkle = createDiegeticBathSign('JARINGAN MENYUSUT', 'LIPATAN RAPI!', 1.16, 0.44, {
    bgTop: '#f0f9ff', bgBot: '#bae6fd', border: '#0369a1', text1: '#0c4a6e', text2: '#0284c7',
  });
  [signNormal, signConstrict, signWrinkle].forEach((s) => {
    s.position.set(0.10, 2.38, -0.58);
    s.rotation.y = -0.12;
    group.add(s);
  });

  const signPost = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.028, 1.18, 10), metalMat);
  signPost.position.set(0.10, 1.54, -0.58);
  group.add(signPost);

  // =========================================================================
  // DETERMINISTIC UPDATE (t in [28.86, 45.82])
  // =========================================================================
  let lastShrink = -1;

  function update(t, camera, lightsController, whipBlurNode) {
    lightsController.setMood('labBright');
    deskLamp.lampLight.intensity = 7.2 + Math.sin(t * 7.0) * 0.18;

    const u = clamp01((t - 28.86) / (45.82 - 28.86));
    const nerveZap = t >= 31.8 && t <= 37.5 ? 0.5 + 0.5 * Math.sin(t * 22.0) : 0.0;
    const constrict = smoothstep(32.8, 36.8, t);
    const shrink = smoothstep(37.2, 44.0, t);

    // 1. Blood Vessel Constriction + Nerve Ring Glow
    const radScale = lerp(1.0, 0.42, constrict);
    vessels.forEach((v) => {
      v.scale.set(radScale, 1.0, radScale);
    });
    nerveRingMat.emissiveIntensity = 0.25 + nerveZap * 1.45;
    nerveRings.forEach((nr) => {
      nr.scale.setScalar(lerp(1.04, 0.52, constrict));
    });

    // Blood cells flow slower & smaller inside narrowed pipes
    const flowSpeed = lerp(0.55, 0.18, constrict);
    bloodCells.forEach((bc) => {
      const ph = (t * flowSpeed + bc.phase) % 1.0;
      bc.mesh.position.set(lerp(-0.72, 0.72, ph), 0.25, bc.lane);
      bc.mesh.scale.set(lerp(1.25, 0.65, constrict), lerp(0.78, 0.42, constrict), lerp(0.78, 0.42, constrict));
    });

    // 2. Subdermal Tissue Shrinks Downward
    const tissueScaleY = lerp(1.0, 0.56, shrink);
    tissueMesh.scale.set(1.0, tissueScaleY, 1.0);
    tissueMesh.position.y = 0.41 + 0.15 * tissueScaleY;

    // 3. Top Epidermis Slab Deforms Into 5 Crisp Parallel Prune Wrinkle Ridges!
    skinSlab.position.y = lerp(0.78, 0.65, shrink);
    if (Math.abs(shrink - lastShrink) > 0.002 || lastShrink < 0) {
      lastShrink = shrink;
      for (let i = 0; i < skinPos.count; i++) {
        const bx = baseSkinCoords[i * 3];
        const by = baseSkinCoords[i * 3 + 1];
        const bz = baseSkinCoords[i * 3 + 2];
        let ny = by;
        if (by > 0.0) {
          const edgeFade = Math.max(0, 1.0 - Math.pow(Math.abs(bx) / 0.83, 4));
          const groove = 0.5 - 0.5 * Math.cos(bx * 15.2);
          ny = by - shrink * 0.088 * groove * edgeFade;
        }
        skinPos.setY(i, ny);
      }
      skinPos.needsUpdate = true;
      skinGeo.computeVertexNormals();
    }

    // Top water drops settle nicely onto deforming skin surface
    const dropVis = smoothstep(30.2, 31.2, t);
    topDrops.forEach((td) => {
      td.mesh.visible = dropVis > 0.02;
      const edgeFade = Math.max(0, 1.0 - Math.pow(Math.abs(td.bx) / 0.83, 4));
      const groove = 0.5 - 0.5 * Math.cos(td.bx * 15.2);
      const surfY = skinSlab.position.y + 0.08 - shrink * 0.088 * groove * edgeFade;
      td.mesh.position.set(td.bx, surfY + 0.025, td.bz);
      td.mesh.scale.set(1.15 * dropVis, 0.68 * dropVis, 1.15 * dropVis);
    });

    // Toggle Diegetic Signs cleanly
    signNormal.visible = t < 33.6;
    signConstrict.visible = t >= 33.6 && t < 38.8;
    signWrinkle.visible = t >= 38.8;

    // Whip-pan entry (28.86-29.06s) and exit (45.60-45.82s)
    let whipPeak = 0;
    if (t <= 29.06) whipPeak = 1.0 - smoothstep(28.86, 29.06, t);
    else if (t >= 45.60) whipPeak = smoothstep(45.60, 45.82, t);
    if (whipBlurNode) {
      whipBlurNode.setAttribute('stdDeviation', `${(whipPeak * 26).toFixed(1)} 0`);
    }

    const whipSlideIn = t <= 29.06 ? (1.0 - smoothstep(28.86, 29.06, t)) * -1.8 : 0;
    const whipSlideOut = t >= 45.60 ? smoothstep(45.60, 45.82, t) * 2.2 : 0;
    camera.position.set(
      lerp(1.42, 1.16, u) + whipSlideIn + whipSlideOut,
      lerp(2.04, 1.88, u),
      lerp(4.14, 3.64, u)
    );
    camera.lookAt(0.06 + (whipSlideIn + whipSlideOut) * 0.4, lerp(1.52, 1.46, u), 0.0);
  }

  return { group, update };
}
