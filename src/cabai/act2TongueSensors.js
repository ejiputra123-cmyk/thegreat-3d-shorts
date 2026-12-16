import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { createToonMaterial, createFlatMaterial } from '../toonMaterials.js';
import { createCabaiRawit } from './cabaiProps.js';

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

function makeTex(canvas, rx = 1, ry = 1) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  if (rx !== 1 || ry !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(rx, ry);
  }
  tex.needsUpdate = true;
  return tex;
}

/**
 * Cute stylized soft velvet-pink papillae surface grain texture (clean scientific diorama!).
 */
function createPapillaTexture() {
  const s = 256;
  const c = document.createElement('canvas');
  c.width = s;
  c.height = s;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#E8929D';
  ctx.fillRect(0, 0, s, s);
  for (let i = 0; i < 90; i++) {
    const x = (i * 53 + 17) % s;
    const y = (i * 97 + 29) % s;
    const r = 7 + (i % 7);
    ctx.fillStyle = i % 2 === 0 ? '#F2A9B2' : '#D97B88';
    ctx.globalAlpha = 0.55;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1.0;
  return makeTex(c, 3, 3);
}

/**
 * Diegetic brushed brass machine plate texture ("MANIS", "SENSOR PANAS", etc.).
 */
function createBrassPlateTexture(text, opts = {}) {
  const { bg = '#EAB308', fg = '#1C1408', border = '#5C3A06', sub = '', fontSize = 62 } = opts;
  const w = 512;
  const h = 160;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  for (let y = 12; y < h; y += 18) ctx.fillRect(0, y, w, 4);
  ctx.strokeStyle = border;
  ctx.lineWidth = 14;
  ctx.strokeRect(7, 7, w - 14, h - 14);
  // Corner rivets
  ctx.fillStyle = border;
  [[28, 28], [w - 28, 28], [28, h - 28], [w - 28, h - 28]].forEach(([rx, ry]) => {
    ctx.beginPath();
    ctx.arc(rx, ry, 8, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `900 ${fontSize}px "Arial Black", sans-serif`;
  if (sub) {
    ctx.fillText(text, w / 2, h * 0.40, w - 70);
    ctx.font = '800 30px "Segoe UI", sans-serif';
    ctx.fillText(sub, w / 2, h * 0.74, w - 70);
  } else {
    ctx.fillText(text, w / 2, h / 2 + 2, w - 70);
  }
  return makeTex(c);
}

/**
 * Yellow-black hazard construction stripe texture for "PEDAS: KOSONG" barricade!
 */
function createHazardBarricadeTexture() {
  const w = 512;
  const h = 160;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#18181B';
  for (let x = -160; x < w + 160; x += 68) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 32, 0);
    ctx.lineTo(x - 16, h);
    ctx.lineTo(x - 48, h);
    ctx.closePath();
    ctx.fill();
  }
  // Center white nameplate box
  ctx.fillStyle = '#FFFDF5';
  ctx.strokeStyle = '#18181B';
  ctx.lineWidth = 10;
  ctx.fillRect(46, 26, w - 92, h - 52);
  ctx.strokeRect(46, 26, w - 92, h - 52);

  ctx.fillStyle = '#DC2626';
  ctx.font = '900 48px "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('PEDAS: KOSONG', w / 2, h / 2 + 2, w - 116);
  return makeTex(c);
}

/**
 * Compound 3D Capsaicin Molecule Character (glowing red-orange chemical cluster + cool black sunglasses!).
 */
function createCapsaicinCharacter() {
  const g = new THREE.Group();
  const coreMat = createToonMaterial(0xf97316, { outlineThickness: 0.0026 });
  const nodeMat = createToonMaterial(0xef4444, { outlineThickness: 0.0024 });
  const bondMat = createToonMaterial(0xfde047, { outlineThickness: 0.0018 });

  // Central glowing atom sphere + 5 bonded satellite spheres!
  const center = new THREE.Mesh(new THREE.SphereGeometry(0.14, 18, 14), coreMat);
  center.castShadow = true;
  g.add(center);

  [
    [-0.17, 0.08, -0.05, 0.078],
    [0.18, 0.06, -0.04, 0.078],
    [0.0, 0.19, -0.06, 0.068],
    [-0.13, -0.14, -0.04, 0.072],
    [0.14, -0.14, -0.05, 0.072],
  ].forEach(([nx, ny, nz, r]) => {
    const s = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), nodeMat);
    s.position.set(nx, ny, nz);
    g.add(s);
    const p = new THREE.Vector3(nx, ny, nz);
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, p.length(), 8), bondMat);
    cyl.position.copy(p).multiplyScalar(0.5);
    cyl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p.clone().normalize());
    g.add(cyl);
  });

  // Cool naughty black triangular shades right on front!
  const shadeMat = createToonMaterial(0x111827, { outlineThickness: 0.0018 });
  [-0.055, 0.055].forEach((sx) => {
    const lens = new THREE.Mesh(new RoundedBoxGeometry(0.082, 0.048, 0.024, 2, 0.01), shadeMat);
    lens.position.set(sx, 0.025, 0.132);
    lens.rotation.z = sx < 0 ? -0.12 : 0.12;
    g.add(lens);
  });
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.016, 0.02), shadeMat);
  bridge.position.set(0, 0.032, 0.134);
  g.add(bridge);

  // Mischievous smirk arc
  const smirk = new THREE.Mesh(
    new THREE.TorusGeometry(0.042, 0.008, 6, 12, Math.PI * 0.75),
    createFlatMaterial(0x18181b)
  );
  smirk.position.set(0.01, -0.035, 0.134);
  smirk.rotation.z = Math.PI * 1.15;
  g.add(smirk);

  return g;
}

