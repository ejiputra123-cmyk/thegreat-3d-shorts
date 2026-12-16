import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { createToonMaterial, createFlatMaterial } from '../toonMaterials.js';
import {
  createWoodPlankTexture,
  createWarungBannerTexture,
  createRasaPedasWoodSignTexture,
} from './cabaiTextures.js';
import { createArticulatedCharacterRig } from './cabaiRig.js';
import {
  createCabaiRawit,
  createBakwan,
  createGorenganPlate,
  createToplesKerupuk,
  createEsTehGlass,
  createMiniBowlChilis,
  createWoodenStool,
  createWarungEtalase,
  createBottleRack,
} from './cabaiProps.js';

function easeOutBack(x) {
  const t = Math.max(0, Math.min(1, x));
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

function easeInOutCubic(x) {
  const t = Math.max(0, Math.min(1, x));
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/**
 * BABAK 1 (0.00s - 15.50s) — HIGH-DETAIL 3D DIORAMA: WARUNG GORENGAN INDONESIA
 *
 * Strict 3-Layer Depth + 3/4 Diorama Camera (~23 deg yaw) + Compound Geometry + Diegetic Signs:
 * - FOREGROUND: Beveled wood-grain warung table (y=0.78), steaming ceramic plate piled with
 *     tahu isi/bakwan/tempe + kertas minyak, mini chili saucer, translucent glass toples kerupuk
 *     with curly kerupuk inside, es teh manis with ice cubes & straw, warm floating dust motes.
 * - MIDGROUND (y=12%-60% Hero Zone): Articulated Protagonist seated on a 3D wooden stool,
 *     detailed collared button shirt, elbows bent holding crispy bakwan (L) & curved cabai rawit (R).
 *     Shot 1A (0-4.10s): Happy bite (KRIUK!).
 *     Shot 1B (4.10-9.55s): Fiery red blush + burning expression + twin ear steam + sweat drops!
 *     Shot 1C (9.55-15.50s): Diegetic wooden tabletop easel sign "RASA PEDAS" slammed by physical
 *     3D red carved wooden stamp "BUKAN RASA!" (12.00s) + fast horizontal whip-pan (15.12-15.50s)!
 * - BACKGROUND: Corner 90-deg wooden plank warung walls, structural timber beams, glass etalase
 *     gorengan cabinet with glowing warm hanging bulb, condiment shelf (kecap/saos), and hanging
 *     diegetic painted wood signboard "WARUNG GORENGAN".
 */
export function createCabaiAct1Scene() {
  const group = new THREE.Group();
  group.name = 'cabai_act1_warung_gorengan';

  // =========================================================================
  // 1. BACKGROUND LAYER: LIVED-IN WARUNG ARCHITECTURE (90-DEG CORNER WALLS!)
  // =========================================================================
  const floorTex = createWoodPlankTexture({ baseHex: '#6E4C34', grainHex: '#4A2F1D', planks: 6, repeatX: 2, repeatY: 2 });
  const floorMat = createToonMaterial(0xffffff, { map: floorTex, outline: false });
  const floor = new THREE.Mesh(new THREE.BoxGeometry(9.0, 0.20, 8.0), floorMat);
  floor.position.set(0, -0.10, -0.5);
  floor.receiveShadow = true;
  group.add(floor);

  // Back wooden plank wall + Left side return wall (creating unmistakable 3D 3/4 corner depth!)
  const wallTex = createWoodPlankTexture({ baseHex: '#B68052', grainHex: '#845530', highlightHex: '#D19B6A', planks: 7, repeatX: 2, repeatY: 1 });
  const wallMat = createToonMaterial(0xffffff, { map: wallTex, outline: false });
  const trimMat = createToonMaterial(0x693f20, { outlineThickness: 0.0026 });

  const backWall = new THREE.Mesh(new THREE.BoxGeometry(8.0, 5.2, 0.16), wallMat);
  backWall.position.set(0.2, 2.5, -1.95);
  backWall.receiveShadow = true;
  group.add(backWall);

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.18, 5.2, 6.2), wallMat);
  leftWall.position.set(-2.35, 2.5, 0.9);
  leftWall.receiveShadow = true;
  group.add(leftWall);

  // Structural corner timber post + horizontal wainscoting rail + roof rafter beam
  const cornerPost = new THREE.Mesh(new THREE.BoxGeometry(0.22, 5.2, 0.22), trimMat);
  cornerPost.position.set(-2.28, 2.5, -1.86);
  group.add(cornerPost);

  const wainscotRail = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.11, 0.10), trimMat);
  wainscotRail.position.set(0.2, 1.32, -1.86);
  group.add(wainscotRail);

  const roofBeam = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.18, 0.22), trimMat);
  roofBeam.position.set(0.2, 3.65, -1.78);
  group.add(roofBeam);

  // Hanging Diegetic Painted Wood Signboard ("WARUNG GORENGAN") positioned cleanly 100% INSIDE 3/4 frame!
  const bannerGroup = new THREE.Group();
  bannerGroup.position.set(-0.68, 2.58, -1.76);
  group.add(bannerGroup);

  const bannerFrame = new THREE.Mesh(
    new RoundedBoxGeometry(1.62, 0.48, 0.08, 2, 0.02),
    trimMat
  );
  bannerFrame.castShadow = true;
  bannerGroup.add(bannerFrame);

  const bannerFace = new THREE.Mesh(
    new THREE.PlaneGeometry(1.54, 0.42),
    createFlatMaterial(0xffffff, { map: createWarungBannerTexture() })
  );
  bannerFace.position.z = 0.044;
  bannerGroup.add(bannerFace);

  // Two metal hanging chains connecting signboard to top beam
  const chainMat = createToonMaterial(0x374151, { outlineThickness: 0.0018 });
  [-0.64, 0.64].forEach((cx) => {
    const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.85, 8), chainMat);
    chain.position.set(cx, 0.65, 0);
    bannerGroup.add(chain);
  });

  // Left-Back: Glass Etalase Gorengan Cabinet with glowing filament bulb!
  const etalase = createWarungEtalase();
  etalase.position.set(-1.38, 0.0, -1.32);
  etalase.rotation.y = 0.28;
  group.add(etalase);

  // Right-Back: Hanging Warung Condiment Shelf (Kecap Manis + Saos Sambal + Toothpick Jar!) visible in 3/4 frame!
  const bottleRack = createBottleRack();
  bottleRack.position.set(0.32, 1.82, -1.76);
  group.add(bottleRack);

  // Warm Overhead Hanging Warung Lamp (casts cozy golden ambience!)
  const lampGroup = new THREE.Group();
  lampGroup.position.set(-0.35, 3.12, -0.35);
  group.add(lampGroup);
  const lampCord = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.85, 8), chainMat);
  lampCord.position.y = 0.42;
  lampGroup.add(lampCord);
  const lampShade = new THREE.Mesh(
    new THREE.ConeGeometry(0.28, 0.16, 18, 1, true),
    createToonMaterial(0x1f6a4a, { outlineThickness: 0.0024, side: THREE.DoubleSide })
  );
  lampGroup.add(lampShade);
  const lampBulb = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 10), createFlatMaterial(0xfff5b5));
  lampBulb.position.y = -0.06;
  lampGroup.add(lampBulb);

  // Warm Floating Atmospheric Dust Motes!
  const dustMotes = [];
  const moteMat = createFlatMaterial(0xfff0b3, { transparent: true, opacity: 0.55, depthWrite: false });
  for (let i = 0; i < 16; i++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), moteMat);
    const seed = (i + 1) * 1.618;
    const bx = Math.sin(seed * 10.3) * 1.5;
    const by = 0.95 + (Math.cos(seed * 7.1) * 0.5 + 0.5) * 1.8;
    const bz = -1.2 + (Math.sin(seed * 4.9) * 0.5 + 0.5) * 2.0;
    m.position.set(bx, by, bz);
    group.add(m);
    dustMotes.push({ mesh: m, bx, by, bz, phase: seed * 2.1 });
  }

  // =========================================================================
  // 2. MIDGROUND HERO LAYER: WOODEN STOOL + ARTICULATED SEATED PROTAGONIST!
  // =========================================================================
  const stool = createWoodenStool();
  stool.position.set(-0.18, 0.0, -0.34);
  stool.rotation.y = 0.22;
  group.add(stool);

  const protag = createArticulatedCharacterRig({
    archetype: 'protagonist',
    shirtHex: '#24949B',
    shirtAccentHex: '#196C72',
    pantsColor: 0x2c3b4d,
    hairColor: 0x4b3121,
  });
  // Seated squarely on stool top (stool seat top = y = 0.44, bodyPivot seated = 0.44!)
  protag.root.position.set(-0.18, 0.02, -0.32);
  protag.root.rotation.y = 0.24; // Turned 3/4 cleanly toward camera & gorengan!
  group.add(protag.root);

  // Mount crispy 3D Bakwan in Left Hand & Curved Red Cabai Rawit in Right Hand!
  const handBakwan = createBakwan(1.05);
  handBakwan.position.set(0.0, -0.02, 0.05);
  handBakwan.rotation.set(0.75, 0.2, 0.3);
  protag.leftHandMount.add(handBakwan);

  const handChili = createCabaiRawit(1.18, 0xe11d24);
  handChili.position.set(0.0, 0.08, 0.03);
  handChili.rotation.set(0.25, 0.4, -0.45);
  protag.rightHandMount.add(handChili);

  // =========================================================================
  // 3. FOREGROUND LAYER: BEVELED WARUNG TABLE + STEAMING GORENGAN + PROPS!
  // =========================================================================
  const TABLE_TOP_Y = 0.78;
  const tableTex = createWoodPlankTexture({ baseHex: '#A66F42', grainHex: '#734725', highlightHex: '#C28A5A', planks: 5, repeatX: 2, repeatY: 1 });
  const tableMat = createToonMaterial(0xffffff, { map: tableTex, outlineThickness: 0.0032 });

  const tableTop = new THREE.Mesh(new RoundedBoxGeometry(2.85, 0.11, 1.15, 3, 0.024), tableMat);
  tableTop.position.set(0.06, TABLE_TOP_Y - 0.055, 0.42);
  tableTop.castShadow = true;
  tableTop.receiveShadow = true;
  group.add(tableTop);

  // Table apron & 4 sturdy square legs
  const tableApron = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.14, 0.92), trimMat);
  tableApron.position.set(0.06, TABLE_TOP_Y - 0.16, 0.42);
  group.add(tableApron);
  [[-1.15, 0.02], [1.26, 0.02], [-1.15, 0.84], [1.26, 0.84]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.10, TABLE_TOP_Y - 0.11, 0.10), trimMat);
    leg.position.set(lx, (TABLE_TOP_Y - 0.11) / 2, lz);
    leg.castShadow = true;
    group.add(leg);
  });

  // Hero Ceramic Plate of Steaming Gorengan (center-left foreground!)
  const gorenganPlate = createGorenganPlate();
  gorenganPlate.group.position.set(-0.24, TABLE_TOP_Y, 0.46);
  group.add(gorenganPlate.group);

  // Mini Ceramic Bowl of Cabai Rawit Merah beside plate
  const chiliBowl = createMiniBowlChilis();
  chiliBowl.position.set(0.28, TABLE_TOP_Y, 0.62);
  group.add(chiliBowl);

  // Iconic Glass Toples Kerupuk framing left foreground clearly inside 3/4 view!
  const toples = createToplesKerupuk();
  toples.position.set(-0.74, TABLE_TOP_Y, 0.22);
  group.add(toples);

  // Glass of Es Teh Manis framing right foreground corner!
  const esTeh = createEsTehGlass();
  esTeh.position.set(0.58, TABLE_TOP_Y, 0.56);
  group.add(esTeh);

  // =========================================================================
  // 4. SHOT 1C: DIEGETIC WOODEN TABLETOP EASEL SIGN ("RASA PEDAS") + 3D RED WOOD STAMP!
  //    Positioned strictly inside Hero Zone (y=30%-54%), 100% CLEAR of y=64%-76% subtitle lane & right edge!
  // =========================================================================
  const signEaselGroup = new THREE.Group();
  // Stands cleanly on a tall wooden tabletop menu stand on the right side (100% clear of Protagonist's face!)
  signEaselGroup.position.set(0.56, TABLE_TOP_Y, 0.04);
  signEaselGroup.rotation.y = -0.32;
  signEaselGroup.scale.setScalar(0.001);
  group.add(signEaselGroup);

  // Wooden pedestal base + vertical stand pole (physically grounded on TABLE_TOP_Y!)
  const standBase = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.16, 0.05, 16), trimMat);
  standBase.position.y = 0.025;
  standBase.castShadow = true;
  signEaselGroup.add(standBase);

  const standPole = new THREE.Mesh(new THREE.CylinderGeometry(0.030, 0.036, 0.78, 12), trimMat);
  standPole.position.y = 0.41;
  standPole.castShadow = true;
  signEaselGroup.add(standPole);

  // Wooden signboard frame at top of stand (100% clear of BOTH Protagonist's eyes AND right viewport edge!)
  const signBoardPivot = new THREE.Group();
  signBoardPivot.position.set(0, 0.96, 0);
  signEaselGroup.add(signBoardPivot);

  const signBacking = new THREE.Mesh(
    new RoundedBoxGeometry(0.80, 0.42, 0.06, 2, 0.018),
    trimMat
  );
  signBacking.castShadow = true;
  signBoardPivot.add(signBacking);

  const texRasaClean = createRasaPedasWoodSignTexture(false);
  const texRasaStamped = createRasaPedasWoodSignTexture(true);
  const signFaceMat = createFlatMaterial(0xffffff, { map: texRasaClean });
  const signFace = new THREE.Mesh(new THREE.PlaneGeometry(0.74, 0.37), signFaceMat);
  signFace.position.z = 0.034;
  signBoardPivot.add(signFace);

  // Physical 3D Carved Red Wooden Stamp Block (swings in & SLAMS onto the board at 12.00s!)
  const stampBlockGroup = new THREE.Group();
  stampBlockGroup.visible = false;
  signBoardPivot.add(stampBlockGroup);

  const stampBase = new THREE.Mesh(
    new RoundedBoxGeometry(0.74, 0.24, 0.08, 2, 0.015),
    createToonMaterial(0xb91c1c, { outlineThickness: 0.0026 })
  );
  stampBlockGroup.add(stampBase);
  const stampStem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.075, 0.22, 12),
    createToonMaterial(0x7c2d12, { outlineThickness: 0.0024 })
  );
  stampStem.rotation.x = Math.PI / 2;
  stampStem.position.z = 0.14;
  stampBlockGroup.add(stampStem);
  const stampKnob = new THREE.Mesh(
    new THREE.SphereGeometry(0.082, 14, 12),
    createToonMaterial(0x9a3412, { outlineThickness: 0.0024 })
  );
  stampKnob.position.z = 0.26;
  stampBlockGroup.add(stampKnob);

  // =========================================================================
  // DETERMINISTIC UPDATE (t in [0.00, 15.50])
  // =========================================================================
  function update(t, camera, lights, setWhipBlur) {
    lights.setMood('warungWarm', 1.0);
    gorenganPlate.updateSteam(t);

    // Subtle floating dust motes in warm warung light
    dustMotes.forEach((d) => {
      d.mesh.position.set(
        d.bx + Math.sin(t * 0.8 + d.phase) * 0.08,
        d.by + Math.cos(t * 0.6 + d.phase) * 0.07,
        d.bz
      );
    });

    // -----------------------------------------------------------------------
    // SHOT 1A (0.00 - 4.10s, Frame 0 Thumbnail): Happy Bite of Cabai + Gorengan!
    // -----------------------------------------------------------------------
    if (t < 4.10) {
      setWhipBlur(0);
      signEaselGroup.scale.setScalar(0.001);
      stampBlockGroup.visible = false;
      signFaceMat.map = texRasaClean;

      // Single sealed 3/4 diorama camera move (~23 deg yaw, slow push-in!)
      const p = easeInOutCubic(t / 4.10);
      camera.position.set(
        THREE.MathUtils.lerp(1.42, 1.18, p),
        THREE.MathUtils.lerp(1.76, 1.66, p),
        THREE.MathUtils.lerp(3.52, 3.12, p)
      );
      camera.lookAt(
        THREE.MathUtils.lerp(-0.12, -0.15, p),
        THREE.MathUtils.lerp(1.16, 1.24, p),
        0.05
      );

      // Bite animation: raises cabai & bakwan enthusiastically toward mouth (1.2s -> 3.4s)!
      const biteWave = Math.sin(Math.max(0, Math.min(1, (t - 0.85) / 2.2)) * Math.PI);
      protag.setExpression('happy');
      protag.setHeadBlush(0.0);
      protag.setHeatFX(0, 0, t);
      protag.updatePose(t, {
        seated: true,
        bodyTiltX: 0.06 + biteWave * 0.05,
        headRotY: 0.16,
        headRotX: 0.08 - biteWave * 0.10,
        // Right arm lifts red Cabai Rawit right up to mouth!
        rightArmX: -0.92 - biteWave * 0.34,
        rightArmZ: -0.18 + biteWave * 0.22,
        rightElbowX: -1.05 - biteWave * 0.32,
        // Left arm holds crispy Bakwan comfortably near chest/mouth!
        leftArmX: -0.82 - biteWave * 0.14,
        leftArmZ: 0.20 - biteWave * 0.14,
        leftElbowX: -0.95 - biteWave * 0.15,
      });
      return;
    }

    // -----------------------------------------------------------------------
    // SHOT 1B (4.10 - 9.55s): Fiery Red Blush + Panicked Burning + Ear Steam + Sweat!
    // -----------------------------------------------------------------------
    if (t < 9.55) {
      setWhipBlur(0);
      signEaselGroup.scale.setScalar(0.001);
      stampBlockGroup.visible = false;
      signFaceMat.map = texRasaClean;

      const lt = t - 4.10;
      const p = easeInOutCubic(lt / 5.45);
      // Slight tense 3/4 orbit-in highlighting blushing red face, billowing ear steam & cascading sweat!
      camera.position.set(
        THREE.MathUtils.lerp(1.18, 0.96, p),
        THREE.MathUtils.lerp(1.66, 1.58, p),
        THREE.MathUtils.lerp(3.12, 2.78, p)
      );
      camera.lookAt(-0.16, 1.32, -0.05);

      // Fiery red blush builds smoothly across 4.2 -> 6.8s!
      const blush = easeInOutCubic(Math.min(1, lt / 2.2));
      const steamAmp = Math.min(1, Math.max(0, (lt - 0.55) / 0.85));
      const sweatAmp = Math.min(1, Math.max(0, (lt - 1.35) / 0.85));

      protag.setExpression('burning');
      protag.setHeadBlush(blush);
      protag.setHeatFX(steamAmp, sweatAmp, t);

      // Rapid subtle spicy shiver + arms jolted outward in shock!
      const shiver = Math.sin(t * 28.0) * 0.032 * blush;
      protag.updatePose(t, {
        seated: true,
        bodyTiltX: -0.05,
        bodyTiltZ: shiver,
        headRotY: 0.18 + Math.sin(t * 16.0) * 0.05,
        headRotX: -0.08,
        rightArmX: -1.18 + Math.sin(t * 14.0) * 0.10,
        rightArmZ: -0.58,
        rightElbowX: -0.82,
        leftArmX: -1.12 - Math.sin(t * 14.0) * 0.10,
        leftArmZ: 0.54,
        leftElbowX: -0.78,
      });
      return;
    }

    // -----------------------------------------------------------------------
    // SHOT 1C (9.55 - 15.50s): Diegetic Wood Sign "RASA PEDAS" + 3D Stamp SLAM "BUKAN RASA!" + Whip-Pan!
    // -----------------------------------------------------------------------
    const lt = t - 9.55;
    let whipX = 0;
    if (t >= 15.12) {
      const wp = easeInOutCubic((t - 15.12) / 0.38);
      whipX = wp * 5.8;
      setWhipBlur(Math.sin(wp * Math.PI) * 38);
    } else {
      setWhipBlur(0);
    }

    // 3/4 camera pulls slightly right & back so BOTH Protagonist's full face AND wooden sign sit cleanly side-by-side!
    const camP = easeInOutCubic(Math.min(1, lt / 1.4));
    camera.position.set(
      THREE.MathUtils.lerp(0.96, 1.32, camP) + whipX,
      THREE.MathUtils.lerp(1.58, 1.74, camP),
      THREE.MathUtils.lerp(2.78, 3.62, camP)
    );
    camera.lookAt(
      THREE.MathUtils.lerp(-0.16, 0.22, camP) + whipX * 0.72,
      1.34,
      -0.04
    );

    // Pop diegetic wooden tabletop easel sign cleanly up at 9.70s!
    const signPop = easeOutBack(Math.min(1, Math.max(0, (t - 9.70) / 0.42)));
    signEaselGroup.scale.setScalar(Math.max(0.001, signPop));

    // At 12.00s ("Padahal faktanya, pedas sama sekali bukan rasa"): 3D Wooden Stamp SLAMS onto the board!
    const stampStart = 12.00;
    const isStamped = t >= stampStart + 0.18;
    signFaceMat.map = isStamped ? texRasaStamped : texRasaClean;
    signFaceMat.needsUpdate = true;

    if (t >= stampStart && t < stampStart + 0.78) {
      stampBlockGroup.visible = true;
      const st = t - stampStart;
      if (st < 0.18) {
        // Fast punch forward onto board!
        const p = easeInOutCubic(st / 0.18);
        stampBlockGroup.position.set(0, 0, THREE.MathUtils.lerp(0.85, 0.08, p));
        stampBlockGroup.rotation.z = -0.14;
      } else if (st < 0.34) {
        // Hold firmly pressed on board!
        stampBlockGroup.position.set(0, 0, 0.08);
        stampBlockGroup.rotation.z = -0.14;
      } else {
        // Pull stamp neatly back & out of sight revealing crisp red "BUKAN RASA!" imprint!
        const p = easeInOutCubic((st - 0.34) / 0.44);
        stampBlockGroup.position.set(0, p * 0.35, THREE.MathUtils.lerp(0.08, 1.35, p));
      }
    } else {
      stampBlockGroup.visible = false;
    }

    // Recoil wobble on wooden signboard right upon stamp impact!
    if (t >= stampStart + 0.18 && t < stampStart + 0.65) {
      const rt = (t - (stampStart + 0.18)) / 0.47;
      signBoardPivot.rotation.x = -Math.sin(rt * Math.PI * 3.0) * (1 - rt) * 0.24;
    } else {
      signBoardPivot.rotation.x = 0;
    }

    // Protagonist shifts from burning -> surprised/curious looking right at the stamped sign!
    const calmBlush = THREE.MathUtils.lerp(0.95, 0.35, Math.min(1, lt / 3.5));
    protag.setExpression(t < stampStart + 0.18 ? 'burning' : 'curious');
    protag.setHeadBlush(calmBlush);
    protag.setHeatFX(t < stampStart ? 0.6 : 0.0, 0.55, t);
    protag.updatePose(t, {
      seated: true,
      bodyTiltX: 0.02,
      headRotY: t < stampStart ? 0.22 : 0.42,
      headRotX: -0.02,
      rightArmX: -0.78,
      rightArmZ: -0.26,
      rightElbowX: -0.82,
      leftArmX: -0.72,
      leftArmZ: 0.24,
      leftElbowX: -0.85,
    });
  }

  return { group, update };
}
