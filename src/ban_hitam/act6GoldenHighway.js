import * as THREE from 'three';
import { createToonMaterial, createFlatMaterial } from '../toonMaterials.js';
import { getFaceTexture } from '../decals.js';
import { createAsphaltRoadTexture } from './banTextures.js';
import {
  createCompoundTire,
  createStreetLamp,
  createCloudCluster,
  createContactShadow,
} from './banProps.js';

function clamp01(x) { return Math.max(0, Math.min(1, x)); }
function smoothstep(a, b, x) { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); }
function lerp(a, b, t) { return a + (b - a) * t; }

/**
 * ACT 6 (77.56s - 88.70s): Golden-Hour Highway Finale & "ZIRAH KARBON"!
 * - Hero Low-Angle 3/4 Tracking Shot alongside a sleek modern car cruising on a sunlit golden-hour highway!
 * - Grounded Camera-Tracking Parallax: the car cruises in the camera's tracking frame while ALL outside
 *   elements (dashed asphalt markings, steel guardrail posts, highway light poles, roadside bushes & distant hills)
 *   glide cleanly backward together at physically matched speeds, and the black tires spin at exact v / r!
 * - Protagonist sits happily inside the cabin gripping the steering wheel (happy ^_^)!
 * - At t = 83.10s ("melainkan zirah karbon"): A luminous golden-cyan 3D hexagonal carbon-armor shield lattice
 *   shimmers elegantly around the spinning black tire while diagonal golden sunbeams bathe the sunset valley!
 */
