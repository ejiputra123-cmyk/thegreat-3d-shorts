import * as THREE from 'three';
import { createToonMaterial, createFlatMaterial } from '../toonMaterials.js';
import { getFaceTexture } from '../decals.js';
import { createArticulatedCharacterRig } from '../cabai/cabaiRig.js';
import {
  createRukoFacadeTexture,
  createVintageBrickTexture,
  createDiegeticBoardTexture,
  createLicensePlateTexture,
  createBrassPlateTexture,
  createAnalogGaugeFaceTexture,
} from './banTextures.js';

function enableShadows(obj, cast = true, receive = true) {
  obj.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = cast;
      child.receiveShadow = receive;
    }
  });
}

export function createContactShadow(rx = 0.6, rz = 0.4, opacity = 0.34) {
  const geo = new THREE.CircleGeometry(1, 24);
  geo.rotateX(-Math.PI / 2);
  geo.scale(rx, 1, rz);
  const mat = new THREE.MeshBasicMaterial({
    color: 0x10141c,
    transparent: true,
    opacity,
    depthWrite: false,
  });
  const m = new THREE.Mesh(geo, mat);
  m.userData.noOutline = true;
  return m;
}

/**
 * High-Detail Compound 3D Toon Tire (16+ sub-parts):
 * - Main torus tire profile + 12 distinct radial tread blocks
 * - Inner recessed rim barrel + metallic hubcap + 5 modern spokes (or 8 brass 1910 spokes)
 * - Center hub bolt + lug nuts + optional toggleable 3D mud splatter blobs
 */
export function createCompoundTire(opts = {}) {
  const {
    radius = 0.28,
    tube = 0.105,
    tireColor = 0x1c2028,
    rimColor = 0xd2dbe3,
    spokeCount = 5,
    vintage = false,
    withMud = false,
  } = opts;

  const wheel = new THREE.Group();
  wheel.name = vintage ? 'vintage_white_tire' : 'compound_black_tire';

  const tireMat = createToonMaterial(tireColor, { outlineThickness: 0.0032 });
  const treadMat = createToonMaterial(vintage ? 0xe6e1d3 : 0x14171e, { outlineThickness: 0.0022 });
  const rimMat = createToonMaterial(rimColor, { outlineThickness: 0.0026 });
  const boltMat = createToonMaterial(vintage ? 0x8f6b24 : 0x454f5e, { outlineThickness: 0.002 });

  // Main tire torus (lies in XY plane, axle along Z)
  const torus = new THREE.Mesh(new THREE.TorusGeometry(radius - tube * 0.42, tube, 14, 28), tireMat);
  torus.scale.set(1, 1, 1.18);
  wheel.add(torus);

  // 12 Radial sleek tread ribs flush around outer tire circumference
  const treadCount = 12;
  const treadGeo = new THREE.BoxGeometry(0.046 * (radius / 0.28), 0.018 * (radius / 0.28), tube * 1.65);
  const outerR = radius + tube * 0.16;
  for (let i = 0; i < treadCount; i++) {
    const a = (i / treadCount) * Math.PI * 2;
    const tb = new THREE.Mesh(treadGeo, treadMat);
    tb.position.set(Math.cos(a) * outerR, Math.sin(a) * outerR, 0);
    tb.rotation.z = a + Math.PI / 2;
    wheel.add(tb);
  }

  // Inner recessed rim barrel
  const barrel = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.62, radius * 0.62, tube * 1.45, 20),
    rimMat
  );
  barrel.rotation.x = Math.PI / 2;
  wheel.add(barrel);

  // Rim outer lip ring (both faces)
  [-1, 1].forEach((side) => {
    const lip = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.60, 0.018, 8, 20), rimMat);
    lip.position.z = side * (tube * 0.72);
    wheel.add(lip);
  });

  // Spokes (modern 5-spoke star or 8 vintage brass/wood spokes)
  const spokeThick = vintage ? 0.014 : 0.028;
  const spokeGeo = new THREE.BoxGeometry(radius * 1.12, spokeThick, tube * 0.35);
  for (let i = 0; i < spokeCount; i++) {
    const sp = new THREE.Mesh(spokeGeo, rimMat);
    sp.rotation.z = (i / spokeCount) * Math.PI;
    sp.position.z = tube * 0.68;
    wheel.add(sp);
  }

  // Center hub cap + lug nuts
  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.22, radius * 0.24, tube * 1.65, 14),
    boltMat
  );
  hub.rotation.x = Math.PI / 2;
  wheel.add(hub);

  const nutGeo = new THREE.CylinderGeometry(0.013, 0.013, 0.03, 8);
  nutGeo.rotateX(Math.PI / 2);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const nut = new THREE.Mesh(nutGeo, rimMat);
    nut.position.set(Math.cos(a) * radius * 0.13, Math.sin(a) * radius * 0.13, tube * 0.85);
    wheel.add(nut);
  }

  // Optional mud blobs on sidewall (toggleable in Shot 1B)
  const mudGroup = new THREE.Group();
  if (withMud) {
    const mudMat = createToonMaterial(0x6b4423, { outlineThickness: 0.002 });
    const blobs = [
      [radius * 0.88, 0.05, tube * 1.15, 0.055],
      [radius * 0.75, -0.10, tube * 1.12, 0.042],
      [-radius * 0.82, 0.09, tube * 1.14, 0.048],
      [0.06, -radius * 0.86, tube * 1.14, 0.052],
      [-0.12, radius * 0.84, tube * 1.14, 0.038],
    ];
    blobs.forEach(([x, y, z, r]) => {
      const b = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 8), mudMat);
      b.position.set(x, y, z);
      b.scale.set(1.2, 0.85, 0.45);
      mudGroup.add(b);
    });
    mudGroup.visible = false;
    wheel.add(mudGroup);
  }

  enableShadows(wheel, true, true);
  wheel.userData.mudGroup = mudGroup;
  return wheel;
}

