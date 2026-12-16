import * as THREE from 'three';
import { createToonMaterial, createFlatMaterial } from '../toonMaterials.js';
import { createCharacterRig } from '../characterRig.js';
import { createSkyBadgeTexture, createBadgePlane } from './skyDecals.js';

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
 * BABAK 5 (65.60s - 77.40s) — "Bonus Sains: Kenapa Senja Berwarna Jingga & Merah?"
 *
 * Shot 5A (65.60 - 71.50s): Side-profile curved Earth horizon cutaway with miniature Protagonist
 *   standing at the apex, wrapped in a visible translucent pale-blue atmosphere shell. The Sun
 *   lowers slowly to the far-left horizon, stretching its beam diagonally across the atmosphere
 *   labeled "ATMOSFER LEBIH TEBAL"!
 * Shot 5B (71.50 - 77.40s): Along that thick diagonal path, blue photon dots scatter out halfway
 *   ("Cahaya biru habis terhambur di jalan"), while long Red & Orange waves slice all the way
 *   to Protagonist, turning the entire sky into a rich golden-orange sunset!
 *   Ends with crisp whip-pan (77.02 - 77.40s).
 */
export function createSkyAct5Scene() {
  const group = new THREE.Group();
  group.name = 'sky_act5_sunset_horizon';

  // =========================================================================
  // 1. CURVED MINIATURE EARTH HORIZON + TRANSLUCENT ATMOSPHERE RING + PROTAGONIST
  // =========================================================================
  const EARTH_R = 2.65;
  const EARTH_CY = -1.95; // Top apex at y = +0.70!
  const earthGroup = new THREE.Group();
  earthGroup.position.set(0.35, EARTH_CY, -0.15);
  group.add(earthGroup);

  const earthSphere = new THREE.Mesh(
    new THREE.SphereGeometry(EARTH_R, 38, 28),
    createToonMaterial(0x55a84c, { outlineThickness: 0.0028 })
  );
  earthGroup.add(earthSphere);

  // Cute ocean patch along left limb of Earth
  const oceanPatch = new THREE.Mesh(
    new THREE.SphereGeometry(EARTH_R + 0.01, 24, 18, 0, Math.PI * 0.6, 0.3, 1.0),
    createToonMaterial(0x2884d8, { outline: false })
  );
  earthGroup.add(oceanPatch);

  // Thick Translucent Atmosphere Shell Ring (clearly shows thin vertical vs THICK horizontal chord!)
  const ATMO_R = EARTH_R + 0.56;
  const atmoShell = new THREE.Mesh(
    new THREE.RingGeometry(EARTH_R + 0.01, ATMO_R, 56),
    createFlatMaterial(0x7dd3fc, { transparent: true, opacity: 0.28, side: THREE.DoubleSide })
  );
  atmoShell.position.z = 0.05;
  earthGroup.add(atmoShell);

  // Outer dashed/solid rim outline of Atmosphere Layer
  const atmoEdge = new THREE.Mesh(
    new THREE.RingGeometry(ATMO_R - 0.025, ATMO_R + 0.015, 56),
    createFlatMaterial(0xbae6fd, { transparent: true, opacity: 0.72, side: THREE.DoubleSide })
  );
  atmoEdge.position.z = 0.06;
  earthGroup.add(atmoEdge);

  // Miniature Protagonist standing proudly right at the Earth apex (x = 0.35, y = 0.70)!
  const protag5 = createCharacterRig({
    archetype: 'protagonist',
    shirtColor: 0x26989f,
    pantsColor: 0x2c3b4d,
    hairColor: 0x4b3121,
  });
  protag5.root.position.set(0.35, EARTH_CY + EARTH_R, 0.12);
  protag5.root.scale.setScalar(0.46);
  protag5.root.rotation.y = -0.65;
  group.add(protag5.root);

  // =========================================================================
  // 2. DESCENDING SUN + DYNAMIC SUNLIGHT BEAM PATH + "ATMOSFER LEBIH TEBAL"
  // =========================================================================
  const sunMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.28, 22, 18),
    createFlatMaterial(0xfff7cc)
  );
  sunMesh.position.set(0.35, 2.45, 0.08);
  group.add(sunMesh);

  const sunGlow = new THREE.Mesh(
    new THREE.SphereGeometry(0.42, 18, 14),
    createFlatMaterial(0xffb74d, { transparent: true, opacity: 0.32, depthWrite: false })
  );
  sunMesh.add(sunGlow);

  // Dynamic straight sunlight shaft connecting Sun -> Protagonist's eyes!
  const beamMat = createFlatMaterial(0xfff3c4, { transparent: true, opacity: 0.65 });
  const sunBeam = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.14, 0.04), beamMat);
  sunBeam.position.z = 0.08;
  group.add(sunBeam);

  // Crisp "ATMOSFER LEBIH TEBAL" badge positioned cleanly upper-center (below TheGreat!)
  const thickBadge = createBadgePlane(
    createSkyBadgeTexture('ATMOSFER LEBIH TEBAL', {
      bg: '#FFF7ED',
      fg: '#9A3412',
      border: '#EA580C',
      fontSize: 44,
      width: 680,
      height: 164,
    }),
    1.46,
    0.35
  );
  thickBadge.position.set(0.0, 2.38, 0.22);
  thickBadge.scale.setScalar(0.001);
  group.add(thickBadge);

  // =========================================================================
  // 3. SHOT 5B: SCATTERING BLUE PHOTONS (FADE MID-WAY) + LONG ORANGE/RED WAVES REACHING EYE!
  // =========================================================================
  const bluePhotons = [];
  const blueDotMat = createFlatMaterial(0x38bdf8);
  for (let i = 0; i < 14; i++) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 8), blueDotMat);
    b.visible = false;
    group.add(b);
    bluePhotons.push({
      mesh: b,
      phase: i * 0.37,
      scatterAngle: ((i % 2 === 0 ? 1 : -1) * (0.65 + (i % 4) * 0.28)),
      scatterFrac: 0.26 + (i % 5) * 0.08, // Scatters away EARLY mid-path before reaching Protagonist!
    });
  }

  // Long Red & Warm Orange Wave Particles streaming ALL the way to Protagonist!
  const warmPhotons = [];
  for (let i = 0; i < 12; i++) {
    const col = i % 2 === 0 ? 0xf97316 : 0xef4444;
    const w = new THREE.Mesh(
      new THREE.SphereGeometry(0.068, 12, 10),
      createFlatMaterial(col)
    );
    w.visible = false;
    group.add(w);
    warmPhotons.push({ mesh: w, offset: i / 12.0, amp: i % 2 === 0 ? 0.08 : -0.08 });
  }

  const _sunWhite = new THREE.Color(0xfffbe6);
  const _sunOrange = new THREE.Color(0xff7b29);

  // =========================================================================
  // DETERMINISTIC UPDATE (t in [65.60, 77.40])
  // =========================================================================
  function update(t, camera, lights, setWhipBlur) {
    const lt = t - 65.60;

    // Brief whip-in (65.60 - 65.88s) & whip-out (77.02 - 77.40s)
    let whipX = 0;
    if (lt < 0.28) {
      const p = lt / 0.28;
      whipX = (1 - easeInOutCubic(p)) * -3.5;
      setWhipBlur(Math.sin(p * Math.PI) * 26);
    } else if (t >= 77.02) {
      const wp = easeInOutCubic((t - 77.02) / 0.38);
      whipX = wp * 5.8;
      setWhipBlur(Math.sin(wp * Math.PI) * 38);
    } else {
      setWhipBlur(0);
    }

    // Sky transitions gradually from midday blue -> warm sunset orange-red!
    const sunsetBlend = easeInOutCubic(Math.max(0, Math.min(1, (t - 67.50) / 7.80)));
    lights.setMood('sunsetTransition', sunsetBlend);

    camera.position.set(whipX, 1.38, THREE.MathUtils.lerp(5.15, 4.78, easeInOutCubic(lt / 11.4)));
    camera.lookAt(whipX * 0.72, 1.24, 0.0);

    // Sun descends smoothly along an arc staying 100% VISIBLE inside the left horizon of the frame!
    const sunDrop = easeInOutCubic(Math.min(1, Math.max(0, (t - 66.20) / 4.40)));
    const sunAngle = THREE.MathUtils.lerp(Math.PI * 0.50, Math.PI * 0.87, sunDrop);
    const orbitR = 1.44;
    const sx = 0.35 + Math.cos(sunAngle) * orbitR;
    const sy = 0.72 + Math.sin(sunAngle) * orbitR;
    sunMesh.position.set(sx, sy, 0.08);
    sunMesh.material.color.copy(_sunWhite).lerp(_sunOrange, sunsetBlend);

    // Orient sunlight shaft cleanly from Sun -> Protagonist's head (0.35, 1.12)!
    const tx = 0.35;
    const ty = 1.12;
    const dx = tx - sx;
    const dy = ty - sy;
    const dist = Math.hypot(dx, dy);
    sunBeam.position.set((sx + tx) * 0.5, (sy + ty) * 0.5, 0.07);
    sunBeam.scale.set(dist, 1, 1);
    sunBeam.rotation.z = Math.atan2(dy, dx);
    beamMat.color.copy(_sunWhite).lerp(_sunOrange, sunsetBlend * 0.85);
    beamMat.opacity = t >= 71.50 ? 0.30 : 0.65;

    // "ATMOSFER LEBIH TEBAL" badge pops right at 69.0s!
    if (t >= 68.80) {
      const bp = easeOutBack(Math.min(1, (t - 68.80) / 0.40));
      thickBadge.scale.setScalar(Math.max(0.001, bp));
    } else {
      thickBadge.scale.setScalar(0.001);
    }

    // Protagonist gazing toward the setting sun!
    protag5.setExpression(t >= 73.50 ? 'happy' : 'curious');
    protag5.updatePose(t, {
      headRotX: THREE.MathUtils.lerp(-0.42, -0.05, sunDrop),
      headRotY: -0.22,
    });

    // Shot 5B (71.50 - 77.40s): Blue photons scatter out early while Red & Orange reach Protagonist!
    const showSplit = t >= 71.40;
    const bLt = Math.max(0, t - 71.40);
    const ux = dx / Math.max(dist, 0.001);
    const uy = dy / Math.max(dist, 0.001);
    const px = -uy;
    const py = ux;

    bluePhotons.forEach((bp) => {
      if (!showSplit) {
        bp.mesh.visible = false;
        return;
      }
      bp.mesh.visible = true;
      const cycle = (bLt * 0.55 + bp.phase) % 1.0;
      if (cycle < bp.scatterFrac) {
        const u = cycle;
        bp.mesh.position.set(sx + dx * u, sy + dy * u, 0.16);
        bp.mesh.scale.setScalar(1.0);
      } else {
        // Scatters sideways off the beam & shrinks away BEFORE reaching Protagonist!
        const sp = (cycle - bp.scatterFrac) / (1.0 - bp.scatterFrac);
        const bx = sx + dx * bp.scatterFrac;
        const by = sy + dy * bp.scatterFrac;
        const dirX = Math.cos(bp.scatterAngle) * px - Math.sin(bp.scatterAngle) * ux * 0.3;
        const dirY = Math.cos(bp.scatterAngle) * py - Math.sin(bp.scatterAngle) * uy * 0.3;
        bp.mesh.position.set(bx + dirX * sp * 0.72, by + dirY * sp * 0.72, 0.16);
        bp.mesh.scale.setScalar(Math.max(0.001, 1.0 - sp));
      }
    });

    warmPhotons.forEach((wp) => {
      if (!showSplit) {
        wp.mesh.visible = false;
        return;
      }
      wp.mesh.visible = true;
      const u = (bLt * 0.42 + wp.offset) % 1.0;
      const waveOff = Math.sin(u * Math.PI * 5.0) * wp.amp;
      wp.mesh.position.set(sx + dx * u + px * waveOff, sy + dy * u + py * waveOff, 0.18);
    });
  }

  return { group, update };
}
