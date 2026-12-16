import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { createToonMaterial, createFlatMaterial, addCrispEdges } from '../toonMaterials.js';
import {
  createFloorDisplayController,
  createLabelSignTexture,
  createLobbyTileTexture,
  createLobbyPosterTexture,
} from '../decals.js';
import { createCharacterRig } from '../characterRig.js';

/**
 * Builds the complete Act 1 (0.00s - 15.80s) 3D miniature diorama:
 * - Warm Indonesian Lantai 30 Lobby (tiled floor, wainscoting, potted plant, wall poster)
 * - Elevator Door Frame, Sliding Double Steel Doors, Glowing "LT. 30" Header, Call Button Box
 * - Elevator Cabin Interior (handrail, LED floor display, overhead light, interior buttons)
 * - Towering Vertical Elevator Shaft (guide rails, steel beams, braided steel hoist cables,
 *   counterweight rail glimpse, X-ray cutaway mode, floating dust motes, weightless air lines,
 *   golden "TING!" chime burst, and "KABEL BAJA" Indonesian callout decal)
 */
export function createAct1Scene() {
  const group = new THREE.Group();
  group.name = 'Act1_LobbyAndShaft';

  // --- Dynamic LED Displays ---
  const exteriorDisplay = createFloorDisplayController();
  const interiorDisplay = createFloorDisplayController();

  // =========================================================================
  // 1. LOBBY DIORAMA (Fades smoothly during X-Ray Cutaway)
  // =========================================================================
  const lobbyGroup = new THREE.Group();
  lobbyGroup.name = 'LobbyGroup';
  group.add(lobbyGroup);

  const cutawayMaterials = [];
  const registerCutawayMat = (mat, baseOpacity = 1.0) => {
    cutawayMaterials.push({ mat, baseOpacity });
    return mat;
  };

  const wallCreamMat = registerCutawayMat(
    createToonMaterial(0xf3ead8, { outlineThickness: 0.0022, transparent: true })
  );
  const wainscotMat = registerCutawayMat(
    createToonMaterial(0xc89561, { outlineThickness: 0.0022, transparent: true })
  );
  const trimWoodMat = registerCutawayMat(
    createToonMaterial(0x8e5c34, { outlineThickness: 0.0020, transparent: true })
  );
  const frameSteelMat = registerCutawayMat(
    createToonMaterial(0x4c5869, { outlineThickness: 0.0026, transparent: true })
  );
  const doorSteelMat = registerCutawayMat(
    createToonMaterial(0x9aa6b5, { outlineThickness: 0.0026, transparent: true })
  );
  const lobbyFloorMat = registerCutawayMat(
    createToonMaterial(0xffffff, {
      map: createLobbyTileTexture(),
      outline: false,
      transparent: true,
    })
  );

  // Lobby Floor Slab (in front of shaft, z = 0.16 to 3.8)
  const lobbyFloor = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.18, 3.64), lobbyFloorMat);
  lobbyFloor.position.set(0, -0.09, 1.98);
  lobbyFloor.receiveShadow = true;
  lobbyGroup.add(lobbyFloor);

  // Lobby Wall Segments around Door Opening (x: -0.80..0.80, y: 0..2.42)
  const wallDepth = 0.24;
  const wallZ = 0.08;

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(3.0, 4.4, wallDepth), wallCreamMat);
  leftWall.position.set(-2.3, 2.2, wallZ);
  leftWall.receiveShadow = true;
  lobbyGroup.add(leftWall);

  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(3.0, 4.4, wallDepth), wallCreamMat);
  rightWall.position.set(2.3, 2.2, wallZ);
  rightWall.receiveShadow = true;
  lobbyGroup.add(rightWall);

  const headerWall = new THREE.Mesh(new THREE.BoxGeometry(1.62, 1.98, wallDepth), wallCreamMat);
  headerWall.position.set(0, 3.41, wallZ);
  headerWall.receiveShadow = true;
  lobbyGroup.add(headerWall);

  // Warm Wood Wainscoting + Baseboard on Left & Right Lobby Walls
  const leftWainscot = new THREE.Mesh(new THREE.BoxGeometry(2.86, 0.96, 0.06), wainscotMat);
  leftWainscot.position.set(-2.35, 0.48, 0.22);
  addCrispEdges(leftWainscot, 30, 0x3b2615, 0.55);
  lobbyGroup.add(leftWainscot);

  const rightWainscot = new THREE.Mesh(new THREE.BoxGeometry(2.86, 0.96, 0.06), wainscotMat);
  rightWainscot.position.set(2.35, 0.48, 0.22);
  addCrispEdges(rightWainscot, 30, 0x3b2615, 0.55);
  lobbyGroup.add(rightWainscot);

  const leftRail = new THREE.Mesh(new THREE.BoxGeometry(2.88, 0.08, 0.09), trimWoodMat);
  leftRail.position.set(-2.35, 0.98, 0.23);
  lobbyGroup.add(leftRail);

  const rightRail = new THREE.Mesh(new THREE.BoxGeometry(2.88, 0.08, 0.09), trimWoodMat);
  rightRail.position.set(2.35, 0.98, 0.23);
  lobbyGroup.add(rightRail);

  // Elevator Door Frame (Dark Slate Rounded Trim)
  const frameLeft = new THREE.Mesh(new RoundedBoxGeometry(0.14, 2.48, 0.34, 3, 0.02), frameSteelMat);
  frameLeft.position.set(-0.86, 1.24, 0.14);
  frameLeft.castShadow = true;
  lobbyGroup.add(frameLeft);

  const frameRight = new THREE.Mesh(new RoundedBoxGeometry(0.14, 2.48, 0.34, 3, 0.02), frameSteelMat);
  frameRight.position.set(0.86, 1.24, 0.14);
  frameRight.castShadow = true;
  lobbyGroup.add(frameRight);

  const frameTop = new THREE.Mesh(new RoundedBoxGeometry(1.88, 0.16, 0.36, 3, 0.02), frameSteelMat);
  frameTop.position.set(0, 2.48, 0.14);
  frameTop.castShadow = true;
  lobbyGroup.add(frameTop);

  // Sliding Double Elevator Doors
  const doorGeo = new RoundedBoxGeometry(0.79, 2.39, 0.07, 2, 0.012);
  const leftDoor = new THREE.Mesh(doorGeo, doorSteelMat);
  leftDoor.position.set(-0.40, 1.20, 0.14);
  leftDoor.castShadow = true;
  leftDoor.receiveShadow = true;
  addCrispEdges(leftDoor, 35, 0x161a22, 0.8);
  lobbyGroup.add(leftDoor);

  const rightDoor = new THREE.Mesh(doorGeo, doorSteelMat);
  rightDoor.position.set(0.40, 1.20, 0.14);
  rightDoor.castShadow = true;
  rightDoor.receiveShadow = true;
  addCrispEdges(rightDoor, 35, 0x161a22, 0.8);
  lobbyGroup.add(rightDoor);

  // Subtle horizontal brushed-metal accent strips on both doors
  const doorStripeMat = registerCutawayMat(createToonMaterial(0x7c8999, { outline: false, transparent: true }));
  [leftDoor, rightDoor].forEach((d) => {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.045, 0.08), doorStripeMat);
    strip.position.y = 0.15;
    d.add(strip);
  });

  // Exterior Glowing "LT. 30" Header Sign
  const extSignBox = new THREE.Mesh(
    new RoundedBoxGeometry(1.06, 0.38, 0.12, 3, 0.025),
    registerCutawayMat(createToonMaterial(0x232934, { outlineThickness: 0.0028, transparent: true }))
  );
  extSignBox.position.set(0, 2.82, 0.24);
  lobbyGroup.add(extSignBox);

  const extSignFaceMat = registerCutawayMat(
    createFlatMaterial(0xffffff, { map: exteriorDisplay.texture, transparent: true })
  );
  const extSignFace = new THREE.Mesh(new THREE.PlaneGeometry(0.96, 0.31), extSignFaceMat);
  extSignFace.position.set(0, 2.82, 0.305);
  lobbyGroup.add(extSignFace);

  // Wall Call-Button Panel on Right Side of Door (exact contact target!)
  // Button front center: x = 1.04, y = 1.12, z = 0.295
  const btnPanelMat = registerCutawayMat(
    createToonMaterial(0x3a4352, { outlineThickness: 0.0028, transparent: true })
  );
  const btnPanel = new THREE.Mesh(new RoundedBoxGeometry(0.24, 0.38, 0.07, 3, 0.02), btnPanelMat);
  btnPanel.position.set(1.04, 1.12, 0.235);
  lobbyGroup.add(btnPanel);

  const btnRingMat = registerCutawayMat(
    createToonMaterial(0x1f2530, { outlineThickness: 0.002, transparent: true })
  );
  const btnRing = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.025, 20), btnRingMat);
  btnRing.rotation.x = Math.PI / 2;
  btnRing.position.set(1.04, 1.12, 0.275);
  lobbyGroup.add(btnRing);

  const callButtonMat = createToonMaterial(0xd5dde8, {
    outlineThickness: 0.0024,
    emissive: 0x000000,
    emissiveIntensity: 0,
    transparent: true,
  });
  registerCutawayMat(callButtonMat);
  const callButton = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.056, 0.032, 20), callButtonMat);
  callButton.rotation.x = Math.PI / 2;
  callButton.position.set(1.04, 1.12, 0.286);
  lobbyGroup.add(callButton);

  // Expanding golden click burst ring when button is pressed
  const clickBurstMat = createFlatMaterial(0xffe047, {
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const clickBurstRing = new THREE.Mesh(new THREE.RingGeometry(0.06, 0.11, 28), clickBurstMat);
  clickBurstRing.position.set(1.04, 1.12, 0.315);
  lobbyGroup.add(clickBurstRing);

  // Stylized Potted Plant on Left Side of Lobby (visible in Shot 1A frame!)
  const plantGroup = new THREE.Group();
  plantGroup.position.set(-1.18, 0, 0.62);
  lobbyGroup.add(plantGroup);

  const potMat = registerCutawayMat(createToonMaterial(0xc96c45, { outlineThickness: 0.003, transparent: true }));
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.16, 0.36, 16), potMat);
  pot.position.y = 0.18;
  pot.castShadow = true;
  plantGroup.add(pot);

  const potRim = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.23, 0.06, 16), potMat);
  potRim.position.y = 0.36;
  plantGroup.add(potRim);

  const soilMat = registerCutawayMat(createToonMaterial(0x4b3626, { outline: false, transparent: true }));
  const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 0.03, 16), soilMat);
  soil.position.y = 0.365;
  plantGroup.add(soil);

  const leafMat = registerCutawayMat(createToonMaterial(0x3ea65b, { outlineThickness: 0.0028, transparent: true }));
  const leafConfigs = [
    { pos: [0, 0.62, 0], scale: [0.24, 0.34, 0.24], rot: [0, 0, 0] },
    { pos: [-0.15, 0.56, 0.08], scale: [0.19, 0.26, 0.19], rot: [0.2, 0.4, 0.45] },
    { pos: [0.16, 0.54, 0.06], scale: [0.18, 0.25, 0.18], rot: [0.15, -0.3, -0.42] },
    { pos: [0.02, 0.58, -0.14], scale: [0.20, 0.28, 0.20], rot: [-0.35, 0.2, 0.08] },
    { pos: [-0.08, 0.78, -0.02], scale: [0.17, 0.24, 0.17], rot: [-0.1, 0.5, 0.22] },
  ];
  leafConfigs.forEach((lc) => {
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 10), leafMat);
    leaf.position.set(...lc.pos);
    leaf.scale.set(...lc.scale);
    leaf.rotation.set(...lc.rot);
    leaf.castShadow = true;
    plantGroup.add(leaf);
  });

  // Framed Lobby Poster on Left Wall ("LANTAI 30 — MENARA UTAMA")
  const posterFrameMat = registerCutawayMat(
    createToonMaterial(0x2d3440, { outlineThickness: 0.0022, transparent: true })
  );
  const posterFrame = new THREE.Mesh(new RoundedBoxGeometry(0.68, 0.88, 0.05, 2, 0.015), posterFrameMat);
  posterFrame.position.set(-1.42, 1.78, 0.225);
  lobbyGroup.add(posterFrame);

  const posterFaceMat = registerCutawayMat(
    createFlatMaterial(0xffffff, { map: createLobbyPosterTexture(), transparent: true })
  );
  const posterFace = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.78), posterFaceMat);
  posterFace.position.set(-1.42, 1.78, 0.254);
  lobbyGroup.add(posterFace);

  // =========================================================================
  // 2. TOWERING VERTICAL ELEVATOR SHAFT (Revealed Behind Lobby Wall!)
  // =========================================================================
  const shaftGroup = new THREE.Group();
  shaftGroup.name = 'ElevatorShaftGroup';
  group.add(shaftGroup);

  const shaftBackMat = createToonMaterial(0x283244, { outline: false });
  const shaftSideMat = createToonMaterial(0x323f54, { outline: false });
  const railSteelMat = createToonMaterial(0x7c8ca3, { outlineThickness: 0.0026 });
  const beamSteelMat = createToonMaterial(0x415066, { outlineThickness: 0.0024 });
  const cableSteelMat = createToonMaterial(0xcfd8e6, { outlineThickness: 0.0030 });
  const counterweightMat = createToonMaterial(0x3a4352, { outlineThickness: 0.0030 });

  // Shaft Back Wall (tall vertical shaft from y = -10 to y = +18)
  const shaftBack = new THREE.Mesh(new THREE.BoxGeometry(5.6, 28, 0.25), shaftBackMat);
  shaftBack.position.set(0.45, 4.0, -2.15);
  shaftBack.receiveShadow = true;
  shaftGroup.add(shaftBack);

  // Shaft Left Wall
  const shaftLeft = new THREE.Mesh(new THREE.BoxGeometry(0.25, 28, 2.4), shaftSideMat);
  shaftLeft.position.set(-2.35, 4.0, -1.05);
  shaftGroup.add(shaftLeft);

  // Shaft Right Wall (extra width to house counterweight track on the right!)
  const shaftRight = new THREE.Mesh(new THREE.BoxGeometry(0.25, 28, 2.4), shaftSideMat);
  shaftRight.position.set(3.25, 4.0, -1.05);
  shaftGroup.add(shaftRight);

  // Horizontal Floor Divider Steel I-Beams inside Shaft (gives awesome sense of towering vertical scale!)
  for (let fy = -6; fy <= 15; fy += 3.0) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(5.35, 0.16, 0.22), beamSteelMat);
    beam.position.set(0.45, fy, -1.92);
    shaftGroup.add(beam);

    // Subtle floor level strip markers along shaft wall
    const strip = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.06, 0.05),
      createFlatMaterial(0x5d728f)
    );
    strip.position.set(-1.95, fy + 0.18, -1.98);
    shaftGroup.add(strip);
  }

  // Vertical Steel Guide Rails for Cabin (Left & Right of Cabin)
  const railLeft = new THREE.Mesh(new THREE.BoxGeometry(0.11, 28, 0.14), railSteelMat);
  railLeft.position.set(-1.10, 4.0, -0.82);
  shaftGroup.add(railLeft);

  const railRight = new THREE.Mesh(new THREE.BoxGeometry(0.11, 28, 0.14), railSteelMat);
  railRight.position.set(1.10, 4.0, -0.82);
  shaftGroup.add(railRight);

  // Counterweight Track & Counterweight Silhouette on Right Side of Shaft (teases Act 3!)
  const cwRail1 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 28, 0.10), railSteelMat);
  cwRail1.position.set(1.92, 4.0, -1.25);
  shaftGroup.add(cwRail1);

  const cwRail2 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 28, 0.10), railSteelMat);
  cwRail2.position.set(2.68, 4.0, -1.25);
  shaftGroup.add(cwRail2);

  // Counterweight block hovering higher up in shaft (visible during Act 1C cutaway!)
  const cwBlock = new THREE.Mesh(new RoundedBoxGeometry(0.68, 2.2, 0.34, 3, 0.03), counterweightMat);
  cwBlock.position.set(2.30, 4.6, -1.25);
  addCrispEdges(cwBlock, 30, 0x10141c, 0.9);
  shaftGroup.add(cwBlock);

  // Subtle metallic plates on counterweight
  for (let i = -3; i <= 3; i++) {
    const plate = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.22, 0.37), createToonMaterial(0x4c586b, { outline: false }));
    plate.position.set(0, i * 0.28, 0);
    cwBlock.add(plate);
  }

  // Counterweight suspension cables going up
  [-0.14, 0, 0.14].forEach((ox) => {
    const cwc = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 16, 8), cableSteelMat);
    cwc.position.set(2.30 + ox, 13.5, -1.25);
    shaftGroup.add(cwc);
  });

  // Architectural Blueprint X-Ray Cutaway Frame Lines (fade IN when lobby wall fades OUT)
  const xrayLinesMat = new THREE.LineBasicMaterial({
    color: 0x5be3ff,
    transparent: true,
    opacity: 0,
  });
  const xrayBoxGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(5.6, 6.2, 2.35));
  const xrayFrame = new THREE.LineSegments(xrayBoxGeo, xrayLinesMat);
  xrayFrame.position.set(0.45, 2.4, -0.95);
  shaftGroup.add(xrayFrame);

  // =========================================================================
  // 3. ELEVATOR CABIN ("Kotak Besi yang Menggantung di Udara")
  // =========================================================================
  const cabinGroup = new THREE.Group();
  cabinGroup.name = 'ElevatorCabin';
  group.add(cabinGroup);

  const cabinOuterMat = createToonMaterial(0x526176, { outlineThickness: 0.0030 });
  const cabinInnerWallMat = createToonMaterial(0xc2cedc, { outlineThickness: 0.0020 });
  const cabinFloorMat = createToonMaterial(0x465264, { outlineThickness: 0.0022 });
  const handrailMat = createToonMaterial(0xc88d55, { outlineThickness: 0.0025 });
  const hitchMat = createToonMaterial(0xe5a935, { outlineThickness: 0.0030 });

  // Cabin Floor
  const cabinFloor = new THREE.Mesh(new RoundedBoxGeometry(2.04, 0.16, 1.82, 2, 0.02), cabinFloorMat);
  cabinFloor.position.set(0, -0.08, -0.82);
  cabinFloor.receiveShadow = true;
  cabinGroup.add(cabinFloor);

  // Cabin Ceiling + Roof Structural Beam
  const cabinCeiling = new THREE.Mesh(new RoundedBoxGeometry(2.08, 0.18, 1.86, 2, 0.02), cabinOuterMat);
  cabinCeiling.position.set(0, 2.55, -0.82);
  cabinGroup.add(cabinCeiling);

  // Warm Glowing Recessed Ceiling LED Light Panel
  const ceilingLightMat = createFlatMaterial(0xfff7e0);
  const ceilingLight = new THREE.Mesh(new THREE.PlaneGeometry(1.36, 1.15), ceilingLightMat);
  ceilingLight.rotation.x = Math.PI / 2;
  ceilingLight.position.set(0, 2.455, -0.82);
  cabinGroup.add(ceilingLight);

  // Cabin Back Wall
  const cabinBack = new THREE.Mesh(new RoundedBoxGeometry(2.04, 2.52, 0.12, 2, 0.015), cabinInnerWallMat);
  cabinBack.position.set(0, 1.24, -1.68);
  cabinBack.receiveShadow = true;
  cabinGroup.add(cabinBack);

  // Subtle decorative vertical panel seam lines on cabin back wall
  const seamMat = createToonMaterial(0xaab7c7, { outline: false });
  [-0.52, 0.52].forEach((sx) => {
    const seam = new THREE.Mesh(new THREE.BoxGeometry(0.03, 2.38, 0.03), seamMat);
    seam.position.set(sx, 1.22, -1.615);
    cabinGroup.add(seam);
  });

  // Cabin Left & Right Side Walls
  const cabinLeft = new THREE.Mesh(new RoundedBoxGeometry(0.12, 2.52, 1.80, 2, 0.015), cabinInnerWallMat);
  cabinLeft.position.set(-0.98, 1.24, -0.82);
  cabinLeft.receiveShadow = true;
  cabinGroup.add(cabinLeft);

  const cabinRight = new THREE.Mesh(new RoundedBoxGeometry(0.12, 2.52, 1.80, 2, 0.015), cabinInnerWallMat);
  cabinRight.position.set(0.98, 1.24, -0.82);
  cabinRight.receiveShadow = true;
  cabinGroup.add(cabinRight);

  // Cabin Outer Structural Corner Pillars (crisp industrial framing in Cutaway view!)
  const pillarGeo = new THREE.BoxGeometry(0.12, 2.66, 0.12);
  [
    [-1.02, 1.25, 0.04],
    [1.02, 1.25, 0.04],
    [-1.02, 1.25, -1.70],
    [1.02, 1.25, -1.70],
  ].forEach(([px, py, pz]) => {
    const pillar = new THREE.Mesh(pillarGeo, cabinOuterMat);
    pillar.position.set(px, py, pz);
    cabinGroup.add(pillar);
  });

  // Wooden Safety Handrail along Back Wall
  const handrail = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.66, 12), handrailMat);
  handrail.rotation.z = Math.PI / 2;
  handrail.position.set(0, 0.92, -1.52);
  cabinGroup.add(handrail);

  [-0.65, 0.65].forEach((bx) => {
    const bracket = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.12, 8), cabinOuterMat);
    bracket.rotation.x = Math.PI / 2;
    bracket.position.set(bx, 0.92, -1.57);
    cabinGroup.add(bracket);
  });

  // Interior LED Floor Counter mounted high on Back Wall (clearly above protagonist's head even while floating!)
  const intSignBox = new THREE.Mesh(
    new RoundedBoxGeometry(0.84, 0.28, 0.07, 2, 0.02),
    createToonMaterial(0x1f2530, { outlineThickness: 0.0024 })
  );
  intSignBox.position.set(0, 2.30, -1.59);
  cabinGroup.add(intSignBox);

  const intSignFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.76, 0.22),
    createFlatMaterial(0xffffff, { map: interiorDisplay.texture })
  );
  intSignFace.position.set(0, 2.30, -1.55);
  cabinGroup.add(intSignFace);

  // Cabin Roof Hitch Plate & 5 Thick Braided Steel Hoist Cables going up!
  const hitchBeam = new THREE.Mesh(new RoundedBoxGeometry(1.16, 0.20, 0.42, 3, 0.03), hitchMat);
  hitchBeam.position.set(0, 2.74, -0.82);
  cabinGroup.add(hitchBeam);

  // 5 Parallel Steel Hoist Cables anchored cleanly to the roof hitch
  const cablePositionsX = [-0.36, -0.18, 0, 0.18, 0.36];
  cablePositionsX.forEach((cx) => {
    // Clamp collar
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.055, 0.14, 12), cabinOuterMat);
    collar.position.set(cx, 2.88, -0.82);
    cabinGroup.add(collar);

    // Tall steel cable stretching up out of frame into shaft top
    const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 16.0, 10), cableSteelMat);
    cable.position.set(cx, 2.88 + 8.0, -0.82);
    cabinGroup.add(cable);
  });

  // Guide Shoes gripping the Left & Right vertical guide rails
  [-1.08, 1.08].forEach((gx) => {
    [0.25, 2.35].forEach((gy) => {
      const shoe = new THREE.Mesh(new RoundedBoxGeometry(0.18, 0.24, 0.22, 2, 0.02), hitchMat);
      shoe.position.set(gx, gy, -0.82);
      cabinGroup.add(shoe);
    });
  });

  // =========================================================================
  // 4. PROTAGONIST CHARACTER RIG (@MimpibasahWNI Style)
  // =========================================================================
  const protagonist = createCharacterRig({
    shirtColor: 0x24969e,
    pantsColor: 0x2c3a4c,
    skinColor: 0xf7caa4,
    hairColor: 0x4c3120,
    archetype: 'protagonist',
  });
  group.add(protagonist.root);

  // =========================================================================
  // 5. FX: WEIGHTLESS AIR LINES, GOLDEN "TING!" CHIME BURST, FLOATING DUST,
  //    AND 2D INDONESIAN CALLOUT LABEL ("KABEL BAJA")
  // =========================================================================
  // Weightless upward air-stream streaks inside cabin (Shot 1B float)
  const airLinesGroup = new THREE.Group();
  cabinGroup.add(airLinesGroup);
  const airLineMat = createFlatMaterial(0xffffff, { transparent: true, opacity: 0, depthWrite: false });
  const airStreaks = [];
  const streakSpecs = [
    { x: -0.68, z: -1.15, phase: 0.0, len: 0.42 },
    { x: -0.52, z: -0.55, phase: 0.35, len: 0.34 },
    { x: 0.66, z: -1.10, phase: 0.18, len: 0.46 },
    { x: 0.54, z: -0.50, phase: 0.62, len: 0.36 },
    { x: -0.30, z: -1.30, phase: 0.78, len: 0.30 },
    { x: 0.32, z: -1.28, phase: 0.48, len: 0.32 },
  ];
  streakSpecs.forEach((s) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.010, s.len, 6), airLineMat);
    m.position.set(s.x, 1.0, s.z);
    airLinesGroup.add(m);
    airStreaks.push({ mesh: m, ...s });
  });

  // Golden "TING!" chime burst rays around interior floor indicator (t = 10.55s)
  const tingBurstGroup = new THREE.Group();
  tingBurstGroup.position.set(0, 2.30, -1.50);
  cabinGroup.add(tingBurstGroup);
  const tingRayMat = createFlatMaterial(0xffe047, { transparent: true, opacity: 0, depthWrite: false });
  const tingRays = [];
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    const ray = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.036, 0.01), tingRayMat);
    ray.rotation.z = angle;
    tingBurstGroup.add(ray);
    tingRays.push({ mesh: ray, angle });
  }

  // Subtle floating dust motes in the shaft & lobby (atmospheric miniature diorama magic)
  const moteCount = 26;
  const moteGeo = new THREE.SphereGeometry(0.022, 8, 6);
  const moteMat = createFlatMaterial(0xfff4cc, { transparent: true, opacity: 0.55, depthWrite: false });
  const motes = [];
  for (let i = 0; i < moteCount; i++) {
    const mote = new THREE.Mesh(moteGeo, moteMat);
    // Deterministic pseudo-random distribution
    const seed = (i + 1) * 1.6180339;
    const mx = ((Math.sin(seed * 13.7) * 0.5 + 0.5) - 0.5) * 4.4;
    const my = 0.4 + (Math.sin(seed * 7.3) * 0.5 + 0.5) * 5.2;
    const mz = -1.6 + (Math.cos(seed * 5.1) * 0.5 + 0.5) * 2.8;
    mote.position.set(mx, my, mz);
    group.add(mote);
    motes.push({ mesh: mote, basePos: new THREE.Vector3(mx, my, mz), phase: seed * 3.1 });
  }

  // Crisp 2D Indonesian Callout Sign: "KABEL BAJA" (positioned cleanly left of all 5 steel cables!)
  const kabelSignGroup = new THREE.Group();
  kabelSignGroup.position.set(-1.14, 4.02, -0.35);
  shaftGroup.add(kabelSignGroup);

  const kabelTex = createLabelSignTexture('KABEL BAJA', {
    bgColor: '#FFE055',
    textColor: '#12151C',
    borderColor: '#12151C',
    subtext: 'MENAHAN KABIN LIFT',
    width: 640,
    height: 196,
  });
  const kabelSignMat = createFlatMaterial(0xffffff, {
    map: kabelTex,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const kabelSignPlane = new THREE.Mesh(new THREE.PlaneGeometry(1.24, 0.38), kabelSignMat);
  kabelSignGroup.add(kabelSignPlane);

  // Crisp pointer connector bar from "KABEL BAJA" badge to leftmost steel cable
  const pointerMat = createFlatMaterial(0xffe055, { transparent: true, opacity: 0 });
  const pointerBar = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.04, 0.02), pointerMat);
  pointerBar.position.set(0.73, -0.02, -0.02);
  pointerBar.rotation.z = -0.10;
  kabelSignGroup.add(pointerBar);

  const pointerDot = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 10), pointerMat);
  pointerDot.position.set(0.86, -0.04, -0.02);
  kabelSignGroup.add(pointerDot);

  // =========================================================================
  // HELPER: Smooth easing & cutaway controller
  // =========================================================================
  const smoothstep = (edge0, edge1, x) => {
    const t = THREE.MathUtils.clamp((x - edge0) / (edge1 - edge0), 0, 1);
    return t * t * (3 - 2 * t);
  };

  function setLobbyCutaway(cutawayAmount, hideFrontCompletely = false) {
    // cutawayAmount = 0 -> solid warm lobby; 1 -> translucent architectural x-ray
    if (hideFrontCompletely) {
      lobbyGroup.visible = false;
      xrayLinesMat.opacity = 0;
      return;
    }
    lobbyGroup.visible = true;
    const wallOpacity = THREE.MathUtils.lerp(1.0, 0.12, cutawayAmount);
    for (let i = 0; i < cutawayMaterials.length; i++) {
      const item = cutawayMaterials[i];
      item.mat.opacity = item.baseOpacity * wallOpacity;
      item.mat.depthWrite = wallOpacity > 0.72;
      if (item.mat.userData?.outlineParameters) {
        // Hide black outlines on translucent lobby walls so they don't clutter X-ray cutaway
        item.mat.userData.outlineParameters.visible = cutawayAmount < 0.28;
      }
    }
    xrayLinesMat.opacity = smoothstep(0.15, 0.85, cutawayAmount) * 0.75;
  }

  // =========================================================================
  // DETERMINISTIC UPDATE AT TIME t (0.00s - 15.80s)
  // =========================================================================
  function update(t, camera, lights) {
    // Subtle floating dust motes motion
    for (let i = 0; i < motes.length; i++) {
      const m = motes[i];
      m.mesh.position.x = m.basePos.x + Math.sin(t * 0.8 + m.phase) * 0.08;
      m.mesh.position.y = m.basePos.y + Math.cos(t * 0.65 + m.phase) * 0.12;
    }

    // Reset per-frame transient FX
    airLineMat.opacity = 0;
    tingRayMat.opacity = 0;
    clickBurstMat.opacity = 0;
    kabelSignMat.opacity = 0;
    pointerMat.opacity = 0;
    kabelSignGroup.scale.setScalar(1);

    // -----------------------------------------------------------------------
    // 1. DOOR OPEN/CLOSE TIMELINE
    // -----------------------------------------------------------------------
    // Opens 3.15s -> 4.05s, stays open 4.05s -> 6.80s, closes 6.80s -> 7.52s
    let doorOpen = 0;
    if (t >= 3.15 && t < 4.05) {
      doorOpen = smoothstep(3.15, 4.05, t);
    } else if (t >= 4.05 && t < 6.80) {
      doorOpen = 1.0;
    } else if (t >= 6.80 && t < 7.55) {
      doorOpen = 1.0 - smoothstep(6.80, 7.52, t);
    }
    leftDoor.position.x = -0.40 - doorOpen * 0.77;
    rightDoor.position.x = 0.40 + doorOpen * 0.77;

    // -----------------------------------------------------------------------
    // 2. CALL BUTTON GLOW & PRESS BURST (Press peaks at t = 2.45s)
    // -----------------------------------------------------------------------
    const btnPressed = t >= 2.40 && t < 4.20;
    if (btnPressed) {
      callButtonMat.color.setHex(0xffe047);
      callButtonMat.emissive.setHex(0xffb800);
      callButtonMat.emissiveIntensity = 0.9;
      // Slight physical push inward when hand touches (2.35s - 2.65s)
      const pushDepth = Math.sin(THREE.MathUtils.clamp((t - 2.30) / 0.35, 0, 1) * Math.PI) * 0.015;
      callButton.position.z = 0.286 - pushDepth;
    } else {
      callButtonMat.color.setHex(0xd5dde8);
      callButtonMat.emissive.setHex(0x000000);
      callButtonMat.emissiveIntensity = 0;
      callButton.position.z = 0.286;
    }

    if (t >= 2.40 && t < 2.95) {
      const p = (t - 2.40) / 0.55;
      clickBurstRing.scale.setScalar(1.0 + p * 2.6);
      clickBurstMat.opacity = (1.0 - p) * 0.95;
    }

    // -----------------------------------------------------------------------
    // 3. LED FLOOR DISPLAYS (Exterior & Interior)
    // -----------------------------------------------------------------------
    if (t < 7.55) {
      exteriorDisplay.update('LT. 30', btnPressed ? '▼' : '', '#FFD43B');
      interiorDisplay.update('LT. 30', '', '#FFD43B');
    } else if (t < 10.52) {
      // Rapid floor countdown during weightless descent!
      const p = smoothstep(7.60, 10.48, t);
      const floorNum = Math.max(1, Math.round(THREE.MathUtils.lerp(30, 1, p)));
      const label = `LT. ${String(floorNum).padStart(2, '0')}`;
      interiorDisplay.update(label, '▼', '#5CE1FF');
      exteriorDisplay.update(label, '▼', '#5CE1FF');
    } else {
      // Arrived! Bright cheerful mint green "LT. 01"
      interiorDisplay.update('LT. 01', '★', '#59F09E');
      exteriorDisplay.update('LT. 01', '', '#59F09E');
    }

    // -----------------------------------------------------------------------
    // 4. PROTAGONIST BLOCKING, POSE & FACIAL EXPRESSION
    // -----------------------------------------------------------------------
    if (t < 3.95) {
      // SHOT 1A: Standing in Lobby Lantai 30, pressing call button with LEFT arm (exact hand-to-button contact!)
      protagonist.root.position.set(0.40, 0, 0.54);
      protagonist.root.rotation.set(0, 0.26, 0);
      protagonist.setExpression('neutral');

      // Arm reach curve: raises 1.65s -> 2.40s, holds press 2.40s -> 2.75s, lowers 2.75s -> 3.30s
      let reach = 0;
      if (t >= 1.65 && t < 2.40) {
        reach = smoothstep(1.65, 2.40, t);
      } else if (t >= 2.40 && t < 2.75) {
        reach = 1.0;
      } else if (t >= 2.75 && t < 3.30) {
        reach = 1.0 - smoothstep(2.75, 3.30, t);
      }

      // Exact reach geometry: left shoulder at world (0.608, 1.07, 0.484) -> button at (1.04, 1.12, 0.295)
      // Local vector (+0.45, +0.05, -0.08): raise leftArmZ to +1.64, yaw leftArmY to +0.20, slight elbow bend
      const lookUp = smoothstep(0.4, 1.2, t) * (1.0 - smoothstep(1.5, 2.1, t));
      const lookBtn = reach * 0.85;

      protagonist.updatePose(t, {
        idleAmp: 1.0,
        headRotX: -0.16 * lookUp + 0.04 * lookBtn,
        headRotY: -0.12 * lookUp + 0.34 * lookBtn,
        leftArmZ: 0.14 + reach * 1.48,
        leftArmY: reach * 0.20,
        leftArmX: reach * 0.05,
        leftElbowX: -0.10 - reach * 0.14,
        rightArmZ: -0.14 - reach * 0.06,
      });
    } else if (t < 6.80) {
      // SHOT 1B PART 1: Walks smoothly into cabin, turns cleanly to face camera (+Z)
      protagonist.setExpression('neutral');
      if (t < 5.55) {
        const p = smoothstep(3.95, 5.55, t);
        const px = THREE.MathUtils.lerp(0.40, 0.0, p);
        const pz = THREE.MathUtils.lerp(0.54, -0.78, p);
        protagonist.root.position.set(px, 0, pz);
        // Turn inward toward cabin back (-Z) while walking in
        const walkYaw = THREE.MathUtils.lerp(0.26, Math.PI * 0.88, smoothstep(3.95, 4.45, t));
        protagonist.root.rotation.set(0, walkYaw, 0);

        const walkActive = Math.sin(p * Math.PI);
        protagonist.updatePose(t, {
          idleAmp: 0.6,
          walkPhase: (t - 3.95) * 11.5,
          walkAmp: 0.52 * walkActive,
          bodyTiltX: 0.06 * walkActive,
        });
      } else {
        // Turn cleanly to face +Z (toward camera & doors)
        const turnP = smoothstep(5.55, 6.25, t);
        protagonist.root.position.set(0.0, 0, -0.78);
        protagonist.root.rotation.set(0, THREE.MathUtils.lerp(Math.PI * 0.88, 0.0, turnP), 0);

        protagonist.updatePose(t, {
          idleAmp: 1.0,
          headRotY: Math.sin((t - 6.25) * 2.0) * 0.05,
        });
      }
    } else if (t < 12.40) {
      // SHOT 1B PART 2: Doors shut -> Weightless float -> "TING!" Happy arrival!
      protagonist.root.position.set(0.0, 0, -0.78);
      protagonist.root.rotation.set(0, 0, 0);

      if (t < 7.60) {
        protagonist.setExpression('neutral');
        protagonist.updatePose(t, { idleAmp: 1.0 });
      } else if (t < 10.52) {
        // Weightless floating sensation!
        protagonist.setExpression('neutral');
        const floatEnv =
          smoothstep(7.70, 8.35, t) * (1.0 - smoothstep(10.15, 10.50, t));
        const floatH = floatEnv * (0.12 + Math.sin((t - 7.7) * 4.5) * 0.025);

        protagonist.updatePose(t, {
          idleAmp: 0.8,
          floatY: floatH,
          bodyTiltZ: Math.sin((t - 7.7) * 2.6) * 0.05 * floatEnv,
          headRotX: -0.06 * floatEnv,
          leftArmZ: 0.14 + floatEnv * 0.58,
          rightArmZ: -0.14 - floatEnv * 0.58,
          leftElbowX: -0.18 - floatEnv * 0.25,
          rightElbowX: -0.18 - floatEnv * 0.25,
        });

        // Animate crisp upward air-stream streaks inside cabin!
        airLineMat.opacity = floatEnv * 0.72;
        for (let i = 0; i < airStreaks.length; i++) {
          const s = airStreaks[i];
          const cyc = ((t * 2.1 + s.phase) % 1.0);
          s.mesh.position.y = 0.25 + cyc * 2.05;
        }
      } else {
        // "TING!" (t = 10.52s) — Cute landing bounce + instant snap to HAPPY (^_^)!
        protagonist.setExpression('happy');
        const landDt = t - 10.52;
        let squash = 1.0;
        let bounceY = 0;
        if (landDt < 0.14) {
          squash = 1.0 - Math.sin((landDt / 0.14) * Math.PI) * 0.14;
        } else if (landDt < 0.34) {
          const bp = (landDt - 0.14) / 0.20;
          bounceY = Math.sin(bp * Math.PI) * 0.06;
          squash = 1.0 + Math.sin(bp * Math.PI) * 0.06;
        }

        const cheer = smoothstep(10.52, 10.75, t);
        protagonist.updatePose(t, {
          idleAmp: 1.25,
          floatY: bounceY,
          squashY: squash,
          headRotZ: Math.sin((t - 10.52) * 5.0) * 0.05,
          leftArmZ: 0.14 + cheer * 0.48,
          rightArmZ: -0.14 - cheer * 0.48,
          leftElbowX: -0.35 * cheer,
          rightElbowX: -0.35 * cheer,
        });

        // Golden "TING!" chime burst radiating from indicator!
        if (landDt >= 0 && landDt < 0.65) {
          const bp = landDt / 0.65;
          tingRayMat.opacity = (1.0 - bp) * 0.95;
          for (let i = 0; i < tingRays.length; i++) {
            const r = tingRays[i];
            const dist = 0.32 + bp * 0.48;
            r.mesh.position.set(Math.cos(r.angle) * dist, Math.sin(r.angle) * dist * 0.65, 0);
            r.mesh.scale.set(1.0 + bp * 0.4, 1.0 - bp * 0.5, 1);
          }
        }
      }
    } else {
      // SHOT 1C (12.40s - 15.80s): Curious expression + thinking hand pose as X-Ray Shaft reveals!
      protagonist.root.position.set(0.0, 0, -0.78);
      protagonist.root.rotation.set(0, 0.08, 0);
      protagonist.setExpression('curious');

      const curP = smoothstep(12.42, 12.80, t);
      protagonist.updatePose(t, {
        idleAmp: 0.95,
        headRotX: -0.22 * curP, // Looks upward toward cables & shaft ceiling!
        headRotY: 0.10 * curP,
        headRotZ: -0.09 * curP,
        // Right hand raised near chin in classic curious pose (zero clipping with torso!)
        rightArmX: -0.95 * curP,
        rightArmZ: -0.18 + 0.10 * curP,
        rightElbowX: -1.15 * curP,
        leftArmZ: 0.18,
      });

      // Pop in "KABEL BAJA" 2D Indonesian callout badge cleanly once dolly-out clears cabin roof!
      if (t >= 13.45) {
        const sp = smoothstep(13.45, 13.85, t);
        const popScale = sp < 0.7 ? THREE.MathUtils.lerp(0.5, 1.08, sp / 0.7) : THREE.MathUtils.lerp(1.08, 1.0, (sp - 0.7) / 0.3);
        kabelSignMat.opacity = sp;
        pointerMat.opacity = sp;
        kabelSignGroup.scale.setScalar(popScale);
      }
    }

    // -----------------------------------------------------------------------
    // 5. SHOT DIRECTOR CAMERA CHOREOGRAPHY (Sealed moves, 9:16 framing)
    //    & X-RAY CUTAWAY / WHIP-PAN STATE
    // -----------------------------------------------------------------------
    let whipBlurPx = 0;

    if (t < 3.95) {
      // SHOT 1A: Frame 0 Thumbnail -> Slow Sealed Push-In on Lobby Lantai 30
      // Cleanly frames full LT. 30 header, doors, protagonist, AND glowing call button on right!
      setLobbyCutaway(0, false);
      const p = smoothstep(0.0, 3.95, t);
      camera.fov = 44;
      camera.position.set(
        THREE.MathUtils.lerp(0.06, 0.22, p),
        THREE.MathUtils.lerp(1.56, 1.48, p),
        THREE.MathUtils.lerp(6.15, 5.25, p)
      );
      camera.lookAt(
        THREE.MathUtils.lerp(0.10, 0.24, p),
        THREE.MathUtils.lerp(1.48, 1.44, p),
        0.15
      );
      lights.setMood('lobby');
    } else if (t < 7.58) {
      // SHOT 1B PART 1: Follow protagonist smoothly entering cabin & doors closing
      setLobbyCutaway(0, false);
      const p = smoothstep(3.95, 7.50, t);
      camera.fov = THREE.MathUtils.lerp(44, 40, p);
      camera.position.set(
        THREE.MathUtils.lerp(0.22, 0.0, p),
        THREE.MathUtils.lerp(1.48, 1.48, p),
        THREE.MathUtils.lerp(5.25, 3.25, p)
      );
      camera.lookAt(0.0, 1.44, THREE.MathUtils.lerp(0.15, -0.70, p));
      lights.setMood('lobby');
    } else if (t < 12.40) {
      // SHOT 1B PART 2: Clean Interior Cabin Medium Shot (full body + LT. 01 LED clear above head!)
      setLobbyCutaway(0, true);
      const p = smoothstep(7.58, 12.40, t);
      camera.fov = 40;
      camera.position.set(
        0.0,
        THREE.MathUtils.lerp(1.48, 1.44, p),
        THREE.MathUtils.lerp(2.90, 2.55, p)
      );
      camera.lookAt(0.0, 1.46, -0.95);
      lights.setMood('cabin');
    } else {
      // SHOT 1C (12.40s - 15.80s): Sealed Dolly-Out + Architectural X-Ray Cutaway!
      const dollyP = smoothstep(12.42, 14.90, t);
      const cutawayP = smoothstep(12.50, 14.10, t);
      setLobbyCutaway(cutawayP, false);

      // Subtle whip-pan horizontal swipe teaser at 15.32s - 15.72s!
      let whipOffsetX = 0;
      if (t >= 15.32 && t <= 15.74) {
        const wp = (t - 15.32) / 0.42;
        const bell = Math.sin(wp * Math.PI);
        whipOffsetX = smoothstep(15.32, 15.74, t) * 4.8;
        whipBlurPx = bell * 26;
      } else if (t > 15.74) {
        whipOffsetX = 4.8;
      }

      camera.fov = THREE.MathUtils.lerp(40, 44, dollyP);
      camera.position.set(
        THREE.MathUtils.lerp(0.0, 0.22, dollyP) + whipOffsetX,
        THREE.MathUtils.lerp(1.44, 2.34, dollyP),
        THREE.MathUtils.lerp(2.55, 8.75, dollyP)
      );
      camera.lookAt(
        THREE.MathUtils.lerp(0.0, 0.14, dollyP) + whipOffsetX,
        THREE.MathUtils.lerp(1.46, 2.12, dollyP),
        -0.90
      );
      lights.setMood('xray', cutawayP);
    }

    camera.updateProjectionMatrix();
    return { whipBlurPx };
  }

  return {
    group,
    protagonist,
    update,
  };
}