/**
 * Compound Stylized 3D Modern City Car (18+ sub-parts):
 * Faces +X by default.
 */
export function createModernCar(bodyColorHex = 0xe63946, opts = {}) {
  const { plate = 'B 1248 WNI', scale = 1.0, withMudFront = false } = opts;
  const root = new THREE.Group();
  root.scale.setScalar(scale);

  const bodyMat = createToonMaterial(bodyColorHex, { outlineThickness: 0.0032 });
  const darkTrimMat = createToonMaterial(0x272d36, { outlineThickness: 0.0028 });
  const glassMat = createToonMaterial(0x8fd3f4, { outlineThickness: 0.0025 });
  const chromeMat = createToonMaterial(0xdbe3ec, { outlineThickness: 0.0024 });
  const headLightMat = createFlatMaterial(0xfff6b8);
  const tailLightMat = createFlatMaterial(0xff3b30);
  const plateMat = createFlatMaterial(0xffffff, { map: createLicensePlateTexture(plate) });

  // Soft ground contact shadow
  const shadow = createContactShadow(1.05, 0.56, 0.34);
  shadow.position.set(0, 0.012, 0);
  root.add(shadow);

  // Suspension chassis group (for subtle driving bounce)
  const chassis = new THREE.Group();
  root.add(chassis);

  // Lower main body block
  const lower = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.44, 0.94), bodyMat);
  lower.position.set(0, 0.46, 0);
  chassis.add(lower);

  // Tapered hood nose
  const hood = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.34, 0.90), bodyMat);
  hood.position.set(0.76, 0.42, 0);
  hood.rotation.z = -0.10;
  chassis.add(hood);

  // Upper cabin greenhouse
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.44, 0.82), bodyMat);
  cabin.position.set(-0.12, 0.84, 0);
  chassis.add(cabin);

  // Roof trim cap
  const roof = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.07, 0.78), bodyMat);
  roof.position.set(-0.12, 1.08, 0);
  chassis.add(roof);

  // Front windshield + rear glass + side windows
  const frontGlass = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.36, 0.74), glassMat);
  frontGlass.position.set(0.41, 0.84, 0);
  frontGlass.rotation.z = 0.22;
  chassis.add(frontGlass);

  const rearGlass = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.34, 0.74), glassMat);
  rearGlass.position.set(-0.64, 0.84, 0);
  rearGlass.rotation.z = -0.18;
  chassis.add(rearGlass);

  const sideWindows = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.30, 0.85), glassMat);
  sideWindows.position.set(-0.12, 0.85, 0);
  chassis.add(sideWindows);

  // Front grille + bumpers
  const grille = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.16, 0.44), darkTrimMat);
  grille.position.set(1.03, 0.39, 0);
  chassis.add(grille);

  const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.13, 0.98), darkTrimMat);
  frontBumper.position.set(0.98, 0.25, 0);
  chassis.add(frontBumper);

  const rearBumper = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.13, 0.98), darkTrimMat);
  rearBumper.position.set(-0.96, 0.25, 0);
  chassis.add(rearBumper);

  // Headlights, taillights & mirrors
  [-0.31, 0.31].forEach((z) => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.13, 0.18), headLightMat);
    hl.position.set(1.01, 0.46, z);
    chassis.add(hl);

    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.13, 0.18), tailLightMat);
    tl.position.set(-0.94, 0.48, z);
    chassis.add(tl);

    const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.08, 0.12), bodyMat);
    mirror.position.set(0.32, 0.72, z * 1.56);
    chassis.add(mirror);
  });

  // License plates (front & back)
  const fPlate = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.09), plateMat);
  fPlate.position.set(1.06, 0.26, 0);
  fPlate.rotation.y = Math.PI / 2;
  chassis.add(fPlate);

  // Chrome exhaust pipe + roof antenna
  const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.18, 10), chromeMat);
  exhaust.rotation.z = Math.PI / 2;
  exhaust.position.set(-1.02, 0.22, -0.28);
  chassis.add(exhaust);

  const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.014, 0.24, 6), darkTrimMat);
  antenna.position.set(-0.46, 1.20, 0);
  antenna.rotation.z = 0.25;
  chassis.add(antenna);

  // 4 Compound Black Wheels
  const wheels = [];
  const wheelPos = [
    [0.58, 0.27, 0.47, withMudFront],
    [0.58, 0.27, -0.47, false],
    [-0.58, 0.27, 0.47, withMudFront],
    [-0.58, 0.27, -0.47, false],
  ];
  wheelPos.forEach(([x, y, z, mud]) => {
    const w = createCompoundTire({ radius: 0.26, tube: 0.095, tireColor: 0x1b1f27, rimColor: 0xd6dee6, spokeCount: 5, withMud: mud });
    w.position.set(x, y, z);
    if (z < 0) w.rotation.y = Math.PI;
    root.add(w);
    wheels.push(w);
  });

  enableShadows(root, true, true);
  return {
    root,
    chassis,
    wheels,
    setSpin(angle) {
      wheels.forEach((w, idx) => {
        w.rotation.z = idx % 2 === 0 ? -angle : angle;
      });
    },
    setMudVisible(v) {
      wheels.forEach((w) => {
        if (w.userData.mudGroup) w.userData.mudGroup.visible = v;
      });
    },
  };
}