export function createBanAct6Scene() {
  const group = new THREE.Group();
  group.name = 'ban_act6_golden_highway_finale';

  // =========================================================================
  // HIGHWAY ASPHALT + UNIFIED PARALLAX GUARDRAIL, LAMP POLES & GOLDEN HILLS
  // =========================================================================
  const hwAsphaltTex = createAsphaltRoadTexture().clone();
  hwAsphaltTex.needsUpdate = true;
  hwAsphaltTex.wrapS = THREE.RepeatWrapping;
  hwAsphaltTex.wrapT = THREE.ClampToEdgeWrapping;
  hwAsphaltTex.repeat.set(4, 1);

  const roadMat = createToonMaterial(0xffffff, { map: hwAsphaltTex, outlineThickness: 0.0001 });
  const road = new THREE.Mesh(new THREE.BoxGeometry(28, 0.24, 5.8), roadMat);
  road.position.set(0, -0.12, 0.2);
  road.receiveShadow = true;
  road.userData.noOutline = true;
  group.add(road);

  // Highway Steel Guardrail Beam (continuous horizontal rail) + Looping Posts
  const steelMat = createToonMaterial(0xcbd5e1, { outlineThickness: 0.0024 });
  const postMat = createToonMaterial(0x64748b, { outlineThickness: 0.0024 });
  const railBeam = new THREE.Mesh(new THREE.BoxGeometry(28, 0.22, 0.12), steelMat);
  railBeam.position.set(0, 0.52, -2.55);
  railBeam.castShadow = true;
  group.add(railBeam);

  // Foreground low road shoulder / guardrail curb hint
  const fgEdge = new THREE.Mesh(new THREE.BoxGeometry(28, 0.14, 1.8), createToonMaterial(0x525a66));
  fgEdge.position.set(0, -0.05, 3.85);
  fgEdge.receiveShadow = true;
  group.add(fgEdge);

  const railPosts = [];
  for (let i = 0; i < 14; i++) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.65, 0.10), postMat);
    p.position.set(-13 + i * 2.0, 0.325, -2.62);
    group.add(p);
    railPosts.push(p);
  }

  // Tall Highway Street Lamps gliding smoothly in unified parallax with the road!
  const hwLamps = [];
  for (let i = 0; i < 5; i++) {
    const lm = createStreetLamp('modern');
    lm.position.set(-10 + i * 5.6, 0, -2.95);
    lm.rotation.y = Math.PI / 2;
    lm.scale.setScalar(1.12);
    group.add(lm);
    hwLamps.push(lm);
  }

  // Warm Golden-Hour Layered Rolling Hills (slower distant parallax)
  const hills = [];
  const hillSpecs = [
    [-9.0, -11.5, 6.8, 2.8, 0x5c9652],
    [-1.0, -12.8, 7.6, 3.4, 0x4b8249],
    [7.5, -11.2, 6.6, 2.6, 0x629e56],
    [15.5, -12.5, 7.2, 3.1, 0x4b8249],
  ];
  hillSpecs.forEach(([x, z, rx, ry, col]) => {
    const h = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 12), createToonMaterial(col));
    h.scale.set(rx, ry, 2.8);
    h.position.set(x, -0.6, z);
    h.userData.noOutline = true;
    group.add(h);
    hills.push({ mesh: h, baseX: x });
  });

  // Glowing Golden-Hour Setting Sun + Diagonal Warm Sunbeams + Peach-Gold 3D Clouds!
  const sunsetSun = new THREE.Mesh(new THREE.SphereGeometry(1.45, 22, 18), createFlatMaterial(0xffd97d));
  sunsetSun.position.set(-2.6, 4.35, -16.5);
  sunsetSun.userData.noOutline = true;
  group.add(sunsetSun);

  const cloud1 = createCloudCluster(1.2, 0xffdfb3);
  cloud1.position.set(-3.2, 5.2, -12.0);
  group.add(cloud1);
  const cloud2 = createCloudCluster(1.05, 0xffcfa0);
  cloud2.position.set(2.4, 4.9, -11.2);
  group.add(cloud2);

  const sunbeamMat = new THREE.MeshBasicMaterial({
    color: 0xffd27d,
    transparent: true,
    opacity: 0.14,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  [-1.8, 0.6, 2.8].forEach((sx) => {
    const bm = new THREE.Mesh(new THREE.ConeGeometry(1.15, 8.2, 14, 1, true), sunbeamMat);
    bm.position.set(sx, 3.6, -4.2);
    bm.rotation.z = -0.36;
    bm.userData.noOutline = true;
    group.add(bm);
  });

  // =========================================================================
  // HERO MODERN HIGHWAY CAR (WITH VISIBLE HAPPY PROTAGONIST DRIVING!)
  // =========================================================================
  const heroCar = new THREE.Group();
  heroCar.position.set(-0.25, 0, 0.35);
  heroCar.scale.setScalar(1.22);
  group.add(heroCar);

  const carShadow = createContactShadow(1.18, 0.62, 0.38);
  carShadow.position.set(0, 0.015, 0);
  heroCar.add(carShadow);

  const chassis = new THREE.Group();
  heroCar.add(chassis);

  const carBodyMat = createToonMaterial(0x1e6091, { outlineThickness: 0.0032 }); // Sleek deep ocean-blue metallic toon
  const trimMat = createToonMaterial(0x232933, { outlineThickness: 0.0026 });
  const glassMat = createToonMaterial(0xbbe8ff, { transparent: true, opacity: 0.42, outlineThickness: 0.0022 });
  const headMat = createFlatMaterial(0xfff7c2);
  const tailMat = createFlatMaterial(0xff3b30);

  // Sleek lower body & hood
  const lower = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.44, 0.98), carBodyMat);
  lower.position.set(0, 0.48, 0);
  lower.castShadow = true;
  chassis.add(lower);

  const hood = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.34, 0.94), carBodyMat);
  hood.position.set(0.84, 0.44, 0);
  hood.rotation.z = -0.10;
  hood.castShadow = true;
  chassis.add(hood);

  // Open-windowed cabin pillars + roof so Happy Protagonist is CLEARLY visible driving inside!
  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.09, 0.86), carBodyMat);
  roof.position.set(-0.14, 1.12, 0);
  roof.castShadow = true;
  chassis.add(roof);

  // Front & rear cabin pillars
  [[-0.64, 0.38], [-0.64, -0.38], [0.36, 0.38], [0.36, -0.38]].forEach(([px, pz]) => {
    const pil = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.46, 0.08), carBodyMat);
    pil.position.set(px, 0.88, pz);
    chassis.add(pil);
  });

  // Translucent windshield & side window panes
  const ws = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.42, 0.78), glassMat);
  ws.position.set(0.39, 0.88, 0);
  ws.rotation.z = 0.22;
  chassis.add(ws);

  const rearBack = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.42, 0.80), carBodyMat);
  rearBack.position.set(-0.66, 0.88, 0);
  chassis.add(rearBack);

  // Headlights, grille, bumpers, side mirror
  const grille = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.16, 0.48), trimMat);
  grille.position.set(1.13, 0.40, 0);
  chassis.add(grille);
  const fBump = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.13, 1.02), trimMat);
  fBump.position.set(1.06, 0.26, 0);
  chassis.add(fBump);
  const rBump = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.13, 1.02), trimMat);
  rBump.position.set(-1.04, 0.26, 0);
  chassis.add(rBump);
  [-0.33, 0.33].forEach((z) => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.13, 0.18), headMat);
    hl.position.set(1.10, 0.47, z);
    chassis.add(hl);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.13, 0.18), tailMat);
    tl.position.set(-1.02, 0.48, z);
    chassis.add(tl);
  });

  // Happy Protagonist seated inside cabin gripping steering wheel!
  const driver = new THREE.Group();
  driver.position.set(-0.14, 0.62, 0.14);
  const shirtMat = createToonMaterial(0x24949b, { outlineThickness: 0.0028 });
  const skinMat = createToonMaterial(0xf5c8a2, { outlineThickness: 0.0028 });
  const hairMat = createToonMaterial(0x4b3121, { outlineThickness: 0.0028 });

  const dTorso = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.18, 8, 12), shirtMat);
  dTorso.position.set(0, 0.10, 0);
  driver.add(dTorso);
  const dHead = new THREE.Mesh(new THREE.SphereGeometry(0.19, 16, 14), skinMat);
  dHead.position.set(0.02, 0.36, 0);
  driver.add(dHead);
  const dHair = new THREE.Mesh(new THREE.SphereGeometry(0.20, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.52), hairMat);
  dHair.position.set(0.0, 0.38, 0);
  driver.add(dHair);

  const dFace = new THREE.Mesh(
    new THREE.SphereGeometry(0.196, 16, 14, -Math.PI * 0.36, Math.PI * 0.72, Math.PI * 0.22, Math.PI * 0.56),
    new THREE.MeshBasicMaterial({ map: getFaceTexture('happy'), transparent: true, depthWrite: false })
  );
  dFace.position.copy(dHead.position);
  dFace.rotation.y = Math.PI * 0.42; // Happy ^_^ smile clearly visible out open side window toward 3/4 camera!
  dFace.userData.noOutline = true;
  driver.add(dFace);

  const wheelRim = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.018, 8, 14), trimMat);
  wheelRim.position.set(0.28, 0.20, 0);
  wheelRim.rotation.y = Math.PI / 2;
  driver.add(wheelRim);
  chassis.add(driver);

  // 4 Hero Black Compound Wheels
  const wheels = [];
  const wheelCoords = [
    [0.64, 0.29, 0.50],
    [0.64, 0.29, -0.50],
    [-0.62, 0.29, 0.50],
    [-0.62, 0.29, -0.50],
  ];
  wheelCoords.forEach(([x, y, z]) => {
    const w = createCompoundTire({ radius: 0.28, tube: 0.10, tireColor: 0x161a22, rimColor: 0xe2e8f0, spokeCount: 5 });
    w.position.set(x, y, z);
    if (z < 0) w.rotation.y = Math.PI;
    heroCar.add(w);
    wheels.push(w);
  });

  // LUMINOUS GOLDEN-CYAN 3D HEXAGONAL "ZIRAH KARBON" ARMOR OVERLAY ON FRONT-RIGHT HERO TIRE!
  const armorGroup = new THREE.Group();
  armorGroup.position.set(0.64, 0.29, 0.50);
  heroCar.add(armorGroup);

  const armorWireMat = new THREE.MeshBasicMaterial({
    color: 0xffd166,
    wireframe: true,
    transparent: true,
    opacity: 0.0,
  });
  const armorMesh = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.118, 10, 18), armorWireMat);
  armorMesh.scale.set(1, 1, 1.22);
  armorMesh.userData.noOutline = true;
  armorGroup.add(armorMesh);

  const armorAuraMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
  });
  const armorAura = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.128, 12, 24), armorAuraMat);
  armorAura.scale.set(1, 1, 1.24);
  armorAura.userData.noOutline = true;
  armorGroup.add(armorAura);

  // Golden shield sparkle motes orbiting the front black wheel when Zirah Karbon activates!
  const sparkleMat = createFlatMaterial(0xffe88a);
  const sparkles = [];
  for (let i = 0; i < 8; i++) {
    const sp = new THREE.Mesh(new THREE.OctahedronGeometry(0.038, 0), sparkleMat);
    sp.visible = false;
    sp.userData.noOutline = true;
    armorGroup.add(sp);
    sparkles.push(sp);
  }

  // =========================================================================
  // DETERMINISTIC UPDATE (t in [77.56, 88.70])
  // =========================================================================
  function update(t, camera, lightsController) {
    lightsController.setMood('goldenHour');
    const ht = t - 77.56; // 0 .. 11.14s

    // Unified Highway Speed = 4.6 m/s (camera tracks car -> road + guardrail posts + lamp poles move at exact -4.6 m/s!)
    const speed = 4.6;
    const dist = ht * speed;

    // 1. Asphalt texture scrolls at exact matched rate (road width 28m, repeat 4 => 7m per tile)
    hwAsphaltTex.offset.x = (dist / 7.0) % 1.0;

    // 2. Guardrail posts & highway lamp poles glide smoothly at the exact same speed (-dist)
    railPosts.forEach((p, idx) => {
      const span = 28.0;
      p.position.x = ((((-13 + idx * 2.0 - dist + 14) % span) + span) % span) - 14;
    });
    hwLamps.forEach((lm, idx) => {
      const span = 28.0;
      lm.position.x = ((((-10 + idx * 5.6 - dist + 14) % span) + span) % span) - 14;
    });

    // 3. Distant hills & clouds parallax smoothly slower for deep atmospheric perspective!
    hills.forEach((h) => {
      const span = 32.0;
      h.mesh.position.x = ((((h.baseX - dist * 0.16 + 16) % span) + span) % span) - 16;
    });
    cloud1.position.x = -3.2 - ht * 0.08;
    cloud2.position.x = 2.4 - ht * 0.06;

    // 4. Car subtle highway suspension + exact zero-slip black wheel spin (dist / (0.28 * 1.22))!
    chassis.position.y = Math.sin(ht * 14) * 0.009;
    const wheelAngle = dist / (0.28 * 1.22);
    wheels.forEach((w, idx) => {
      w.rotation.z = idx % 2 === 0 ? -wheelAngle : wheelAngle;
    });

    // 5. "ZIRAH KARBON" Golden-Cyan Hexagonal Shield Activates Smoothly at t = 83.00s (ht = 5.44s)!
    const armorProg = smoothstep(5.30, 6.25, ht);
    const pulse = 0.72 + 0.28 * Math.sin(ht * 6.5);
    armorMesh.rotation.z = -wheelAngle * 0.5;
    armorWireMat.opacity = armorProg * 0.88 * pulse;
    armorAuraMat.opacity = armorProg * 0.22 * pulse;

    sparkles.forEach((sp, idx) => {
      sp.visible = armorProg > 0.15;
      if (sp.visible) {
        const ang = (idx / 8) * Math.PI * 2 + ht * 2.2;
        sp.position.set(Math.cos(ang) * 0.36, Math.sin(ang) * 0.36, 0.18 + Math.sin(ht * 5 + idx) * 0.04);
        sp.scale.setScalar(armorProg * (0.65 + 0.45 * Math.sin(ht * 8 + idx)));
        sp.rotation.z = ht * 3 + idx;
      }
    });

    // Sealed Hero Low-Angle 3/4 Tracking Camera placing gleaming Zirah Karbon tire cleanly above y = 70% subtitle lane!
    const p = smoothstep(0.0, 10.5, ht);
    camera.position.set(lerp(2.45, 2.02, p), lerp(1.22, 1.12, p), lerp(4.45, 3.92, p));
    camera.lookAt(lerp(0.12, 0.26, p), lerp(0.46, 0.40, p), lerp(0.28, 0.42, p));
  }

  return { group, update };
}
