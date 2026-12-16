import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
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
 * BABAK 4 (55.10s - 65.60s) — "Plot Twist: Kenapa Tidak Ungu?"
 *
 * Shot 4A (55.10 - 59.25s): POP! The entire sky behind Protagonist turns vivid NEON PURPLE!
 *   Protagonist scratches head (curious + 3D neon-purple '?') under a super-tight vibrating
 *   neon purple wave!
 * Shot 4B (59.25 - 65.60s): Clean Vertical 9:16 Split Diagram:
 *   Top: Sun emission bar meter ("UNGU" short bar vs "BIRU" tall bar).
 *   Bottom: 3D Toon Cartoon Eye ("MATA MANUSIA") + semicircular sensitivity gauge whose bold
 *   needle spikes full to "BIRU" -> backdrop snaps back natural bright blue!
 *   Ends with crisp horizontal whip-pan (65.22 - 65.60s).
 */
export function createSkyAct4Scene() {
  const group = new THREE.Group();
  group.name = 'sky_act4_why_not_purple';

  // =========================================================================
  // 1. SHOT 4A: NEON PURPLE SKY TWIST + CONFUSED PROTAGONIST + SUPER-SHORT PURPLE WAVE
  // =========================================================================
  const purpleHillGroup = new THREE.Group();
  group.add(purpleHillGroup);

  const hillMesh = new THREE.Mesh(
    new THREE.SphereGeometry(4.2, 32, 22),
    createToonMaterial(0x68ab49, { outlineThickness: 0.0030 })
  );
  hillMesh.scale.set(1.25, 0.34, 1.0);
  hillMesh.position.set(0, -1.428, 0);
  purpleHillGroup.add(hillMesh);

  const protag4a = createCharacterRig({
    archetype: 'protagonist',
    shirtColor: 0x26989f,
    pantsColor: 0x2c3b4d,
    hairColor: 0x4b3121,
  });
  protag4a.root.position.set(0.0, 0.0, 0.25);
  purpleHillGroup.add(protag4a.root);

  // Bold 3D Neon-Purple Question Mark "?" neatly separated below purple wave!
  const qGroup = new THREE.Group();
  qGroup.position.set(0.50, 1.92, 0.28);
  purpleHillGroup.add(qGroup);
  const qMat = createToonMaterial(0xe879f9, { outlineThickness: 0.0032 });
  const qTop = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.05, 12, 22, Math.PI * 1.48), qMat);
  qTop.position.set(0, 0.17, 0);
  qTop.rotation.z = -0.25;
  const qStem = new THREE.Mesh(new THREE.CapsuleGeometry(0.046, 0.09, 6, 12), qMat);
  const qDot = new THREE.Mesh(new THREE.SphereGeometry(0.056, 12, 10), qMat);
  qDot.position.set(0, -0.15, 0);
  qGroup.add(qTop, qStem, qDot);

  // Super-short rapid-vibrating Neon Purple Wave Ribbon above Protagonist!
  const pSegs = 96;
  const pVerts = new Float32Array((pSegs + 1) * 2 * 3);
  const pIdx = [];
  for (let i = 0; i < pSegs; i++) {
    const a = i * 2;
    pIdx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pVerts, 3));
  pGeo.setIndex(pIdx);
  const purpleWaveMesh = new THREE.Mesh(pGeo, createFlatMaterial(0xf5d0fe, { side: THREE.DoubleSide }));
  purpleWaveMesh.position.set(0, 2.58, -0.10);
  purpleHillGroup.add(purpleWaveMesh);

  function updatePurpleWave(phase) {
    const pos = pGeo.attributes.position;
    const w = 2.2;
    const hw = 0.042;
    for (let i = 0; i <= pSegs; i++) {
      const u = i / pSegs;
      const x = -w * 0.5 + u * w;
      const ang = u * Math.PI * 2 * 9.5 - phase;
      const y = Math.sin(ang) * 0.125;
      const dydx = Math.cos(ang) * 0.125 * ((Math.PI * 2 * 9.5) / w);
      const l = Math.hypot(1, dydx);
      pos.setXYZ(i * 2, x + (-dydx / l) * hw, y + (1 / l) * hw, 0);
      pos.setXYZ(i * 2 + 1, x - (-dydx / l) * hw, y - (1 / l) * hw, 0);
    }
    pos.needsUpdate = true;
    pGeo.computeBoundingSphere();
  }

  // =========================================================================
  // 2. SHOT 4B: SPLIT SCIENTIFIC DIAGRAM (SHIFTED CLEANLY ABOVE y=70% SUBTITLES!)
  // =========================================================================
  const diagGroup = new THREE.Group();
  diagGroup.visible = false;
  diagGroup.position.y = 0.34; // Lifts BOTH cards cleanly above y=70% subtitle safe zone while staying below TheGreat!
  group.add(diagGroup);

  // TOP CARD: Sun Emission Bar Chart ("UNGU" short vs "BIRU" tall!)
  const topCard = new THREE.Mesh(
    new RoundedBoxGeometry(2.05, 1.05, 0.12, 3, 0.05),
    createToonMaterial(0x162238, { outlineThickness: 0.0028 })
  );
  topCard.position.set(0, 2.04, -0.10);
  diagGroup.add(topCard);

  // Mini glowing Sun icon on left of Top Card
  const miniSun = new THREE.Mesh(new THREE.SphereGeometry(0.18, 18, 14), createFlatMaterial(0xfffbeb));
  miniSun.position.set(-0.70, 2.04, 0.06);
  diagGroup.add(miniSun);

  // Horizontal Bar 1: UNGU (short ~32%)
  const barBgMat = createFlatMaterial(0x0b1220);
  const bar1Bg = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.18, 0.04), barBgMat);
  bar1Bg.position.set(0.24, 2.24, 0.02);
  diagGroup.add(bar1Bg);

  const unguBarPivot = new THREE.Group();
  unguBarPivot.position.set(-0.32, 2.24, 0.06);
  const unguBar = new THREE.Mesh(new RoundedBoxGeometry(0.36, 0.16, 0.08, 2, 0.02), createToonMaterial(0xa855f7, { outlineThickness: 0.0022 }));
  unguBar.position.x = 0.18;
  unguBarPivot.add(unguBar);
  diagGroup.add(unguBarPivot);

  const unguBadge = createBadgePlane(
    createSkyBadgeTexture('UNGU', { bg: '#9333EA', fg: '#FFFFFF', border: '#14161C', width: 280, height: 110, fontSize: 56 }),
    0.46,
    0.18
  );
  unguBadge.position.set(0.42, 2.24, 0.12);
  diagGroup.add(unguBadge);

  // Horizontal Bar 2: BIRU (tall ~94%)
  const bar2Bg = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.18, 0.04), barBgMat);
  bar2Bg.position.set(0.24, 1.84, 0.02);
  diagGroup.add(bar2Bg);

  const biruBarPivot = new THREE.Group();
  biruBarPivot.position.set(-0.32, 1.84, 0.06);
  const biruBar = new THREE.Mesh(new RoundedBoxGeometry(1.06, 0.16, 0.08, 2, 0.02), createToonMaterial(0x38bdf8, { outlineThickness: 0.0022 }));
  biruBar.position.x = 0.53;
  biruBarPivot.add(biruBar);
  diagGroup.add(biruBarPivot);

  const biruBadge = createBadgePlane(
    createSkyBadgeTexture('BIRU', { bg: '#2563EB', fg: '#FFFFFF', border: '#14161C', width: 280, height: 110, fontSize: 56 }),
    0.46,
    0.18
  );
  biruBadge.position.set(0.22, 1.64, 0.14);
  diagGroup.add(biruBadge);

  // BOTTOM CARD: 3D Toon Cartoon Eye ("MATA MANUSIA") + Semicircular Sensitivity Gauge!
  const botCard = new THREE.Mesh(
    new RoundedBoxGeometry(2.05, 1.05, 0.12, 3, 0.05),
    createToonMaterial(0x162238, { outlineThickness: 0.0028 })
  );
  botCard.position.set(0, 0.72, -0.10);
  diagGroup.add(botCard);

  // Cute Stylized 3D Cartoon Eye on Left of Bottom Card
  const eyeGroup = new THREE.Group();
  eyeGroup.position.set(-0.56, 0.80, 0.08);
  diagGroup.add(eyeGroup);

  const eyeball = new THREE.Mesh(new THREE.SphereGeometry(0.26, 20, 16), createToonMaterial(0xffffff, { outlineThickness: 0.0030 }));
  eyeball.scale.set(1.08, 0.95, 0.75);
  eyeGroup.add(eyeball);
  const iris = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 12), createToonMaterial(0x2563eb, { outline: false }));
  iris.position.set(0.02, 0, 0.15);
  iris.scale.set(1, 1, 0.5);
  eyeGroup.add(iris);
  const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 10), createFlatMaterial(0x0f172a));
  pupil.position.set(0.02, 0, 0.21);
  eyeGroup.add(pupil);
  const glint = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), createFlatMaterial(0xffffff));
  glint.position.set(0.06, 0.05, 0.24);
  eyeGroup.add(glint);

  // "MATA MANUSIA" crisp badge neatly below eye!
  const eyeBadge = createBadgePlane(
    createSkyBadgeTexture('MATA MANUSIA', { bg: '#FFFDF5', fg: '#0F172A', border: '#14161C', width: 520, height: 120, fontSize: 48 }),
    0.88,
    0.22
  );
  eyeBadge.position.set(-0.52, 0.36, 0.14);
  diagGroup.add(eyeBadge);

  // Semicircular Sensitivity Gauge on Right of Bottom Card (Left = Purple, Right = Blue!)
  const gaugePivot = new THREE.Group();
  gaugePivot.position.set(0.42, 0.54, 0.08);
  diagGroup.add(gaugePivot);

  // Left half arc (Purple) + Right half arc (Blue)
  const arcPurple = new THREE.Mesh(
    new THREE.RingGeometry(0.26, 0.42, 20, 1, Math.PI * 0.5, Math.PI * 0.5),
    createFlatMaterial(0xa855f7, { side: THREE.DoubleSide })
  );
  const arcBlue = new THREE.Mesh(
    new THREE.RingGeometry(0.26, 0.42, 20, 1, 0, Math.PI * 0.5),
    createFlatMaterial(0x38bdf8, { side: THREE.DoubleSide })
  );
  gaugePivot.add(arcPurple, arcBlue);

  // Bold Rotating Indicator Needle!
  const needlePivot = new THREE.Group();
  needlePivot.position.z = 0.04;
  const needleMesh = new THREE.Mesh(
    new THREE.ConeGeometry(0.048, 0.40, 8),
    createToonMaterial(0xffe055, { outlineThickness: 0.0022 })
  );
  needleMesh.position.y = 0.18;
  needlePivot.add(needleMesh);
  const needleHub = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 10), createToonMaterial(0xf8fafc, { outlineThickness: 0.0022 }));
  needlePivot.add(needleHub);
  gaugePivot.add(needlePivot);

  // =========================================================================
  // DETERMINISTIC UPDATE (t in [55.10, 65.60])
  // =========================================================================
  function update(t, camera, lights, setWhipBlur) {
    // -----------------------------------------------------------------------
    // SHOT 4A (55.10 - 59.25s): POP! Neon Purple Sky Plot Twist!
    // -----------------------------------------------------------------------
    if (t < 59.25) {
      purpleHillGroup.visible = true;
      diagGroup.visible = false;
      lights.setMood('neonPurple', 1.0);
      setWhipBlur(0);

      const lt = t - 55.10;
      camera.position.set(0.0, 1.24, THREE.MathUtils.lerp(4.62, 4.35, easeInOutCubic(lt / 4.15)));
      camera.lookAt(0.0, 1.26, 0.0);

      // Protagonist scratches head curiously under neon purple sky!
      protag4a.setExpression('curious');
      protag4a.updatePose(t, {
        headRotZ: 0.10,
        headRotX: -0.12,
        rightArmX: -1.45, // Hand scratching side of head!
        rightArmZ: -0.35,
        rightElbowX: -1.15,
        leftArmX: -0.22,
        leftArmZ: 0.25,
      });

      const qp = easeOutBack(Math.min(1, lt / 0.32));
      qGroup.scale.setScalar(Math.max(0.001, qp));
      qGroup.position.y = 1.92 + Math.sin(t * 5.2) * 0.04;
      qGroup.rotation.y = Math.sin(t * 3.0) * 0.22;

      updatePurpleWave(lt * 12.0);
      return;
    }

    // -----------------------------------------------------------------------
    // SHOT 4B (59.25 - 65.60s): Split Diagram (Sun Bar Meter + Human Eye Gauge -> Snap Blue!)
    // -----------------------------------------------------------------------
    purpleHillGroup.visible = false;
    diagGroup.visible = true;

    const lt = t - 59.25;
    // Snap background cleanly from deep lab -> bright natural blue at 64.55s ("peka terhadap biru!")!
    const snapBlue = t >= 64.55 ? easeInOutCubic(Math.min(1, (t - 64.55) / 0.45)) : 0;
    lights.setMood('diagramToBlue', snapBlue);

    let whipX = 0;
    if (t >= 65.22) {
      const wp = easeInOutCubic((t - 65.22) / 0.38);
      whipX = wp * 5.8;
      setWhipBlur(Math.sin(wp * Math.PI) * 38);
    } else {
      setWhipBlur(0);
    }

    camera.position.set(whipX, 1.38, 4.95);
    camera.lookAt(whipX * 0.72, 1.38, 0.0);

    // Animate Sun emission bars growing smoothly (59.4s -> 61.5s)
    const barP = easeOutBack(Math.min(1, Math.max(0, (t - 59.40) / 0.85)));
    unguBarPivot.scale.set(Math.max(0.001, barP), 1, 1);
    biruBarPivot.scale.set(Math.max(0.001, barP), 1, 1);

    // Animate Eye looking right toward gauge + needle swinging decisively into BIRU zone (62.6s+)!
    const needleP = easeOutBack(Math.min(1, Math.max(0, (t - 62.60) / 0.65)));
    // +1.15 rad = left (purple side) -> -1.12 rad = full right (BIRU zone!)
    needlePivot.rotation.z = THREE.MathUtils.lerp(0.95, -1.08, needleP);
    eyeGroup.rotation.y = THREE.MathUtils.lerp(0.0, 0.32, needleP);
  }

  return { group, update };
}