/**
 * Compound Stylized Indonesian Scooter / Motorbike + Articulated Helmeted Rider (18+ sub-parts).
 * Faces +X by default.
 */
export function createModernMotorbike(bodyColorHex = 0x2563eb, scale = 1.0) {
  const root = new THREE.Group();
  root.scale.setScalar(scale);

  const bodyMat = createToonMaterial(bodyColorHex, { outlineThickness: 0.0032 });
  const darkMat = createToonMaterial(0x232830, { outlineThickness: 0.0026 });
  const chromeMat = createToonMaterial(0xd5dde6, { outlineThickness: 0.0024 });
  const lampMat = createFlatMaterial(0xfff7c2);
  const tailMat = createFlatMaterial(0xff3b30);

  const shadow = createContactShadow(0.68, 0.30, 0.34);
  shadow.position.set(0, 0.012, 0);
  root.add(shadow);

  const frame = new THREE.Group();
  root.add(frame);

  // Lower floorboards + center spine
  const spine = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.20, 0.28), bodyMat);
  spine.position.set(-0.04, 0.34, 0);
  frame.add(spine);

  // Front aerodynamic shield/fairing
  const shield = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.56, 0.36), bodyMat);
  shield.position.set(0.38, 0.58, 0);
  shield.rotation.z = 0.20;
  frame.add(shield);

  // Rear body fairing + seat
  const rearBody = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.28, 0.34), bodyMat);
  rearBody.position.set(-0.26, 0.54, 0);
  frame.add(rearBody);

  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.13, 0.30), darkMat);
  seat.position.set(-0.24, 0.72, 0);
  frame.add(seat);

  // Handlebar column + wide bars + headlight + mirrors
  const barPost = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.36, 10), darkMat);
  barPost.position.set(0.32, 0.88, 0);
  barPost.rotation.z = 0.22;
  frame.add(barPost);

  const handlebar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.58, 10), darkMat);
  handlebar.rotation.x = Math.PI / 2;
  handlebar.position.set(0.28, 0.98, 0);
  frame.add(handlebar);

  const headCowl = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.22), bodyMat);
  headCowl.position.set(0.36, 0.96, 0);
  frame.add(headCowl);

  const headlamp = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.11, 0.16), lampMat);
  headlamp.position.set(0.45, 0.96, 0);
  frame.add(headlamp);

  const taillamp = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.10, 0.18), tailMat);
  taillamp.position.set(-0.61, 0.58, 0);
  frame.add(taillamp);

  // Exhaust muffler
  const muffler = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.045, 0.44, 10), chromeMat);
  muffler.rotation.z = Math.PI / 2 - 0.12;
  muffler.position.set(-0.34, 0.30, 0.20);
  frame.add(muffler);

  // Seated stylized capsule rider wearing glossy helmet & visor!
  const rider = new THREE.Group();
  rider.position.set(-0.18, 0.76, 0);
  const jacketMat = createToonMaterial(0x1f2937, { outlineThickness: 0.003 });
  const helmetMat = createToonMaterial(0xf8fafc, { outlineThickness: 0.003 });
  const visorMat = createToonMaterial(0x111827, { outlineThickness: 0.0022 });
  const skinMat = createToonMaterial(0xf3c59e, { outlineThickness: 0.0028 });

  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.15, 0.26, 8, 14), jacketMat);
  torso.position.set(0, 0.22, 0);
  torso.rotation.z = -0.18;
  rider.add(torso);

  const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.20, 16, 14), helmetMat);
  helmet.position.set(0.06, 0.56, 0);
  rider.add(helmet);

  const visor = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 12, -0.7, 1.4, 0.85, 0.85), visorMat);
  visor.position.set(0.10, 0.56, 0);
  rider.add(visor);

  // Bent rider arms gripping handlebars
  [-1, 1].forEach((side) => {
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.036, 0.34, 6, 8), jacketMat);
    arm.position.set(0.22, 0.29, side * 0.19);
    arm.rotation.z = 1.25;
    arm.rotation.y = side * -0.16;
    rider.add(arm);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.044, 8, 8), skinMat);
    hand.position.set(0.42, 0.23, side * 0.23);
    rider.add(hand);

    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.28, 6, 8), darkMat);
    leg.position.set(0.12, -0.16, side * 0.16);
    leg.rotation.z = 0.55;
    rider.add(leg);
  });
  frame.add(rider);

  // 2 Compound Black Wheels
  const wheels = [];
  [0.48, -0.44].forEach((wx) => {
    const w = createCompoundTire({ radius: 0.22, tube: 0.078, tireColor: 0x1a1e26, rimColor: 0xcbd5e1, spokeCount: 5 });
    w.position.set(wx, 0.23, 0);
    root.add(w);
    wheels.push(w);
  });

  enableShadows(root, true, true);
  return {
    root,
    frame,
    wheels,
    setSpin(angle) {
      wheels.forEach((w) => {
        w.rotation.z = -angle;
      });
    },
  };
}

