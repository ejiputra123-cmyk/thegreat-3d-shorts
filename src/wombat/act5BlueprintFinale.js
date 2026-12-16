import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { createToonMaterial, createFlatMaterial } from '../toonMaterials.js';
import { createCharacterRig } from '../characterRig.js';
import { createWombatRig } from './wombatRig.js';
import {
  createWombatCubeMesh,
  createBlueprintMatTexture,
  createSparkleStarTexture,
  createBadgePlane,
} from './wombatDecals.js';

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
 * BABAK 5 (86.55s - 97.00s) — "Penutup: Mahakarya Rekayasa Biologi"
 *
 * Shot 5A (86.55 - 97.00s): Warm sunlit modern engineering design studio with feathered
 *   golden sunbeams & gently drifting dust motes! On the wide desk lies a crisp cyan
 *   engineering blueprint ("BLUEPRINT KUBUS") under a floating, glowing rotating Hero Cube
 *   framed by cyan blueprint brackets. Behind the desk stand TWO amazed yellow-helmet
 *   Engineers (one inspecting with a 3D magnifying glass, one taking notes on a clipboard),
 *   while our miniature 3D Toon Wombat sits happily (^_^) on the front-left desk corner!
 *   Clean calm closing hold until 97.00s.
 */
export function createWombatAct5Scene() {
  const group = new THREE.Group();
  group.name = 'wombat_act5_blueprint_finale';

  // =========================================================================
  // 1. WARM SUNLIT MODERN DESIGN STUDIO + FEATHERED SUNBEAMS & DUST MOTES
  // =========================================================================
  const backWall = new THREE.Mesh(
    new THREE.PlaneGeometry(10.5, 8.5),
    createToonMaterial(0xede1cc, { outline: false })
  );
  backWall.position.set(0, 2.5, -2.2);
  backWall.receiveShadow = true;
  group.add(backWall);

  // Clean decorative studio pegboard / accent paneling
  const trimBar = new THREE.Mesh(
    new THREE.BoxGeometry(9.0, 0.10, 0.08),
    createToonMaterial(0xc4ab89, { outline: false })
  );
  trimBar.position.set(0, 0.95, -2.12);
  group.add(trimBar);

  // Feathered Golden Sunbeams (matching signature @MimpibasahWNI finale!)
  const sbCanvas = document.createElement('canvas');
  sbCanvas.width = 128;
  sbCanvas.height = 256;
  const sbCtx = sbCanvas.getContext('2d');
  const hGrad = sbCtx.createLinearGradient(0, 0, 128, 0);
  hGrad.addColorStop(0.0, 'rgba(255, 236, 170, 0)');
  hGrad.addColorStop(0.5, 'rgba(255, 236, 170, 0.72)');
  hGrad.addColorStop(1.0, 'rgba(255, 236, 170, 0)');
  sbCtx.fillStyle = hGrad;
  sbCtx.fillRect(0, 0, 128, 256);
  sbCtx.globalCompositeOperation = 'destination-in';
  const vGrad = sbCtx.createLinearGradient(0, 0, 0, 256);
  vGrad.addColorStop(0.0, 'rgba(255,255,255,0)');
  vGrad.addColorStop(0.25, 'rgba(255,255,255,0.9)');
  vGrad.addColorStop(0.85, 'rgba(255,255,255,0.35)');
  vGrad.addColorStop(1.0, 'rgba(255,255,255,0)');
  sbCtx.fillStyle = vGrad;
  sbCtx.fillRect(0, 0, 128, 256);
  const sbTex = new THREE.CanvasTexture(sbCanvas);
  sbTex.colorSpace = THREE.SRGBColorSpace;
  const sunbeamMat = createFlatMaterial(0xffffff, {
    map: sbTex,
    transparent: true,
    opacity: 0.28,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  [-0.75, 0.45].forEach((sx) => {
    const beam = new THREE.Mesh(new THREE.PlaneGeometry(1.35, 5.2), sunbeamMat);
    beam.position.set(sx, 2.35, -1.5);
    beam.rotation.z = -0.30;
    group.add(beam);
  });

  // Floating Golden Dust Motes
  const dustMotes = [];
  const moteMat = createFlatMaterial(0xfff1b8, { transparent: true, opacity: 0.65, depthWrite: false });
  for (let i = 0; i < 18; i++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), moteMat);
    const seed = (i + 1) * 1.618;
    const bx = Math.sin(seed * 9.3) * 1.75;
    const by = 0.85 + (Math.cos(seed * 7.1) * 0.5 + 0.5) * 2.25;
    const bz = -1.2 + (Math.sin(seed * 4.7) * 0.5 + 0.5) * 1.8;
    m.position.set(bx, by, bz);
    group.add(m);
    dustMotes.push({ mesh: m, bx, by, bz, phase: seed * 2.3 });
  }

  // =========================================================================
  // 2. MODERN DESIGN DESK (Top surface strictly at y = 0.72!) + BLUEPRINT MAT
  // =========================================================================
  const DESK_TOP_Y = 0.72;
  const deskMat = createToonMaterial(0xd5b082, { outlineThickness: 0.0032 });
  const deskTop = new THREE.Mesh(new RoundedBoxGeometry(3.25, 0.16, 1.55, 3, 0.03), deskMat);
  deskTop.position.set(0, DESK_TOP_Y - 0.08, 0.22);
  deskTop.castShadow = true;
  deskTop.receiveShadow = true;
  group.add(deskTop);

  // Desk apron / legs below
  const deskLegMat = createToonMaterial(0x3a4858, { outline: false });
  [-1.35, 1.35].forEach((lx) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.66, 1.15), deskLegMat);
    leg.position.set(lx, 0.33, 0.22);
    group.add(leg);
  });

  // Crisp Cyan Engineering Blueprint Mat flat on top of desk (and tilted display copy!)
  const bpTex = createBlueprintMatTexture();
  const bpMatFlat = createBadgePlane(bpTex, 1.68, 1.12);
  bpMatFlat.rotation.x = -Math.PI / 2;
  bpMatFlat.position.set(0.08, DESK_TOP_Y + 0.008, 0.24);
  group.add(bpMatFlat);

  // Elevated sleek Blueprint Banner Board behind engineers ("BLUEPRINT KUBUS") so it's 100% readable on mobile!
  const bpWallBoard = createBadgePlane(bpTex, 1.66, 1.10);
  bpWallBoard.position.set(0.0, 2.66, -1.25);
  group.add(bpWallBoard);

  // =========================================================================
  // 3. FLOATING HOLOGRAM/TOON HERO CUBE OVER BLUEPRINT + CYAN BRACKETS
  // =========================================================================
  const cubeStage = new THREE.Group();
  cubeStage.position.set(0.04, DESK_TOP_Y + 0.56, 0.26);
  group.add(cubeStage);

  const heroCube = createWombatCubeMesh(0.42, 0x82573b, 0.0036);
  cubeStage.add(heroCube);

  // Subtle glowing cyan blueprint wireframe cube cage around the rotating hero cube!
  const cageGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(0.56, 0.56, 0.56));
  const cageMat = new THREE.LineBasicMaterial({ color: 0x70e4ff, transparent: true, opacity: 0.85 });
  const wireCage = new THREE.LineSegments(cageGeo, cageMat);
  cubeStage.add(wireCage);

  // Sparkle stars twinkling around the bio-engineered masterpiece!
  const starTex = createSparkleStarTexture('#FFF08A');
  const finSparkles = [];
  [
    [-0.36, 0.26, 0.16],
    [0.38, 0.22, 0.12],
    [0.24, -0.22, 0.22],
  ].forEach(([sx, sy, sz], i) => {
    const sp = createBadgePlane(starTex, 0.17, 0.17);
    sp.position.set(sx, sy, sz);
    cubeStage.add(sp);
    finSparkles.push({ mesh: sp, phase: i * 1.7 });
  });

  // =========================================================================
  // 4. TWO YELLOW-HELMET CAPSULE ENGINEERS (Magnifying Glass + Clipboard!)
  // =========================================================================
  // Left Engineer (holding 3D Magnifying Glass, "aha" amazed expression!)
  const engLeft = createCharacterRig({
    archetype: 'engineer',
    shirtColor: 0xe67e22,
    pantsColor: 0x2c3b4d,
  });
  engLeft.root.position.set(-0.62, 0.06, -0.45);
  engLeft.root.rotation.y = 0.28;
  engLeft.root.scale.setScalar(0.92);
  group.add(engLeft.root);

  // Cute 3D Magnifying Glass held cleanly near cube without blocking Left Engineer's face!
  const magGroup = new THREE.Group();
  magGroup.position.set(-0.34, 1.10, 0.30);
  magGroup.rotation.z = -0.52;
  magGroup.scale.setScalar(0.82);
  group.add(magGroup);

  const magFrameMat = createToonMaterial(0x283240, { outlineThickness: 0.0024 });
  const magRim = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.028, 10, 24), magFrameMat);
  magGroup.add(magRim);
  const magGlass = new THREE.Mesh(
    new THREE.CircleGeometry(0.145, 20),
    createFlatMaterial(0xb4f0ff, { transparent: true, opacity: 0.42, side: THREE.DoubleSide })
  );
  magGroup.add(magGlass);
  const magHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.28, 10), createToonMaterial(0x6b4226, { outlineThickness: 0.0020 }));
  magHandle.position.set(0, -0.28, 0);
  magGroup.add(magHandle);

  // Right Engineer (holding Clipboard, "happy" expression!)
  const engRight = createCharacterRig({
    archetype: 'engineer',
    shirtColor: 0x26989f,
    pantsColor: 0x2c3b4d,
  });
  engRight.root.position.set(0.68, 0.06, -0.45);
  engRight.root.rotation.y = -0.30;
  engRight.root.scale.setScalar(0.92);
  group.add(engRight.root);

  // 3D Clipboard Prop in Right Engineer's hands!
  const clipGroup = new THREE.Group();
  clipGroup.position.set(0.46, 1.18, 0.08);
  clipGroup.rotation.set(-0.35, -0.32, 0.12);
  group.add(clipGroup);

  const clipBoard = new THREE.Mesh(
    new RoundedBoxGeometry(0.32, 0.42, 0.035, 2, 0.01),
    createToonMaterial(0x8c5a34, { outlineThickness: 0.0022 })
  );
  clipGroup.add(clipBoard);
  const clipPaper = new THREE.Mesh(
    new THREE.PlaneGeometry(0.26, 0.34),
    createFlatMaterial(0xffffff)
  );
  clipPaper.position.set(0, -0.01, 0.021);
  clipGroup.add(clipPaper);
  const clipMetal = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.05, 0.045),
    createToonMaterial(0xc0c8d0, { outline: false })
  );
  clipMetal.position.set(0, 0.19, 0.015);
  clipGroup.add(clipMetal);

  // =========================================================================
  // 5. ADORABLE MINIATURE 3D TOON WOMBAT SITTING HAPPILY ON DESK CORNER (^_^)
  // =========================================================================
  const deskWombat = createWombatRig({ scale: 0.56 });
  // Paws sit strictly flush on DESK_TOP_Y = 0.72!
  deskWombat.root.position.set(-0.74, DESK_TOP_Y, 0.48);
  deskWombat.root.rotation.y = 0.44;
  group.add(deskWombat.root);

  // =========================================================================
  // DETERMINISTIC UPDATE (t in [86.55, 97.00])
  // =========================================================================
  function update(t, camera, lights, setWhipBlur) {
    lights.setMood('goldenStudio', 1.0);

    const lt = t - 86.55;
    // Brief smooth whip-in settle (86.55 -> 86.88s)
    const inP = Math.min(1, lt / 0.33);
    const whipInX = (1 - easeInOutCubic(inP)) * -3.5;
    setWhipBlur(inP < 1 ? Math.sin(inP * Math.PI) * 26 : 0);

    // Calm slow studio dolly push-in, gently settling into a clean closing hold after 95.8s!
    const cp = easeInOutCubic(Math.min(1, lt / 9.2));
    camera.position.set(
      whipInX,
      THREE.MathUtils.lerp(1.94, 1.80, cp),
      THREE.MathUtils.lerp(5.32, 4.92, cp)
    );
    camera.lookAt(whipInX * 0.65, 1.34, 0.0);

    // Floating hero cube & blueprint wireframe cage rotating smoothly
    cubeStage.position.y = DESK_TOP_Y + 0.56 + Math.sin(t * 2.4) * 0.035;
    heroCube.rotation.set(0.32 + Math.sin(t * 0.7) * 0.12, lt * 0.85, 0.10);
    wireCage.rotation.set(-0.18, -lt * 0.55, 0.08);

    finSparkles.forEach((sp) => {
      sp.mesh.scale.setScalar(0.65 + 0.42 * Math.sin(t * 4.8 + sp.phase));
      sp.mesh.rotation.z = t * 1.1 + sp.phase;
    });

    // Engineers admiring & studying the cube masterpiece!
    engLeft.setExpression('aha');
    engLeft.updatePose(t, {
      headRotY: 0.24,
      headRotX: 0.14,
      leftArmX: -0.78,
      leftArmZ: 0.22,
      leftElbowX: -0.68,
      rightArmX: -0.25,
      rightArmZ: -0.18,
    });
    magGroup.position.y = 1.10 + Math.sin(t * 2.8) * 0.025;

    engRight.setExpression('happy');
    engRight.updatePose(t, {
      headRotY: -0.24,
      headRotX: 0.16,
      rightArmX: -0.82,
      rightArmZ: -0.22,
      rightElbowX: -0.82,
      leftArmX: -0.65,
      leftArmZ: 0.24,
      leftElbowX: -0.75,
    });
    clipGroup.position.y = 1.18 + Math.sin(t * 3.1 + 1.0) * 0.025;

    // Adorable Desk Wombat smiling ^_^ happily on the front-left corner!
    deskWombat.setPose({
      time: t,
      expression: 'happy',
      bob: Math.abs(Math.sin(t * 3.4)) * 0.018,
      headYaw: Math.sin(t * 2.1) * 0.12,
      headPitch: -0.06,
    });

    // Gentle floating golden dust motes
    dustMotes.forEach((d) => {
      d.mesh.position.set(
        d.bx + Math.sin(t * 0.7 + d.phase) * 0.12,
        d.by + Math.cos(t * 0.55 + d.phase) * 0.10,
        d.bz
      );
    });
  }

  return { group, update };
}
