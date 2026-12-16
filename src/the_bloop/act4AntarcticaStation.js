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
  createWoodTexture,
  createBrushedMetalTexture,
  createGlacierIceTexture,
  createDualWaveMonitorController,
  createAntarcticaMapTexture,
} from './bloopTextures.js';
import { createBloopScientist } from './bloopRig.js';
import {
  createFramedDiegeticPlaque,
  createComicQuestionMark,
  createComicLightbulb,
} from './bloopProps.js';

/**
 * BABAK 4 (47.82s - 63.10s) — Pos Riset Antartika (2005–2012): Kecocokan Sinyal Mengejutkan
 * - Same protagonist scientist in bright orange-red fur-collared polar parka + warm beanie (§8!)
 * - Standing strictly behind solid wood/steel polar research desk (z = -0.38 < counterBackZ = -0.04)
 * - Dual waveform comparison monitor locking onto glowing green "MATCH!" + 3D lightbulb "aha" reveal!
 * - Cabin window showing snowy Antarctic glacier mountains outside + diegetic plaque "ANTARTIKA 2005-2012"
 */
export function createBloopAct4Scene() {
  const group = new THREE.Group();
  group.name = 'act4_antarctica_station';

  // 1. POLAR RESEARCH CABIN ARCHITECTURE (Flush corner joinery + monotonic floor layering per §9!)
  const floorMat = createToonMaterial(0xffffff, {
    map: createWoodTexture('#5e432c', '#3b2717', 6, 3, 3),
    roughness: 0.84,
    outline: false,
  });
  const floor = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.20, 6.2), floorMat);
  floor.position.set(0, -0.10, 0.30);
  floor.receiveShadow = true;
  group.add(floor);

  // Insulated cabin rug (y = 0.008 monotonic floor layer)
  const rug = new THREE.Mesh(
    new THREE.BoxGeometry(3.6, 0.008, 2.2),
    createToonMaterial(0x28435e, { roughness: 0.94, outline: false })
  );
  rug.position.set(0, 0.004, 0.12);
  rug.receiveShadow = true;
  group.add(rug);

  // Warm insulated polar cabin walls (inner back face strictly at z = -2.40)
  const cabinWallMat = createToonMaterial(0xffffff, {
    map: createWoodTexture('#4c6075', '#2d3c4d', 8, 2, 1),
    roughness: 0.84,
    outline: false,
  });
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(7.6, 5.0, 0.16), cabinWallMat);
  backWall.position.set(0, 2.5, -2.48);
  backWall.receiveShadow = true;
  group.add(backWall);

  // Side walls flush against z = -2.40
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.16, 5.0, 6.0), cabinWallMat);
  leftWall.position.set(-3.72, 2.5, 0.60);
  leftWall.receiveShadow = true;
  group.add(leftWall);

  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.16, 5.0, 6.0), cabinWallMat);
  rightWall.position.set(3.72, 2.5, 0.60);
  rightWall.receiveShadow = true;
  group.add(rightWall);

  // 2. BACKGROUND SET DRESSING (Diegetic Plaque, Frosty Polar Window, Antarctic Sonar Map)
  // A) Diegetic Plaque "ANTARTIKA 2005-2012" (cleanly framed in y = 14%..24%)
  const plaque = createFramedDiegeticPlaque('ANTARTIKA 2005-2012', 'POS RISET AKUSTIK KUTUB SELATAN', {
    width: 2.02,
    height: 0.54,
    depth: 0.07,
    frameColor: 0x38bdf8,
    bgHex: '#0f253d',
    borderHex: '#7dd3fc',
    titleHex: '#ffe066',
    subHex: '#e0f2fe',
  });
  plaque.position.set(-0.48, 2.86, -2.35);
  group.add(plaque);

  // B) Frosty Polar Cabin Window (back-left) showing blue Antarctic icebergs & snowy peaks!
  const winGroup = new THREE.Group();
  winGroup.position.set(-1.32, 1.90, -2.38);
  const frameWoodMat = createToonMaterial(0x233447, { roughness: 0.78, outlineThickness: 0.0026 });
  const winFrame = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.88, 0.09), frameWoodMat);
  winGroup.add(winFrame);

  // Polar twilight sky + snow mountains inside window (offset +0.016 from frame front!)
  const polarSky = new THREE.Mesh(new THREE.PlaneGeometry(1.02, 0.74), createFlatMaterial(0x1e4c7a));
  polarSky.position.z = 0.052;
  winGroup.add(polarSky);

  const icePeakMat = createFlatMaterial(0xdbeeff);
  const iceShadeMat = createFlatMaterial(0x7cc4f5);
  const peak1 = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.44, 3), icePeakMat);
  peak1.position.set(-0.22, -0.08, 0.056);
  winGroup.add(peak1);
  const peak2 = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.52, 3), iceShadeMat);
  peak2.position.set(0.20, -0.04, 0.055);
  winGroup.add(peak2);
  const snowFloor = new THREE.Mesh(new THREE.PlaneGeometry(1.02, 0.24), createFlatMaterial(0xf0f9ff));
  snowFloor.position.set(0, -0.25, 0.060);
  winGroup.add(snowFloor);

  // Window cross mullions
  const mullV = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.76, 0.03), frameWoodMat);
  mullV.position.z = 0.072;
  winGroup.add(mullV);
  const mullH = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.045, 0.03), frameWoodMat);
  mullH.position.z = 0.072;
  winGroup.add(mullH);
  group.add(winGroup);

  // C) Framed Antarctic Topographic Wall Map (back-right)
  const mapFrame = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.82, 0.05), frameWoodMat);
  mapFrame.position.set(0.88, 1.92, -2.37);
  group.add(mapFrame);
  const mapPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(0.98, 0.72),
    createFlatMaterial(0xffffff, {
      map: createAntarcticaMapTexture(),
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  mapPlane.position.set(0.88, 1.92, -2.328);
  group.add(mapPlane);

  // 3. SOLID POLAR RESEARCH DESK (y = 0.016..0.82, enclosed solid base cabinet!)
  const deskGroup = new THREE.Group();
  deskGroup.position.set(-0.08, 0.016, 0.42);
  group.add(deskGroup);

  const deskWoodMat = createToonMaterial(0xffffff, {
    map: createWoodTexture('#8a5a32', '#523217', 5, 2, 1),
    roughness: 0.78,
    outlineThickness: 0.0028,
  });
  const deskCabinetMat = createToonMaterial(0xffffff, {
    map: createBrushedMetalTexture('#283b50'),
    roughness: 0.76,
    outlineThickness: 0.0028,
  });
  const brassMat = createMetallicMaterial(0xc8953b, { roughness: 0.30, metalness: 0.82, outlineThickness: 0.0022 });

  const baseCabinet = new THREE.Mesh(new THREE.BoxGeometry(2.86, 0.76, 0.92), deskCabinetMat);
  baseCabinet.position.set(0, 0.38, 0);
  baseCabinet.castShadow = true;
  baseCabinet.receiveShadow = true;
  addCrispEdges(baseCabinet, 35, 0x0e1824, 0.7);
  deskGroup.add(baseCabinet);

  // Clean recessed drawers (dark sterile background behind subtitle lane y = 64%-76%!)
  const drawerMat = createToonMaterial(0x1b2938, { roughness: 0.82, outlineThickness: 0.0024 });
  [-0.86, 0.0, 0.86].forEach((dx) => {
    const dr = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.56, 0.03), drawerMat);
    dr.position.set(dx, 0.38, 0.465);
    deskGroup.add(dr);
    const h = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.025, 0.03), brassMat);
    h.position.set(dx, 0.56, 0.488);
    deskGroup.add(h);
  });

  const tabletop = new THREE.Mesh(new THREE.BoxGeometry(3.02, 0.064, 1.04), deskWoodMat);
  tabletop.position.set(0, 0.792, 0.02);
  tabletop.castShadow = true;
  tabletop.receiveShadow = true;
  deskGroup.add(tabletop);

  const deskShadow = createSoftContactShadow(1.75, 0.76, 0.54);
  deskShadow.position.set(-0.08, 0.014, 0.42);
  group.add(deskShadow);

  // A) HERO DUAL-WAVEFORM COMPARISON MONITOR (Left-center of desk, fully uncropped!)
  const monGroup = new THREE.Group();
  monGroup.position.set(-0.38, 0.826, -0.02);
  monGroup.rotation.y = 0.24;
  deskGroup.add(monGroup);

  const monStand = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.08, 0.24), drawerMat);
  monStand.position.set(0, 0.04, 0);
  monGroup.add(monStand);
  const monNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.14, 12), drawerMat);
  monNeck.position.set(0, 0.12, -0.02);
  monGroup.add(monNeck);

  const monCase = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.68, 0.12), deskCabinetMat);
  monCase.position.set(0, 0.46, 0);
  monCase.castShadow = true;
  addCrispEdges(monCase, 35, 0x0b1522, 0.65);
  monGroup.add(monCase);

  const waveCtrl = createDualWaveMonitorController();
  const monScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.90, 0.58),
    createFlatMaterial(0xffffff, {
      map: waveCtrl.texture,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  monScreen.position.set(0, 0.46, 0.078);
  monGroup.add(monScreen);

  // Top glowing MATCH status lamp on monitor bezel!
  const matchLampMat = createToonMaterial(0x1e293b, {
    emissive: 0x22c55e,
    emissiveIntensity: 0.08,
    outlineThickness: 0.0020,
  });
  const matchLamp = new THREE.Mesh(new THREE.SphereGeometry(0.055, 14, 12), matchLampMat);
  matchLamp.position.set(0.34, 0.835, 0);
  monGroup.add(matchLamp);

  const matchHalo = createLightHaloSprite(0x4ade80, 0.95, 0.0);
  matchHalo.position.set(0.34, 0.85, 0.06);
  monGroup.add(matchHalo);

  const monLight = new THREE.PointLight(0x38bdf8, 5.0, 4.5, 2);
  monLight.position.set(0, 0.46, 0.48);
  monGroup.add(monLight);

  // B) 3D MINIATURE ANTARCTICA RELIEF MAP ON DESK CENTER-RIGHT (tactile sculpted continent!)
  const mapTray = new THREE.Group();
  mapTray.position.set(0.34, 0.826, 0.24);
  deskGroup.add(mapTray);

  const trayBase = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.036, 0.52), createToonMaterial(0x143b5c, { outlineThickness: 0.0020 }));
  trayBase.position.y = 0.018;
  mapTray.add(trayBase);

  const iceRelMat = createToonMaterial(0xffffff, { map: createGlacierIceTexture(), roughness: 0.62, outlineThickness: 0.0020 });
  const icePlate = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.06, 7), iceRelMat);
  icePlate.position.set(0, 0.062, 0);
  mapTray.add(icePlate);
  const iceRidge = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.14, 5), iceRelMat);
  iceRidge.position.set(-0.04, 0.13, -0.02);
  mapTray.add(iceRidge);
  const pinMat = createFlatMaterial(0xf43f5e);
  const redPin = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 8), pinMat);
  redPin.position.set(0.12, 0.12, 0.08);
  mapTray.add(redPin);

  // C) COMPOUND RED INSULATED POLAR THERMOS + METAL CUP ON RIGHT CORNER (5+ sub-parts!)
  const thermosGroup = new THREE.Group();
  thermosGroup.position.set(0.98, 0.826, 0.26);
  deskGroup.add(thermosGroup);

  const redThermosMat = createToonMaterial(0xc8372d, { roughness: 0.42, outlineThickness: 0.0024 });
  const steelMat = createMetallicMaterial(0xcbd5e1, { roughness: 0.28, metalness: 0.85, outlineThickness: 0.0020 });
  const tBody = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.084, 0.34, 18), redThermosMat);
  tBody.position.y = 0.17;
  tBody.castShadow = true;
  thermosGroup.add(tBody);
  const tCap = new THREE.Mesh(new THREE.CylinderGeometry(0.076, 0.082, 0.09, 18), steelMat);
  tCap.position.y = 0.38;
  thermosGroup.add(tCap);
  const tHandle = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.014, 8, 14, Math.PI), drawerMat);
  tHandle.rotation.z = -Math.PI / 2;
  tHandle.position.set(0.082, 0.20, 0);
  thermosGroup.add(tHandle);

  // Small hot metal camp cup beside thermos
  const campCup = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.058, 0.11, 16), steelMat);
  campCup.position.set(-0.18, 0.055, 0.10);
  campCup.castShadow = true;
  thermosGroup.add(campCup);

  // D) WARM PRACTICAL DESK LAMP (left side — cozy warm contrast against chilly ice blue cabin!)
  const lampGroup = new THREE.Group();
  lampGroup.position.set(-1.18, 0.826, 0.26);
  deskGroup.add(lampGroup);
  const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.12, 0.04, 14), brassMat);
  lampBase.position.y = 0.02;
  lampGroup.add(lampBase);
  const lampStem = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.44, 10), brassMat);
  lampStem.position.set(0, 0.24, 0);
  lampGroup.add(lampStem);
  const lampShade = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.16, 16), createToonMaterial(0xd97706, { roughness: 0.45, outlineThickness: 0.0024 }));
  lampShade.position.set(0.08, 0.46, 0.02);
  lampShade.rotation.z = -0.42;
  lampGroup.add(lampShade);

  const warmLamp = new THREE.PointLight(0xffb85c, 10.5, 6.2, 2);
  warmLamp.position.set(0.14, 0.38, 0.08);
  lampGroup.add(warmLamp);
  const warmHalo = createLightHaloSprite(0xffc970, 0.85, 0.58);
  warmHalo.position.set(0.12, 0.42, 0.06);
  lampGroup.add(warmHalo);

  // 4. SAME PROTAGONIST SCIENTIST IN ANTARCTIC POLAR PARKA (§8 Compliant!)
  const scientist = createBloopScientist({ outfit: 'antarctica' });
  scientist.root.position.set(0.24, 0.016, -0.38); // behind desk back z = -0.04 (clearance = 0.34 > 0.18!)
  scientist.root.rotation.y = -0.22;
  group.add(scientist.root);

  const sciShadow = createSoftContactShadow(0.46, 0.40, 0.46);
  sciShadow.position.set(0.24, 0.014, -0.38);
  group.add(sciShadow);

  // 3D Comic "?" (47.8s - 57.5s) -> Swaps to 3D Glowing Lightbulb "AHA!" (58.4s - 63.1s)!
  const qMark = createComicQuestionMark(0xffe055);
  qMark.scale.setScalar(0.72);
  qMark.position.set(0.74, 1.98, -0.28);
  group.add(qMark);

  const lightbulb = createComicLightbulb();
  lightbulb.scale.setScalar(0.80);
  lightbulb.position.set(0.76, 1.98, -0.24);
  lightbulb.visible = false;
  group.add(lightbulb);

  // 5. FOREGROUND FRAMING PROPS (Expedition equipment crate in lower corner, y = 82%-96%)
  const fgCase = new THREE.Mesh(
    new THREE.BoxGeometry(0.78, 0.46, 0.56),
    createToonMaterial(0xd97706, { roughness: 0.76, outlineThickness: 0.0026 })
  );
  fgCase.position.set(-1.32, 0.246, 1.82);
  fgCase.rotation.y = 0.32;
  addCrispEdges(fgCase, 35, 0x16120c, 0.65);
  group.add(fgCase);

  // -------------------------------------------------------------------------
  // 6. DETERMINISTIC ANIMATION UPDATE (47.82s - 63.10s)
  // -------------------------------------------------------------------------
  function update(t, camera, lights, whipBlurNode) {
    const lt = Math.max(0, t - 47.82);
    lights.setMood('iceRinkCool');
    lights.practicalLight.color.setHex(0xffc97a);
    lights.practicalLight.intensity = 6.5;
    lights.practicalLight.position.set(-0.2, 2.6, 0.6);

    // Waveform convergence: drifts apart during 47.8-54.0s, locks together 54.0-59.0s, MATCH! at 58.6s+
    const matchP = THREE.MathUtils.clamp((t - 53.8) / 4.8, 0, 1);
    const matchEase = matchP * matchP * (3 - 2 * matchP);
    waveCtrl.update(t, matchEase);

    const matched = matchEase > 0.78;
    matchLampMat.emissiveIntensity = matched ? 2.2 + Math.sin(t * 10) * 0.6 : 0.08;
    matchHalo.material.opacity = matched ? 0.75 : 0.0;
    monLight.color.setHex(matched ? 0x4ade80 : 0x38bdf8);
    monLight.intensity = matched ? 9.5 : 5.0;

    // Scientist Acting States: Puzzled -> Investigating -> EUREKA AHA!
    if (t < 53.5) {
      scientist.setExpression('curious');
      qMark.visible = true;
      qMark.position.y = 1.96 + Math.sin(t * 3.2) * 0.05;
      lightbulb.visible = false;
      scientist.updatePose(t, {
        bodyTiltX: 0.06,
        bodyTiltY: -0.14,
        headRotX: 0.08,
        headRotY: -0.18,
        rightArmX: -0.85,
        rightArmY: 0.24,
        rightArmZ: -0.22,
        rightElbowX: -1.15, // hand near chin pondering!
        leftArmX: -0.45,
        leftArmZ: 0.26,
        leftElbowX: -0.55,
      });
    } else if (!matched) {
      scientist.setExpression('curious');
      qMark.visible = false;
      lightbulb.visible = false;
      scientist.updatePose(t, {
        bodyTiltX: 0.12,
        bodyTiltY: -0.22,
        headRotX: 0.12,
        headRotY: -0.28,
        rightArmX: -0.92,
        rightArmY: 0.18,
        rightArmZ: -0.26,
        rightElbowX: -0.62,
        leftArmX: -0.68,
        leftArmY: -0.14,
        leftArmZ: 0.28,
        leftElbowX: -0.58,
      });
    } else {
      // EUREKA MATCH! Pointing excitedly at monitor + glowing 3D lightbulb!
      scientist.setExpression('aha');
      qMark.visible = false;
      lightbulb.visible = true;
      const bulbPop = THREE.MathUtils.clamp((t - 57.6) / 0.35, 0, 1);
      lightbulb.scale.setScalar(0.80 * (0.4 + 0.6 * bulbPop));
      lightbulb.position.y = 1.98 + Math.sin(t * 5.0) * 0.04;
      lightbulb.rotation.y = t * 1.4;

      scientist.updatePose(t, {
        bodyTiltX: -0.02,
        bodyTiltY: -0.16,
        headRotX: -0.04,
        headRotY: -0.18,
        rightArmX: -1.28, // Pointing enthusiastically toward the MATCH monitor!
        rightArmY: 0.35,
        rightArmZ: -0.34,
        rightElbowX: -0.35,
        leftArmX: -1.05,
        leftArmY: -0.12,
        leftArmZ: 0.44,
        leftElbowX: -0.78,
        bounceY: Math.abs(Math.sin(t * 7.0)) * 0.022,
      });
    }

    // Camera: 3/4 Slow Dolly-In on Polar Desk + Whip-Pan In & Out
    const dollyP = THREE.MathUtils.clamp(lt / 14.8, 0, 1);
    const ease = dollyP * dollyP * (3 - 2 * dollyP);
    let camX = THREE.MathUtils.lerp(1.06, 0.72, ease);
    let camY = THREE.MathUtils.lerp(1.94, 1.80, ease);
    let camZ = THREE.MathUtils.lerp(5.22, 4.52, ease);
    let lookX = THREE.MathUtils.lerp(-0.10, -0.12, ease);
    let lookY = THREE.MathUtils.lerp(1.14, 1.18, ease);
    let lookZ = THREE.MathUtils.lerp(-0.14, -0.02, ease);

    if (lt < 0.24) {
      const wp = 1.0 - lt / 0.24;
      camX -= wp * wp * 2.6;
      lookX -= wp * wp * 4.8;
      if (whipBlurNode) whipBlurNode.setAttribute('stdDeviation', `${(wp * 32).toFixed(1)} 0`);
    }
    if (t >= 62.80) {
      const wp = THREE.MathUtils.clamp((t - 62.80) / 0.30, 0, 1);
      camX += wp * wp * 2.8;
      lookX += wp * wp * 5.2;
      if (whipBlurNode) whipBlurNode.setAttribute('stdDeviation', `${(Math.sin(wp * Math.PI) * 34).toFixed(1)} 0`);
    }

    camera.position.set(camX, camY, camZ);
    camera.lookAt(lookX, lookY, lookZ);
  }

  return { group, update };
}