/**
 * Hero 1910 Brass-Era Antique Touring Car with 4 GLEAMING PURE WHITE RUBBER TIRES (24+ sub-parts)!
 * Includes articulated mustachioed flat-cap driver holding brass steering wheel.
 * Faces +X by default.
 */
export function createVintage1910Car(scale = 1.0) {
  const root = new THREE.Group();
  root.scale.setScalar(scale);

  const bodyMat = createToonMaterial(0x1f5c43, { outlineThickness: 0.0032 }); // Classic deep antique emerald
  const fenderMat = createToonMaterial(0x1c2228, { outlineThickness: 0.0028 });
  const brassMat = createToonMaterial(0xe3b23c, { outlineThickness: 0.0026 });
  const leatherMat = createToonMaterial(0x6e3b23, { outlineThickness: 0.0028 });
  const woodMat = createToonMaterial(0x8c562c, { outlineThickness: 0.0026 });
  const canvasMat = createToonMaterial(0xded1b4, { outlineThickness: 0.0026 });
  const lampGlowMat = createFlatMaterial(0xfff5be);
  const glassMat = createToonMaterial(0xcfe8ee, { transparent: true, opacity: 0.65, outlineThickness: 0.002 });

  const shadow = createContactShadow(1.22, 0.64, 0.36);
  shadow.position.set(0, 0.014, 0);
  root.add(shadow);

  const chassis = new THREE.Group();
  root.add(chassis);

  // Chassis frame rail + wooden running boards
  const baseFrame = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.14, 0.90), fenderMat);
  baseFrame.position.set(0, 0.36, 0);
  chassis.add(baseFrame);

  [-0.54, 0.54].forEach((z) => {
    const board = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.05, 0.22), woodMat);
    board.position.set(-0.04, 0.33, z);
    chassis.add(board);
  });

  // Iconic boxy brass-era engine hood
  const hood = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.48, 0.64), bodyMat);
  hood.position.set(0.56, 0.66, 0);
  chassis.add(hood);

  // Brass radiator shell + cap + honeycomb center
  const radiator = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.52, 0.68), brassMat);
  radiator.position.set(0.96, 0.66, 0);
  chassis.add(radiator);

  const radCore = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.40, 0.52), fenderMat);
  radCore.position.set(0.97, 0.66, 0);
  chassis.add(radCore);

  const radCap = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.08, 12), brassMat);
  radCap.position.set(0.96, 0.96, 0);
  chassis.add(radCap);

  // Twin round brass headlamps
  [-0.36, 0.36].forEach((z) => {
    const housing = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.08, 0.16, 14), brassMat);
    housing.rotation.z = Math.PI / 2;
    housing.position.set(0.98, 0.62, z);
    chassis.add(housing);

    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.03, 14), lampGlowMat);
    lens.rotation.z = Math.PI / 2;
    lens.position.set(1.06, 0.62, z);
    chassis.add(lens);
  });

  // Upright brass-framed windshield
  const wsFrame = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.44, 0.86), brassMat);
  wsFrame.position.set(0.16, 1.08, 0);
  chassis.add(wsFrame);
  const wsPane = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.36, 0.76), glassMat);
  wsPane.position.set(0.16, 1.08, 0);
  chassis.add(wsPane);

  // Open passenger tub + tufted brown leather bench + folded convertible roof
  const tub = new THREE.Mesh(new THREE.BoxGeometry(1.10, 0.46, 0.90), bodyMat);
  tub.position.set(-0.38, 0.66, 0);
  chassis.add(tub);

  const seatBack = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.48, 0.80), leatherMat);
  seatBack.position.set(-0.78, 0.98, 0);
  seatBack.rotation.z = 0.14;
  chassis.add(seatBack);

  const foldedTop = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.24, 0.94), canvasMat);
  foldedTop.position.set(-0.98, 1.06, 0);
  foldedTop.rotation.z = 0.24;
  chassis.add(foldedTop);

  // Sculpted front/rear curved wheel fenders
  [-0.50, 0.50].forEach((z) => {
    const fFend = new THREE.Mesh(new THREE.BoxGeometry(0.60, 0.06, 0.28), fenderMat);
    fFend.position.set(0.72, 0.64, z);
    fFend.rotation.z = -0.18;
    chassis.add(fFend);

    const rFend = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.06, 0.28), fenderMat);
    rFend.position.set(-0.68, 0.68, z);
    rFend.rotation.z = 0.14;
    chassis.add(rFend);
  });

  // Brass steering column + steering wheel
  const col = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.48, 8), brassMat);
  col.position.set(-0.04, 0.96, 0.22);
  col.rotation.z = 0.65;
  chassis.add(col);
  const sWheel = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.02, 8, 16), woodMat);
  sWheel.position.set(-0.18, 1.09, 0.22);
  sWheel.rotation.y = Math.PI / 2;
  sWheel.rotation.x = 0.55;
  chassis.add(sWheel);

  // Vintage flat-cap mustachioed driver seated in cabin!
  const driver = new THREE.Group();
  driver.position.set(-0.44, 0.88, 0.18);
  const suitMat = createToonMaterial(0x7c5438, { outlineThickness: 0.003 });
  const skinMat = createToonMaterial(0xf5c8a2, { outlineThickness: 0.003 });
  const capMat = createToonMaterial(0x4b3b2c, { outlineThickness: 0.0028 });
  const stacheMat = createToonMaterial(0x3a2518, { outlineThickness: 0.002 });

  const dTorso = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.24, 8, 14), suitMat);
  dTorso.position.set(0, 0.18, 0);
  driver.add(dTorso);

  const dHead = new THREE.Mesh(new THREE.SphereGeometry(0.22, 18, 16), skinMat);
  dHead.position.set(0.02, 0.54, 0);
  driver.add(dHead);

  // 2D happy face decal oriented cleanly toward +X / front-3/4 toward camera!
  const faceMat = new THREE.MeshBasicMaterial({
    map: getFaceTexture('happy'),
    transparent: true,
    depthWrite: false,
  });
  const faceDecal = new THREE.Mesh(
    new THREE.SphereGeometry(0.228, 18, 16, -Math.PI * 0.36, Math.PI * 0.72, Math.PI * 0.22, Math.PI * 0.56),
    faceMat
  );
  faceDecal.position.copy(dHead.position);
  faceDecal.rotation.y = Math.PI * 0.28; // Faces forward-right toward the 3/4 camera!
  faceDecal.userData.noOutline = true;
  driver.add(faceDecal);

  // Vintage handlebar mustache aligned with forward-3/4 face + flat cap!
  const stache = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.04, 0.05), stacheMat);
  stache.position.set(0.16, 0.48, 0.14);
  stache.rotation.y = 0.78;
  driver.add(stache);

  const capCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.23, 0.09, 16), capMat);
  capCrown.position.set(0.0, 0.74, 0);
  capCrown.rotation.z = -0.08;
  driver.add(capCrown);
  const capBrim = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.03, 0.30), capMat);
  capBrim.position.set(0.16, 0.70, 0);
  driver.add(capBrim);

  // Articulated driver arms gripping the steering wheel
  [-0.14, 0.14].forEach((zOff) => {
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.036, 0.28, 6, 8), suitMat);
    arm.position.set(0.16, 0.24, zOff);
    arm.rotation.z = 1.35;
    driver.add(arm);
  });
  chassis.add(driver);

  // 4 Tall Brass-Spoked PURE WHITE RUBBER TIRES!
  const wheels = [];
  const wheelCoords = [
    [0.72, 0.34, 0.52],
    [0.72, 0.34, -0.52],
    [-0.68, 0.34, 0.52],
    [-0.68, 0.34, -0.52],
  ];
  wheelCoords.forEach(([x, y, z]) => {
    const w = createCompoundTire({
      radius: 0.33,
      tube: 0.092,
      tireColor: 0xf4f0e4, // Iconic Pure White 1910 natural rubber!
      rimColor: 0xd9a638, // Brass spokes!
      spokeCount: 8,
      vintage: true,
    });
    w.position.set(x, y, z);
    if (z < 0) w.rotation.y = Math.PI;
    root.add(w);
    wheels.push(w);
  });

  enableShadows(root, true, true);
  return {
    root,
    chassis,
    wheels,
    setSpin(angle) {
      wheels.forEach((w, idx) => {
        w.rotation.z = idx % 2 === 0 ? -angle : angle;
      });
    },
  };
}

