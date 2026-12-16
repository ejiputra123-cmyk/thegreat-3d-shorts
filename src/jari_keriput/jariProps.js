import * as THREE from 'three';
import {
  createToonMaterial,
  createMetallicMaterial,
  createGlossyLiquidMaterial,
  createSoftContactShadow,
  createLightHaloSprite,
  createFlatMaterial,
} from '../toonMaterials.js';
import {
  createPorousSpongeTexture,
  createJariSignTexture,
  createBottleLabelTexture,
  createStampFaceTexture,
} from './jariTextures.js';

function enableShadows(obj, cast = true, receive = true) {
  obj.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = cast;
      child.receiveShadow = receive;
    }
  });
}

/**
 * Multi-part Beveled Porcelain Bathtub (14+ sub-parts):
 * - Outer sculpted porcelain tub apron + top rim molding + chrome claw/plinth feet
 * - Glossy clearcoat aqua water surface (`createGlossyLiquidMaterial`) + 18 iridescent soap bubbles
 * - Curved chrome swan-neck faucet + hot/cold cross handles (`createMetallicMaterial`)
 */
export function createBathtub3D() {
  const root = new THREE.Group();
  root.name = 'bathtub_3d';

  const shadow = createSoftContactShadow(1.38, 0.88, 0.54);
  shadow.position.set(0, 0.012, 0);
  root.add(shadow);

  const porcelainMat = createToonMaterial(0xf7fafc, {
    roughness: 0.42,
    metalness: 0.06,
    envMapIntensity: 0.45,
    outlineThickness: 0.0030,
  });
  const basinDarkMat = createToonMaterial(0x88c5d9, {
    roughness: 0.55,
    outlineThickness: 0.002,
  });
  const chromeMat = createMetallicMaterial(0xe2e8f0, {
    roughness: 0.22,
    metalness: 0.88,
    envMapIntensity: 1.35,
  });
  const waterMat = createGlossyLiquidMaterial(0x2eb3eb, {
    transparent: true,
    opacity: 0.88,
    roughness: 0.08,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    envMapIntensity: 1.35,
    outline: false,
  });
  const bubbleMat = createGlossyLiquidMaterial(0xe0f7ff, {
    transparent: true,
    opacity: 0.82,
    roughness: 0.12,
    clearcoat: 1.0,
    outlineThickness: 0.0018,
  });

  // Outer beveled tub apron walls (4 walls + curved corner pillars so interior basin holds water!)
  const tubLen = 2.38;
  const tubDep = 1.32;
  const tubH = 0.78;
  const wallT = 0.14;

  const tubBottom = new THREE.Mesh(new THREE.BoxGeometry(tubLen, 0.14, tubDep), porcelainMat);
  tubBottom.position.y = 0.12;
  root.add(tubBottom);

  const frontWall = new THREE.Mesh(new THREE.BoxGeometry(tubLen, tubH, wallT), porcelainMat);
  frontWall.position.set(0, 0.44, tubDep / 2 - wallT / 2);
  root.add(frontWall);

  const backWall = new THREE.Mesh(new THREE.BoxGeometry(tubLen, tubH, wallT), porcelainMat);
  backWall.position.set(0, 0.44, -tubDep / 2 + wallT / 2);
  root.add(backWall);

  [-1, 1].forEach((sx) => {
    const endWall = new THREE.Mesh(new THREE.BoxGeometry(wallT, tubH, tubDep - wallT * 1.5), porcelainMat);
    endWall.position.set(sx * (tubLen / 2 - wallT / 2), 0.44, 0);
    root.add(endWall);
  });

  // Top beveled porcelain rim molding strips around all 4 edges
  const rimFront = new THREE.Mesh(new THREE.BoxGeometry(tubLen + 0.10, 0.09, 0.19), porcelainMat);
  rimFront.position.set(0, 0.85, tubDep / 2 - 0.06);
  root.add(rimFront);
  const rimBack = new THREE.Mesh(new THREE.BoxGeometry(tubLen + 0.10, 0.09, 0.19), porcelainMat);
  rimBack.position.set(0, 0.85, -tubDep / 2 + 0.06);
  root.add(rimBack);
  [-1, 1].forEach((sx) => {
    const rimSide = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.09, tubDep + 0.08), porcelainMat);
    rimSide.position.set(sx * (tubLen / 2 - 0.06), 0.85, 0);
    root.add(rimSide);
  });

  // 4 Chrome Tub Plinth Feet
  [[-1.02, 0.54], [1.02, 0.54], [-1.02, -0.54], [1.02, -0.54]].forEach(([fx, fz]) => {
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.095, 0.10, 12), chromeMat);
    foot.position.set(fx, 0.05, fz);
    root.add(foot);
  });

  // Inner basin aqua base + glistening clearcoat Bath Water Surface
  const innerFloor = new THREE.Mesh(new THREE.PlaneGeometry(tubLen - 0.30, tubDep - 0.30), basinDarkMat);
  innerFloor.rotation.x = -Math.PI / 2;
  innerFloor.position.y = 0.21;
  innerFloor.userData.noOutline = true;
  root.add(innerFloor);

  const waterSurface = new THREE.Mesh(new THREE.BoxGeometry(tubLen - 0.28, 0.06, tubDep - 0.28), waterMat);
  waterSurface.position.y = 0.69;
  waterSurface.userData.noOutline = true;
  root.add(waterSurface);

  // Curved Chrome Swan-Neck Faucet + Twin Hot/Cold Handles on Left-Back Rim
  const faucetGroup = new THREE.Group();
  faucetGroup.position.set(-0.98, 0.88, -0.18);
  faucetGroup.rotation.y = 0.35;
  root.add(faucetGroup);

  const basePlate = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.04, 0.44), chromeMat);
  faucetGroup.add(basePlate);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 0.28, 12), chromeMat);
  neck.position.y = 0.14;
  faucetGroup.add(neck);

  const curveArc = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.030, 10, 16, Math.PI * 0.95), chromeMat);
  curveArc.position.set(0.11, 0.26, 0);
  faucetGroup.add(curveArc);

  [-0.14, 0.14].forEach((hz) => {
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.032, 0.09, 10), chromeMat);
    stem.position.set(0, 0.05, hz);
    faucetGroup.add(stem);
    const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.048, 0.03, 12), chromeMat);
    knob.position.set(0, 0.10, hz);
    faucetGroup.add(knob);
  });

  // 18 Clustered Glossy Translucent Soap Bubbles across the bath water!
  const bubbles = [];
  const bubbleCoords = [
    [-0.58, 0.74, 0.32, 0.095], [-0.46, 0.76, 0.24, 0.072], [-0.66, 0.73, 0.18, 0.068],
    [-0.22, 0.73, 0.38, 0.082], [-0.12, 0.75, 0.44, 0.058], [0.22, 0.74, 0.36, 0.088],
    [0.34, 0.76, 0.28, 0.064], [0.58, 0.74, 0.34, 0.092], [0.68, 0.73, 0.22, 0.066],
    [-0.44, 0.73, -0.34, 0.078], [-0.30, 0.74, -0.40, 0.055], [0.28, 0.73, -0.32, 0.085],
    [0.42, 0.75, -0.38, 0.060], [0.66, 0.73, -0.26, 0.070], [-0.74, 0.74, -0.10, 0.062],
    [0.72, 0.74, 0.06, 0.074], [0.06, 0.75, -0.36, 0.052], [-0.78, 0.73, 0.36, 0.058],
  ];
  bubbleCoords.forEach(([x, y, z, r]) => {
    const b = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), bubbleMat);
    b.position.set(x, y, z);
    root.add(b);
    bubbles.push({ mesh: b, baseY: y, r });
  });

  enableShadows(root, true, true);
  return { root, waterSurface, bubbles };
}

