import * as THREE from 'three';
import { createToonMaterial, createFlatMaterial } from '../toonMaterials.js';
import { createHoneycombWallTexture, createMaduSignTexture } from './maduTextures.js';
import {
  createCompoundBee,
  createCartoonBacterium,
  createDiegeticHiveSign,
} from './maduProps.js';

function clamp01(x) { return Math.max(0, Math.min(1, x)); }
function smoothstep(a, b, x) { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); }
function lerp(a, b, t) { return a + (b - a) * t; }

/**
 * ACT 3 (41.86s - 57.20s):
 * - Shot 3A (41.86s - 48.64s): Beehive Fortress Hallway — Natural Acidity (pH 3.8)!
 *     Physical 3D Brass pH Meter planted into a glowing amber honey canal bearing plate
 *     "2. ASAM ALAMI (pH 3.8)"; two green spoilage microbes try to sneak in and recoil
 *     bouncing backward in panic from the glowing amber-orange acidic aura!
 * - Shot 3B (48.64s - 57.20s): Bee Enzyme Station & Hydrogen Peroxide Bubbles!
 *     Cute 3D Scientist Bee wearing mini glasses squeezes glowing cyan drops from a dropper
 *     labeled "ENZIM" into honey beneath plate "3. HIDROGEN PEROKSIDA" -> sparkling 3D cyan
 *     antiseptic bubbles POP-POP! zapping remaining germs into clean stars!
 */