/**
 * Compound multi-part 3D toon tree (trunk + branches + 6 overlapping foliage puffs + base grass).
 */
export function createCompoundTree(scale = 1.0, autumnSepia = false) {
  const g = new THREE.Group();
  g.scale.setScalar(scale);
  const trunkMat = createToonMaterial(autumnSepia ? 0x6b4c35 : 0x734b2e, { outlineThickness: 0.003 });
  const leafMain = createToonMaterial(autumnSepia ? 0x9c8b49 : 0x4ca653, { outlineThickness: 0.003 });
  const leafHi = createToonMaterial(autumnSepia ? 0xb8a35a : 0x67c263, { outlineThickness: 0.0028 });
  const grassMat = createToonMaterial(autumnSepia ? 0x8e8042 : 0x52ad50, { outlineThickness: 0.0022 });

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.18, 1.35, 10), trunkMat);
  trunk.position.y = 0.68;
  g.add(trunk);

  [-1, 1].forEach((s) => {
    const br = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 0.55, 8), trunkMat);
    br.position.set(s * 0.22, 1.15, 0);
    br.rotation.z = -s * 0.65;
    g.add(br);
  });

  const puffs = [
    [0, 1.82, 0, 0.62, leafMain],
    [-0.42, 1.56, 0.16, 0.44, leafHi],
    [0.44, 1.58, -0.10, 0.46, leafMain],
    [0.08, 1.62, 0.40, 0.42, leafHi],
    [-0.12, 1.60, -0.36, 0.40, leafMain],
    [0.02, 2.20, 0.04, 0.42, leafHi],
  ];
  puffs.forEach(([x, y, z, r, mat]) => {
    const p = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), mat);
    p.position.set(x, y, z);
    g.add(p);
  });

  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.20, 6), grassMat);
    tuft.position.set(Math.cos(a) * 0.22, 0.10, Math.sin(a) * 0.22);
    tuft.rotation.z = (i % 2 === 0 ? 1 : -1) * 0.2;
    g.add(tuft);
  }

  enableShadows(g, true, true);
  return g;
}