/**
 * Adorable 10-part Stylized Yellow Rubber Ducky bobbing on the bath water!
 */
export function createRubberDuck3D(scale = 1.0) {
  const g = new THREE.Group();
  g.scale.setScalar(scale);

  const duckYellow = createToonMaterial(0xfacc15, { roughness: 0.45, outlineThickness: 0.0028 });
  const beakOrange = createToonMaterial(0xf97316, { roughness: 0.50, outlineThickness: 0.0024 });
  const eyeBlack = createFlatMaterial(0x14171f);
  const wingYellow = createToonMaterial(0xeab308, { roughness: 0.48, outlineThickness: 0.0024 });

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 12), duckYellow);
  body.scale.set(1.22, 0.88, 0.96);
  body.position.y = 0.08;
  g.add(body);

  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.11, 8), duckYellow);
  tail.position.set(-0.15, 0.14, 0);
  tail.rotation.z = 0.85;
  g.add(tail);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.098, 14, 12), duckYellow);
  head.position.set(0.11, 0.21, 0);
  g.add(head);

  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.095, 8), beakOrange);
  beak.rotation.z = -Math.PI / 2;
  beak.scale.set(0.65, 1.0, 1.25);
  beak.position.set(0.21, 0.20, 0);
  g.add(beak);

  [-0.062, 0.062].forEach((ez) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 8), eyeBlack);
    eye.position.set(0.18, 0.24, ez);
    g.add(eye);
  });

  [-1, 1].forEach((sz) => {
    const wing = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 8), wingYellow);
    wing.scale.set(1.25, 0.65, 0.42);
    wing.position.set(-0.01, 0.10, sz * 0.13);
    g.add(wing);
  });

  enableShadows(g, true, true);
  return g;
}

/**
 * Multi-part Beveled Yellow Porous Bath Sponge + Slammable 3D Red Wood Stamp ("SALAH BESAR!").
 */
