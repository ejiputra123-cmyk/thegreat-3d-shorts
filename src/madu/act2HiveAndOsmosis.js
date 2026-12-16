import * as THREE from 'three';
import { createToonMaterial, createFlatMaterial } from '../toonMaterials.js';
import { createHoneycombWallTexture } from './maduTextures.js';
import {
  createCompoundBee,
  createCartoonBacterium,
  createDiegeticHiveSign,
} from './maduProps.js';

function clamp01(x) { return Math.max(0, Math.min(1, x)); }
function smoothstep(a, b, x) { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); }
function lerp(a, b, t) { return a + (b - a) * t; }

/**
 * Helper: Sculpted 3D hollow hexagonal wax cell (6 bevelled wax walls + liquid honey pool inside!)
 */
function createHexCell3D(radius = 0.56, height = 0.52, waxMat, liquidMat) {
  const cell = new THREE.Group();
  const wallThick = 0.085;
  const sideLen = radius * 1.04;
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const wall = new THREE.Mesh(new THREE.BoxGeometry(sideLen, height, wallThick), waxMat);
    wall.position.set(Math.sin(a) * (radius * 0.86), height * 0.5, Math.cos(a) * (radius * 0.86));
    wall.rotation.y = a;
    wall.castShadow = true;
    wall.receiveShadow = true;
    cell.add(wall);
  }
  const liquid = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.82, radius * 0.82, height * 0.72, 6), liquidMat);
  liquid.position.y = height * 0.36;
  cell.add(liquid);
  return { cell, liquid };
}

/**
 * ACT 2 (18.60s - 41.86s):
 * - Shot 2A (18.60s - 34.10s): Golden 3D Hexagonal Beehive Cathedral Interior (3/4 View)
 *     3-layer depth: foreground hex wax framing + midground cluster of 7 sculpted 3D hex cells
 *     where 3 compound 3D Toon Bees rapidly flap wings evaporating blue water vapor droplets until
 *     watery nectar thickens into rich golden honey beneath sign "1. KADAR AIR RENDAH"!
 * - Shot 2B (34.10s - 41.86s): Microscopic Golden Honey Pool Osmosis Comedy Gag!
 *     Mischievous green 3D cartoon bacterium jumps PLUNG! into thick golden honey -> golden sugar
 *     spheres swirl around and suck blue water droplets straight out of its body -> shrinks into
 *     a wrinkled olive-brown raisin with X_X eyes!
 */