/**
 * Multi-part Indonesian Ruko storefront building (compound facade + striped awning + parapet + AC box).
 */
export function createIndonesianRuko(wallHex, accentHex, shopName, width = 2.4, height = 3.2) {
  const g = new THREE.Group();
  const faceMat = createToonMaterial(0xffffff, {
    map: createRukoFacadeTexture(wallHex, accentHex, shopName),
    outlineThickness: 0.0028,
  });
  const sideMat = createToonMaterial(wallHex, { outlineThickness: 0.0028 });
  const roofMat = createToonMaterial(accentHex, { outlineThickness: 0.0028 });
  const awningMat = createToonMaterial(accentHex, { outlineThickness: 0.0026 });
  const acMat = createToonMaterial(0xe5e7eb, { outlineThickness: 0.0022 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(width, height, 1.8), [
    sideMat, sideMat, roofMat, sideMat, faceMat, sideMat,
  ]);
  body.position.y = height / 2;
  g.add(body);

  // Rooftop parapet trim
  const parapet = new THREE.Mesh(new THREE.BoxGeometry(width + 0.10, 0.16, 1.90), roofMat);
  parapet.position.y = height + 0.08;
  g.add(parapet);

  // Slanted storefront awning
  const awning = new THREE.Mesh(new THREE.BoxGeometry(width * 0.90, 0.08, 0.56), awningMat);
  awning.position.set(0, height * 0.40, 1.12);
  awning.rotation.x = 0.26;
  g.add(awning);

  // Sidewalk awning support poles
  [-width * 0.40, width * 0.40].forEach((px) => {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, height * 0.39, 8), acMat);
    pole.position.set(px, height * 0.195, 1.32);
    g.add(pole);
  });

  // Outdoor AC unit box on upper wall
  const ac = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.24, 0.18), acMat);
  ac.position.set(width * 0.28, height * 0.56, 0.98);
  g.add(ac);

  enableShadows(g, true, true);
  return g;
}

/**
 * Vintage 1910 brick storefront building with cornice & pitched roof.
 */
export function createVintageBuilding(baseHex = '#a66b52', width = 2.6, height = 3.4) {
  const g = new THREE.Group();
  const faceMat = createToonMaterial(0xffffff, {
    map: createVintageBrickTexture(baseHex),
    outlineThickness: 0.0028,
  });
  const sideMat = createToonMaterial(baseHex, { outlineThickness: 0.0028 });
  const roofMat = createToonMaterial(0x523b2e, { outlineThickness: 0.0028 });
  const stoneMat = createToonMaterial(0xd9c5a7, { outlineThickness: 0.0024 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(width, height, 1.9), [
    sideMat, sideMat, roofMat, sideMat, faceMat, sideMat,
  ]);
  body.position.y = height / 2;
  g.add(body);

  const cornice = new THREE.Mesh(new THREE.BoxGeometry(width + 0.16, 0.22, 2.04), stoneMat);
  cornice.position.y = height + 0.06;
  g.add(cornice);

  const awning = new THREE.Mesh(new THREE.BoxGeometry(width * 0.86, 0.09, 0.52), roofMat);
  awning.position.set(0, height * 0.44, 1.14);
  awning.rotation.x = 0.24;
  g.add(awning);

  enableShadows(g, true, true);
  return g;
}

/**
 * Streetlamp (modern Indonesian city curved pole OR 1910 antique wrought-iron gas lamp).
 */
export function createStreetLamp(style = 'modern') {
  const g = new THREE.Group();
  const metalMat = createToonMaterial(style === 'gas1910' ? 0x262321 : 0x525b66, { outlineThickness: 0.0026 });
  const glowMat = createFlatMaterial(style === 'gas1910' ? 0xffe49e : 0xfffce0);

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.14, 0.34, 10), metalMat);
  base.position.y = 0.17;
  g.add(base);

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.065, 2.85, 10), metalMat);
  pole.position.y = 1.60;
  g.add(pole);

  if (style === 'gas1910') {
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.07, 0.12, 8), metalMat);
    collar.position.y = 3.04;
    g.add(collar);
    const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.12, 0.34, 6), glowMat);
    lantern.position.y = 3.24;
    g.add(lantern);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.18, 6), metalMat);
    cap.position.y = 3.50;
    g.add(cap);
  } else {
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 0.72, 8), metalMat);
    arm.position.set(0.32, 2.98, 0);
    arm.rotation.z = -1.25;
    g.add(arm);
    const housing = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.08, 0.16), metalMat);
    housing.position.set(0.66, 3.06, 0);
    g.add(housing);
    const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.05, 0.12), glowMat);
    bulb.position.set(0.66, 3.00, 0);
    g.add(bulb);
  }

  enableShadows(g, true, true);
  return g;
}