export function createPorousBathSpongeAndStamp() {
  const root = new THREE.Group();

  const spongeMat = createToonMaterial(0xffffff, {
    map: createPorousSpongeTexture(),
    roughness: 0.92,
    outlineThickness: 0.0030,
  });
  const poreDarkMat = createToonMaterial(0xa16207, { roughness: 0.95, outlineThickness: 0.0018 });

  // Sponge mesh pivot seated cleanly on bath caddy / tub rim
  const spongeGroup = new THREE.Group();
  root.add(spongeGroup);

  const shadow = createSoftContactShadow(0.32, 0.24, 0.45);
  shadow.position.y = 0.006;
  spongeGroup.add(shadow);

  // Sculpted pinched sponge silhouette (2 rounded capsule halves + top/bottom bevel + 3D recessed pores!)
  const spongeBody = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.22, 0.30), spongeMat);
  spongeBody.position.y = 0.11;
  spongeBody.castShadow = true;
  spongeBody.receiveShadow = true;
  spongeGroup.add(spongeBody);

  [-0.14, 0.14].forEach((sx) => {
    const lobe = new THREE.Mesh(new THREE.SphereGeometry(0.145, 12, 10), spongeMat);
    lobe.scale.set(0.95, 0.78, 1.06);
    lobe.position.set(sx, 0.11, 0);
    spongeGroup.add(lobe);
  });

  // Physical 3D recessed pore dimples on top/front for tactile silhouette!
  [[-0.12, 0.22, 0.06, 0.028], [0.06, 0.22, -0.05, 0.032], [0.15, 0.22, 0.07, 0.025], [-0.04, 0.12, 0.15, 0.026]].forEach(([x, y, z, r]) => {
    const dimp = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 6), poreDarkMat);
    dimp.scale.set(1.1, 0.45, 1.1);
    dimp.position.set(x, y, z);
    spongeGroup.add(dimp);
  });

  // Slammable 3D Red Wooden Stamp ("SALAH BESAR!") descending from above!
  const stampGroup = new THREE.Group();
  stampGroup.position.set(0, 1.10, 0);
  stampGroup.visible = false;
  root.add(stampGroup);

  const redWoodMat = createToonMaterial(0xb91c1c, { roughness: 0.65, outlineThickness: 0.003 });
  const handleWoodMat = createToonMaterial(0x9a6234, { roughness: 0.75, outlineThickness: 0.0028 });
  const faceMat = createFlatMaterial(0xffffff, {
    map: createStampFaceTexture('SALAH', 'BESAR!'),
  });

  const block = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.36, 0.22), redWoodMat);
  block.castShadow = true;
  stampGroup.add(block);

  const frontDecal = new THREE.Mesh(new THREE.PlaneGeometry(0.70, 0.32), faceMat);
  frontDecal.position.z = 0.114;
  frontDecal.userData.noOutline = true;
  stampGroup.add(frontDecal);

  const gripNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 0.26, 10), handleWoodMat);
  gripNeck.position.y = 0.29;
  stampGroup.add(gripNeck);

  const gripKnob = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), handleWoodMat);
  gripKnob.position.y = 0.44;
  stampGroup.add(gripKnob);

  enableShadows(root, true, true);
  return { root, spongeGroup, stampGroup };
}

/**
 * Round Chrome Bathroom Mirror + Glowing Practical Wall Sconce Lamp (PointLight + Halo!).
 */
export function createBathroomMirrorAndSconce() {
  const g = new THREE.Group();

  const chromeMat = createMetallicMaterial(0xe2e8f0, { roughness: 0.22, metalness: 0.88 });
  const mirrorPaneMat = createGlossyLiquidMaterial(0xb8e6fa, {
    roughness: 0.06,
    metalness: 0.22,
    clearcoat: 1.0,
    envMapIntensity: 1.4,
    outline: false,
  });
  const glassBulbMat = createFlatMaterial(0xffe082);

  // Round Mirror Assembly
  const frame = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.055, 12, 28), chromeMat);
  g.add(frame);
  const backing = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.06, 28), chromeMat);
  backing.rotation.x = Math.PI / 2;
  backing.position.z = -0.02;
  g.add(backing);
  const pane = new THREE.Mesh(new THREE.CircleGeometry(0.58, 28), mirrorPaneMat);
  pane.position.z = 0.015;
  pane.userData.noOutline = true;
  g.add(pane);

  // Diagonal comic mirror reflection streaks
  const streakMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35, depthWrite: false });
  const streak = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.88), streakMat);
  streak.position.set(-0.14, 0.04, 0.02);
  streak.rotation.z = -0.45;
  streak.userData.noOutline = true;
  g.add(streak);

  // Practical Glowing Wall Sconce Lamp on Left side of Mirror (Real PointLight + Halo Sprite!)
  const sconce = new THREE.Group();
  sconce.position.set(-0.92, 0.14, 0.08);
  g.add(sconce);

  const wallPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.05, 14), chromeMat);
  wallPlate.rotation.x = Math.PI / 2;
  sconce.add(wallPlate);

  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.18, 8), chromeMat);
  arm.rotation.x = Math.PI / 2;
  arm.position.z = 0.10;
  sconce.add(arm);

  const shade = new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 12), glassBulbMat);
  shade.position.set(0, 0.08, 0.22);
  shade.userData.noOutline = false;
  sconce.add(shade);

  const halo = createLightHaloSprite(0xffae42, 1.05, 0.42);
  halo.position.set(0, 0.08, 0.24);
  sconce.add(halo);

  // Real Practical Candela PointLight warming the ceramic tiles & character!
  const sconceLight = new THREE.PointLight(0xffcb78, 8.5, 9, 2);
  sconceLight.position.set(0, 0.08, 0.36);
  sconce.add(sconceLight);

  enableShadows(g, true, true);
  return { group: g, sconceLight };
}

