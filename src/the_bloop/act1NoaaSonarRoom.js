import * as THREE from 'three';
import {
  createToonMaterial,
  createMetallicMaterial,
  createGlossyLiquidMaterial,
  createFlatMaterial,
  createSoftContactShadow,
  createLightHaloSprite,
  addCrispEdges,
} from '../toonMaterials.js';
import {
  createShipBulkheadTexture,
  createShipDeckFloorTexture,
  createBrushedMetalTexture,
  createWoodTexture,
  createOscilloscopeController,
} from './bloopTextures.js';
import { createBloopScientist } from './bloopRig.js';
import { createFramedDiegeticPlaque, createSteamingMug } from './bloopProps.js';

/**
 * BABAK 1 (0.00s - 19.10s) — Ruang Sonar Pos NOAA 1997: Sinyal Aneh "The Bloop"
 * Revised after Demo QA Pass 1:
 * - Full plaque ("NOAA 1997: THE BLOOP") cleanly framed inside y = 14%..24% with generous margins
 * - Ergonomic desk layout: CRT on left, scientist clearly visible center-right (waist-up & hands gripping headphones 100% unobstructed!), compact tape recorder on far-right bay
 * - Desk height = 0.78m so hero desktop + scientist stay cleanly inside y = 14%..59% while solid lower cabinet provides sterile backdrop for y = 64%..76% subtitle lane!
 */
