import * as THREE from 'three';
import { createToonMaterial, createFlatMaterial } from '../toonMaterials.js';
import { createArticulatedCharacterRig } from '../cabai/cabaiRig.js';
import {
  createShowroomTileTexture,
  createDiegeticTagTexture,
  createAsphaltRoadTexture,
} from './banTextures.js';
import {
  createCompoundTire,
  createContactShadow,
} from './banProps.js';

function clamp01(x) { return Math.max(0, Math.min(1, x)); }
function smoothstep(a, b, x) { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); }
function lerp(a, b, t) { return a + (b - a) * t; }

/**
 * ACT 5 (65.22s - 77.56s): Modern Tire Showroom & Bengkel Diorama (3/4 Bright View)
 * - Shot 5A (65.22s - 70.72s): Steel roller conveyor delivering gleaming JET-BLACK tires into tiered display racks.
 * - Shot 5B (70.72s - 77.56s): Smooth 3/4 pan right to spotlighted podium featuring flashy Hot-Pink & Neon-Yellow tires
 *     under hanging physical tag "MAHAL!"; neon tire quickly scuffs & sheds pink crumbs on mini asphalt demo roller,
 *     while articulated Protagonist reacts skeptical -> turns decisively back to pat the durable BLACK tire (happy ^_^)!
 */