/**
 * Bathroom Accessories (SHAMPOO pump bottle, SABUN bottle, coral towel on chrome rail).
 */
export function createBathAccessories() {
  const g = new THREE.Group();

  const pumpMat = createMetallicMaterial(0xe2e8f0, { roughness: 0.24, metalness: 0.85 });
  const shampooMat = createGlossyLiquidMaterial(0x38bdf8, { roughness: 0.18, clearcoat: 1.0, outlineThickness: 0.0026 });
  const soapMat = createGlossyLiquidMaterial(0xf472b6, { roughness: 0.20, clearcoat: 1.0, outlineThickness: 0.0026 });

  // Pump Shampoo Bottle
  const shampoo = new THREE.Group();
  shampoo.position.set(-0.20, 0, 0);
  const shBody = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 0.26, 14), shampooMat);
  shBody.position.y = 0.13;
  shampoo.add(shBody);
  const shLbl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.090, 0.094, 0.13, 14, 1, true, -Math.PI * 0.4, Math.PI * 0.8),
    createToonMaterial(0xffffff, { map: createBottleLabelTexture('SHAMPOO', '#0284c7'), outlineThickness: 0.001 })
  );
  shLbl.position.y = 0.13;
  shLbl.userData.noOutline = true;
  shampoo.add(shLbl);
  const shNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.032, 0.07, 10), pumpMat);
  shNeck.position.y = 0.29;
  shampoo.add(shNeck);
  const shSpout = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.024, 0.026), pumpMat);
  shSpout.position.set(0.03, 0.32, 0);
  shampoo.add(shSpout);
  g.add(shampoo);

  // Sabun Bottle
  const sabun = new THREE.Group();
  sabun.position.set(0.02, 0, 0.05);
  const sbBody = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.078, 0.21, 14), soapMat);
  sbBody.position.y = 0.105;
  sabun.add(sbBody);
  const sbLbl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.077, 0.080, 0.10, 14, 1, true, -Math.PI * 0.4, Math.PI * 0.8),
    createToonMaterial(0xffffff, { map: createBottleLabelTexture('SABUN', '#db2777'), outlineThickness: 0.001 })
  );
  sbLbl.position.y = 0.105;
  sbLbl.userData.noOutline = true;
  sabun.add(sbLbl);
  const sbCap = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 0.045, 10), pumpMat);
  sbCap.position.y = 0.23;
  sabun.add(sbCap);
  g.add(sabun);

  enableShadows(g, true, true);
  return g;
}

/**
 * Wall-mounted Chrome Towel Rack + Soft Coral Folded Bath Towel.
 */
export function createWallTowelRack() {
  const g = new THREE.Group();
  const chromeMat = createMetallicMaterial(0xe2e8f0, { roughness: 0.24, metalness: 0.85 });
  const towelMat = createToonMaterial(0xfb7185, { roughness: 0.90, outlineThickness: 0.0028 });
  const stripeMat = createToonMaterial(0xfff1f2, { roughness: 0.90, outlineThickness: 0.002 });

  const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.82, 10), chromeMat);
  rail.rotation.z = Math.PI / 2;
  rail.position.z = 0.12;
  g.add(rail);
  [-0.34, 0.34].forEach((rx) => {
    const bracket = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.045, 0.12, 10), chromeMat);
    bracket.rotation.x = Math.PI / 2;
    bracket.position.set(rx, 0, 0.06);
    g.add(bracket);
  });

  const towel = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.68, 0.08), towelMat);
  towel.position.set(0, -0.30, 0.13);
  g.add(towel);
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.06, 0.085), stripeMat);
  stripe.position.set(0, -0.52, 0.13);
  g.add(stripe);

  enableShadows(g, true, true);
  return g;
}

/**
 * Sculpted 3D Cartoon Hand with 4 Fingers, Opposable Thumb & Clean Parallel Prune Wrinkle Creases.
 * Extends along local -Y out from the forearm wrist (matching cabaiRig.js arm axis).
 * @param {number} sideSign -1 = character's right hand (viewer's left), +1 = character's left hand.
 */