export function createMaduAct2Scene() {
  const group = new THREE.Group();
  group.name = 'madu_act2_hive_and_osmosis';

  // Deep layered golden honeycomb architectural walls (3/4 cathedral chamber!)
  const hiveWallMat = createToonMaterial(0xffffff, {
    map: createHoneycombWallTexture(),
    outlineThickness: 0.0001,
  });
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(16, 8.0, 0.3), hiveWallMat);
  backWall.position.set(0, 3.4, -3.4);
  backWall.receiveShadow = true;
  backWall.userData.noOutline = true;
  group.add(backWall);

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.3, 8.0, 12), hiveWallMat);
  leftWall.position.set(-4.0, 3.4, 1.0);
  leftWall.userData.noOutline = true;
  group.add(leftWall);

  // Warm golden hive floor wax deck
  const waxMat = createToonMaterial(0xe8a825, { outlineThickness: 0.0028 });
  const waxDarkMat = createToonMaterial(0xc87d12, { outlineThickness: 0.0028 });
  const hiveFloor = new THREE.Mesh(new THREE.BoxGeometry(16, 0.3, 12), waxDarkMat);
  hiveFloor.position.set(0, -0.15, 0);
  hiveFloor.receiveShadow = true;
  hiveFloor.userData.noOutline = true;
  group.add(hiveFloor);

  // Golden Volumetric Sunbeams streaming into hive interior
  const beamMat = new THREE.MeshBasicMaterial({
    color: 0xffe484,
    transparent: true,
    opacity: 0.14,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  [-1.2, 1.0].forEach((bx) => {
    const bm = new THREE.Mesh(new THREE.ConeGeometry(1.1, 6.8, 14, 1, true), beamMat);
    bm.position.set(bx, 3.2, -1.8);
    bm.rotation.z = -0.32;
    bm.userData.noOutline = true;
    group.add(bm);
  });

  // =========================================================================
  // SUB-SET 2A: 7 SCULPTED 3D HEX CELLS + 3 FANNING BEES + WATER EVAPORATION!
  // =========================================================================
  const fanGroup = new THREE.Group();
  group.add(fanGroup);

  const nectarMat = createToonMaterial(0xfde68a, { outlineThickness: 0.002 });
  const cells = [];
  const hexCoords = [
    [0, 0],
    [0.98, 0],
    [-0.98, 0],
    [0.49, 0.85],
    [-0.49, 0.85],
    [0.49, -0.85],
    [-0.49, -0.85],
  ];
  hexCoords.forEach(([x, z]) => {
    const c = createHexCell3D(0.54, 0.56, waxMat, nectarMat);
    c.cell.position.set(x, 0, z);
    fanGroup.add(c.cell);
    cells.push(c);
  });

  // Diegetic Wooden/Brass Hive Sign: "1. KADAR AIR RENDAH" mounted on wooden wax beam (y = 18%-32%!)
  const sign1 = createDiegeticHiveSign('1. KADAR AIR', 'RENDAH', 1.56, 0.58);
  sign1.position.set(0.0, 2.38, -1.55);
  fanGroup.add(sign1);
  [-0.55, 0.55].forEach((px) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 2.3, 8), waxDarkMat);
    post.position.set(px, 1.15, -1.62);
    fanGroup.add(post);
  });

  // 3 Compound 3D Toon Bees perched & hovering around hex rims flapping wings furiously!
  const bees = [
    createCompoundBee({ scale: 1.05 }),
    createCompoundBee({ scale: 0.98 }),
    createCompoundBee({ scale: 0.95 }),
  ];
  bees[0].root.position.set(-0.76, 0.88, 0.42);
  bees[0].root.rotation.y = -0.35;
  bees[1].root.position.set(0.82, 0.92, 0.34);
  bees[1].root.rotation.y = Math.PI + 0.35;
  bees[2].root.position.set(0.02, 1.18, -0.58);
  bees[2].root.rotation.y = -Math.PI * 0.5;
  bees.forEach((b) => fanGroup.add(b.root));

  // Rising Blue Water Vapor Droplets being fanned out of nectar!
  const waterMat = createToonMaterial(0x38bdf8, { transparent: true, opacity: 0.88, outlineThickness: 0.002 });
  const vaporDrops = [];
  for (let i = 0; i < 18; i++) {
    const d = new THREE.Mesh(new THREE.SphereGeometry(0.052 + (i % 3) * 0.015, 8, 8), waterMat);
    d.scale.set(0.85, 1.25, 0.85);
    fanGroup.add(d);
    vaporDrops.push(d);
  }

  // =========================================================================
  // SUB-SET 2B: MICROSCOPIC HONEY POOL & BACTERIUM OSMOSIS SHRIVELING! (34.10s - 41.86s)
  // =========================================================================
  const osmosisGroup = new THREE.Group();
  osmosisGroup.visible = false;
  group.add(osmosisGroup);

  // Giant Hero Hexagonal Golden Honey Pool
  const thickHoneyMat = createToonMaterial(0xd97706, { outlineThickness: 0.0022 });
  const bigCell = createHexCell3D(1.62, 0.62, waxMat, thickHoneyMat);
  osmosisGroup.add(bigCell.cell);

  // Rippling golden splash ring when Bacterium jumps PLUNG! into the honey
  const splashRingMat = createFlatMaterial(0xfde047);
  const splashRing = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.036, 8, 22), splashRingMat);
  splashRing.rotation.x = Math.PI / 2;
  splashRing.position.set(0, 0.48, 0);
  splashRing.visible = false;
  osmosisGroup.add(splashRing);

  // Hero 3D Green Cartoon Bacterium!
  const germ = createCartoonBacterium(1.22);
  germ.root.position.set(0, 1.65, 0);
  osmosisGroup.add(germ.root);

  // Swirling 3D Golden Sugar Crystals ("GULA MADU") pulling water out of the bacterium!
  const sugarMat = createToonMaterial(0xfef08a, { outlineThickness: 0.0024 });
  const sugarCubes = [];
  for (let i = 0; i < 10; i++) {
    const sc = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), sugarMat);
    osmosisGroup.add(sc);
    sugarCubes.push(sc);
  }

  // Bright Blue Water Droplets sucked radially OUT of the shrinking bacterium!
  const suckedDrops = [];
  for (let i = 0; i < 12; i++) {
    const sd = new THREE.Mesh(new THREE.SphereGeometry(0.056, 8, 8), waterMat);
    sd.visible = false;
    osmosisGroup.add(sd);
    suckedDrops.push(sd);
  }

  // Diegetic wooden sign behind pool: "OSMOSIS GULA" (cleanly inside y = 18%-32%!)
  const osSign = createDiegeticHiveSign('GULA PEKAT', 'SEDOT AIR!', 1.54, 0.56);
  osSign.position.set(0.0, 2.28, -1.65);
  osmosisGroup.add(osSign);

  // =========================================================================
  // DETERMINISTIC UPDATE (t in [18.60, 41.86])
  // =========================================================================
  const paleNectar = new THREE.Color(0xfef3a8);
  const richAmber = new THREE.Color(0xd97706);

  function update(t, camera, lightsController) {
    lightsController.setMood('hiveGold');
    const isOsmosis = t >= 34.10;
    fanGroup.visible = !isOsmosis;
    osmosisGroup.visible = isOsmosis;

    if (!isOsmosis) {
      // -----------------------------------------------------------------
      // SHOT 2A (18.60s - 34.10s): BEES FANNING WATER OUT OF NECTAR!
      // -----------------------------------------------------------------
      const ft = t - 18.60; // 0 .. 15.50s

      // 3 Bees flap wings furiously & bob gently above the hex rims!
      bees.forEach((b, idx) => {
        b.setFlap(ft * 46.0 + idx * 1.8);
        b.root.position.y = (idx === 2 ? 1.15 : 0.88) + Math.sin(ft * 6.5 + idx * 2.1) * 0.06;
      });

      // Nectar level shrinks & thickens from pale watery yellow -> deep rich golden amber!
      const evapProg = smoothstep(5.0, 14.5, ft);
      nectarMat.color.copy(paleNectar).lerp(richAmber, evapProg);
      cells.forEach((c) => {
        const hScale = lerp(1.0, 0.56, evapProg);
        c.liquid.scale.y = hScale;
        c.liquid.position.y = 0.56 * 0.36 * hScale;
      });

      // Streams of blue water vapor droplets evaporating upward!
      const showVapor = ft >= 5.2;
      vaporDrops.forEach((d, idx) => {
        if (!showVapor) {
          d.visible = false;
        } else {
          d.visible = true;
          const ph = ((ft - 5.2) * 0.95 + idx / 18) % 1.0;
          const ang = (idx / 18) * Math.PI * 2;
          const rad = 0.25 + (idx % 3) * 0.36;
          d.position.set(
            Math.cos(ang) * rad + Math.sin(ft * 4 + idx) * 0.08,
            0.42 + ph * 1.95,
            Math.sin(ang) * rad
          );
          d.scale.setScalar(Math.sin(ph * Math.PI) * 1.1);
        }
      });

      // Sealed 3/4 Hive Cathedral dolly-in
      const p = smoothstep(0.0, 15.0, ft);
      camera.position.set(lerp(2.05, 1.55, p), lerp(2.45, 2.15, p), lerp(5.15, 4.35, p));
      camera.lookAt(0.0, lerp(1.18, 1.12, p), -0.15);
    } else {
      // -----------------------------------------------------------------
      // SHOT 2B (34.10s - 41.86s): BACTERIUM PLUNG! -> OSMOSIS SHRIVEL X_X!
      // -----------------------------------------------------------------
      const ot = t - 34.10; // 0 .. 7.76s

      // 0.0s .. 1.1s: Germ falls PLUNG! into the golden honey pool!
      const fallP = clamp01(ot / 1.05);
      const germY = lerp(2.15, 0.62, fallP * fallP);
      const shrinkP = smoothstep(1.95, 5.8, ot);

      germ.root.position.set(0, germY - shrinkP * 0.06, 0.08);
      germ.setWiggle(ot * (1 - shrinkP * 0.9));
      germ.setShrivel(shrinkP);
      germ.root.rotation.z = shrinkP * 0.28 + Math.sin(ot * 18) * 0.08 * (1 - shrinkP) * (ot > 1.1 ? 1 : 0);

      // Splash ring right on landing (1.0s .. 1.9s)
      splashRing.visible = ot >= 1.0 && ot <= 2.0;
      if (splashRing.visible) {
        const sp = (ot - 1.0) / 1.0;
        splashRing.scale.setScalar(0.6 + sp * 2.2);
      }

      // Golden sugar crystals swirl tighter around the bacterium!
      sugarCubes.forEach((sc, idx) => {
        const ang = (idx / 10) * Math.PI * 2 + ot * 1.35;
        const rad = lerp(1.18, 0.72, smoothstep(1.2, 4.5, ot));
        sc.position.set(Math.cos(ang) * rad, 0.56 + Math.sin(ot * 4 + idx) * 0.06, Math.sin(ang) * rad);
        sc.rotation.set(ot * 2 + idx, ot * 1.5, idx);
      });

      // Blue water droplets sucked radially OUT of the germ toward the sugar crystals!
      const sucking = ot >= 1.65 && ot <= 6.2;
      suckedDrops.forEach((sd, idx) => {
        if (!sucking) {
          sd.visible = false;
        } else {
          sd.visible = true;
          const ph = ((ot - 1.65) * 1.25 + idx / 12) % 1.0;
          const ang = (idx / 12) * Math.PI * 2;
          const rad = lerp(0.18, 1.05, ph);
          sd.position.set(Math.cos(ang) * rad, 0.68 + Math.sin(ph * Math.PI) * 0.28, Math.sin(ang) * rad);
          sd.scale.setScalar(1.0 - ph * 0.55);
        }
      });

      const p = smoothstep(0.0, 7.2, ot);
      camera.position.set(lerp(1.75, 1.35, p), lerp(2.25, 1.95, p), lerp(4.75, 4.05, p));
      camera.lookAt(0.0, lerp(1.08, 0.98, p), 0.0);
    }
  }

  return { group, update };
}