export function createBanAct5Scene() {
  const group = new THREE.Group();
  group.name = 'ban_act5_showroom_compare';

  // Tiled Showroom Floor
  const floorMat = createToonMaterial(0xffffff, {
    map: createShowroomTileTexture('#dfe5ed', '#a8b3c2'),
    outlineThickness: 0.0001,
  });
  const floor = new THREE.Mesh(new THREE.BoxGeometry(18, 0.24, 14), floorMat);
  floor.position.set(1.2, -0.12, 0);
  floor.receiveShadow = true;
  floor.userData.noOutline = true;
  group.add(floor);

  // Bright Showroom Walls + Big Glass Window with Blue Sky Outside!
  const wallMat = createToonMaterial(0xf2f5f9, { outlineThickness: 0.0001 });
  const stripeMat = createToonMaterial(0x1d4ed8, { outlineThickness: 0.002 });
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(18, 6.5, 0.3), wallMat);
  backWall.position.set(1.2, 3.25, -3.2);
  backWall.receiveShadow = true;
  backWall.userData.noOutline = true;
  group.add(backWall);

  const wallStripe = new THREE.Mesh(new THREE.BoxGeometry(18, 0.34, 0.32), stripeMat);
  wallStripe.position.set(1.2, 2.75, -3.18);
  group.add(wallStripe);

  // Showroom large glass window on back-left
  const winFrame = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.9, 0.14), createToonMaterial(0x334155));
  winFrame.position.set(-2.0, 3.9, -3.02);
  group.add(winFrame);
  const winSky = new THREE.Mesh(new THREE.PlaneGeometry(2.58, 1.68), createFlatMaterial(0x8fd3f4));
  winSky.position.set(-2.0, 3.9, -2.94);
  winSky.userData.noOutline = true;
  group.add(winSky);

  // =========================================================================
  // LEFT ZONE (Shot 5A): CONVEYOR BELT & TIERED BLACK TIRE RACKS
  // =========================================================================
  const steelMat = createToonMaterial(0x5b6778, { outlineThickness: 0.0026 });
  const darkSteelMat = createToonMaterial(0x334155, { outlineThickness: 0.0026 });
  const redToolMat = createToonMaterial(0xdc2626, { outlineThickness: 0.0028 });

  // Tiered Showroom Black Tire Rack against back-left wall
  const rack = new THREE.Group();
  rack.position.set(-0.55, 0, -2.15);
  group.add(rack);
  [-1.25, 1.25].forEach((rx) => {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.65, 0.55), darkSteelMat);
    col.position.set(rx, 1.325, 0);
    col.castShadow = true;
    rack.add(col);
  });
  [0.72, 1.72].forEach((sy) => {
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(2.62, 0.08, 0.58), steelMat);
    shelf.position.set(0, sy, 0);
    rack.add(shelf);
    // Row of 4 gleaming black tires neatly aligned on each rack tier!
    for (let i = 0; i < 4; i++) {
      const rt = createCompoundTire({ radius: 0.30, tube: 0.10, tireColor: 0x171b22, rimColor: 0xdbe3ec, spokeCount: 5 });
      rt.rotation.y = Math.PI / 2;
      rt.position.set(-0.82 + i * 0.55, sy + 0.36, 0.04);
      rack.add(rt);
    }
  });

  // Motorized Steel Roller Conveyor delivering gleaming black tires!
  const convGroup = new THREE.Group();
  convGroup.position.set(-0.55, 0, 0.05);
  group.add(convGroup);
  const convBed = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.18, 0.85), steelMat);
  convBed.position.y = 0.68;
  convBed.castShadow = true;
  convBed.receiveShadow = true;
  convGroup.add(convBed);
  [-1.65, 0, 1.65].forEach((lx) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.68, 0.72), darkSteelMat);
    leg.position.set(lx, 0.34, 0);
    convGroup.add(leg);
  });
  for (let i = -7; i <= 7; i++) {
    const roller = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.82, 10), darkSteelMat);
    roller.rotation.x = Math.PI / 2;
    roller.position.set(i * 0.24, 0.78, 0);
    convGroup.add(roller);
  }

  // 3 Gleaming Jet-Black Tires gliding smoothly along the conveyor!
  const conveyorTires = [];
  for (let i = 0; i < 3; i++) {
    const ct = createCompoundTire({ radius: 0.34, tube: 0.115, tireColor: 0x151820, rimColor: 0xe2e8f0, spokeCount: 5 });
    ct.position.set(-1.3 + i * 1.25, 1.16, 0);
    convGroup.add(ct);
    conveyorTires.push(ct);
  }

  // Foreground Workshop Props: Red Hydraulic Floor Jack & Toolbox (Layer 1 depth!)
  const jack = new THREE.Group();
  jack.position.set(-1.25, 0, 1.72);
  jack.rotation.y = 0.42;
  const jBody = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.16, 0.32), redToolMat);
  jBody.position.y = 0.12;
  jBody.castShadow = true;
  jack.add(jBody);
  const jHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.92, 8), steelMat);
  jHandle.position.set(-0.42, 0.46, 0);
  jHandle.rotation.z = 0.72;
  jack.add(jHandle);
  group.add(jack);

  const toolbox = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.30, 0.32), redToolMat);
  toolbox.position.set(0.62, 0.15, 1.85);
  toolbox.rotation.y = -0.25;
  toolbox.castShadow = true;
  group.add(toolbox);

  // =========================================================================
  // RIGHT ZONE (Shot 5B): NEON COLORED TIRES PODIUM + "MAHAL!" TAG + PROTAGONIST
  // =========================================================================
  const podiumGroup = new THREE.Group();
  podiumGroup.position.set(3.25, 0, -0.15);
  group.add(podiumGroup);

  const podiumMat = createToonMaterial(0xf8fafc, { outlineThickness: 0.0028 });
  const podiumTrimMat = createToonMaterial(0xf59e0b, { outlineThickness: 0.0024 });
  const podBase = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.28, 0.42, 24), podiumMat);
  podBase.position.y = 0.21;
  podBase.castShadow = true;
  podBase.receiveShadow = true;
  podiumGroup.add(podBase);
  const podRing = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.04, 8, 24), podiumTrimMat);
  podRing.rotation.x = Math.PI / 2;
  podRing.position.y = 0.41;
  podiumGroup.add(podRing);

  // Mini asphalt sample strip on podium front
  const miniAsphalt = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.08, 0.42),
    createToonMaterial(0xffffff, { map: createAsphaltRoadTexture(), outlineThickness: 0.002 })
  );
  miniAsphalt.position.set(-0.28, 0.46, 0.12);
  podiumGroup.add(miniAsphalt);

  // Flashy HOT-PINK Tire & NEON-YELLOW Tire!
  const pinkTire = createCompoundTire({ radius: 0.35, tube: 0.115, tireColor: 0xff4fa3, rimColor: 0xf8fafc, spokeCount: 5 });
  pinkTire.position.set(-0.28, 0.88, 0.12);
  podiumGroup.add(pinkTire);

  const neonYellowTire = createCompoundTire({ radius: 0.33, tube: 0.11, tireColor: 0xffe600, rimColor: 0xf8fafc, spokeCount: 5 });
  neonYellowTire.position.set(0.48, 0.84, -0.22);
  neonYellowTire.rotation.y = -0.45;
  podiumGroup.add(neonYellowTire);

  // Pink rubber wear crumbs flaking off quickly when pink tire spins!
  const crumbMat = createToonMaterial(0xf472b6, { outlineThickness: 0.0018 });
  const pinkCrumbs = [];
  for (let i = 0; i < 8; i++) {
    const cr = new THREE.Mesh(new THREE.DodecahedronGeometry(0.036, 0), crumbMat);
    cr.visible = false;
    podiumGroup.add(cr);
    pinkCrumbs.push(cr);
  }

  // Hanging Giant Diegetic Price Tag: "MAHAL!" (cleanly inside y = 18%-34%!)
  const priceTagGroup = new THREE.Group();
  priceTagGroup.position.set(0.05, 1.98, 0.0);
  podiumGroup.add(priceTagGroup);

  const tagString = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.95, 6), darkSteelMat);
  tagString.position.y = 0.72;
  priceTagGroup.add(tagString);

  const tagMat = createToonMaterial(0xffffff, {
    map: createDiegeticTagTexture('MAHAL!', '$$$', { bg: '#fef08a', border: '#dc2626', text1: '#b91c1c', text2: '#991b1b' }),
    outlineThickness: 0.0028,
  });
  const tagBox = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.56, 0.06), tagMat);
  tagBox.castShadow = true;
  priceTagGroup.add(tagBox);

  // Hero Black Tire Stand right beside Protagonist (100% visible in Shot 5B when Buyer chooses BLACK!)
  const blackHeroStand = createCompoundTire({ radius: 0.36, tube: 0.12, tireColor: 0x161a22, rimColor: 0xe2e8f0, spokeCount: 5 });
  blackHeroStand.position.set(1.58, 0.44, 0.32);
  blackHeroStand.rotation.y = 0.28;
  group.add(blackHeroStand);

  // Articulated Protagonist standing between Black Tire & Neon Podium!
  const buyer = createArticulatedCharacterRig({
    archetype: 'protagonist',
    shirtHex: '#24949B',
    shirtAccentHex: '#17676D',
    pantsColor: 0x2c3b4d,
  });
  buyer.root.position.set(2.15, 0, 0.45);
  buyer.root.rotation.y = 0.35;
  group.add(buyer.root);
  const buyerShadow = createContactShadow(0.38, 0.32, 0.30);
  buyerShadow.position.set(2.15, 0.015, 0.45);
  group.add(buyerShadow);

  // =========================================================================
  // DETERMINISTIC UPDATE (t in [65.22, 77.56])
  // =========================================================================
  const freshPink = new THREE.Color(0xff4fa3);
  const wornPink = new THREE.Color(0xb88b9d);

  function update(t, camera, lightsController) {
    lightsController.setMood('showroomBright');
    const st = t - 65.22; // 0 .. 12.34s

    // Conveyor black tires glide steadily right -> left along rollers!
    conveyorTires.forEach((ct, idx) => {
      const span = 3.6;
      const x = (((-1.5 + idx * 1.2 + st * 0.58 + 1.8) % span) + span) % span - 1.8;
      ct.position.x = x;
      ct.rotation.z = -st * 1.65;
    });

    // Hanging "MAHAL!" tag gently swings
    priceTagGroup.rotation.z = Math.sin(st * 2.8) * 0.055;

    // Shot 5B (st >= 5.5s -> t = 70.72s): Pink neon tire spins briefly on asphalt strip, scuffs pale & sheds crumbs!
    const testProg = smoothstep(6.8, 10.2, st);
    if (st >= 6.6) {
      pinkTire.rotation.z = -(st - 6.6) * 8.5;
      pinkTire.children[0].material.color.copy(freshPink).lerp(wornPink, testProg);
      pinkTire.scale.setScalar(lerp(1.0, 0.92, testProg));
    } else {
      pinkTire.rotation.z = 0;
      pinkTire.children[0].material.color.copy(freshPink);
      pinkTire.scale.setScalar(1.0);
    }

    pinkCrumbs.forEach((cr, idx) => {
      if (st < 6.8) {
        cr.visible = false;
      } else {
        cr.visible = true;
        const ph = ((st - 6.8) * 1.7 + idx / 8) % 1.0;
        cr.position.set(
          -0.28 + 0.16 + ph * (0.45 + (idx % 3) * 0.15),
          0.54 + 0.25 * ph - 0.35 * ph * ph,
          0.16 + ((idx % 3) - 1) * 0.12
        );
        cr.rotation.set(st * 8 + idx, st * 5, idx);
      }
    });

    // Protagonist acting: skeptical staring at neon pink tire -> turns decisively happy ^_^ patting BLACK tire (facing 3/4 toward camera!)
    const chooseBlack = smoothstep(9.8, 10.6, st);
    buyer.root.rotation.y = lerp(0.55, -0.22, chooseBlack);
    buyer.setExpression(chooseBlack > 0.5 ? 'happy' : 'skeptical');
    buyer.updatePose(t, {
      seated: false,
      headRotY: lerp(0.28, 0.18, chooseBlack),
      rightArmX: lerp(-0.55, -0.95, chooseBlack),
      rightElbowX: lerp(-1.15, -0.45, chooseBlack),
      leftArmX: lerp(-0.55, -0.32, chooseBlack),
      leftElbowX: lerp(-1.10, -0.40, chooseBlack),
    });

    // Sealed Camera Move:
    // 0..5.2s (Shot 5A): 3/4 view of Showroom Black Tire Conveyor & Racks
    // 5.2..6.8s: Smooth 3/4 pan right framing BOTH Black Hero Tire + Protagonist + Neon Podium + "MAHAL!"!
    const pan = smoothstep(5.0, 6.8, st);
    const shiftBackToBlack = smoothstep(9.6, 10.8, st);
    camera.position.set(lerp(1.45, 3.65, pan) - shiftBackToBlack * 0.55, lerp(2.12, 2.02, pan), lerp(4.72, 5.15, pan));
    camera.lookAt(lerp(-0.45, 2.68, pan) - shiftBackToBlack * 0.38, lerp(1.12, 1.06, pan), lerp(-0.25, 0.10, pan));
  }

  return { group, update };
}