export function createWrinkledHandProps(sideSign = 1) {
  const g = new THREE.Group();
  g.scale.setScalar(1.06);
  const skinMat = createToonMaterial(0xf5c8a2, { roughness: 0.78, outlineThickness: 0.0026 });
  const ridgeMat = createToonMaterial(0xb87e58, { roughness: 0.85, outlineThickness: 0.0018 });

  // Sculpted palm extending along -Y from wrist origin (0, 0, 0)
  const palm = new THREE.Mesh(new THREE.SphereGeometry(0.068, 14, 12), skinMat);
  palm.scale.set(1.12, 1.05, 0.56);
  palm.position.set(0, -0.052, 0);
  g.add(palm);

  // 4 fingers extending along -Y; index/middle longer on thumb side, pinky shorter on opposite side
  const fxList = [-0.044, -0.015, 0.015, 0.044];
  const lengths = sideSign < 0 ? [0.088, 0.100, 0.092, 0.074] : [0.074, 0.092, 0.100, 0.088];
  const fanAngles = [-0.14, -0.05, 0.05, 0.14];

  fxList.forEach((fx, idx) => {
    const len = lengths[idx];
    const fingerGroup = new THREE.Group();
    fingerGroup.position.set(fx, -0.085, 0);
    fingerGroup.rotation.z = fanAngles[idx];
    g.add(fingerGroup);

    const finger = new THREE.Mesh(new THREE.CapsuleGeometry(0.0165, len, 6, 10), skinMat);
    finger.position.set(0, -len * 0.48, 0);
    fingerGroup.add(finger);

    // 3 clean prune wrinkle crease rings spaced near the fingertip pad
    [0.25, 0.45, 0.65].forEach((frac) => {
      const groove = new THREE.Mesh(new THREE.TorusGeometry(0.0172, 0.0036, 6, 12), ridgeMat);
      groove.rotation.x = Math.PI / 2;
      groove.position.set(0, -len * frac, 0);
      fingerGroup.add(groove);
    });
  });

  // Opposable thumb on outer side (sideSign * X)
  const thumbGroup = new THREE.Group();
  thumbGroup.position.set(sideSign * 0.058, -0.054, 0.012);
  thumbGroup.rotation.set(0.18, 0, sideSign * 0.62);
  g.add(thumbGroup);

  const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.017, 0.064, 6, 10), skinMat);
  thumb.position.set(0, -0.032, 0);
  thumbGroup.add(thumb);

  [0.024, 0.044].forEach((ty) => {
    const tGroove = new THREE.Mesh(new THREE.TorusGeometry(0.0176, 0.0034, 6, 12), ridgeMat);
    tGroove.rotation.x = Math.PI / 2;
    tGroove.position.set(0, -ty, 0);
    thumbGroup.add(tGroove);
  });

  enableShadows(g, true, true);
  return g;
}

/**
 * Diegetic Physical Wood/Ceramic Sign Board cleanly framed inside y = 14%-56%.
 */
export function createDiegeticBathSign(line1, line2 = '', width = 1.38, height = 0.54, opts = {}) {
  const g = new THREE.Group();
  const frameMat = createToonMaterial(0x5c3a1a, { roughness: 0.75, outlineThickness: 0.0028 });
  const faceMat = createToonMaterial(0xffffff, {
    map: createJariSignTexture(line1, line2, opts),
    roughness: 0.78,
    outlineThickness: 0.0022,
  });

  const backing = new THREE.Mesh(new THREE.BoxGeometry(width + 0.08, height + 0.08, 0.08), frameMat);
  g.add(backing);

  const face = new THREE.Mesh(new THREE.PlaneGeometry(width, height), faceMat);
  face.position.z = 0.044;
  face.userData.noOutline = true;
  g.add(face);

  enableShadows(g, true, true);
  return g;
}

/**
 * Compound 3D Lab Microscope (base, stage, curved arm, revolving nosepiece, 3 lenses, eyepiece).
 */
export function createLabMicroscope3D() {
  const g = new THREE.Group();
  const metalMat = createMetallicMaterial(0xdbe4ee, { roughness: 0.28, metalness: 0.82 });
  const darkMat = createToonMaterial(0x1e293b, { roughness: 0.55, outlineThickness: 0.0024 });
  const lensMat = createGlossyLiquidMaterial(0x38bdf8, { clearcoat: 1.0, roughness: 0.1 });

  const base = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.055, 0.40), darkMat);
  base.position.y = 0.028;
  g.add(base);

  const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.38, 0.09), metalMat);
  pillar.position.set(0, 0.22, -0.12);
  pillar.rotation.x = 0.12;
  g.add(pillar);

  const stage = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.026, 0.24), darkMat);
  stage.position.set(0, 0.22, 0.04);
  g.add(stage);

  const armTop = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.07, 0.22), metalMat);
  armTop.position.set(0, 0.42, -0.02);
  g.add(armTop);

  const turret = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.04, 12), darkMat);
  turret.position.set(0, 0.37, 0.05);
  g.add(turret);

  [-0.022, 0, 0.022].forEach((ox, i) => {
    const obj = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.015, 0.065 + i * 0.01, 10), metalMat);
    obj.position.set(ox, 0.32, 0.05 + (i === 1 ? 0.015 : -0.01));
    g.add(obj);
  });

  const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.19, 12), metalMat);
  tube.position.set(0, 0.50, 0.04);
  tube.rotation.x = 0.25;
  g.add(tube);

  const eyeCup = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.030, 0.03, 12), lensMat);
  eyeCup.position.set(0, 0.59, 0.064);
  eyeCup.rotation.x = 0.25;
  g.add(eyeCup);

  enableShadows(g, true, true);
  return g;
}