/**
 * Multi-puff 3D toon cloud cluster (6 overlapping spheres).
 */
export function createCloudCluster(scale = 1.0, tint = 0xffffff) {
  const g = new THREE.Group();
  g.scale.setScalar(scale);
  const mat = createToonMaterial(tint, { outlineThickness: 0.0022 });
  const specs = [
    [0, 0, 0, 0.62],
    [-0.54, -0.10, 0.06, 0.44],
    [0.56, -0.08, -0.05, 0.48],
    [-0.24, 0.24, 0.10, 0.42],
    [0.28, 0.22, -0.08, 0.40],
    [0.02, -0.14, 0.22, 0.38],
  ];
  specs.forEach(([x, y, z, r]) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), mat);
    m.position.set(x, y, z);
    g.add(m);
  });
  return g;
}

/**
 * Foreground potted sidewalk shrub (concrete planter + rim + bush cluster).
 */
export function createPottedShrub(scale = 1.0) {
  const g = new THREE.Group();
  g.scale.setScalar(scale);
  const potMat = createToonMaterial(0xb8704a, { outlineThickness: 0.0028 });
  const soilMat = createToonMaterial(0x4f3624, { outlineThickness: 0.002 });
  const leafMat = createToonMaterial(0x3ea34b, { outlineThickness: 0.0028 });
  const leafHi = createToonMaterial(0x5ec761, { outlineThickness: 0.0025 });

  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.32, 12), potMat);
  pot.position.y = 0.16;
  g.add(pot);
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.26, 0.06, 12), potMat);
  rim.position.y = 0.33;
  g.add(rim);
  const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.04, 12), soilMat);
  soil.position.y = 0.34;
  g.add(soil);

  [
    [0, 0.52, 0, 0.22, leafMat],
    [-0.14, 0.46, 0.10, 0.15, leafHi],
    [0.14, 0.48, -0.08, 0.16, leafHi],
    [0.02, 0.64, 0.04, 0.14, leafHi],
  ].forEach(([x, y, z, r, m]) => {
    const s = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), m);
    s.position.set(x, y, z);
    g.add(s);
  });
  enableShadows(g, true, true);
  return g;
}

/**
 * Physical Diegetic 3D Wooden Signpost (post + base collar + bolted board + optional slammable 3D red X planks!).
 */
export function createDiegeticWoodSignpost(line1, line2 = '', opts = {}) {
  const { width = 1.24, height = 0.64, postHeight = 1.18, withRedCross = false, vintage = false } = opts;
  const root = new THREE.Group();

  const postMat = createToonMaterial(vintage ? 0x593a22 : 0x734b2b, { outlineThickness: 0.0028 });
  const frameMat = createToonMaterial(vintage ? 0x3f2715 : 0x54341c, { outlineThickness: 0.0028 });
  const boardMat = createToonMaterial(0xffffff, {
    map: createDiegeticBoardTexture(line1, line2, { vintage }),
    outlineThickness: 0.0026,
  });

  // Wooden post + stone footing
  const footing = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.16, 10), createToonMaterial(0x8c877d));
  footing.position.y = 0.08;
  root.add(footing);

  const post = new THREE.Mesh(new THREE.BoxGeometry(0.11, postHeight, 0.11), postMat);
  post.position.y = postHeight / 2;
  root.add(post);

  // Diagonal brace strut
  const brace = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.34, 0.06), postMat);
  brace.position.set(0.12, postHeight - 0.38, 0);
  brace.rotation.z = -0.68;
  root.add(brace);

  // Board assembly
  const boardGroup = new THREE.Group();
  boardGroup.position.set(0, postHeight + height * 0.42, 0.05);
  root.add(boardGroup);

  const backing = new THREE.Mesh(new THREE.BoxGeometry(width + 0.08, height + 0.08, 0.08), frameMat);
  boardGroup.add(backing);

  const frontFace = new THREE.Mesh(new THREE.PlaneGeometry(width, height), boardMat);
  frontFace.position.z = 0.044;
  frontFace.userData.noOutline = true;
  boardGroup.add(frontFace);

  // Optional 3D Red Cross Planks ("X") that slam over the myth sign!
  const crossGroup = new THREE.Group();
  crossGroup.position.set(0, 0, 0.11);
  if (withRedCross) {
    const redMat = createToonMaterial(0xdc2626, { outlineThickness: 0.0032 });
    const barLen = Math.hypot(width * 0.88, height * 0.88);
    const bar1 = new THREE.Mesh(new THREE.BoxGeometry(barLen, 0.11, 0.06), redMat);
    bar1.rotation.z = 0.46;
    crossGroup.add(bar1);
    const bar2 = new THREE.Mesh(new THREE.BoxGeometry(barLen, 0.11, 0.06), redMat);
    bar2.rotation.z = -0.46;
    crossGroup.add(bar2);
    crossGroup.visible = false;
    boardGroup.add(crossGroup);
  }

  enableShadows(root, true, true);
  return { root, boardGroup, crossGroup };
}

