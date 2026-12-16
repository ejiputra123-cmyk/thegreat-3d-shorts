import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { createToonMaterial, createFlatMaterial } from '../toonMaterials.js';
import {
  createWoodPlankTexture,
  createStoneSpeckleTexture,
  createWarungBannerTexture,
} from './cabaiTextures.js';
import { createArticulatedCharacterRig } from './cabaiRig.js';
import {
  createBakwan,
  createGorenganPlate,
  createWoodenStool,
  createWarungEtalase,
  createCabaiRawit,
} from './cabaiProps.js';

function easeInOutCubic(x) {
  const t = Math.max(0, Math.min(1, x));
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/**
 * Compound 3D Speckled Stone Cobek Sambal + Wooden Ulekan Pestle + Fresh Red Sambal!
 */
function createCobekSambal() {
  const g = new THREE.Group();
  const stoneTex = createStoneSpeckleTexture('#555B64');
  const stoneMat = createToonMaterial(0xffffff, { map: stoneTex, outlineThickness: 0.0028 });
  const sambalMat = createToonMaterial(0xdc2626, { outlineThickness: 0.0020 });
  const woodMat = createToonMaterial(0x8c5830, { outlineThickness: 0.0024 });

  // Thick round stone cobek mortar dish
  const dish = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.21, 0.085, 22), stoneMat);
  dish.position.y = 0.042;
  dish.castShadow = true;
  dish.receiveShadow = true;
  g.add(dish);

  // Textured spicy red sambal mound + little chili seeds & sliced rawit!
  const sambal = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.19, 0.032, 18), sambalMat);
  sambal.position.y = 0.082;
  g.add(sambal);

  [[-0.07, 0.10, 0.04], [0.06, 0.102, -0.05], [0.0, 0.105, 0.06]].forEach(([sx, sy, sz]) => {
    const chunk = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), createToonMaterial(0xef4444, { outline: false }));
    chunk.scale.set(1.2, 0.5, 1.0);
    chunk.position.set(sx, sy, sz);
    g.add(chunk);
  });

  // Wooden curved Ulekan pestle resting across cobek rim!
  const ulekan = new THREE.Mesh(new THREE.CapsuleGeometry(0.036, 0.22, 6, 12), woodMat);
  ulekan.position.set(0.08, 0.125, -0.04);
  ulekan.rotation.set(0.3, 0.4, 1.25);
  ulekan.castShadow = true;
  g.add(ulekan);

  // Fresh red chili garnish on rim
  const cGarnish = createCabaiRawit(0.55, 0xe11d24);
  cGarnish.position.set(-0.16, 0.10, 0.08);
  cGarnish.rotation.set(0.3, 0.5, 1.3);
  g.add(cGarnish);

  return g;
}

/**
 * Chilled 3D Glass of White Milk ("SUSU") standing ready on Warung table!
 */
function createMilkGlass() {
  const g = new THREE.Group();
  const milk = new THREE.Mesh(new THREE.CylinderGeometry(0.084, 0.068, 0.24, 16), createToonMaterial(0xfffdf7, { outlineThickness: 0.0022 }));
  milk.position.y = 0.13;
  milk.castShadow = true;
  g.add(milk);
  const glass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.094, 0.075, 0.28, 16, 1, true),
    createFlatMaterial(0xdbeafe, { transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false })
  );
  glass.position.y = 0.145;
  g.add(glass);

  // Crisp mini diegetic label "SUSU"
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 110;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#EFF6FF';
  ctx.fillRect(0, 0, 256, 110);
  ctx.strokeStyle = '#2563EB';
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, 246, 100);
  ctx.fillStyle = '#1D4ED8';
  ctx.font = '900 58px "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('SUSU', 128, 58);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const lbl = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.075), createFlatMaterial(0xffffff, { map: tex }));
  lbl.position.set(0, 0.13, 0.096);
  g.add(lbl);

  return g;
}

/**
 * BABAK 7 (76.28s - 86.20s) — GOLDEN-HOUR WARUNG SAMBAL FINALE + BRAIN CUTAWAY PORTHOLE!
 */