/**
 * Compound 3D Wooden Test Tube Rack + 4 Clearcoat Glass Tubes with Colored Solutions.
 */
export function createTestTubeRack3D() {
  const g = new THREE.Group();
  const woodMat = createToonMaterial(0xa46d3d, { roughness: 0.78, outlineThickness: 0.0024 });
  const glassMat = createGlossyLiquidMaterial(0xe0f2fe, {
    transparent: true,
    opacity: 0.52,
    clearcoat: 1.0,
    roughness: 0.08,
    outlineThickness: 0.0018,
  });

  const base = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.032, 0.14), woodMat);
  base.position.y = 0.016;
  g.add(base);

  const topRail = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.026, 0.14), woodMat);
  topRail.position.y = 0.23;
  g.add(topRail);

  [-0.24, 0.24].forEach((px) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.22, 8), woodMat);
    post.position.set(px, 0.125, 0);
    g.add(post);
  });

  const liqColors = [0x38bdf8, 0x34d399, 0xfbbf24, 0xfb7185];
  [-0.15, -0.05, 0.05, 0.15].forEach((tx, idx) => {
    const tube = new THREE.Mesh(new THREE.CapsuleGeometry(0.024, 0.24, 6, 10), glassMat);
    tube.position.set(tx, 0.17, 0);
    g.add(tube);

    const liqMat = createGlossyLiquidMaterial(liqColors[idx], { roughness: 0.18, outline: false });
    const liq = new THREE.Mesh(new THREE.CapsuleGeometry(0.018, 0.13, 6, 8), liqMat);
    liq.position.set(tx, 0.12, 0);
    g.add(liq);
  });

  enableShadows(g, true, true);
  return g;
}

/**
 * Articulated Brass Lab/Workshop Desk Lamp with Practical PointLight & Warm Halo Sprite.
 */
export function createBrassDeskLamp3D(lightIntensity = 7.5) {
  const g = new THREE.Group();
  const brassMat = createMetallicMaterial(0xd99b38, { roughness: 0.28, metalness: 0.85 });
  const shadeMat = createToonMaterial(0x1e4d3b, { roughness: 0.62, outlineThickness: 0.0026 });
  const bulbMat = createFlatMaterial(0xfff4c2);

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.045, 16), brassMat);
  base.position.y = 0.022;
  g.add(base);

  const arm1 = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.020, 0.42, 10), brassMat);
  arm1.position.set(-0.04, 0.22, 0);
  arm1.rotation.z = 0.20;
  g.add(arm1);

  const joint = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 8), brassMat);
  joint.position.set(-0.08, 0.42, 0);
  g.add(joint);

  const arm2 = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.34, 10), brassMat);
  arm2.position.set(0.04, 0.54, 0);
  arm2.rotation.z = -0.68;
  g.add(arm2);

  const shadeGroup = new THREE.Group();
  shadeGroup.position.set(0.18, 0.64, 0);
  shadeGroup.rotation.z = -0.52;
  g.add(shadeGroup);

  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.18, 16, 1, false), shadeMat);
  shadeGroup.add(shade);

  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.048, 12, 10), bulbMat);
  bulb.position.y = -0.08;
  bulb.userData.noOutline = true;
  shadeGroup.add(bulb);

  const lampLight = new THREE.PointLight(0xffdca0, lightIntensity, 6.5, 2);
  lampLight.position.set(0.22, 0.52, 0.05);
  g.add(lampLight);

  const halo = createLightHaloSprite(0xffe19c, 0.52, 0.44);
  halo.position.set(0.22, 0.54, 0.02);
  g.add(halo);

  enableShadows(g, true, true);
  return { group: g, lampLight };
}

/**
 * Compound 3D Car Rain Tire (black tread body + 16 angled V-groove tread blocks + metallic 5-spoke rim + 5 lug nuts).
 */