/**
 * Diegetic riveted brass/steel machine nameplate mounted physically onto factory/lab rigs!
 */
export function createBrassMachinePlate(title, width = 1.48, height = 0.46, opts = {}) {
  const g = new THREE.Group();
  const frameMat = createToonMaterial(0x4a3416, { outlineThickness: 0.0026 });
  const faceMat = createToonMaterial(0xffffff, {
    map: createBrassPlateTexture(title, opts),
    outlineThickness: 0.0022,
  });

  const backing = new THREE.Mesh(new THREE.BoxGeometry(width + 0.06, height + 0.06, 0.06), frameMat);
  g.add(backing);

  const face = new THREE.Mesh(new THREE.PlaneGeometry(width, height), faceMat);
  face.position.z = 0.034;
  face.userData.noOutline = true;
  g.add(face);

  enableShadows(g, true, true);
  return g;
}

/**
 * Physical 3D Mechanical Analog Dial Gauge (metallic housing + pedestal + dial face + animated needle!).
 */
export function createAnalogGauge3D(label = 'DAYA TAHAN', scale = 1.0) {
  const root = new THREE.Group();
  root.scale.setScalar(scale);

  const metalMat = createToonMaterial(0x495361, { outlineThickness: 0.0028 });
  const rimMat = createToonMaterial(0xd4a648, { outlineThickness: 0.0025 });
  const faceMat = createFlatMaterial(0xffffff, { map: createAnalogGaugeFaceTexture(label) });
  const needleMat = createToonMaterial(0xdc2626, { outlineThickness: 0.002 });

  const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.20, 0.16, 12), metalMat);
  stand.position.y = 0.08;
  root.add(stand);

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.34, 10), metalMat);
  stem.position.y = 0.30;
  root.add(stem);

  const casing = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.12, 20), metalMat);
  casing.rotation.x = Math.PI / 2;
  casing.position.set(0, 0.72, 0);
  root.add(casing);

  const bezel = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.032, 10, 22), rimMat);
  bezel.position.set(0, 0.72, 0.055);
  root.add(bezel);

  const face = new THREE.Mesh(new THREE.CircleGeometry(0.28, 22), faceMat);
  face.position.set(0, 0.72, 0.064);
  face.userData.noOutline = true;
  root.add(face);

  const needlePivot = new THREE.Group();
  needlePivot.position.set(0, 0.69, 0.078);
  const needle = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.21, 0.018), needleMat);
  needle.position.y = 0.09;
  needlePivot.add(needle);
  const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.03, 10), metalMat);
  pin.rotation.x = Math.PI / 2;
  needlePivot.add(pin);
  root.add(needlePivot);

  enableShadows(root, true, true);
  return {
    root,
    setValue(v01) {
      // v01 = 0 -> left (+Math.PI*0.48), v01 = 1 -> right (-Math.PI*0.48)
      needlePivot.rotation.z = (0.5 - v01) * Math.PI * 0.92;
    },
  };
}

/**
 * Articulated Factory/Lab Engineer wearing a 3D Yellow Hard-Hat + safety vest collar!
 */
export function createHardHatEngineer(opts = {}) {
  const rig = createArticulatedCharacterRig({
    archetype: 'protagonist',
    shirtHex: opts.shirtHex || '#2b6cb0',
    shirtAccentHex: '#1a4971',
    pantsColor: 0x26313d,
    ...opts,
  });

  // Add bright 3D yellow construction hard-hat onto rig.headGroup!
  const hatMat = createToonMaterial(0xfacc15, { outlineThickness: 0.003 });
  const ridgeMat = createToonMaterial(0xeab308, { outlineThickness: 0.0025 });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.30, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.56), hatMat);
  dome.position.set(0, 0.06, 0);
  rig.headGroup.add(dome);

  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.36, 0.04, 18), hatMat);
  brim.scale.set(1.0, 1.0, 1.18);
  brim.position.set(0, 0.07, 0.05);
  rig.headGroup.add(brim);

  const ridge = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.07, 0.36), ridgeMat);
  ridge.position.set(0, 0.33, 0);
  rig.headGroup.add(ridge);

  enableShadows(rig.headGroup, true, true);
  return rig;
}

/**
 * Articulated 1910 Mustachioed Vintage Flat-Cap Driver for Act 2B roadside breakdown!
 */
export function createVintageDriverCharacter() {
  const rig = createArticulatedCharacterRig({
    archetype: 'protagonist',
    shirtHex: '#7c5438',
    shirtAccentHex: '#523420',
    pantsColor: 0x3b2f26,
  });

  const capMat = createToonMaterial(0x4b3b2c, { outlineThickness: 0.0028 });
  const stacheMat = createToonMaterial(0x3a2518, { outlineThickness: 0.0022 });

  const capCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.30, 0.11, 16), capMat);
  capCrown.position.set(0, 0.28, 0);
  rig.headGroup.add(capCrown);

  const capBrim = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.038, 0.24), capMat);
  capBrim.position.set(0, 0.24, 0.20);
  rig.headGroup.add(capBrim);

  const stache = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.055, 0.06), stacheMat);
  stache.position.set(0, -0.05, 0.28);
  rig.headGroup.add(stache);

  enableShadows(rig.headGroup, true, true);
  return rig;
}
