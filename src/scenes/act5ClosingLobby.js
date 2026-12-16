import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { createToonMaterial, createFlatMaterial, addCrispEdges } from '../toonMaterials.js';
import {
  createFloorDisplayController,
  createLobbyTileTexture,
  createLobbyPosterTexture,
  createLabelSignTexture,
  createCounterweightStencilTexture,
} from '../decals.js';
import { createCharacterRig } from '../characterRig.js';

/**
 * BABAK 5 (79.95s - 92.80s): Penutup — Kembali ke Lobi & Orkestra Mekanis Harmonis
 * - Shot 5A (79.95s - 85.40s): Transparent walls solidify cleanly back into sunlit LT. 01 lobby ->
 *   at 82.68s ("ting!"), golden chime rays burst, doors slide open with warm volumetric sunbeams & floating dust motes,
 *   and Protagonist steps cheerfully out (happy ^_^)!
 * - Shot 5B (85.40s - 92.80s): Elegant slow dolly-out creating a clean right-side architectural cutaway revealing the
 *   harmonious mechanical orchestra (KATROL UTAMA, BEBAN PENYEIMBANG, MOTOR LISTRIK) turning silently behind the plain wall
 *   while Protagonist strolls calmly across the sunlit lobby and waves. Holds cleanly 1.2s at the end!
 */