export function createRainTire3D() {
  const g = new THREE.Group();
  const rubberMat = createToonMaterial(0x1e242b, { roughness: 0.72, outlineThickness: 0.0026 });
  const treadMat = createToonMaterial(0x11161c, { roughness: 0.78, outlineThickness: 0.0018 });
  const rimMat = createMetallicMaterial(0xdce5ef, { roughness: 0.24, metalness: 0.88 });
  const nutMat = createMetallicMaterial(0x94a3b8, { roughness: 0.22, metalness: 0.90 });

  // Main tire cylinder oriented with axle along Z (or X via rotation) -> axle along Z by rotating cylinder X=PI/2
  const tireCore = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.36, 28), rubberMat);
  tireCore.rotation.x = Math.PI / 2;
  g.add(tireCore);

  // Inner sidewall bevel ring
  const sideRing = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.10, 12, 24), rubberMat);
  sideRing.scale.set(1, 1, 1.45);
  g.add(sideRing);

  // 16 Angled V-pattern rain tread blocks around circumference
  const segs = 16;
  for (let i = 0; i < segs; i++) {
    const a = (i / segs) * Math.PI * 2;
    const rx = Math.cos(a) * 0.485;
    const ry = Math.sin(a) * 0.485;
    [-0.085, 0.085].forEach((tz, side) => {
      const blk = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.11, 0.13), treadMat);
      blk.position.set(rx, ry, tz);
      blk.rotation.z = a;
      blk.rotation.y = side === 0 ? 0.36 : -0.36;
      g.add(blk);
    });
  }

  // Metallic rim dish + 5 spokes + hub + 5 lug nuts on front (+Z) side
  const rimDish = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.25, 0.38, 20), rimMat);
  rimDish.rotation.x = Math.PI / 2;
  g.add(rimDish);

  for (let s = 0; s < 5; s++) {
    const sa = (s / 5) * Math.PI * 2;
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.25, 0.04), rimMat);
    spoke.position.set(Math.cos(sa) * 0.13, Math.sin(sa) * 0.13, 0.185);
    spoke.rotation.z = sa - Math.PI / 2;
    g.add(spoke);

    const lug = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.03, 8), nutMat);
    lug.rotation.x = Math.PI / 2;
    lug.position.set(Math.cos(sa) * 0.055, Math.sin(sa) * 0.055, 0.195);
    g.add(lug);
  }

  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.072, 0.05, 14), rimMat);
  hub.rotation.x = Math.PI / 2;
  hub.position.z = 0.185;
  g.add(hub);

  enableShadows(g, true, true);
  return g;
}

/**
 * Compound Brass Lab Stopwatch with ticking second hand.
 */
export function createBrassStopwatch3D() {
  const g = new THREE.Group();
  const brassMat = createMetallicMaterial(0xeab308, { roughness: 0.25, metalness: 0.86 });
  const dialMat = createToonMaterial(0xffffff, { roughness: 0.65, outlineThickness: 0.002 });
  const redMat = createToonMaterial(0xef4444, { roughness: 0.60, outline: false });
  const blackMat = createToonMaterial(0x0f172a, { roughness: 0.60, outline: false });

  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.065, 22), brassMat);
  body.rotation.x = Math.PI / 2;
  g.add(body);

  const dial = new THREE.Mesh(new THREE.CircleGeometry(0.15, 22), dialMat);
  dial.position.z = 0.035;
  dial.userData.noOutline = true;
  g.add(dial);

  for (let m = 0; m < 12; m++) {
    const a = (m / 12) * Math.PI * 2;
    const tick = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.022, 0.006), blackMat);
    tick.position.set(Math.cos(a) * 0.125, Math.sin(a) * 0.125, 0.038);
    tick.rotation.z = a - Math.PI / 2;
    tick.userData.noOutline = true;
    g.add(tick);
  }

  const handGroup = new THREE.Group();
  handGroup.position.z = 0.042;
  const hand = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.11, 0.008), redMat);
  hand.position.y = 0.045;
  hand.userData.noOutline = true;
  handGroup.add(hand);
  const pin = new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 8), blackMat);
  pin.userData.noOutline = true;
  handGroup.add(pin);
  g.add(handGroup);

  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.055, 10), brassMat);
  crown.position.set(0, 0.20, 0);
  g.add(crown);

  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.038, 0.008, 6, 14), brassMat);
  ring.position.set(0, 0.245, 0);
  g.add(ring);

  enableShadows(g, true, true);
  return { group: g, hand: handGroup };
}

/**
 * Compound Tropical Palm Tree (segmented curved trunk + 7 arched palm fronds + coconuts).
 */
export function createPalmTree3D(height = 3.2) {
  const g = new THREE.Group();
  const trunkMat = createToonMaterial(0x9a6b42, { roughness: 0.86, outlineThickness: 0.0026 });
  const frondMat = createToonMaterial(0x22c55e, { roughness: 0.72, outlineThickness: 0.0024 });
  const cocoMat = createToonMaterial(0x5c3a1e, { roughness: 0.82, outlineThickness: 0.002 });

  const segs = 8;
  let curX = 0;
  let curY = 0;
  for (let i = 0; i < segs; i++) {
    const sh = height / segs;
    const rBot = 0.14 - i * 0.010;
    const rTop = 0.13 - i * 0.010;
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, sh + 0.04, 10), trunkMat);
    const lean = i * 0.035;
    seg.position.set(curX + Math.sin(lean) * 0.04, curY + sh * 0.5, 0);
    seg.rotation.z = -lean * 0.5;
    g.add(seg);
    curX += Math.sin(lean) * 0.06;
    curY += sh;
  }

  for (let c = 0; c < 3; c++) {
    const ca = (c / 3) * Math.PI * 2;
    const coco = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), cocoMat);
    coco.position.set(curX + Math.cos(ca) * 0.10, curY - 0.06, Math.sin(ca) * 0.10);
    g.add(coco);
  }

  for (let f = 0; f < 7; f++) {
    const fa = (f / 7) * Math.PI * 2 + 0.2;
    const frondPivot = new THREE.Group();
    frondPivot.position.set(curX, curY + 0.02, 0);
    frondPivot.rotation.y = fa;
    frondPivot.rotation.z = -0.35 - (f % 2) * 0.16;
    g.add(frondPivot);

    const blade1 = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.04, 0.24), frondMat);
    blade1.position.set(0.38, 0.02, 0);
    frondPivot.add(blade1);

    const blade2 = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.035, 0.18), frondMat);
    blade2.position.set(0.95, -0.14, 0);
    blade2.rotation.z = -0.45;
    frondPivot.add(blade2);
  }

  enableShadows(g, true, true);
  return g;
}