export function createBloopAct1Scene() {
  const group = new THREE.Group();
  group.name = 'act1_noaa_sonar_room';

  // -------------------------------------------------------------------------
  // 1. SHIP SONAR ROOM ARCHITECTURE (Flush corner joinery per §9!)
  // -------------------------------------------------------------------------
  const floorMat = createToonMaterial(0xffffff, {
    map: createShipDeckFloorTexture(3, 3),
    roughness: 0.84,
    outline: false,
  });
  const floor = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.20, 6.2), floorMat);
  floor.position.set(0, -0.10, 0.30);
  floor.receiveShadow = true;
  group.add(floor);

  // Anti-fatigue rubber mat under console (y = 0.008 monotonic layering)
  const matMesh = new THREE.Mesh(
    new THREE.BoxGeometry(3.8, 0.008, 2.3),
    createToonMaterial(0x1b2430, { roughness: 0.92, outline: false })
  );
  matMesh.position.set(0, 0.004, 0.08);
  matMesh.receiveShadow = true;
  group.add(matMesh);

  // Bulkhead walls: Back wall inner face strictly at z = -2.40
  const wallMat = createToonMaterial(0xffffff, {
    map: createShipBulkheadTexture('#2b4057', '#1c2b3d', 2, 1),
    roughness: 0.84,
    outline: false,
  });
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(7.6, 5.0, 0.16), wallMat);
  backWall.position.set(0, 2.5, -2.48);
  backWall.receiveShadow = true;
  group.add(backWall);

  // Side walls butt flush against z = -2.40 (zero overlapping corners!)
  const sideWallMat = createToonMaterial(0xffffff, {
    map: createShipBulkheadTexture('#24364a', '#172433', 2, 1),
    roughness: 0.85,
    outline: false,
  });
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.16, 5.0, 6.0), sideWallMat);
  leftWall.position.set(-3.72, 2.5, 0.60);
  leftWall.receiveShadow = true;
  group.add(leftWall);

  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.16, 5.0, 6.0), sideWallMat);
  rightWall.position.set(3.72, 2.5, 0.60);
  rightWall.receiveShadow = true;
  group.add(rightWall);

  // Ceiling overhead beam & pipes
  const pipeMat = createMetallicMaterial(0x52657a, { roughness: 0.42, metalness: 0.72, outlineThickness: 0.0022 });
  const beam = new THREE.Mesh(new THREE.BoxGeometry(7.28, 0.24, 0.30), createToonMaterial(0x1b2636, { outlineThickness: 0.0024 }));
  beam.position.set(0, 3.68, -2.22);
  group.add(beam);

  [-2.06, -1.86].forEach((pz, i) => {
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 7.26, 12), pipeMat);
    pipe.rotation.z = Math.PI / 2;
    pipe.position.set(0, 3.50 - i * 0.12, pz);
    group.add(pipe);
  });

  // -------------------------------------------------------------------------
  // 2. BACKGROUND SET DRESSING (Centered Plaque, Porthole, Archive Rack)
  // -------------------------------------------------------------------------
  // A) Diegetic Brass-Framed Plaque: "NOAA 1997: THE BLOOP" (shifted left to compensate 3/4 right camera!)
  const plaque = createFramedDiegeticPlaque('NOAA 1997: THE BLOOP', 'STASIUN SONAR PASIFIK SELATAN', {
    width: 1.98,
    height: 0.54,
    depth: 0.07,
    frameColor: 0xc9963b,
    bgHex: '#102133',
    borderHex: '#e3b24d',
    titleHex: '#ffe066',
    subHex: '#93c5fd',
  });
  plaque.position.set(-0.56, 2.74, -2.35);
  group.add(plaque);

  // B) Compound Ship Porthole Window on back-left wall showing dark night sea + moon!
  const porthole = new THREE.Group();
  porthole.position.set(-1.38, 1.94, -2.38);
  const brassMat = createMetallicMaterial(0xc8953b, { roughness: 0.30, metalness: 0.84, outlineThickness: 0.0026 });

  const portOuterRing = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.062, 12, 28), brassMat);
  portOuterRing.castShadow = true;
  porthole.add(portOuterRing);

  const portInnerRim = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.09, 24, 1, true), brassMat);
  portInnerRim.rotation.x = Math.PI / 2;
  porthole.add(portInnerRim);

  const portNightSky = new THREE.Mesh(new THREE.CircleGeometry(0.325, 24), createFlatMaterial(0x071526));
  portNightSky.position.z = 0.008;
  porthole.add(portNightSky);

  const moonDisc = new THREE.Mesh(new THREE.CircleGeometry(0.068, 16), createFlatMaterial(0xfff1b8));
  moonDisc.position.set(-0.11, 0.11, 0.016);
  porthole.add(moonDisc);
  const seaBand = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.20), createFlatMaterial(0x0d2c4a));
  seaBand.position.set(0, -0.14, 0.014);
  porthole.add(seaBand);
  const moonShimmer = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.025), createFlatMaterial(0x7dd3fc, { transparent: true, opacity: 0.65 }));
  moonShimmer.position.set(-0.10, -0.09, 0.019);
  porthole.add(moonShimmer);

  const portGlass = new THREE.Mesh(
    new THREE.CircleGeometry(0.32, 24),
    createGlossyLiquidMaterial(0x7dd3fc, { transparent: true, opacity: 0.16, outline: false, depthWrite: false })
  );
  portGlass.position.z = 0.036;
  porthole.add(portGlass);

  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.045, 8), brassMat);
    bolt.rotation.x = Math.PI / 2;
    bolt.position.set(Math.cos(a) * 0.38, Math.sin(a) * 0.38, 0.05);
    porthole.add(bolt);
  }
  group.add(porthole);

  // C) Compound Steel Archive Rack on back-right wall (visible behind scientist right!)
  const rack = new THREE.Group();
  rack.position.set(0.95, 0.016, -2.02);
  const rackMetal = createToonMaterial(0x364659, { map: createBrushedMetalTexture('#364659'), outlineThickness: 0.0026 });
  [[-0.46, -0.22], [0.46, -0.22], [-0.46, 0.22], [0.46, 0.22]].forEach(([px, pz]) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.05, 2.38, 0.05), rackMetal);
    post.position.set(px, 1.19, pz);
    post.castShadow = true;
    rack.add(post);
  });
  const binderColors = [0xc94a38, 0x2b6cb0, 0xd69e2e, 0x2f855a, 0x4a5568];
  [0.24, 0.90, 1.56, 2.22].forEach((sy, sIdx) => {
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.05, 0.48), rackMetal);
    shelf.position.y = sy;
    shelf.castShadow = true;
    shelf.receiveShadow = true;
    rack.add(shelf);

    if (sIdx === 1 || sIdx === 2) {
      for (let b = 0; b < 6; b++) {
        const bh = 0.34 + (b % 3) * 0.05;
        const binder = new THREE.Mesh(
          new THREE.BoxGeometry(0.105, bh, 0.32),
          createToonMaterial(binderColors[(b + sIdx * 2) % binderColors.length], { outlineThickness: 0.0022 })
        );
        binder.position.set(-0.34 + b * 0.135, sy + 0.025 + bh * 0.5 + 0.003, 0.02);
        binder.castShadow = true;
        rack.add(binder);
      }
    } else if (sIdx === 3) {
      for (let t = 0; t < 3; t++) {
        const canister = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.055, 16), brassMat);
        canister.position.set(-0.22 + t * 0.22, sy + 0.055, 0.02);
        rack.add(canister);
      }
    }
  });
  group.add(rack);

  const rackShadow = createSoftContactShadow(0.66, 0.38, 0.48);
  rackShadow.position.set(0.95, 0.014, -2.02);
  group.add(rackShadow);

  // -------------------------------------------------------------------------
  // 3. HERO RETRO 1997 NOAA SONAR CONSOLE (Solid cabinet to y=0.016, desk top at y=0.82!)
  //    Lower sleek console height keeps upper desktop in y=24%..58% & sterile cabinet in y=62%..78%!
  // -------------------------------------------------------------------------
  const consoleGroup = new THREE.Group();
  consoleGroup.position.set(-0.10, 0.016, 0.42);
  // Cabinet spans world z = -0.04 .. +0.88 -> counterBackZ = -0.04!
  group.add(consoleGroup);

  const cabinetMetal = createToonMaterial(0xffffff, {
    map: createBrushedMetalTexture('#3c4f63'),
    roughness: 0.72,
    metalness: 0.16,
    outlineThickness: 0.0030,
  });
  const darkTrimMat = createToonMaterial(0x1c2734, { roughness: 0.78, outlineThickness: 0.0026 });
  const deskWoodMat = createToonMaterial(0xffffff, {
    map: createWoodTexture('#7c5233', '#492d18', 4, 2, 1),
    roughness: 0.78,
    outlineThickness: 0.0028,
  });

  // Solid enclosed steel cabinet (y = 0.00..0.76) -> legs behind console are 100% hidden!
  const baseCabinet = new THREE.Mesh(new THREE.BoxGeometry(2.86, 0.76, 0.92), cabinetMetal);
  baseCabinet.position.set(0, 0.38, 0);
  baseCabinet.castShadow = true;
  baseCabinet.receiveShadow = true;
  addCrispEdges(baseCabinet, 35, 0x0e1520, 0.7);
  consoleGroup.add(baseCabinet);

  // Clean dark recessed cabinet doors (neutral low-noise surface behind subtitle lane!)
  [-0.86, 0.0, 0.86].forEach((dx) => {
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.56, 0.03), darkTrimMat);
    door.position.set(dx, 0.38, 0.465);
    consoleGroup.add(door);
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.025, 0.032), brassMat);
    handle.position.set(dx, 0.56, 0.488);
    consoleGroup.add(handle);
  });

  // Beveled heavy desk countertop (y = 0.76..0.824)
  const tabletop = new THREE.Mesh(new THREE.BoxGeometry(3.02, 0.064, 1.04), deskWoodMat);
  tabletop.position.set(0, 0.792, 0.02);
  tabletop.castShadow = true;
  tabletop.receiveShadow = true;
  consoleGroup.add(tabletop);

  const consoleShadow = createSoftContactShadow(1.75, 0.76, 0.56);
  consoleShadow.position.set(-0.10, 0.014, 0.42);
  group.add(consoleShadow);

  // A) HERO RETRO PHOSPHOR CRT OSCILLOSCOPE UNIT (LEFT side of desk so center-right is WIDE OPEN for scientist!)
  const crtGroup = new THREE.Group();
  crtGroup.position.set(-0.52, 0.826, -0.02);
  crtGroup.rotation.y = 0.26; // Angled clearly toward 3/4 camera!
  consoleGroup.add(crtGroup);

  const crtHousing = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.66, 0.54), cabinetMetal);
  crtHousing.position.set(0, 0.33, 0);
  crtHousing.castShadow = true;
  crtHousing.receiveShadow = true;
  addCrispEdges(crtHousing, 35, 0x0d1520, 0.65);
  crtGroup.add(crtHousing);

  const crtBezel = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.55, 0.08), darkTrimMat);
  crtBezel.position.set(0, 0.35, 0.26);
  crtGroup.add(crtBezel);

  const oscController = createOscilloscopeController();
  const crtScreenMat = createFlatMaterial(0xffffff, {
    map: oscController.texture,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const crtScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 0.46), crtScreenMat);
  crtScreen.position.set(0, 0.35, 0.318);
  crtGroup.add(crtScreen);

  const crtLight = new THREE.PointLight(0x36f5a0, 5.5, 4.8, 2);
  crtLight.position.set(0, 0.35, 0.56);
  crtGroup.add(crtLight);

  const crtHalo = createLightHaloSprite(0x36f5a0, 1.30, 0.24);
  crtHalo.position.set(0, 0.35, 0.40);
  crtGroup.add(crtHalo);

  // Red warning siren beacon dome on CRT cabinet
  const beaconBase = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.086, 0.055, 14), darkTrimMat);
  beaconBase.position.set(0.30, 0.688, 0.06);
  crtGroup.add(beaconBase);

  const beaconMat = createToonMaterial(0x991b1b, {
    emissive: 0xff3b30,
    emissiveIntensity: 0.15,
    roughness: 0.25,
    outlineThickness: 0.0022,
  });
  const beaconDome = new THREE.Mesh(new THREE.SphereGeometry(0.066, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.6), beaconMat);
  beaconDome.position.set(0.30, 0.715, 0.06);
  crtGroup.add(beaconDome);

  const beaconHalo = createLightHaloSprite(0xff4238, 0.85, 0.0);
  beaconHalo.position.set(0.30, 0.77, 0.06);
  crtGroup.add(beaconHalo);

  // B) COMPACT REEL-TO-REEL TAPE RECORDER UNIT (FAR RIGHT edge so scientist stays 100% unobstructed!)
  const tapeGroup = new THREE.Group();
  tapeGroup.position.set(1.06, 0.826, -0.06);
  tapeGroup.rotation.y = -0.32;
  consoleGroup.add(tapeGroup);

  const tapeBody = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.54, 0.36), cabinetMetal);
  tapeBody.position.set(0, 0.27, 0);
  tapeBody.castShadow = true;
  tapeBody.receiveShadow = true;
  tapeGroup.add(tapeBody);

  const tapeFace = new THREE.Mesh(new THREE.BoxGeometry(0.60, 0.46, 0.03), createToonMaterial(0xd6dce4, { roughness: 0.55, outlineThickness: 0.0020 }));
  tapeFace.position.set(0, 0.27, 0.185);
  tapeGroup.add(tapeFace);

  const reels = [];
  const reelMat = createMetallicMaterial(0x94a3b8, { roughness: 0.32, metalness: 0.78, outlineThickness: 0.0020 });
  const tapeCoreMat = createToonMaterial(0x1f1916, { outline: false });
  [-0.155, 0.155].forEach((rx) => {
    const rPivot = new THREE.Group();
    rPivot.position.set(rx, 0.35, 0.212);
    const tapeRoll = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.10, 0.02, 18), tapeCoreMat);
    tapeRoll.rotation.x = Math.PI / 2;
    rPivot.add(tapeRoll);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.118, 0.013, 8, 20), reelMat);
    rim.position.z = 0.013;
    rPivot.add(rim);
    for (let sp = 0; sp < 3; sp++) {
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.018, 0.010), reelMat);
      spoke.rotation.z = (sp / 3) * Math.PI;
      spoke.position.z = 0.014;
      rPivot.add(spoke);
    }
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.030, 0.030, 0.034, 12), brassMat);
    hub.rotation.x = Math.PI / 2;
    hub.position.z = 0.015;
    rPivot.add(hub);
    tapeGroup.add(rPivot);
    reels.push(rPivot);
  });

  const vuMeter = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.095, 0.02), createFlatMaterial(0xfff0b3));
  vuMeter.position.set(0, 0.14, 0.206);
  tapeGroup.add(vuMeter);

  // C) SLOPED FRONT CONTROL PANEL (low sleek profile right in front of scientist & CRT)
  const panelDeck = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.095, 0.30), darkTrimMat);
  panelDeck.position.set(0.06, 0.865, 0.32);
  panelDeck.rotation.x = 0.22;
  panelDeck.castShadow = true;
  consoleGroup.add(panelDeck);

  for (let i = 0; i < 5; i++) {
    const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.044, 0.044, 14), brassMat);
    dial.position.set(-0.34 + i * 0.18, 0.922, 0.32);
    dial.rotation.x = 0.22;
    consoleGroup.add(dial);
  }
  const ledColors = [0x22c55e, 0x38bdf8, 0xfbbf24, 0xef4444];
  ledColors.forEach((col, i) => {
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.020, 10, 8), createFlatMaterial(col));
    led.position.set(-0.24 + i * 0.16, 0.898, 0.41);
    consoleGroup.add(led);
  });

  // Gooseneck retro desk microphone mounted next to panel
  const micBase = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.028, 12), darkTrimMat);
  micBase.position.set(0.68, 0.838, 0.34);
  consoleGroup.add(micBase);
  const micStem = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.012, 0.24, 8), brassMat);
  micStem.position.set(0.65, 0.95, 0.30);
  micStem.rotation.z = 0.26;
  micStem.rotation.x = -0.22;
  consoleGroup.add(micStem);
  const micHead = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 10), createMetallicMaterial(0x94a3b8, { outlineThickness: 0.0018 }));
  micHead.position.set(0.61, 1.07, 0.26);
  consoleGroup.add(micHead);

  // D) COMPOUND BRASS DESK LAMP on left side (warm amber practical light!)
  const lampGroup = new THREE.Group();
  lampGroup.position.set(-1.26, 0.826, 0.24);
  consoleGroup.add(lampGroup);

  const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.045, 16), brassMat);
  lampBase.position.y = 0.022;
  lampGroup.add(lampBase);
  const lampStem1 = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.020, 0.42, 10), brassMat);
  lampStem1.position.set(-0.04, 0.23, -0.02);
  lampStem1.rotation.z = 0.22;
  lampGroup.add(lampStem1);
  const lampStem2 = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.016, 0.32, 10), brassMat);
  lampStem2.position.set(0.05, 0.48, 0.02);
  lampStem2.rotation.z = -0.68;
  lampGroup.add(lampStem2);
  const lampShade = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.17, 18), createToonMaterial(0x1e5f58, { roughness: 0.45, outlineThickness: 0.0024 }));
  lampShade.position.set(0.17, 0.52, 0.04);
  lampShade.rotation.z = -0.58;
  lampShade.castShadow = true;
  lampGroup.add(lampShade);

  const warmLampLight = new THREE.PointLight(0xffbe66, 9.5, 6.2, 2);
  warmLampLight.position.set(0.24, 0.42, 0.10);
  lampGroup.add(warmLampLight);

  const warmLampHalo = createLightHaloSprite(0xffc970, 0.82, 0.58);
  warmLampHalo.position.set(0.20, 0.46, 0.06);
  lampGroup.add(warmLampHalo);

  // E) STEAMING COFFEE MUG + LOGBOOK ON CONSOLE (clear non-overlapping footprints per §9!)
  const mug = createSteamingMug(0xf0e0c4);
  mug.group.position.set(-0.68, 0.826, 0.38);
  consoleGroup.add(mug.group);

  const logbook = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.028, 0.22),
    createToonMaterial(0xf5eedc, { roughness: 0.88, outlineThickness: 0.0020 })
  );
  logbook.position.set(0.98, 0.840, 0.36);
  logbook.rotation.y = -0.22;
  logbook.castShadow = true;
  consoleGroup.add(logbook);

  // -------------------------------------------------------------------------
  // 4. PROTAGONIST NOAA SCIENTIST (Center-Right, 100% Unobstructed View!)
  //    Cabinet back is at world z = -0.04 -> Scientist at world z = -0.38 (clearance = 0.34 > 0.18!)
  // -------------------------------------------------------------------------
  const scientist = createBloopScientist({ outfit: 'noaa' });
  scientist.root.position.set(0.20, 0.016, -0.38);
  scientist.root.rotation.y = -0.18;
  group.add(scientist.root);

  const sciShadow = createSoftContactShadow(0.45, 0.40, 0.48);
  sciShadow.position.set(0.20, 0.014, -0.38);
  group.add(sciShadow);

  // Sleek 3D Comic Teardrop Sweat FX floating cleanly BESIDE right temple (zero clipping into hair!)
  const sweatGroup = new THREE.Group();
  const sweatMat = createGlossyLiquidMaterial(0x6ad2ff, { roughness: 0.14, outlineThickness: 0.0022 });
  function makeTeardrop(scale = 1.0) {
    const td = new THREE.Group();
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.036 * scale, 12, 10), sweatMat);
    td.add(bulb);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.034 * scale, 0.075 * scale, 12), sweatMat);
    tip.position.y = 0.045 * scale;
    td.add(tip);
    return td;
  }
  const td1 = makeTeardrop(1.0);
  td1.position.set(0.72, 1.80, -0.24);
  td1.rotation.z = -0.22;
  sweatGroup.add(td1);
  const td2 = makeTeardrop(0.72);
  td2.position.set(0.82, 1.66, -0.20);
  td2.rotation.z = -0.30;
  sweatGroup.add(td2);
  sweatGroup.visible = false;
  group.add(sweatGroup);

  // -------------------------------------------------------------------------
  // 5. FOREGROUND FRAMING PROPS (Layer 1 Depth — lower corners safely in y = 82%-98%)
  // -------------------------------------------------------------------------
  const crateMat = createToonMaterial(0xffffff, {
    map: createWoodTexture('#5e3f28', '#382214', 4, 1, 1),
    roughness: 0.85,
    outlineThickness: 0.0028,
  });
  const fgCrate = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.48, 0.62), crateMat);
  fgCrate.position.set(-1.38, 0.256, 1.84);
  fgCrate.rotation.y = 0.34;
  fgCrate.castShadow = true;
  fgCrate.receiveShadow = true;
  addCrispEdges(fgCrate, 35, 0x10161e, 0.65);
  group.add(fgCrate);

  const cableMat = createToonMaterial(0x18222e, { roughness: 0.72, outlineThickness: 0.0024 });
  for (let c = 0; c < 3; c++) {
    const coil = new THREE.Mesh(new THREE.TorusGeometry(0.24 - c * 0.03, 0.028, 8, 22), cableMat);
    coil.rotation.x = Math.PI / 2;
    coil.position.set(0.95, 0.044 + c * 0.038, 1.72);
    coil.castShadow = true;
    group.add(coil);
  }

  // Floating dust motes
  const dustCount = 26;
  const dustGeo = new THREE.BufferGeometry();
  const dustPos = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    dustPos[i * 3] = (Math.sin(i * 12.7) * 0.5) * 3.8;
    dustPos[i * 3 + 1] = 0.8 + ((i * 0.37) % 2.4);
    dustPos[i * 3 + 2] = -1.4 + ((i * 0.53) % 3.2);
  }
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dustMat = new THREE.PointsMaterial({
    color: 0xcceeff,
    size: 0.036,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
  });
  const dustPoints = new THREE.Points(dustGeo, dustMat);
  group.add(dustPoints);

  // -------------------------------------------------------------------------
  // 6. DETERMINISTIC ANIMATION UPDATE
  // -------------------------------------------------------------------------
  function update(t, camera, lights, whipBlurNode) {
    lights.setMood('brainControl');
    lights.practicalLight.intensity = 4.5;
    lights.practicalLight.position.set(0.0, 2.8, -0.5);

    let spike = 0.12;
    let crtLabel = 'STANDBY';
    if (t >= 10.20 && t < 13.70) {
      const p = (t - 10.20) / 3.50;
      spike = 0.12 + p * 0.68;
      crtLabel = 'ANOMALY!';
    } else if (t >= 13.70) {
      spike = 0.88 + Math.sin(t * 7.5) * 0.14;
      crtLabel = t >= 16.80 ? 'THE BLOOP' : 'SURGE!';
    }

    oscController.update(t, spike, crtLabel);
    crtLight.intensity = 5.5 + spike * 9.5;
    crtHalo.material.opacity = 0.20 + spike * 0.32;
    crtHalo.scale.setScalar(1.20 + spike * 0.40);

    const alarmOn = t >= 11.0;
    const blink = alarmOn ? 0.5 + 0.5 * Math.sin(t * 14.0) : 0;
    beaconMat.emissiveIntensity = 0.12 + blink * 2.4;
    beaconHalo.material.opacity = blink * 0.72;

    const reelSpeed = t >= 10.5 ? 4.8 : 1.9;
    reels.forEach((r) => {
      r.rotation.z = -t * reelSpeed;
    });

    mug.update(t);
    dustPoints.position.y = Math.sin(t * 0.7) * 0.08;

    // Scientist Acting States (Clear, Expressive, Unobstructed!)
    if (t < 10.8) {
      scientist.setExpression('curious');
      sweatGroup.visible = false;
      scientist.updatePose(t, {
        bodyTiltX: 0.07,
        bodyTiltY: -0.18,
        headRotX: 0.10,
        headRotY: -0.22,
        rightArmX: -0.78,
        rightArmY: 0.16,
        rightArmZ: -0.24,
        rightElbowX: -0.58,
        leftArmX: -0.38,
        leftArmY: -0.10,
        leftArmZ: 0.26,
        leftElbowX: -0.48,
      });
    } else if (t < 13.7) {
      const k = THREE.MathUtils.clamp((t - 10.8) / 0.55, 0, 1);
      scientist.setExpression('panicked');
      sweatGroup.visible = k > 0.4;
      sweatGroup.position.y = Math.sin(t * 10) * 0.03;
      scientist.updatePose(t, {
        bodyTiltX: THREE.MathUtils.lerp(0.07, -0.06, k),
        bodyTiltY: -0.08,
        headRotX: THREE.MathUtils.lerp(0.10, -0.03, k),
        headRotY: THREE.MathUtils.lerp(-0.22, -0.10, k),
        rightArmX: THREE.MathUtils.lerp(-0.78, -1.78, k),
        rightArmY: 0.06,
        rightArmZ: THREE.MathUtils.lerp(-0.24, -0.62, k),
        rightElbowX: THREE.MathUtils.lerp(-0.58, -1.22, k),
        leftArmX: THREE.MathUtils.lerp(-0.38, -1.78, k),
        leftArmY: -0.06,
        leftArmZ: THREE.MathUtils.lerp(0.26, 0.62, k),
        leftElbowX: THREE.MathUtils.lerp(-0.48, -1.22, k),
        shakeAmp: k * 0.65,
      });
    } else {
      scientist.setExpression('panicked');
      sweatGroup.visible = true;
      sweatGroup.position.y = Math.sin(t * 14) * 0.04;
      scientist.updatePose(t, {
        bodyTiltX: -0.07,
        bodyTiltY: -0.06,
        headRotX: -0.04,
        headRotY: -0.08 + Math.sin(t * 5.0) * 0.05,
        rightArmX: -1.84,
        rightArmY: 0.06,
        rightArmZ: -0.64,
        rightElbowX: -1.26,
        leftArmX: -1.84,
        leftArmY: -0.06,
        leftArmZ: 0.64,
        leftElbowX: -1.26,
        shakeAmp: 0.85,
        bounceY: Math.abs(Math.sin(t * 16)) * 0.015,
      });
    }

    // 3/4 Establishing Camera (wider & cleanly framed so full plaque + porthole + CRT + scientist + sterile subtitle lane!)
    const dollyP = THREE.MathUtils.clamp(t / 18.6, 0, 1);
    const ease = dollyP * dollyP * (3 - 2 * dollyP);
    let camX = THREE.MathUtils.lerp(1.08, 0.72, ease);
    let camY = THREE.MathUtils.lerp(1.94, 1.78, ease);
    let camZ = THREE.MathUtils.lerp(5.25, 4.48, ease);
    let lookX = THREE.MathUtils.lerp(-0.10, -0.14, ease);
    let lookY = THREE.MathUtils.lerp(1.12, 1.16, ease);
    let lookZ = THREE.MathUtils.lerp(-0.15, -0.02, ease);

    if (t >= 14.2 && t < 18.5) {
      camX += Math.sin(t * 42) * 0.010;
      camY += Math.cos(t * 36) * 0.008;
    }

    // Fast Horizontal Whip-Pan Out (18.78 - 19.10s)
    if (t >= 18.78) {
      const wp = THREE.MathUtils.clamp((t - 18.78) / 0.32, 0, 1);
      const wpEase = wp * wp;
      camX += wpEase * 2.8;
      lookX += wpEase * 5.6;
      if (whipBlurNode) {
        whipBlurNode.setAttribute('stdDeviation', `${(Math.sin(wp * Math.PI) * 34).toFixed(1)} 0`);
      }
    }

    camera.position.set(camX, camY, camZ);
    camera.lookAt(lookX, lookY, lookZ);
  }

  return { group, update };
}