export function createAct5Scene() {
  const group = new THREE.Group();
  group.name = 'Act5_ClosingOrchestra';
  group.visible = false;

  const smoothstep = (e0, e1, x) => {
    const t = THREE.MathUtils.clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  };

  const floorDisplay = createFloorDisplayController();
  floorDisplay.update('LT. 01', '★', '#59F09E');

  // =========================================================================
  // 1. WARM SUNLIT LOBBY (Left + Center) + SOLIDIFY/RIGHT-CUTAWAY MATERIALS
  // =========================================================================
  const solidWallMats = [];
  const rightCutawayMats = [];

  const regLeft = (mat) => { solidWallMats.push(mat); return mat; };
  const regRight = (mat) => { rightCutawayMats.push(mat); return mat; };

  const wallLeftMat = regLeft(createToonMaterial(0xf3ead8, { outlineThickness: 0.0022, transparent: true }));
  const wallRightMat = regRight(createToonMaterial(0xf3ead8, { outlineThickness: 0.0022, transparent: true }));
  const wainscotLeftMat = regLeft(createToonMaterial(0xc89561, { outlineThickness: 0.0020, transparent: true }));
  const wainscotRightMat = regRight(createToonMaterial(0xc89561, { outlineThickness: 0.0020, transparent: true }));
  const frameMat = regLeft(createToonMaterial(0x4c5869, { outlineThickness: 0.0026, transparent: true }));
  const doorMat = regLeft(createToonMaterial(0x9aa6b5, { outlineThickness: 0.0026, transparent: true }));

  const lobbyFloor = new THREE.Mesh(
    new THREE.BoxGeometry(9.6, 0.20, 4.4),
    createToonMaterial(0xffffff, { map: createLobbyTileTexture(), outline: false })
  );
  lobbyFloor.position.set(0.4, -0.10, 2.1);
  lobbyFloor.receiveShadow = true;
  group.add(lobbyFloor);

  // Left solid lobby wall (x = -4.0..-0.80)
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(3.2, 5.2, 0.24), wallLeftMat);
  leftWall.position.set(-2.40, 2.6, 0.08);
  group.add(leftWall);

  const leftWainscot = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.96, 0.06), wainscotLeftMat);
  leftWainscot.position.set(-2.40, 0.48, 0.22);
  group.add(leftWainscot);

  // Center header above elevator doorway
  const headerWall = new THREE.Mesh(new THREE.BoxGeometry(1.62, 2.75, 0.24), wallLeftMat);
  headerWall.position.set(0, 3.80, 0.08);
  group.add(headerWall);

  // Right lobby wall (solidifies during Shot 5A, then smoothly turns translucent cutaway in Shot 5B to reveal the orchestra!)
  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(3.8, 5.2, 0.24), wallRightMat);
  rightWall.position.set(2.70, 2.6, 0.08);
  group.add(rightWall);

  const rightWainscot = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.96, 0.06), wainscotRightMat);
  rightWainscot.position.set(2.70, 0.48, 0.22);
  group.add(rightWainscot);

  // Elevator Door Frame & Sliding Doors
  const frameL = new THREE.Mesh(new RoundedBoxGeometry(0.14, 2.48, 0.34, 3, 0.02), frameMat);
  frameL.position.set(-0.86, 1.24, 0.14);
  group.add(frameL);
  const frameR = new THREE.Mesh(new RoundedBoxGeometry(0.14, 2.48, 0.34, 3, 0.02), frameMat);
  frameR.position.set(0.86, 1.24, 0.14);
  group.add(frameR);
  const frameT = new THREE.Mesh(new RoundedBoxGeometry(1.88, 0.16, 0.36, 3, 0.02), frameMat);
  frameT.position.set(0, 2.48, 0.14);
  group.add(frameT);

  const doorGeo = new RoundedBoxGeometry(0.79, 2.39, 0.07, 2, 0.012);
  const leftDoor = new THREE.Mesh(doorGeo, doorMat);
  leftDoor.position.set(-0.40, 1.20, 0.14);
  addCrispEdges(leftDoor, 35, 0x161a22, 0.8);
  group.add(leftDoor);

  const rightDoor = new THREE.Mesh(doorGeo, doorMat);
  rightDoor.position.set(0.40, 1.20, 0.14);
  addCrispEdges(rightDoor, 35, 0x161a22, 0.8);
  group.add(rightDoor);

  // Exterior LT. 01 ★ Header Sign
  const signBox = new THREE.Mesh(
    new RoundedBoxGeometry(1.06, 0.38, 0.12, 3, 0.025),
    regLeft(createToonMaterial(0x232934, { outlineThickness: 0.0028, transparent: true }))
  );
  signBox.position.set(0, 2.82, 0.24);
  group.add(signBox);

  const signFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.96, 0.31),
    regLeft(createFlatMaterial(0xffffff, { map: floorDisplay.texture, transparent: true }))
  );
  signFace.position.set(0, 2.82, 0.305);
  group.add(signFace);

  // Cabin Interior visible when doors open
  const cabBack = new THREE.Mesh(new THREE.BoxGeometry(1.9, 2.5, 0.12), createToonMaterial(0xc4d0de, { outline: false }));
  cabBack.position.set(0, 1.25, -1.45);
  group.add(cabBack);
  const cabFloor = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.14, 1.6), createToonMaterial(0x465264, { outline: false }));
  cabFloor.position.set(0, -0.07, -0.70);
  group.add(cabFloor);

  // Potted Plant & Poster on Left Lobby Wall (visual continuity with Act 1!)
  const plantGroup = new THREE.Group();
  plantGroup.position.set(-1.35, 0, 0.62);
  group.add(plantGroup);
  const potMat = createToonMaterial(0xc96c45, { outlineThickness: 0.003 });
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.16, 0.36, 16), potMat);
  pot.position.y = 0.18;
  plantGroup.add(pot);
  const leafMat = createToonMaterial(0x3ea65b, { outlineThickness: 0.0028 });
  [
    [0, 0.62, 0, 0.24, 0.34, 0.24],
    [-0.15, 0.56, 0.08, 0.19, 0.26, 0.19],
    [0.16, 0.54, 0.06, 0.18, 0.25, 0.18],
  ].forEach(([x, y, z, sx, sy, sz]) => {
    const lf = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 10), leafMat);
    lf.position.set(x, y, z);
    lf.scale.set(sx, sy, sz);
    plantGroup.add(lf);
  });

  const poster = new THREE.Mesh(
    new THREE.PlaneGeometry(0.58, 0.78),
    createFlatMaterial(0xffffff, { map: createLobbyPosterTexture() })
  );
  poster.position.set(-1.42, 1.78, 0.25);
  group.add(poster);

  // =========================================================================
  // 2. RIGHT-SIDE HARMONIOUS MECHANICAL ORCHESTRA (Behind Right Cutaway Wall!)
  // =========================================================================
  const mechChamber = new THREE.Group();
  mechChamber.position.set(1.82, 0, -1.10);
  group.add(mechChamber);

  const chamberBack = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 6.4, 0.2),
    createToonMaterial(0x1f2a3a, { outline: false })
  );
  chamberBack.position.set(0, 2.8, -0.75);
  mechChamber.add(chamberBack);

  // Architectural blueprint cyan border around the right cutaway window!
  const cutFrameMat = new THREE.LineBasicMaterial({ color: 0x5be3ff, transparent: true, opacity: 0 });
  const cutFrame = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(2.45, 4.9, 1.35)),
    cutFrameMat
  );
  cutFrame.position.set(0, 2.55, 0.15);
  mechChamber.add(cutFrame);

  // Spinning golden-steel pulley at upper right (y = 4.15)
  const orchPulley = new THREE.Group();
  orchPulley.position.set(0.0, 4.15, -0.10);
  mechChamber.add(orchPulley);

  const pMat = createToonMaterial(0x586980, { outlineThickness: 0.0028 });
  const gMat = createToonMaterial(0xebaa34, { outlineThickness: 0.0026 });
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.36, 28), pMat);
  drum.rotation.x = Math.PI / 2;
  orchPulley.add(drum);
  for (let i = 0; i < 6; i++) {
    const sp = new THREE.Mesh(new RoundedBoxGeometry(0.10, 1.20, 0.09, 2, 0.015), gMat);
    sp.rotation.z = (i / 6) * Math.PI * 2;
    sp.position.z = 0.20;
    orchPulley.add(sp);
  }

  // Compact glowing eco motor beside pulley
  const orchMotor = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.28, 0.56, 18),
    createToonMaterial(0x28966e, { outlineThickness: 0.0026 })
  );
  orchMotor.rotation.z = Math.PI / 2;
  orchMotor.position.set(-0.78, 4.15, -0.05);
  mechChamber.add(orchMotor);

  // Smooth gliding Counterweight block below right side of pulley
  const orchCW = new THREE.Group();
  orchCW.position.set(0.42, 1.65, -0.10);
  mechChamber.add(orchCW);
  const cwBox = new THREE.Mesh(new RoundedBoxGeometry(0.74, 1.55, 0.36, 2, 0.03), createToonMaterial(0x374151, { outlineThickness: 0.0028 }));
  orchCW.add(cwBox);
  const cwFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.68, 1.44),
    createFlatMaterial(0xffffff, { map: createCounterweightStencilTexture() })
  );
  cwFace.position.z = 0.19;
  orchCW.add(cwFace);

  // Smooth vertical guide rails + steel cables inside chamber
  const cableMat = createToonMaterial(0xd0d9e6, { outlineThickness: 0.0022 });
  [-0.58, 0.42].forEach((cx) => {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 4.4, 8), cableMat);
    c.position.set(cx, 2.0, -0.10);
    mechChamber.add(c);
  });

  // Compact safety brake gear spinning gently at lower-left of chamber
  const orchGear = new THREE.Group();
  orchGear.position.set(-0.58, 1.60, 0.05);
  mechChamber.add(orchGear);
  const gDisk = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.09, 18), gMat);
  gDisk.rotation.x = Math.PI / 2;
  orchGear.add(gDisk);
  for (let i = 0; i < 4; i++) {
    const s = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.07, 0.12), createToonMaterial(0xf56a2c, { outline: false }));
    s.rotation.z = (i / 4) * Math.PI;
    orchGear.add(s);
  }

  // Crisp 2D "ORKESTRA MEKANIS" badge above cutaway chamber (100% inside 9:16 frame!)
  const orchSignMat = createFlatMaterial(0xffffff, {
    map: createLabelSignTexture('ORKESTRA MEKANIS', { bgColor: '#FFE055', subtext: 'BEKERJA DIAM-DIAM', width: 660, height: 192 }),
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const orchSign = new THREE.Mesh(new THREE.PlaneGeometry(1.58, 0.46), orchSignMat);
  orchSign.position.set(1.48, 4.78, 0.65);
  orchSign.renderOrder = 12;
  group.add(orchSign);

  // =========================================================================
  // 3. SOFT FEATHERED GOLDEN SUNBEAMS, TING! CHIME RAYS, FLOATING DUST MOTES
  // =========================================================================
  const sbCanvas = document.createElement('canvas');
  sbCanvas.width = 128;
  sbCanvas.height = 256;
  const sbCtx = sbCanvas.getContext('2d');
  const hGrad = sbCtx.createLinearGradient(0, 0, 128, 0);
  hGrad.addColorStop(0.0, 'rgba(255, 240, 185, 0)');
  hGrad.addColorStop(0.5, 'rgba(255, 240, 185, 1)');
  hGrad.addColorStop(1.0, 'rgba(255, 240, 185, 0)');
  sbCtx.fillStyle = hGrad;
  sbCtx.fillRect(0, 0, 128, 256);
  // Feather top & bottom vertically
  sbCtx.globalCompositeOperation = 'destination-in';
  const vGrad = sbCtx.createLinearGradient(0, 0, 0, 256);
  vGrad.addColorStop(0.0, 'rgba(255,255,255,0)');
  vGrad.addColorStop(0.18, 'rgba(255,255,255,0.95)');
  vGrad.addColorStop(0.75, 'rgba(255,255,255,0.55)');
  vGrad.addColorStop(1.0, 'rgba(255,255,255,0)');
  sbCtx.fillStyle = vGrad;
  sbCtx.fillRect(0, 0, 128, 256);
  const sunbeamTex = new THREE.CanvasTexture(sbCanvas);
  sunbeamTex.colorSpace = THREE.SRGBColorSpace;

  const sunbeamMat = createFlatMaterial(0xffffff, {
    map: sunbeamTex,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const sunbeams = [];
  [-0.55, 0.05, 0.58].forEach((sx, idx) => {
    const beam = new THREE.Mesh(new THREE.PlaneGeometry(1.10 + idx * 0.18, 4.8), sunbeamMat);
    beam.position.set(sx, 2.0, 0.85 + idx * 0.12);
    beam.rotation.z = -0.32;
    group.add(beam);
    sunbeams.push(beam);
  });

  // Golden TING! chime burst around LT. 01 ★ sign at t = 82.68s
  const tingGroup = new THREE.Group();
  tingGroup.position.set(0, 2.82, 0.36);
  group.add(tingGroup);
  const tingMat = createFlatMaterial(0xffe047, { transparent: true, opacity: 0, depthWrite: false });
  const tingRays = [];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const r = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.04, 0.01), tingMat);
    r.rotation.z = a;
    tingGroup.add(r);
    tingRays.push({ mesh: r, angle: a });
  }

  // Floating golden sunlit dust motes
  const moteMat = createFlatMaterial(0xfff0b0, { transparent: true, opacity: 0.65, depthWrite: false });
  const motes = [];
  for (let i = 0; i < 24; i++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 6), moteMat);
    const seed = (i + 1) * 1.618;
    const bx = -1.6 + ((Math.sin(seed * 11.3) * 0.5 + 0.5) * 4.6);
    const by = 0.4 + ((Math.cos(seed * 7.9) * 0.5 + 0.5) * 4.2);
    const bz = -0.3 + ((Math.sin(seed * 4.7) * 0.5 + 0.5) * 2.2);
    m.position.set(bx, by, bz);
    group.add(m);
    motes.push({ mesh: m, bx, by, bz, phase: seed * 2.5 });
  }

  // =========================================================================
  // 4. PROTAGONIST STEPPING JOYFULLY OUT OF ELEVATOR & WAVING GOODBYE!
  // =========================================================================
  const protagonist = createCharacterRig({ archetype: 'protagonist' });
  protagonist.setExpression('happy');
  group.add(protagonist.root);

  // =========================================================================
  // DETERMINISTIC UPDATE AT TIME t (79.95s - 92.80s)
  // =========================================================================
  function update(t, camera, lights) {
    let whipBlurPx = 0;

    // Harmonious mechanical orchestra motion
    const mt = t - 79.95;
    orchPulley.rotation.z = -mt * 1.35;
    orchGear.rotation.z = mt * 2.2;
    orchCW.position.y = 1.95 + Math.sin(mt * 1.15) * 0.85;

    // Floating sunlit dust motes
    motes.forEach((m) => {
      m.mesh.position.x = m.bx + Math.sin(t * 0.85 + m.phase) * 0.12;
      m.mesh.position.y = m.by + Math.cos(t * 0.65 + m.phase) * 0.14;
    });

    // Wall opacity choreography:
    // 79.95s -> 81.45s: Both walls solidify from translucent (0.25 -> 1.0)
    // 85.40s -> 87.20s: Right wall fades cleanly into sleek cutaway (1.0 -> 0.12) revealing the orchestra!
    const solidifyP = smoothstep(79.95, 81.45, t);
    const leftOp = THREE.MathUtils.lerp(0.22, 1.0, solidifyP);
    solidWallMats.forEach((m) => {
      m.opacity = leftOp;
      m.depthWrite = leftOp > 0.7;
      if (m.userData?.outlineParameters) m.userData.outlineParameters.visible = leftOp > 0.7;
    });

    const rightCutP = smoothstep(85.40, 87.20, t);
    const rightOp = THREE.MathUtils.lerp(leftOp, 0.10, rightCutP);
    rightCutawayMats.forEach((m) => {
      m.opacity = rightOp;
      m.depthWrite = rightOp > 0.7;
      if (m.userData?.outlineParameters) m.userData.outlineParameters.visible = rightOp > 0.7;
    });
    cutFrameMat.opacity = rightCutP * 0.75;
    orchSignMat.opacity = smoothstep(86.40, 87.20, t);

    // Doors open smoothly right after TING! at t = 82.68s
    const doorOpen = smoothstep(82.68, 83.65, t);
    leftDoor.position.x = -0.40 - doorOpen * 0.76;
    rightDoor.position.x = 0.40 + doorOpen * 0.76;

    // Golden TING! chime burst at 82.68s
    tingMat.opacity = 0;
    if (t >= 82.68 && t < 83.40) {
      const tp = (t - 82.68) / 0.72;
      tingMat.opacity = (1.0 - tp) * 0.95;
      tingRays.forEach((r) => {
        const d = 0.45 + tp * 0.55;
        r.mesh.position.set(Math.cos(r.angle) * d, Math.sin(r.angle) * d * 0.65, 0);
      });
    }

    // Warm volumetric sunbeams bloom in smoothly when doors open!
    sunbeamMat.opacity = smoothstep(82.80, 84.40, t) * 0.32;

    // Protagonist blocking:
    // 79.95s - 83.40s: Waiting cheerfully inside cabin (0, 0, -0.72)
    // 83.40s - 85.40s: Steps smoothly forward out into sunlit lobby (0, 0, 1.05)
    // 85.40s - 89.20s: Strolls casually to left-foreground (-0.58, 0, 1.40) comfortably inside frame!
    // 89.20s - 92.80s: Turns warmly toward camera & waves goodbye!
    if (t < 83.40) {
      protagonist.root.position.set(0, 0, -0.72);
      protagonist.root.rotation.set(0, 0, 0);
      protagonist.updatePose(t, { idleAmp: 1.0 });
    } else if (t < 85.40) {
      const wp = smoothstep(83.40, 85.40, t);
      protagonist.root.position.set(0, 0, THREE.MathUtils.lerp(-0.72, 1.05, wp));
      protagonist.root.rotation.set(0, 0, 0);
      protagonist.updatePose(t, {
        idleAmp: 0.7,
        walkPhase: (t - 83.40) * 10.5,
        walkAmp: 0.50 * Math.sin(wp * Math.PI),
      });
    } else if (t < 89.20) {
      const wp = smoothstep(85.40, 89.20, t);
      protagonist.root.position.set(
        THREE.MathUtils.lerp(0, -0.58, wp),
        0,
        THREE.MathUtils.lerp(1.05, 1.40, wp)
      );
      protagonist.root.rotation.set(0, THREE.MathUtils.lerp(0, -0.22, Math.sin(wp * Math.PI)), 0);
      protagonist.updatePose(t, {
        idleAmp: 0.8,
        walkPhase: (t - 85.40) * 9.5,
        walkAmp: 0.45 * Math.sin(wp * Math.PI),
      });
    } else {
      protagonist.root.position.set(-0.58, 0, 1.40);
      protagonist.root.rotation.set(0, 0.16, 0);
      const waveP = smoothstep(89.20, 89.70, t);
      protagonist.updatePose(t, {
        idleAmp: 1.15,
        rightArmZ: -0.18 - waveP * 2.05 + Math.sin(t * 7.5) * 0.25 * waveP,
        rightElbowX: -0.35 * waveP,
        leftArmZ: 0.18,
      });
    }

    // -----------------------------------------------------------------------
    // SHOT DIRECTOR CAMERA MOVES (Warm Pull-In -> Final Hero Cutaway Reveal + 1.3s Clean Hold!)
    // -----------------------------------------------------------------------
    if (t < 85.40) {
      // Shot 5A: Warm push-in on sunlit LT. 01 doorway & protagonist stepping out
      const p = smoothstep(79.95, 85.40, t);
      camera.fov = 43;
      camera.position.set(
        THREE.MathUtils.lerp(0.0, -0.05, p),
        THREE.MathUtils.lerp(1.65, 1.56, p),
        THREE.MathUtils.lerp(6.40, 5.55, p)
      );
      camera.lookAt(0.0, 1.50, 0.25);
      lights.setMood('goldenLobby');
    } else {
      // Shot 5B: Smooth dolly-out & slight shift right -> Left sunlit lobby + Right mechanical orchestra cutaway!
      // Seals cleanly by t = 91.50s so 91.50s - 92.80s is a crisp 1.3s closing hold!
      const p = smoothstep(85.40, 91.50, t);
      camera.fov = THREE.MathUtils.lerp(43, 46, p);
      camera.position.set(
        THREE.MathUtils.lerp(-0.05, 0.48, p),
        THREE.MathUtils.lerp(1.56, 2.34, p),
        THREE.MathUtils.lerp(5.55, 9.45, p)
      );
      camera.lookAt(
        THREE.MathUtils.lerp(0.0, 0.42, p),
        THREE.MathUtils.lerp(1.50, 2.15, p),
        -0.25
      );
      lights.setMood('goldenLobby');
    }

    camera.updateProjectionMatrix();
    return { whipBlurPx };
  }

  return { group, update };
}