export function createMaduAct3Scene() {
  const group = new THREE.Group();
  group.name = 'madu_act3_acid_and_peroxide';

  // Continuous 3D Golden Honeycomb Corridor (covers BOTH Shot 3A left & Shot 3B right!)
  const hiveWallMat = createToonMaterial(0xffffff, {
    map: createHoneycombWallTexture(),
    outlineThickness: 0.0001,
  });
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(20, 8.0, 0.3), hiveWallMat);
  backWall.position.set(1.8, 3.4, -3.2);
  backWall.receiveShadow = true;
  backWall.userData.noOutline = true;
  group.add(backWall);

  const waxMat = createToonMaterial(0xe8a825, { outlineThickness: 0.0028 });
  const waxDarkMat = createToonMaterial(0xc47910, { outlineThickness: 0.0028 });
  const honeyCanalMat = createToonMaterial(0xd97706, { outlineThickness: 0.0022 });

  // Foreground & background wax ledges framing a central golden honey canal!
  const fgLedge = new THREE.Mesh(new THREE.BoxGeometry(20, 0.45, 2.2), waxMat);
  fgLedge.position.set(1.8, 0.22, 1.85);
  fgLedge.receiveShadow = true;
  group.add(fgLedge);

  const bgLedge = new THREE.Mesh(new THREE.BoxGeometry(20, 0.45, 2.4), waxMat);
  bgLedge.position.set(1.8, 0.22, -1.95);
  bgLedge.receiveShadow = true;
  group.add(bgLedge);

  const honeyCanal = new THREE.Mesh(new THREE.BoxGeometry(20, 0.32, 1.75), honeyCanalMat);
  honeyCanal.position.set(1.8, 0.16, -0.05);
  honeyCanal.receiveShadow = true;
  group.add(honeyCanal);

  // =========================================================================
  // LEFT CHAMBER (Shot 3A, x ~ 0): BRASS pH 3.8 METER + ACID AURA + BOUNCING MICROBES!
  // =========================================================================
  const brassMat = createToonMaterial(0xd4a648, { outlineThickness: 0.0028 });
  const darkMetalMat = createToonMaterial(0x374151, { outlineThickness: 0.0026 });

  const phMeter = new THREE.Group();
  phMeter.position.set(-0.22, 0.30, -0.52);
  group.add(phMeter);

  const probe = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.04, 0.85, 12), darkMetalMat);
  probe.position.y = 0.28;
  phMeter.add(probe);

  const meterBody = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.54, 0.24), brassMat);
  meterBody.position.y = 0.92;
  meterBody.castShadow = true;
  phMeter.add(meterBody);

  const phFaceMat = createFlatMaterial(0xffffff, {
    map: createMaduSignTexture('pH 3.8', 'ASAM!', { bgTop: '#fef08a', bgBot: '#f59e0b', border: '#9a3412', text1: '#b91c1c', text2: '#7c2d12' }),
  });
  const phScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.42), phFaceMat);
  phScreen.position.set(0, 0.92, 0.125);
  phScreen.userData.noOutline = true;
  phMeter.add(phScreen);

  // Diegetic Hive Sign: "2. ASAM ALAMI (pH 3.8)" cleanly in y = 18%-32%!
  const sign2 = createDiegeticHiveSign('2. ASAM ALAMI', '(pH 3.8)', 1.62, 0.58);
  sign2.position.set(0.0, 2.38, -1.55);
  group.add(sign2);

  // Pulsing Orange-Yellow Acidic Aura Rings radiating from honey canal!
  const auraMat = new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.55, depthWrite: false });
  const acidRings = [];
  for (let i = 0; i < 3; i++) {
    const r = new THREE.Mesh(new THREE.TorusGeometry(0.55 + i * 0.25, 0.032, 8, 24), auraMat);
    r.rotation.x = Math.PI / 2;
    r.position.set(0.12, 0.36 + i * 0.08, 0.0);
    r.userData.noOutline = true;
    group.add(r);
    acidRings.push(r);
  }

  // Two Sneaky Green Microbes recoiling in panic from the acidic honey!
  const acidGerm1 = createCartoonBacterium(0.95);
  acidGerm1.root.position.set(0.72, 0.68, 0.55);
  group.add(acidGerm1.root);

  const acidGerm2 = createCartoonBacterium(0.85);
  acidGerm2.root.position.set(-0.92, 0.66, 0.68);
  group.add(acidGerm2.root);

  // =========================================================================
  // RIGHT CHAMBER (Shot 3B, x ~ 4.4): SCIENTIST BEE + ENZIM PIPETTE + PEROXIDE BUBBLES!
  // =========================================================================
  const rx = 4.4;

  // Diegetic Hive Sign: "3. HIDROGEN PEROKSIDA" cleanly in y = 18%-32%!
  const sign3 = createDiegeticHiveSign('3. HIDROGEN', 'PEROKSIDA', 1.64, 0.58, {
    bgTop: '#dbeafe',
    bgBot: '#93c5fd',
    border: '#1d4ed8',
    text1: '#1e3a8a',
    text2: '#0369a1',
  });
  sign3.position.set(rx, 2.38, -1.55);
  group.add(sign3);

  // Scientist Bee wearing cute mini round glasses hovering above honey canal!
  const sciBee = createCompoundBee({ scale: 1.15, withGlasses: true });
  sciBee.root.position.set(rx - 0.72, 1.56, 0.05);
  sciBee.root.rotation.y = -0.25;
  group.add(sciBee.root);

  // Glass Dropper Pipette ("ENZIM") tilted beneath the Scientist Bee squeezing glowing cyan drops!
  const pipetteGroup = new THREE.Group();
  pipetteGroup.position.set(rx - 0.12, 1.48, 0.14);
  pipetteGroup.rotation.z = -0.45;
  group.add(pipetteGroup);

  const bulbMat = createToonMaterial(0x0ea5e9, { outlineThickness: 0.0024 });
  const glassMat = createToonMaterial(0xe0f2fe, { transparent: true, opacity: 0.55, outlineThickness: 0.0024 });
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), bulbMat);
  bulb.position.y = 0.28;
  pipetteGroup.add(bulb);
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.035, 0.48, 12), glassMat);
  pipetteGroup.add(tube);
  const enzTag = createDiegeticHiveSign('ENZIM', '', 0.62, 0.26, {
    bgTop: '#e0f2fe', bgBot: '#7dd3fc', border: '#0284c7', text1: '#0c4a6e',
  });
  enzTag.position.set(0, 0.06, 0.14);
  pipetteGroup.add(enzTag);

  // Falling glowing cyan enzyme drop
  const enzDrop = new THREE.Mesh(new THREE.SphereGeometry(0.062, 10, 8), createFlatMaterial(0x38bdf8));
  enzDrop.scale.set(0.85, 1.35, 0.85);
  group.add(enzDrop);

  // 14 Sparkling Blue-White Antiseptic Hydrogen Peroxide Bubbles!
  const bubbleMat = createToonMaterial(0xbae6fd, { transparent: true, opacity: 0.84, outlineThickness: 0.002 });
  const bubbles = [];
  for (let i = 0; i < 14; i++) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.08 + (i % 4) * 0.028, 12, 10), bubbleMat);
    group.add(b);
    bubbles.push(b);
  }

  // Two remaining germs getting POP-POP! zapped into clean sparkling cyan stars!
  const perpGerm1 = createCartoonBacterium(0.92);
  perpGerm1.root.position.set(rx + 0.65, 0.72, 0.35);
  group.add(perpGerm1.root);

  const perpGerm2 = createCartoonBacterium(0.84);
  perpGerm2.root.position.set(rx + 0.22, 0.68, 0.78);
  group.add(perpGerm2.root);

  const starMat = createFlatMaterial(0x7dd3fc);
  const zapStars = [];
  for (let i = 0; i < 6; i++) {
    const st = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), starMat);
    st.visible = false;
    st.userData.noOutline = true;
    group.add(st);
    zapStars.push(st);
  }

  // =========================================================================
  // DETERMINISTIC UPDATE (t in [41.86, 57.20])
  // =========================================================================
  function update(t, camera, lightsController) {
    lightsController.setMood('hiveGold');
    const lt = t - 41.86; // 0 .. 15.34s

    // Smooth camera truck from Left Acid Chamber (x = 0) -> Right Peroxide Chamber (x = 4.4) around t = 48.3s-49.4s!
    const truck = smoothstep(6.2, 7.6, lt);

    // --- SHOT 3A Animations (Acid pH 3.8 + Recoiling Microbes) ---
    acidRings.forEach((r, idx) => {
      const ph = (lt * 0.9 + idx / 3) % 1.0;
      r.scale.setScalar(0.65 + ph * 1.15);
      r.position.y = 0.34 + ph * 0.45;
    });

    // Germs approach canal (0..2.2s) then bounce/recoil backward in panic!
    const recoil = smoothstep(2.0, 3.1, lt);
    acidGerm1.setWiggle(lt);
    acidGerm1.root.position.set(lerp(0.65, 1.05, recoil), 0.68 + Math.sin(recoil * Math.PI) * 0.55, lerp(0.45, 0.92, recoil));
    acidGerm1.root.rotation.z = recoil * -0.45 + Math.sin(lt * 20) * 0.08 * recoil;

    acidGerm2.setWiggle(lt + 1.2);
    acidGerm2.root.position.set(lerp(-0.82, -1.18, recoil), 0.66 + Math.sin(recoil * Math.PI) * 0.48, lerp(0.52, 0.95, recoil));
    acidGerm2.root.rotation.z = recoil * 0.45 + Math.sin(lt * 22) * 0.08 * recoil;

    // --- SHOT 3B Animations (Scientist Bee + Enzim Drops + Peroxide Bubbles Zapping Germs!) ---
    const bt = Math.max(0, lt - 6.6); // 0 .. 8.74s
    sciBee.setFlap(lt * 44.0);
    sciBee.root.position.y = 1.56 + Math.sin(lt * 4.5) * 0.07;

    const dropPh = (bt * 1.45) % 1.0;
    enzDrop.position.set(rx - 0.02, lerp(1.18, 0.36, dropPh * dropPh), 0.14);

    // Expanding antiseptic peroxide bubbles sweeping rightward!
    bubbles.forEach((b, idx) => {
      const ph = (bt * 0.85 + idx / 14) % 1.0;
      const spreadX = (idx % 5 - 1.5) * 0.38;
      b.position.set(
        rx - 0.15 + spreadX + ph * 0.85,
        0.38 + ph * 1.35,
        ((idx % 3) - 1) * 0.32 + 0.18
      );
      b.scale.setScalar(Math.sin(ph * Math.PI) * 1.15);
    });

    // Germs shrink & POP! into clean cyan stars around bt = 4.5s (t = 53.0s)
    const zap1 = smoothstep(4.0, 4.9, bt);
    const zap2 = smoothstep(4.8, 5.7, bt);
    perpGerm1.setWiggle(lt);
    perpGerm1.setShrivel(zap1);
    perpGerm1.root.scale.setScalar(Math.max(0.001, (1 - zap1) * 0.92));

    perpGerm2.setWiggle(lt + 0.9);
    perpGerm2.setShrivel(zap2);
    perpGerm2.root.scale.setScalar(Math.max(0.001, (1 - zap2) * 0.84));

    zapStars.forEach((st, idx) => {
      const show = bt >= 4.2;
      st.visible = show;
      if (show) {
        const ang = (idx / 6) * Math.PI * 2 + bt * 2.2;
        st.position.set(rx + 0.45 + Math.cos(ang) * 0.48, 0.82 + Math.sin(ang) * 0.38, 0.45);
        st.rotation.z = bt * 4.5 + idx;
        st.scale.setScalar(0.65 + 0.45 * Math.sin(bt * 8 + idx));
      }
    });

    // Sealed 3/4 Camera tracking Left Acid Chamber -> Right Peroxide Enzyme Chamber!
    const camX = lerp(1.42, rx + 1.32, truck);
    camera.position.set(camX, 2.22, 4.95);
    camera.lookAt(lerp(0.02, rx + 0.05, truck), 1.18, -0.10);
  }

  return { group, update };
}
