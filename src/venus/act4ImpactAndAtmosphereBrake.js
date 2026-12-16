import * as THREE from 'three';
import {
  createToonMaterial,
  createMetallicMaterial,
  createLightHaloSprite,
  createFlatMaterial,
} from '../toonMaterials.js';
import {
  createVenusSurfaceTexture,
  createVenusRockTexture,
  createStarryNightSkyTexture,
} from './venusTextures.js';
import {
  createCurvedSpinArrow3D,
  createDiegeticBrassSign,
} from './venusProps.js';

function clamp01(x) { return Math.max(0, Math.min(1, x)); }
function smoothstep(a, b, x) { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); }
function lerp(a, b, t) { return a + (b - a) * t; }

/**
 * ACT 4 (54.40s - 74.06s):
 * - Shot 4A (54.40 - 64.84s): Deep Space Diorama — Giant Proto-Planet slams into young Venus at t=59.10s,
 *     triggering molten impact flash & debris and reversing spin into slow retrograde.
 * - Shot 4B (64.84 - 74.06s): 90x Dense Golden Sulfuric Atmosphere Shells + Solar Gravity Brake Arcs
 *     gripping Venus and slowing its spin until nearly crawling!
 */
export function createVenusAct4Scene() {
  const group = new THREE.Group();
  group.name = 'venus_act4_impact_and_atmosphere';

  // Deep Space Starfield Backdrop Wall (curved wrap feel)
  const spaceWall = new THREE.Mesh(
    new THREE.PlaneGeometry(22, 15),
    createFlatMaterial(0xffffff, {
      map: createStarryNightSkyTexture(),
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
    })
  );
  spaceWall.position.set(0, 1.5, -7.8);
  spaceWall.userData.noOutline = true;
  group.add(spaceWall);

  // Subtle Brass Celestial Equatorial Ring (tilted horizontally so it never intersects top signs!)
  const brassMat = createMetallicMaterial(0xd4a359, { roughness: 0.30, metalness: 0.86, outlineThickness: 0.0020 });
  const outerAstrolabe = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.020, 10, 48), brassMat);
  outerAstrolabe.position.set(-0.08, 1.02, -0.35);
  outerAstrolabe.rotation.set(Math.PI * 0.42, -0.18, 0.14);
  group.add(outerAstrolabe);

  // Hero Venus Planet Group
  const venusPivot = new THREE.Group();
  venusPivot.position.set(-0.08, 1.02, -0.35);
  group.add(venusPivot);

  const venusSphere = new THREE.Mesh(
    new THREE.SphereGeometry(0.48, 28, 22),
    createToonMaterial(0xffffff, {
      map: createVenusSurfaceTexture(),
      roughness: 0.72,
      outlineThickness: 0.0026,
    })
  );
  venusSphere.castShadow = true;
  venusSphere.receiveShadow = true;
  venusPivot.add(venusSphere);

  // Spin Arrows (Prograde Cyan before impact -> Retrograde Orange after impact)
  const normalArrow = createCurvedSpinArrow3D(0.64, 0x38bdf8, false);
  normalArrow.position.set(-0.08, 1.02, -0.35);
  group.add(normalArrow);

  const reverseArrow = createCurvedSpinArrow3D(0.64, 0xf97316, true);
  reverseArrow.position.set(-0.08, 1.02, -0.35);
  reverseArrow.visible = false;
  group.add(reverseArrow);

  // Compound Proto-Planet Impactor (craggy rock core + glowing magma crust ridges + asteroid tail)
  const impactorGroup = new THREE.Group();
  const rockMat = createToonMaterial(0xffffff, {
    map: createVenusRockTexture('#5c2d16'),
    roughness: 0.88,
    outlineThickness: 0.0024,
  });
  const magmaMat = createFlatMaterial(0xff6b2b);

  const impactorCore = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32, 1), rockMat);
  impactorGroup.add(impactorCore);

  [
    [0.14, 0.12, 0.22, 0.11],
    [-0.18, -0.06, 0.18, 0.09],
    [0.08, -0.20, -0.14, 0.10],
  ].forEach(([cx, cy, cz, cr]) => {
    const ridge = new THREE.Mesh(new THREE.DodecahedronGeometry(cr, 0), magmaMat);
    ridge.position.set(cx, cy, cz);
    ridge.userData.noOutline = true;
    impactorGroup.add(ridge);
  });

  // Trail pebbles behind impactor
  for (let i = 0; i < 6; i++) {
    const pebble = new THREE.Mesh(new THREE.DodecahedronGeometry(0.045 + (i % 3) * 0.015, 0), rockMat);
    pebble.position.set(0.35 + i * 0.18, 0.16 + (i % 2) * 0.12, (i - 2.5) * 0.08);
    impactorGroup.add(pebble);
  }
  group.add(impactorGroup);

  // Impact Flash Halo + Shatter Debris Chunks (bursting outward at t = 59.10s)
  const impactHalo = createLightHaloSprite('#ff9f43', 3.4, 0.95);
  impactHalo.position.set(0.24, 1.18, -0.18);
  impactHalo.visible = false;
  group.add(impactHalo);

  const debrisChunks = [];
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    const elev = ((i % 5) - 2) * 0.28;
    const chunk = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.055 + (i % 3) * 0.025, 0),
      i % 3 === 0 ? magmaMat : rockMat
    );
    if (i % 3 === 0) chunk.userData.noOutline = true;
    chunk.userData.dir = new THREE.Vector3(Math.cos(a), elev + 0.15, Math.sin(a) * 0.6).normalize();
    chunk.userData.speed = 0.8 + (i % 4) * 0.35;
    chunk.visible = false;
    group.add(chunk);
    debrisChunks.push(chunk);
  }

  // =========================================================================
  // 90x DENSE ATMOSPHERE SHELLS & SOLAR GRAVITY BRAKE ARCS (64.84 - 74.06s)
  // =========================================================================
  const atmoShell1Mat = createFlatMaterial(0xfbbf24, { transparent: true, opacity: 0.0 });
  const atmoShell1 = new THREE.Mesh(new THREE.SphereGeometry(0.58, 24, 18), atmoShell1Mat);
  atmoShell1.position.copy(venusPivot.position);
  atmoShell1.userData.noOutline = true;
  group.add(atmoShell1);

  const atmoShell2Mat = createFlatMaterial(0xfde68a, { transparent: true, opacity: 0.0 });
  const atmoShell2 = new THREE.Mesh(new THREE.SphereGeometry(0.68, 24, 18), atmoShell2Mat);
  atmoShell2.position.copy(venusPivot.position);
  atmoShell2.userData.noOutline = true;
  group.add(atmoShell2);

  // Glowing Distant Sun clearly visible inside upper-right frame + Tidal Gravity Brake Arcs
  const sunGroup = new THREE.Group();
  sunGroup.position.set(0.88, 1.38, -1.25);
  sunGroup.visible = false;
  group.add(sunGroup);

  const sunSphere = new THREE.Mesh(new THREE.SphereGeometry(0.34, 24, 18), createFlatMaterial(0xfff3a1));
  sunSphere.userData.noOutline = true;
  sunGroup.add(sunSphere);

  const sunHalo = createLightHaloSprite('#ffd166', 1.85, 0.85);
  sunGroup.add(sunHalo);

  // Three curved golden gravity tether / brake caliper arcs bridging Sun -> Venus atmosphere
  const brakeGroup = new THREE.Group();
  brakeGroup.visible = false;
  group.add(brakeGroup);

  const brakeMat = createFlatMaterial(0xfbbf24, { transparent: true, opacity: 0.82 });
  const brakeArcs = [];
  [-0.22, 0.0, 0.22].forEach((yOff) => {
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(0.68, 1.34 + yOff * 0.55, -1.04),
      new THREE.Vector3(0.32, 1.24 + yOff * 1.15, -0.64),
      new THREE.Vector3(-0.08, 1.02 + yOff * 1.05, -0.35)
    );
    const arc = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.016, 8, false), brakeMat);
    arc.userData.noOutline = true;
    brakeGroup.add(arc);
    brakeArcs.push(arc);
  });

  // Background ambient cosmic asteroids
  const ambientRocks = [];
  [
    [-1.4, 2.2, -2.5, 0.14], [1.4, 0.2, -2.2, 0.12], [-1.2, -0.3, -1.8, 0.11], [1.3, 2.3, -2.8, 0.16],
  ].forEach(([ax, ay, az, ar], idx) => {
    const r = new THREE.Mesh(new THREE.DodecahedronGeometry(ar, 0), rockMat);
    r.position.set(ax, ay, az);
    r.userData.baseY = ay;
    r.userData.idx = idx;
    group.add(r);
    ambientRocks.push(r);
  });

  // Diegetic Plaques cleanly positioned in upper hero zone (y = 1.98, ZERO ring collision!)
  const signImpact = createDiegeticBrassSign('TABRAKAN', 'KOSMIK!', 0.92, 0.34, 1.44, {
    bgTop: '#fef2f2', bgBot: '#fca5a5', border: '#991b1b', text1: '#7f1d1d', text2: '#dc2626',
  });
  signImpact.position.set(-0.06, 0.56, -0.82);
  signImpact.visible = false;
  group.add(signImpact);

  const signBrake = createDiegeticBrassSign('ATMOSFER 90x', 'REM GRAVITASI', 0.96, 0.34, 1.44, {
    bgTop: '#fefce8', bgBot: '#fde047', border: '#92400e', text1: '#78350f', text2: '#b45309',
  });
  signBrake.position.set(0.14, 0.56, -0.88);
  signBrake.visible = false;
  group.add(signBrake);

  // =========================================================================
  // DETERMINISTIC UPDATE (t in [54.40, 74.06])
  // =========================================================================
  function update(t, camera, lightsController, whipBlurNode) {
    lightsController.setMood('deepSpaceImpact');

    // Whip-pan entry (54.40-54.62) and exit (73.84-74.06)
    const whipIn = t < 54.62 ? 1 - smoothstep(54.40, 54.62, t) : 0;
    const whipOut = t >= 73.84 ? smoothstep(73.84, 74.06, t) : 0;
    const whipPeak = Math.max(whipIn, whipOut);
    if (whipBlurNode) {
      whipBlurNode.setAttribute('stdDeviation', `${(whipPeak * 26).toFixed(1)} 0`);
    }

    ambientRocks.forEach((r) => {
      r.rotation.x = t * 0.4 + r.userData.idx;
      r.rotation.y = t * 0.5;
      r.position.y = r.userData.baseY + Math.sin(t * 1.1 + r.userData.idx) * 0.08;
    });

    const impactTime = 59.10;
    const isPostImpact = t >= impactTime;
    const isBrakeBeat = t >= 64.84;

    // 4A: Impactor flies visibly inside 9:16 frame from upper-right into Venus at t = 59.10s
    if (t < impactTime) {
      const approach = smoothstep(55.0, impactTime, t);
      impactorGroup.visible = true;
      impactorGroup.position.set(lerp(1.08, 0.28, approach), lerp(2.04, 1.24, approach), lerp(0.45, -0.15, approach));
      impactorGroup.rotation.set(t * 2.1, t * 1.7, 0);

      // Venus spins forward (normal prograde) before crash
      venusSphere.rotation.y = (t - 54.40) * 2.6;
      normalArrow.visible = true;
      normalArrow.rotation.y = (t - 54.40) * 1.4;
      reverseArrow.visible = false;
      venusPivot.rotation.z = 0;
    } else {
      impactorGroup.visible = false;

      // Recoil wobble right after impact, settling smoothly
      const after = t - impactTime;
      const wobbleDecay = Math.exp(-after * 1.6);
      venusPivot.rotation.z = Math.sin(after * 18.0) * 0.14 * wobbleDecay;

      // Spin switches cleanly to retrograde and progressively slows during 4B brake!
      const brakeProgress = smoothstep(66.2, 73.2, t);
      const retroRate = lerp(-0.55, -0.05, brakeProgress);
      venusSphere.rotation.y = (impactTime - 54.40) * 2.6 + after * retroRate;

      normalArrow.visible = false;
      reverseArrow.visible = true;
      reverseArrow.rotation.y = after * lerp(-1.25, -0.18, brakeProgress);
    }

    // Impact Flash + Debris Burst (59.10 - 63.8s)
    if (t >= impactTime && t < 63.8) {
      const after = t - impactTime;
      const flashAlpha = Math.max(0, 1 - after / 0.85);
      impactHalo.visible = flashAlpha > 0.02;
      const fScale = 1.1 + after * 6.5;
      impactHalo.scale.set(fScale, fScale, 1);
      impactHalo.material.opacity = flashAlpha * 0.95;

      debrisChunks.forEach((c, idx) => {
        c.visible = after < 3.6;
        const dist = after * c.userData.speed;
        c.position.set(
          0.22 + c.userData.dir.x * dist,
          1.16 + c.userData.dir.y * dist,
          -0.16 + c.userData.dir.z * dist
        );
        c.rotation.set(t * 4 + idx, t * 3, 0);
        c.scale.setScalar(Math.max(0.01, 1 - after / 3.8));
      });
    } else {
      impactHalo.visible = false;
      debrisChunks.forEach((c) => { c.visible = false; });
    }

    // 4B: Thick 90x Atmosphere Shells & Solar Gravity Brake (64.84 - 74.06s)
    if (isBrakeBeat) {
      const shellFade = smoothstep(64.95, 66.85, t);
      atmoShell1Mat.opacity = 0.34 * shellFade;
      atmoShell2Mat.opacity = 0.22 * shellFade;
      atmoShell1.rotation.y = (t - 64.84) * 0.45;
      atmoShell2.rotation.y = -(t - 64.84) * 0.30;

      sunGroup.visible = true;
      brakeGroup.visible = true;
      const pulse = 0.62 + Math.sin(t * 6.5) * 0.18;
      brakeMat.opacity = pulse * shellFade;
      lightsController.practicalLight.position.set(1.2, 1.35, -0.8);
      lightsController.practicalLight.intensity = 12.5;
    } else {
      atmoShell1Mat.opacity = 0;
      atmoShell2Mat.opacity = 0;
      sunGroup.visible = false;
      brakeGroup.visible = false;
      const flashBoost = (t >= impactTime && t < impactTime + 0.8) ? (1 - (t - impactTime) / 0.8) * 10 : 0;
      lightsController.practicalLight.position.set(0.6, 1.5, 0.6);
      lightsController.practicalLight.intensity = 9.0 + flashBoost;
    }

    // Diegetic Sign timing
    signImpact.visible = t >= 58.65 && t < 64.84;
    if (signImpact.visible) {
      signImpact.scale.setScalar(Math.max(0.001, smoothstep(58.65, 59.05, t)));
    }
    signBrake.visible = t >= 65.15;
    if (signBrake.visible) {
      signBrake.scale.setScalar(Math.max(0.001, smoothstep(65.15, 65.65, t)));
    }

    // Sealed Camera with subtle impact shake at t = 59.10 - 59.65s
    const toBrakeCam = smoothstep(64.84, 66.40, t);
    let shakeX = 0;
    let shakeY = 0;
    if (t >= impactTime && t < impactTime + 0.55) {
      const decay = 1 - (t - impactTime) / 0.55;
      shakeX = Math.sin((t - impactTime) * 62) * 0.08 * decay;
      shakeY = Math.cos((t - impactTime) * 54) * 0.07 * decay;
    }

    const camX = lerp(0.88, 1.02, toBrakeCam) + shakeX + (-whipIn * 2.1 + whipOut * 2.2);
    const camY = lerp(1.52, 1.66, toBrakeCam) + shakeY;
    const camZ = lerp(3.62, 4.18, toBrakeCam);
    camera.position.set(camX, camY, camZ);
    camera.lookAt(lerp(-0.06, 0.22, toBrakeCam) + whipOut * 0.7, 1.08, -0.42);
  }

  return { group, update };
}