export function createCabaiAct7Scene() {
  const group = new THREE.Group();
  group.name = 'cabai_act7_sambal_finale';

  // =========================================================================
  // 1. GOLDEN-HOUR WARUNG ARCHITECTURE + DIAGONAL SUNBEAMS & DUST MOTES
  // =========================================================================
  const wallTex = createWoodPlankTexture({ baseHex: '#B68052', grainHex: '#845530', highlightHex: '#D19B6A', planks: 7, repeatX: 2, repeatY: 1 });
  const wallMat = createToonMaterial(0xffffff, { map: wallTex, outline: false });
  const tableTex = createWoodPlankTexture({ baseHex: '#A66F42', grainHex: '#734725', planks: 5, repeatX: 2, repeatY: 1 });
  const tableMat = createToonMaterial(0xffffff, { map: tableTex, outlineThickness: 0.0030 });
  const trimMat = createToonMaterial(0x693f20, { outlineThickness: 0.0026 });

  const floor = new THREE.Mesh(new THREE.BoxGeometry(8.5, 0.2, 7.5), wallMat);
  floor.position.set(0, -0.1, 0);
  group.add(floor);
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(8.0, 5.2, 0.16), wallMat);
  backWall.position.set(0.2, 2.5, -1.95);
  group.add(backWall);
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.18, 5.2, 6.2), wallMat);
  leftWall.position.set(-2.35, 2.5, 0.8);
  group.add(leftWall);

  const bannerFace = new THREE.Mesh(
    new THREE.PlaneGeometry(1.32, 0.36),
    createFlatMaterial(0xffffff, { map: createWarungBannerTexture() })
  );
  bannerFace.position.set(-1.06, 2.74, -1.78);
  group.add(bannerFace);

  const etalase = createWarungEtalase();
  etalase.position.set(-1.42, 0, -1.32);
  etalase.rotation.y = 0.28;
  group.add(etalase);

  // Feathered Golden-Hour Diagonal Sunbeams!
  const sbCanvas = document.createElement('canvas');
  sbCanvas.width = 128;
  sbCanvas.height = 256;
  const sbCtx = sbCanvas.getContext('2d');
  const hg = sbCtx.createLinearGradient(0, 0, 128, 0);
  hg.addColorStop(0, 'rgba(255,220,130,0)');
  hg.addColorStop(0.5, 'rgba(255,220,130,0.75)');
  hg.addColorStop(1, 'rgba(255,220,130,0)');
  sbCtx.fillStyle = hg;
  sbCtx.fillRect(0, 0, 128, 256);
  sbCtx.globalCompositeOperation = 'destination-in';
  const vg = sbCtx.createLinearGradient(0, 0, 0, 256);
  vg.addColorStop(0, 'rgba(255,255,255,0)');
  vg.addColorStop(0.25, 'rgba(255,255,255,0.9)');
  vg.addColorStop(0.85, 'rgba(255,255,255,0.3)');
  vg.addColorStop(1, 'rgba(255,255,255,0)');
  sbCtx.fillStyle = vg;
  sbCtx.fillRect(0, 0, 128, 256);
  const sbTex = new THREE.CanvasTexture(sbCanvas);
  sbTex.colorSpace = THREE.SRGBColorSpace;
  const sbMat = createFlatMaterial(0xffffff, {
    map: sbTex,
    transparent: true,
    opacity: 0.28,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  [-0.85, 0.15].forEach((sx) => {
    const b = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 4.6), sbMat);
    b.position.set(sx, 2.0, -1.15);
    b.rotation.z = -0.34;
    group.add(b);
  });

  // Floating Golden-Hour Dust Motes
  const motes = [];
  const moteMat = createFlatMaterial(0xfff0b3, { transparent: true, opacity: 0.62, depthWrite: false });
  for (let i = 0; i < 16; i++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), moteMat);
    const seed = (i + 1) * 1.618;
    const bx = Math.sin(seed * 9.5) * 1.45;
    const by = 0.95 + (Math.cos(seed * 6.9) * 0.5 + 0.5) * 1.8;
    const bz = -1.0 + (Math.sin(seed * 5.3) * 0.5 + 0.5) * 1.8;
    m.position.set(bx, by, bz);
    group.add(m);
    motes.push({ mesh: m, bx, by, bz, phase: seed * 2.1 });
  }

  // =========================================================================
  // 2. MIDGROUND HERO: HAPPY PROTAGONIST DIPPING BAKWAN INTO SAMBAL COBEK!
  // =========================================================================
  const stool = createWoodenStool();
  stool.position.set(-0.28, 0, -0.34);
  stool.rotation.y = 0.24;
  group.add(stool);

  const protag = createArticulatedCharacterRig({
    archetype: 'protagonist',
    shirtHex: '#24949B',
    shirtAccentHex: '#196C72',
  });
  protag.root.position.set(-0.28, 0.02, -0.32);
  protag.root.rotation.y = 0.26;
  group.add(protag.root);

  const dipBakwan = createBakwan(1.02);
  dipBakwan.position.set(0, -0.02, 0.05);
  dipBakwan.rotation.set(0.75, 0.2, 0.3);
  protag.rightHandMount.add(dipBakwan);

  // Foreground Warung Table (y = 0.78) + Stone Cobek Sambal + Gorengan Plate + Chilled Glass of SUSU!
  const TABLE_Y = 0.78;
  const tableTop = new THREE.Mesh(new RoundedBoxGeometry(2.85, 0.11, 1.15, 3, 0.024), tableMat);
  tableTop.position.set(0.06, TABLE_Y - 0.055, 0.42);
  tableTop.receiveShadow = true;
  group.add(tableTop);
  void trimMat;

  const cobek = createCobekSambal();
  cobek.position.set(-0.18, TABLE_Y, 0.46);
  group.add(cobek);

  const plate = createGorenganPlate();
  plate.group.position.set(-0.74, TABLE_Y, 0.36);
  plate.group.scale.setScalar(0.88);
  group.add(plate.group);

  const milkGlass = createMilkGlass();
  milkGlass.position.set(0.46, TABLE_Y, 0.52);
  milkGlass.rotation.y = -0.32;
  group.add(milkGlass);

  // =========================================================================
  // 3. UPPER-RIGHT DIEGETIC BRAIN CUTAWAY PORTHOLE (y = 20% - 40% SAFE ZONE!)
  //    Shows relieved Brain Operator wiping forehead & giving resigned thumbs-up!
  // =========================================================================
  const portholeGroup = new THREE.Group();
  portholeGroup.position.set(0.46, 1.96, -0.56);
  portholeGroup.rotation.y = -0.28;
  group.add(portholeGroup);

  const brassRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.42, 0.052, 12, 28),
    createToonMaterial(0xd99b26, { outlineThickness: 0.0026 })
  );
  portholeGroup.add(brassRim);

  const portBack = new THREE.Mesh(
    new THREE.CircleGeometry(0.40, 26),
    createFlatMaterial(0x1e293b)
  );
  portBack.position.z = -0.06;
  portholeGroup.add(portBack);

  const miniOp = createArticulatedCharacterRig({
    archetype: 'operator',
    shirtHex: '#0284C7',
    shirtAccentHex: '#0369A1',
    pantsColor: 0x1e293b,
  });
  miniOp.root.position.set(0.0, -0.52, -0.02);
  miniOp.root.scale.setScalar(0.48);
  portholeGroup.add(miniOp.root);

  // Translucent cyan glass cover over porthole
  const portGlass = new THREE.Mesh(
    new THREE.CircleGeometry(0.40, 24),
    createFlatMaterial(0xbae6fd, { transparent: true, opacity: 0.16, depthWrite: false })
  );
  portGlass.position.z = 0.06;
  portholeGroup.add(portGlass);

  // =========================================================================
  // DETERMINISTIC UPDATE (t in [76.28, 86.20])
  // =========================================================================
  function update(t, camera, lights, setWhipBlur) {
    lights.setMood('goldenHour', 1.0);
    plate.updateSteam(t);

    const lt = t - 76.28;
    const inP = Math.min(1, lt / 0.30);
    const whipInX = (1 - easeInOutCubic(inP)) * -3.5;
    setWhipBlur(inP < 1 ? Math.sin(inP * Math.PI) * 26 : 0);

    // Calm golden-hour 3/4 dolly-in settling gently into clean closing hold!
    const cp = easeInOutCubic(Math.min(1, lt / 8.8));
    camera.position.set(
      THREE.MathUtils.lerp(1.36, 1.18, cp) + whipInX,
      THREE.MathUtils.lerp(1.74, 1.66, cp),
      THREE.MathUtils.lerp(3.58, 3.28, cp)
    );
    camera.lookAt(whipInX * 0.65 - 0.02, 1.32, -0.05);

    // Protagonist smiling blissfully ^_^ dipping crispy bakwan into fresh sambal cobek!
    const dip = Math.sin(t * 2.4) * 0.18;
    protag.setExpression('happy');
    protag.setHeadBlush(0.22);
    protag.setHeatFX(0, 0.25, t);
    protag.updatePose(t, {
      seated: true,
      bodyTiltX: 0.06,
      headRotY: 0.22,
      rightArmX: -0.78 + dip,
      rightArmZ: -0.16,
      rightElbowX: -0.92 - dip * 0.5,
      leftArmX: -0.52,
      leftArmZ: 0.22,
      leftElbowX: -0.68,
    });

    // Mini Brain Operator inside brass cutaway porthole giving relieved thumbs-up!
    miniOp.setExpression('relieved');
    miniOp.updatePose(t, {
      headRotY: -0.15,
      rightArmX: -1.15,
      rightArmZ: -0.25,
      rightElbowX: -0.95,
      leftArmX: -0.85,
      leftArmZ: 0.32,
      leftElbowX: -0.65,
    });

    motes.forEach((d) => {
      d.mesh.position.set(
        d.bx + Math.sin(t * 0.75 + d.phase) * 0.09,
        d.by + Math.cos(t * 0.55 + d.phase) * 0.07,
        d.bz
      );
    });
  }

  return { group, update };
}