/**
 * BABAK 2 (15.50s - 33.05s) — HIGH-DETAIL 3D DIORAMA:
 * MICROSCOPIC TONGUE LANDSCAPE + 5 TASTE PODIUMS + BRASS "SENSOR PANAS" ALARM TOWER!
 */
export function createCabaiAct2Scene() {
  const group = new THREE.Group();
  group.name = 'cabai_act2_tongue_sensors';

  // =========================================================================
  // 1. SHARED 3-LAYER MICROSCOPIC TONGUE LANDSCAPE + LUMINOUS NERVE ARCHES
  // =========================================================================
  const papillaTex = createPapillaTexture();
  const floorMat = createToonMaterial(0xffffff, { map: papillaTex, outline: false });
  const moundMat = createToonMaterial(0xf19ca7, { outlineThickness: 0.0024 });

  const tongueGround = new THREE.Mesh(new THREE.BoxGeometry(11.0, 0.4, 6.5), floorMat);
  tongueGround.position.set(1.5, -0.20, 0);
  tongueGround.receiveShadow = true;
  group.add(tongueGround);

  // Soft foreground & background papillae domes for tactile 3-layer organic depth!
  const papillaCoords = [
    [-2.4, -0.05, 1.35, 0.48], [-1.3, -0.06, 1.52, 0.42], [0.2, -0.05, 1.48, 0.44],
    [1.7, -0.06, 1.45, 0.46], [3.2, -0.05, 1.38, 0.45], [4.5, -0.06, 1.40, 0.48],
    [-2.2, -0.04, -1.65, 0.65], [-0.4, -0.04, -1.85, 0.72], [1.4, -0.04, -1.78, 0.68],
    [3.2, -0.04, -1.82, 0.74], [4.8, -0.04, -1.70, 0.66],
  ];
  papillaCoords.forEach(([px, py, pz, r]) => {
    const dome = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), moundMat);
    dome.scale.set(1.2, 0.42, 1.0);
    dome.position.set(px, py, pz);
    dome.receiveShadow = true;
    group.add(dome);
  });

  // Curved warm backdrop wall + luminous translucent nerve-fiber archways curving up toward the brain!
  const backWall = new THREE.Mesh(
    new THREE.PlaneGeometry(14.0, 7.5),
    createToonMaterial(0x9e3b52, { outline: false })
  );
  backWall.position.set(1.5, 2.8, -2.55);
  group.add(backWall);

  const nerveArchMat = createFlatMaterial(0xfecdd3, { transparent: true, opacity: 0.24 });
  [-1.6, 0.4, 2.4, 4.4].forEach((nx) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(nx, 0.0, -2.2),
      new THREE.Vector3(nx + 0.35, 1.8, -2.1),
      new THREE.Vector3(nx - 0.15, 3.8, -2.15),
    ]);
    const arch = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.09, 10, false), nerveArchMat);
    group.add(arch);
  });

  // =========================================================================
  // 2. SHOT 2A: 5 TASTE RECEPTOR PODIUM STATIONS + EMPTY 6TH SLOT ("PEDAS: KOSONG")
  // =========================================================================
  const podiumsGroup = new THREE.Group();
  group.add(podiumsGroup);

  const podBaseMat = createToonMaterial(0xfef3c7, { outlineThickness: 0.0028 });
  const brassMat = createToonMaterial(0xd99b26, { outlineThickness: 0.0026 });

  const tasteSpecs = [
    { key: 'MANIS', x: -1.40, z: -0.20, cue: 18.06, bg: '#F472B6', fg: '#FFFFFF' },
    { key: 'ASIN', x: -0.68, z: 0.02, cue: 18.70, bg: '#38BDF8', fg: '#0F172A' },
    { key: 'ASAM', x: 0.04, z: 0.14, cue: 19.34, bg: '#FACC15', fg: '#18181B' },
    { key: 'PAHIT', x: 0.76, z: 0.02, cue: 19.86, bg: '#78350F', fg: '#FFFFFF' },
    { key: 'GURIH', x: 1.48, z: -0.20, cue: 20.38, bg: '#FB923C', fg: '#18181B' },
  ];

  function buildTasteIcon(key) {
    const ig = new THREE.Group();
    if (key === 'MANIS') {
      // Frosted pink glazed 3D Donut + sprinkles!
      const dough = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.068, 12, 22), createToonMaterial(0xe0a25a, { outlineThickness: 0.0024 }));
      dough.rotation.x = Math.PI / 2;
      dough.position.y = 0.08;
      ig.add(dough);
      const glaze = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.062, 10, 20), createToonMaterial(0xf472b6, { outline: false }));
      glaze.rotation.x = Math.PI / 2;
      glaze.position.y = 0.105;
      ig.add(glaze);
      [0, 1.2, 2.5, 3.8, 5.1].forEach((a, idx) => {
        const sp = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.015, 0.015), createFlatMaterial(idx % 2 === 0 ? 0xfef08a : 0x67e8f9));
        sp.position.set(Math.cos(a) * 0.16, 0.165, Math.sin(a) * 0.16);
        sp.rotation.y = a;
        ig.add(sp);
      });
    } else if (key === 'ASIN') {
      // Faceted glass Salt Shaker + silver perforated cap!
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.115, 0.25, 8), createToonMaterial(0xf1f5f9, { outlineThickness: 0.0024 }));
      body.position.y = 0.125;
      ig.add(body);
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.092, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), createToonMaterial(0x94a3b8, { outlineThickness: 0.0022 }));
      cap.position.y = 0.25;
      ig.add(cap);
    } else if (key === 'ASAM') {
      // Bright yellow-green 3D Lemon Wedge!
      const rind = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.09, 18, 1, false, 0, Math.PI), createToonMaterial(0xfacc15, { outlineThickness: 0.0024 }));
      rind.rotation.z = Math.PI / 2;
      rind.position.y = 0.12;
      ig.add(rind);
      const flesh = new THREE.Mesh(new THREE.CircleGeometry(0.145, 16, 0, Math.PI), createFlatMaterial(0xfef9c3));
      flesh.position.set(0.048, 0.12, 0);
      flesh.rotation.y = Math.PI / 2;
      ig.add(flesh);
    } else if (key === 'PAHIT') {
      // Ceramic Coffee Mug with dark espresso + handle!
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.098, 0.22, 16), createToonMaterial(0xf8fafc, { outlineThickness: 0.0024 }));
      cup.position.y = 0.11;
      ig.add(cup);
      const coffee = new THREE.Mesh(new THREE.CircleGeometry(0.10, 14), createFlatMaterial(0x451a03));
      coffee.rotation.x = -Math.PI / 2;
      coffee.position.y = 0.222;
      ig.add(coffee);
      const handle = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.018, 8, 14, Math.PI), createToonMaterial(0xf8fafc, { outlineThickness: 0.0020 }));
      handle.rotation.z = -Math.PI / 2;
      handle.position.set(0.115, 0.11, 0);
      ig.add(handle);
    } else {
      // Warm Ceramic Savoury Broth Bowl + green scallions!
      const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.16, 18, 12, 0, Math.PI * 2, Math.PI * 0.42, Math.PI * 0.58), createToonMaterial(0xea580c, { outlineThickness: 0.0024 }));
      bowl.position.y = 0.16;
      ig.add(bowl);
      const soup = new THREE.Mesh(new THREE.CircleGeometry(0.145, 16), createFlatMaterial(0xfbbf24));
      soup.rotation.x = -Math.PI / 2;
      soup.position.y = 0.19;
      ig.add(soup);
      [-0.04, 0.05, 0.0].forEach((sx, k) => {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.008, 6, 10), createFlatMaterial(0x16a34a));
        ring.rotation.x = Math.PI / 2;
        ring.position.set(sx, 0.196, (k - 1) * 0.04);
        ig.add(ring);
      });
    }
    return ig;
  }

  const tastePodiums = [];
  tasteSpecs.forEach((sp) => {
    const pg = new THREE.Group();
    pg.position.set(sp.x, 0.0, sp.z);
    podiumsGroup.add(pg);

    // Multi-part pedestal: brass plinth + cream column + glowing top ring + diegetic nameplate!
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.30, 0.10, 18), brassMat);
    plinth.position.y = 0.05;
    plinth.castShadow = true;
    pg.add(plinth);

    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.22, 0.68, 18), podBaseMat);
    col.position.y = 0.44;
    col.castShadow = true;
    pg.add(col);

    const topCap = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.23, 0.08, 18), brassMat);
    topCap.position.y = 0.80;
    pg.add(topCap);

    // Diegetic brass nameplate mounted high on pedestal front collar (100% ABOVE y=64% subtitle lane!)
    const plate = new THREE.Mesh(
      new THREE.PlaneGeometry(0.42, 0.15),
      createFlatMaterial(0xffffff, { map: createBrassPlateTexture(sp.key, { bg: sp.bg, fg: sp.fg, border: '#18181B', fontSize: 72 }) })
    );
    plate.position.set(0, 0.68, 0.225);
    pg.add(plate);

    // Glowing halo ring that lights up when spoken!
    const glowMat = createFlatMaterial(0xfef08a, { transparent: true, opacity: 0.0, depthWrite: false });
    const glowRing = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.024, 8, 22), glowMat);
    glowRing.rotation.x = Math.PI / 2;
    glowRing.position.y = 0.86;
    pg.add(glowRing);

    const icon = buildTasteIcon(sp.key);
    icon.position.y = 0.86;
    pg.add(icon);

    tastePodiums.push({ group: pg, icon, glowMat, cue: sp.cue });
  });

  // 6th Empty Slot with Yellow-Black Construction Barricade ("PEDAS: KOSONG")!
  const emptySlotGroup = new THREE.Group();
  emptySlotGroup.position.set(2.26, 0.0, -0.04);
  podiumsGroup.add(emptySlotGroup);

  const emptyBase = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.09, 18), createToonMaterial(0x64748b, { outlineThickness: 0.0024 }));
  emptyBase.position.y = 0.045;
  emptySlotGroup.add(emptyBase);

  // Sawhorse legs + hazard plank ("PEDAS: KOSONG") standing cleanly in Hero Zone!
  const legMat = createToonMaterial(0x334155, { outlineThickness: 0.0022 });
  [-0.32, 0.32].forEach((lx) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.92, 0.06), legMat);
    post.position.set(lx, 0.46, 0);
    post.castShadow = true;
    emptySlotGroup.add(post);
  });
  const barricadeBoard = new THREE.Mesh(
    new RoundedBoxGeometry(0.92, 0.30, 0.06, 2, 0.015),
    createToonMaterial(0xfacc15, { outlineThickness: 0.0026 })
  );
  barricadeBoard.position.set(0, 0.84, 0);
  emptySlotGroup.add(barricadeBoard);
  const barricadeFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.88, 0.27),
    createFlatMaterial(0xffffff, { map: createHazardBarricadeTexture() })
  );
  barricadeFace.position.set(0, 0.84, 0.034);
  emptySlotGroup.add(barricadeFace);

  // =========================================================================
  // 3. SHOT 2B: BRASS "SENSOR PANAS" ALARM TOWER + STEAMING KETTLE + CAPSAICIN HACK!
  // =========================================================================
  const towerZone = new THREE.Group();
  towerZone.position.set(4.15, 0.0, 0.0);
  group.add(towerZone);

  const bronzeMat = createToonMaterial(0xb47824, { outlineThickness: 0.0030 });
  const darkMetalMat = createToonMaterial(0x334155, { outlineThickness: 0.0026 });

  // Compound 12+ sub-part Mechanical Brass Heat-Sensor Tower!
  const tBase = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.54, 0.18, 8), darkMetalMat);
  tBase.position.y = 0.09;
  tBase.castShadow = true;
  towerZone.add(tBase);

  const tColumn = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 1.05, 16), bronzeMat);
  tColumn.position.y = 0.70;
  tColumn.castShadow = true;
  towerZone.add(tColumn);

  // Brass flange rings
  [0.24, 1.22].forEach((ry) => {
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.40, 0.40, 0.07, 16), darkMetalMat);
    ring.position.y = ry;
    towerZone.add(ring);
  });

  // Diegetic Brass Nameplate ("SENSOR PANAS") mounted high right under red alarm dome (100% ABOVE y=64% subtitles!)
  const sensorPlate = new THREE.Mesh(
    new THREE.PlaneGeometry(0.68, 0.22),
    createFlatMaterial(0xffffff, { map: createBrassPlateTexture('SENSOR PANAS', { bg: '#FDE047', fg: '#1C1408', border: '#5C3A06', fontSize: 52 }) })
  );
  sensorPlate.position.set(0, 1.06, 0.385);
  towerZone.add(sensorPlate);

  // Side Lock Socket where Capsaicin plugs in!
  const socketRing = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.036, 10, 18), darkMetalMat);
  socketRing.rotation.y = Math.PI / 2;
  socketRing.position.set(-0.36, 0.96, 0.05);
  towerZone.add(socketRing);

  // Glowing Red Glass Alarm Dome on Top of Tower!
  const alarmDomeMat = createToonMaterial(0x991b1b, { outlineThickness: 0.0028 });
  const alarmDome = new THREE.Mesh(
    new THREE.SphereGeometry(0.28, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.55),
    alarmDomeMat
  );
  alarmDome.position.y = 1.24;
  towerZone.add(alarmDome);

  const alarmHaloMat = createFlatMaterial(0xff3b30, { transparent: true, opacity: 0.0, depthWrite: false });
  const alarmHalo = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 12), alarmHaloMat);
  alarmHalo.position.y = 1.38;
  towerZone.add(alarmHalo);

  // Heavy Nerve Cable snaking upward from tower top toward Brain!
  const cableCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.28, 1.12, -0.05),
    new THREE.Vector3(0.75, 1.48, -0.35),
    new THREE.Vector3(0.55, 2.35, -0.65),
    new THREE.Vector3(0.85, 3.40, -0.85),
  ]);
  const cableMat = createToonMaterial(0x475569, { outlineThickness: 0.0024 });
  const nerveCable = new THREE.Mesh(new THREE.TubeGeometry(cableCurve, 32, 0.065, 10, false), cableMat);
  towerZone.add(nerveCable);

  // 5 Glowing Red Electric Signal Pulses racing up the nerve cable once hacked!
  const signalPulses = [];
  const pulseMat = createFlatMaterial(0xff3b30);
  for (let i = 0; i < 5; i++) {
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), pulseMat);
    p.visible = false;
    towerZone.add(p);
    signalPulses.push({ mesh: p, offset: i * 0.20 });
  }

  // Cute Miniature Boiling Kettle on Side Reference Plinth ("menyentuh air mendidih")!
  const kettleGroup = new THREE.Group();
  kettleGroup.position.set(0.76, 0.0, 0.24);
  towerZone.add(kettleGroup);

  const kPlinth = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.34, 14), darkMetalMat);
  kPlinth.position.y = 0.17;
  kettleGroup.add(kPlinth);
  const kBody = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 12), createToonMaterial(0xdc2626, { outlineThickness: 0.0024 }));
  kBody.scale.set(1.1, 0.85, 1.1);
  kBody.position.y = 0.46;
  kettleGroup.add(kBody);
  const kSpout = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.045, 0.16, 8), createToonMaterial(0xdc2626, { outlineThickness: 0.0020 }));
  kSpout.position.set(-0.18, 0.52, 0);
  kSpout.rotation.z = 0.85;
  kettleGroup.add(kSpout);
  const kHandle = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.022, 8, 16, Math.PI), darkMetalMat);
  kHandle.position.y = 0.54;
  kettleGroup.add(kHandle);
  const kSteam = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 8), createFlatMaterial(0xffffff, { transparent: true, opacity: 0.72 }));
  kSteam.position.set(-0.26, 0.68, 0);
  kettleGroup.add(kSteam);

  // Floating Chili Pod overhead + Naughty 3D Capsaicin Molecule positioned cleanly inside left margin!
  const topChili = createCabaiRawit(1.38, 0xe11d24);
  topChili.position.set(-0.46, 2.26, 0.14);
  topChili.rotation.z = 0.85;
  towerZone.add(topChili);

  const capsaicin = createCapsaicinCharacter();
  capsaicin.position.set(-0.46, 2.02, 0.20);
  capsaicin.scale.setScalar(0.001);
  towerZone.add(capsaicin);

  const _domeOff = new THREE.Color(0x991b1b);
  const _domeOn = new THREE.Color(0xff3b30);

  // =========================================================================
  // DETERMINISTIC UPDATE (t in [15.50, 33.05])
  // =========================================================================
  function update(t, camera, lights, setWhipBlur) {
    lights.setMood('tongueWarm', 1.0);

    // -----------------------------------------------------------------------
    // SHOT 2A (15.50 - 22.50s): 3/4 Pan Across 5 Taste Podiums -> "PEDAS: KOSONG"!
    // -----------------------------------------------------------------------
    if (t < 22.50) {
      const lt = t - 15.50;
      const inP = Math.min(1, lt / 0.28);
      const whipInX = (1 - easeInOutCubic(inP)) * -3.5;
      setWhipBlur(inP < 1 ? Math.sin(inP * Math.PI) * 26 : 0);

      // Smooth 3/4 diorama pan from left podiums (MANIS) -> right empty slot (PEDAS: KOSONG) 100% centered & ABOVE subtitles!
      const panP = easeInOutCubic(Math.max(0, Math.min(1, (t - 16.50) / 5.20)));
      const focusX = THREE.MathUtils.lerp(-0.95, 2.15, panP);
      camera.position.set(focusX + 0.78 + whipInX, 1.54, 3.68);
      camera.lookAt(focusX + whipInX * 0.65, 0.66, 0.0);

      // Light up & bounce each taste podium right as the narrator names it!
      tastePodiums.forEach((tp) => {
        const dt = t - tp.cue;
        const active = dt >= 0;
        const bounce = active && dt < 0.65 ? Math.sin((dt / 0.65) * Math.PI) * 0.22 : 0;
        tp.icon.position.y = 0.86 + bounce + Math.sin(t * 3.0 + tp.cue) * 0.025;
        tp.icon.rotation.y = t * 1.1 + tp.cue;
        tp.glowMat.opacity = active ? 0.78 + Math.sin(t * 7.0) * 0.15 : 0.0;
      });
      return;
    }

    // -----------------------------------------------------------------------
    // SHOT 2B (22.50 - 33.05s): 3/4 Brass "SENSOR PANAS" Tower + Capsaicin Molecule Hack!
    // -----------------------------------------------------------------------
    const lt = t - 22.50;
    let whipX = 0;
    if (t >= 32.67) {
      const wp = easeInOutCubic((t - 32.67) / 0.38);
      whipX = wp * 5.8;
      setWhipBlur(Math.sin(wp * Math.PI) * 38);
    } else {
      setWhipBlur(0);
    }

    // Smooth 3/4 dolly right onto the Brass Heat-Sensor Tower (lifting plate & capsaicin cleanly ABOVE subtitles!)
    const arriveP = easeInOutCubic(Math.min(1, lt / 0.95));
    const camX = THREE.MathUtils.lerp(2.90, 5.08, arriveP) + whipX;
    const camZ = THREE.MathUtils.lerp(3.68, 3.78, arriveP);
    camera.position.set(camX, 1.62, camZ);
    camera.lookAt(THREE.MathUtils.lerp(2.15, 4.18, arriveP) + whipX * 0.72, 0.88, 0.0);

    // Floating chili pod overhead gently bobbing
    topChili.position.y = 2.26 + Math.sin(t * 2.8) * 0.05;
    topChili.rotation.y = t * 0.9;

    // Kettle steam bobbing
    const ks = (t * 1.1) % 1.0;
    kSteam.position.set(-0.24 - ks * 0.08, 0.64 + ks * 0.28, 0);
    kSteam.scale.setScalar(0.5 + Math.sin(ks * Math.PI) * 0.8);

    // Capsaicin Molecule leaps out of chili (23.8s) -> arcs down & KLIK! plugs into Sensor Socket (26.85s)!
    const hacked = t >= 26.95;
    if (t < 23.60) {
      capsaicin.scale.setScalar(0.001);
    } else if (t < 26.95) {
      const pop = easeOutBack(Math.min(1, (t - 23.60) / 0.40));
      capsaicin.scale.setScalar(Math.max(0.001, pop * 1.15));
      const jumpP = easeInOutCubic(Math.max(0, (t - 25.40) / 1.55));
      capsaicin.position.set(
        THREE.MathUtils.lerp(-0.46, -0.44, jumpP),
        THREE.MathUtils.lerp(1.94, 0.98, jumpP) + Math.sin(jumpP * Math.PI) * 0.35,
        THREE.MathUtils.lerp(0.20, 0.14, jumpP)
      );
      capsaicin.rotation.y = Math.sin(t * 3.5) * 0.28;
    } else {
      // Plugged firmly into Sensor Socket, vibrating triumphantly!
      capsaicin.scale.setScalar(1.15);
      capsaicin.position.set(-0.44, 0.96 + Math.sin(t * 18.0) * 0.015, 0.14);
      capsaicin.rotation.y = 0.35;
    }

    // Alarm Dome flashes bright fiery red & electric pulses race up the nerve cable once hacked!
    if (hacked) {
      const flash = 0.5 + 0.5 * Math.sin((t - 26.95) * 16.0);
      alarmDomeMat.color.copy(_domeOff).lerp(_domeOn, 0.55 + flash * 0.45);
      alarmHaloMat.opacity = 0.25 + flash * 0.45;
      alarmHalo.scale.setScalar(1.0 + flash * 0.22);

      signalPulses.forEach((sp) => {
        sp.mesh.visible = true;
        const u = ((t - 26.95) * 0.85 + sp.offset) % 1.0;
        const pt = cableCurve.getPoint(u);
        sp.mesh.position.copy(pt);
      });
    } else {
      alarmDomeMat.color.copy(_domeOff);
      alarmHaloMat.opacity = 0.0;
      signalPulses.forEach((sp) => (sp.mesh.visible = false));
    }
  }

  return { group, update };
}