/**
 * Compound Beach Umbrella (chrome pole + 8 alternating coral/cream canopy segments + finial).
 */
export function createBeachUmbrella3D() {
  const g = new THREE.Group();
  const poleMat = createMetallicMaterial(0xe2e8f0, { roughness: 0.25, metalness: 0.85 });
  const coralMat = createToonMaterial(0xf43f5e, { roughness: 0.78, outlineThickness: 0.0026 });
  const creamMat = createToonMaterial(0xfff7ed, { roughness: 0.78, outlineThickness: 0.0026 });

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.038, 2.45, 10), poleMat);
  pole.position.y = 1.22;
  g.add(pole);

  for (let i = 0; i < 8; i++) {
    const slice = new THREE.Mesh(
      new THREE.ConeGeometry(1.18, 0.50, 8, 1, false, (i / 8) * Math.PI * 2, (Math.PI * 2) / 8 + 0.02),
      i % 2 === 0 ? coralMat : creamMat
    );
    slice.position.y = 2.28;
    g.add(slice);
  }

  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), poleMat);
  finial.position.y = 2.55;
  g.add(finial);

  enableShadows(g, true, true);
  return g;
}

/**
 * Compound 3D Swim Goggles (2 clearcoat tinted lenses + rubber gaskets + nose bridge + strap).
 */
export function createSwimGoggles3D() {
  const g = new THREE.Group();
  const gasketMat = createToonMaterial(0x0f172a, { roughness: 0.72, outlineThickness: 0.002 });
  const lensMat = createGlossyLiquidMaterial(0x38bdf8, {
    transparent: true,
    opacity: 0.78,
    clearcoat: 1.0,
    roughness: 0.06,
    outlineThickness: 0.0018,
  });
  const strapMat = createToonMaterial(0x0284c7, { roughness: 0.75, outlineThickness: 0.002 });

  [-0.085, 0.085].forEach((gx) => {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.015, 8, 16), gasketMat);
    rim.position.set(gx, 0, 0);
    g.add(rim);

    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.018, 16), lensMat);
    lens.rotation.x = Math.PI / 2;
    lens.position.set(gx, 0, 0.006);
    g.add(lens);
  });

  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.018, 0.016), gasketMat);
  g.add(bridge);

  const strap = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.012, 6, 20, Math.PI * 1.15), strapMat);
  strap.rotation.x = Math.PI / 2;
  strap.rotation.z = Math.PI * 0.92;
  strap.position.set(0, 0, -0.05);
  g.add(strap);

  enableShadows(g, true, true);
  return g;
}

/**
 * Sculpted Wrinkled Thumbs-Up Cartoon Hand aligned along local -Y for cabaiRig right forearm mount!
 * Curled 4 fingers + prominently raised upright thumb with crisp warm-tan prune wrinkle bands.
 */
export function createThumbUpWrinkledHand() {
  const g = new THREE.Group();
  g.scale.setScalar(1.18);
  const skinMat = createToonMaterial(0xf5c8a2, { roughness: 0.78, outlineThickness: 0.0026 });
  const ridgeMat = createToonMaterial(0xb0754e, { roughness: 0.85, outlineThickness: 0.0018 });

  // Compact fist/palm block extending slightly along -Y from wrist
  const fist = new THREE.Mesh(new THREE.SphereGeometry(0.074, 14, 12), skinMat);
  fist.scale.set(1.05, 1.12, 0.88);
  fist.position.set(0, -0.065, 0);
  g.add(fist);

  // 4 curled fingers tucked neatly across front (+Z) of palm
  [-0.042, -0.014, 0.014, 0.042].forEach((fx) => {
    const curled = new THREE.Mesh(new THREE.CapsuleGeometry(0.017, 0.052, 6, 8), skinMat);
    curled.position.set(fx, -0.068, 0.046);
    curled.rotation.z = Math.PI / 2;
    g.add(curled);
  });

  // Prominent upright thumb extending UPWARD when forearm tilts forward!
  const thumbGroup = new THREE.Group();
  thumbGroup.position.set(-0.048, -0.052, 0.016);
  thumbGroup.rotation.set(0.28, 0, -1.18);
  g.add(thumbGroup);

  const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.023, 0.095, 6, 10), skinMat);
  thumb.position.set(0, -0.054, 0);
  thumbGroup.add(thumb);

  [0.036, 0.058, 0.080].forEach((ty) => {
    const tGroove = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.0044, 6, 12), ridgeMat);
    tGroove.rotation.x = Math.PI / 2;
    tGroove.position.set(0, -ty, 0);
    thumbGroup.add(tGroove);
  });

  enableShadows(g, true, true);
  return g;
}
