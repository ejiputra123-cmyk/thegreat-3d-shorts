import * as THREE from 'three';
import {
  createToonMaterial,
  createSoftContactShadow,
  createLightHaloSprite,
} from '../toonMaterials.js';
import {
  createCobblestoneTexture,
  createGrassTexture,
  createWoodPlankTexture,
} from './setirTextures.js';
import {
  createSetirCharacterRig,
  createHorseRig,
  createMedievalSword3D,
} from './setirRig.js';
import {
  createDiegeticSignpost3D,
  createCompoundTree3D,
  createCloudPuff3D,
} from './setirProps.js';

function clamp01(x) { return Math.max(0, Math.min(1, x)); }
function smoothstep(a, b, x) { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); }
function lerp(a, b, t) { return a + (b - a) * t; }

/**
 * BABAK 2 (12.74s - 33.00s) — Jalan Batu Zaman Kuno: Kesatria Berkuda & Pedang Tangan Kanan
 *
 * Beat 2A (12.74s - 29.20s): Narrow medieval cobblestone road. Two mounted knights pass each
 *   other strictly on their LEFT sides so both RIGHT-HAND swords face the center cleanly!
 * Beat 2B (29.20s - 33.00s): Camera pans cleanly to the roadside staging clearing where a
 *   knight mounts his horse from the LEFT side without his left-hip scabbard getting caught!
 */
export function createSetirAct2Scene() {
  const group = new THREE.Group();
  group.name = 'setir_act2_medieval_knights';

  // 1. Lush Medieval Meadow Ground & Narrow Cobblestone Road (y = 0.000)
  const grassMat = createToonMaterial(0xffffff, {
    map: createGrassTexture('#588f40', 8, 8),
    roughness: 0.92,
    outlineThickness: 0.0001,
  });
  const ground = new THREE.Mesh(new THREE.BoxGeometry(36, 0.40, 34), grassMat);
  ground.position.set(0, -0.215, -4);
  ground.receiveShadow = true;
  ground.userData.noOutline = true;
  group.add(ground);

  const cobbleMat = createToonMaterial(0xffffff, {
    map: createCobblestoneTexture(1.6, 8),
    roughness: 0.88,
    outlineThickness: 0.0001,
  });
  const road = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.08, 24), cobbleMat);
  road.position.set(0, -0.04, -2.5);
  road.receiveShadow = true;
  road.userData.noOutline = true;
  group.add(road);

  // Subtle stone curbing & wooden fences lining the medieval road
  const stoneMat = createToonMaterial(0x8c877d, { roughness: 0.90, outlineThickness: 0.0024 });
  const woodMat = createToonMaterial(0xffffff, {
    map: createWoodPlankTexture('#7a4e2c', 1, 1),
    roughness: 0.88,
    outlineThickness: 0.0024,
  });

  // Left & Right rustic split-rail fences (gap on right side at z = -1..+2 for Beat 2B clearing!)
  for (let z = -9; z <= 4; z += 1.8) {
    [-1.62, 1.62].forEach((fx) => {
      if (fx > 0 && z > -2.5 && z < 2.2) return; // open clearing for Beat 2B mounting demo
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.68, 0.11), woodMat);
      post.position.set(fx, 0.34, z);
      post.castShadow = true;
      group.add(post);
      if (z < 3.5) {
        [0.24, 0.50].forEach((ry) => {
          const rail = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.07, 1.82), woodMat);
          rail.position.set(fx, ry, z + 0.9);
          rail.castShadow = true;
          group.add(rail);
        });
      }
    });
  }

  // Compound Rocks & Grass Tufts along foreground/midground edges
  [
    [-1.95, 1.4, 0.28],
    [1.92, 1.6, 0.24],
    [-2.15, -3.2, 0.34],
    [2.15, -4.6, 0.30],
    [4.4, -1.6, 0.32],
  ].forEach(([rx, rz, r]) => {
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), stoneMat);
    rock.scale.set(1.2, 0.72, 1.0);
    rock.position.set(rx, r * 0.45, rz);
    rock.castShadow = true;
    group.add(rock);
  });

  // 2. Compound Oak & Pine Trees framing both sides of the countryside
  [
    [-2.85, -5.8, 'oak', 1.05],
    [-3.15, -1.4, 'pine', 1.08],
    [-2.75, 2.5, 'oak', 0.92],
    [2.85, -6.2, 'pine', 1.12],
    [3.15, -3.5, 'oak', 0.98],
    [6.1, -3.2, 'oak', 1.05],
    [6.4, 0.8, 'pine', 0.96],
  ].forEach(([tx, tz, kind, sc]) => {
    const tree = createCompoundTree3D(kind, sc);
    tree.position.set(tx, 0.0, tz);
    group.add(tree);
  });

  // 3. Distant Medieval Castle on Rolling Green Hill (Background Storytelling!)
  const castleGroup = new THREE.Group();
  castleGroup.position.set(-0.6, 0.9, -13.5);
  const castleHill = new THREE.Mesh(
    new THREE.SphereGeometry(5.6, 18, 14),
    createToonMaterial(0x4f873f, { roughness: 0.92, outlineThickness: 0.0020 })
  );
  castleHill.scale.set(1.5, 0.48, 0.9);
  castleHill.position.set(0, -1.4, 0);
  castleGroup.add(castleHill);

  const castleWallMat = createToonMaterial(0xcbd1d9, { roughness: 0.86, outlineThickness: 0.0026 });
  const roofBlueMat = createToonMaterial(0x1e40af, { roughness: 0.80, outlineThickness: 0.0026 });
  const keep = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.2, 1.6), castleWallMat);
  keep.position.set(0, 1.1, 0);
  castleGroup.add(keep);
  [[-1.25, 0.6], [1.25, 0.6], [0, -0.5]].forEach(([tx, tz], idx) => {
    const h = idx === 2 ? 3.2 : 2.6;
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.52, h, 14), castleWallMat);
    tower.position.set(tx, h * 0.5, tz);
    castleGroup.add(tower);
    const spire = new THREE.Mesh(new THREE.ConeGeometry(0.62, 1.1, 14), roofBlueMat);
    spire.position.set(tx, h + 0.55, tz);
    castleGroup.add(spire);
  });
  group.add(castleGroup);

  // Rolling side hills & fluffy 3D clouds
  [
    [-8.5, -13.8, 6.0, 2.4, 0x4b823c],
    [8.2, -13.5, 6.2, 2.6, 0x5c9648],
  ].forEach(([hx, hz, rx, ry, col]) => {
    const h = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), createToonMaterial(col, { outlineThickness: 0.0020 }));
    h.scale.set(rx, ry, 4.0);
    h.position.set(hx, -0.3, hz);
    group.add(h);
  });

  const clouds = [];
  [
    [-4.2, 4.3, -11.2, 1.2],
    [1.6, 4.6, -12.0, 1.35],
    [5.8, 4.1, -10.8, 1.15],
  ].forEach(([cx, cy, cz, sc]) => {
    const cl = createCloudPuff3D(sc);
    cl.position.set(cx, cy, cz);
    group.add(cl);
    clouds.push({ mesh: cl, baseX: cx });
  });

  // 4. Diegetic Medieval Wooden Signpost planted firmly in left meadow grass (y = 18%-32%!)
  const signAncient = createDiegeticSignpost3D('ZAMAN KUNO', {
    subtitle: 'JALUR KIRI • PEDANG KANAN',
    bgColor: '#6f4524',
    borderColor: '#f5d08a',
    textColor: '#fffbeb',
    subColor: '#fde047',
    woodStyle: true,
    poleHeight: 2.30,
    boardW: 1.48,
    boardH: 0.58,
  });
  signAncient.position.set(-1.55, 0.0, -5.85);
  signAncient.rotation.y = 0.16;
  group.add(signAncient);

  // 5. BEAT 2A: TWO MOUNTED KNIGHTS PASSING ON THEIR LEFT SIDES!
  // Knight 1 (Blue Royal Knight on Chestnut Horse): Rides AWAY (-Z) on HIS LEFT (x = -0.64)
  // -> Facing -Z, his RIGHT arm is toward +X (CENTER OF ROAD!)
  const horse1 = createHorseRig({ coatColor: 0x8b522c, maneColor: 0x2a160a, blanketColor: 0x1d4ed8 });
  horse1.root.position.set(-0.64, 0.0, 0.8);
  horse1.root.rotation.y = Math.PI; // Facing -Z!
  group.add(horse1.root);

  const h1Shadow = createSoftContactShadow(0.52, 0.82, 0.44);
  h1Shadow.position.set(-0.64, 0.014, 0.8);
  group.add(h1Shadow);

  const knight1 = createSetirCharacterRig({ archetype: 'knight', accentHex: '#1d4ed8', capeColor: 0x1d4ed8 });
  // Mount seated cleanly on horse1.saddleMount (hipsY === saddleTopY, zero clipping!)
  knight1.root.position.set(0, -0.02, -0.02);
  horse1.saddleMount.add(knight1.root);

  const sword1 = createMedievalSword3D();
  sword1.rotation.set(0.35, 0, -0.15);
  knight1.rightHandMount.add(sword1);

  // Knight 2 (Crimson Rival Knight on White-Grey Horse): Rides TOWARD (+Z) on HIS LEFT (x = +0.64)
  // -> Facing +Z, his RIGHT arm is toward -X (CENTER OF ROAD!)
  const horse2 = createHorseRig({ coatColor: 0xd8dce3, maneColor: 0x64748b, blanketColor: 0xb91c1c });
  horse2.root.position.set(0.64, 0.0, -3.6);
  horse2.root.rotation.y = 0; // Facing +Z!
  group.add(horse2.root);

  const h2Shadow = createSoftContactShadow(0.52, 0.82, 0.44);
  h2Shadow.position.set(0.64, 0.014, -3.6);
  group.add(h2Shadow);

  const knight2 = createSetirCharacterRig({ archetype: 'knight', accentHex: '#b91c1c', capeColor: 0xb91c1c });
  knight2.root.position.set(0, -0.02, -0.02);
  horse2.saddleMount.add(knight2.root);

  const sword2 = createMedievalSword3D();
  sword2.rotation.set(0.35, 0, 0.12);
  knight2.rightHandMount.add(sword2);

  // Gleaming golden aura highlight on right-hand sword during "bertangan kanan / memegang pedang" beat!
  const swordGlint = createLightHaloSprite(0xffe066, 0.95, 0.0);
  swordGlint.position.set(0, 0.55, 0);
  sword2.add(swordGlint);

  // 6. BEAT 2B: MOUNTING FROM THE LEFT SIDE (Clearing at x = +4.2, z = -0.8!)
  // Horse 3 faces -X so its LEFT side faces +Z (directly toward the camera!)
  const mountGroup = new THREE.Group();
  mountGroup.position.set(4.15, 0.0, -0.85);
  group.add(mountGroup);

  const horse3 = createHorseRig({ coatColor: 0x7c4a26, maneColor: 0x1e1108, blanketColor: 0x15803d });
  horse3.root.rotation.y = -Math.PI / 2; // Facing -X -> Horse's LEFT side faces +Z toward camera!
  mountGroup.add(horse3.root);

  const h3Shadow = createSoftContactShadow(0.84, 0.52, 0.44);
  h3Shadow.position.set(0, 0.014, 0);
  mountGroup.add(h3Shadow);

  // Diegetic wooden sign for Beat 2B mounting demo
  const signMount = createDiegeticSignpost3D('NAIK DARI KIRI', {
    subtitle: 'SARUNG PEDANG AMAN',
    bgColor: '#15803d',
    borderColor: '#ffffff',
    textColor: '#ffffff',
    subColor: '#fde047',
    woodStyle: true,
    poleHeight: 2.25,
    boardW: 1.46,
    boardH: 0.56,
  });
  signMount.position.set(4.15, 0.0, -2.55);
  group.add(signMount);

  // Knight 3 standing cleanly on the Horse's LEFT side (+Z side of horse3), facing the horse (-Z),
  // with his left-hip scabbard clearly visible on the outer side while stepping smoothly into the stirrup!
  const knight3 = createSetirCharacterRig({ archetype: 'knight', accentHex: '#15803d', capeColor: 0x15803d });
  knight3.root.position.set(0.08, 0.0, 0.56);
  knight3.root.rotation.y = Math.PI * 0.85; // 3/4 turned toward horse saddle & camera
  mountGroup.add(knight3.root);

  const k3Shadow = createSoftContactShadow(0.36, 0.36, 0.42);
  k3Shadow.position.set(0.08, 0.014, 0.56);
  mountGroup.add(k3Shadow);

  // Warm floating golden dust motes
  const dustGroup = new THREE.Group();
  const dustMat = createToonMaterial(0xfef08a, { emissive: 0xfde047, emissiveIntensity: 0.5, outline: false });
  const motes = [];
  for (let i = 0; i < 16; i++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.025, 6, 6), dustMat);
    const bx = -2.2 + (i % 6) * 1.4;
    const by = 0.8 + (i % 4) * 0.65;
    const bz = -3.8 + Math.floor(i / 4) * 1.6;
    m.position.set(bx, by, bz);
    dustGroup.add(m);
    motes.push({ m, bx, by, bz });
  }
  group.add(dustGroup);

  function update(t, camera, lights, whipBlurNode) {
    const localT = t - 12.74;
    lights.setMood(t < 28.8 ? 'riverValley' : 'goldenFinale');

    clouds.forEach((c, idx) => {
      c.mesh.position.x = c.baseX + Math.sin(t * 0.2 + idx) * 0.35;
    });
    motes.forEach((d, idx) => {
      d.m.position.y = d.by + Math.sin(t * 1.6 + idx) * 0.16;
      d.m.position.x = d.bx + Math.cos(t * 1.1 + idx) * 0.12;
    });

    // Beat 2A: Knights approach & pass each other cleanly on their LEFT sides (12.74s -> 29.20s)
    // Both knights stay 100% framed in-shot and meet dead-center during 21.5s - 28.5s!
    const passProgress = clamp01(localT / 16.4);
    const k1Z = lerp(1.35, -2.45, passProgress);
    const k2Z = lerp(-3.35, 0.35, passProgress);

    horse1.root.position.z = k1Z;
    h1Shadow.position.z = k1Z;
    horse1.updateGait(t, 0.85, 0.0);

    horse2.root.position.z = k2Z;
    h2Shadow.position.z = k2Z;
    horse2.updateGait(t, 0.85, 1.6);

    // Sword-ready combat raise ramps up during "tangan kanan yang memegang pedang langsung siap..." (21.5s - 29.0s)
    const swordReady = smoothstep(19.0, 22.8, t);

    knight1.setExpression('determined');
    knight1.updatePose(t, {
      baseY: 0.08, // Seated cleanly atop saddleMount (hipsY === saddleTopY!)
      idleAmp: 0.6,
      rightArmX: lerp(-0.55, -1.35, swordReady) + Math.sin(t * 3.2) * 0.06,
      rightArmZ: -0.22,
      rightElbowX: lerp(-0.45, -0.25, swordReady),
      leftArmX: -0.78, // Holding reins
      leftArmZ: 0.14,
      leftElbowX: -0.42,
      // Seated straddle legs cleanly outside horse barrel (ZERO clipping!)
      rightHipX: -0.32,
      rightHipZ: -0.46,
      rightKneeX: 0.58,
      leftHipX: -0.32,
      leftHipZ: 0.46,
      leftKneeX: 0.58,
    });

    knight2.setExpression('determined');
    knight2.updatePose(t, {
      baseY: 0.08,
      idleAmp: 0.6,
      headRotY: -0.14,
      rightArmX: lerp(-0.55, -1.42, swordReady) + Math.sin(t * 3.4 + 0.5) * 0.07,
      rightArmZ: -0.24,
      rightElbowX: lerp(-0.42, -0.20, swordReady),
      leftArmX: -0.78,
      leftArmZ: 0.14,
      leftElbowX: -0.42,
      rightHipX: -0.32,
      rightHipZ: -0.46,
      rightKneeX: 0.58,
      leftHipX: -0.32,
      leftHipZ: 0.46,
      leftKneeX: 0.58,
    });

    // Golden glint on Knight 2's right-hand sword during sword emphasis!
    swordGlint.material.opacity = swordReady * (0.45 + 0.25 * Math.sin(t * 7.5));

    // Beat 2B: Mounting horse from the LEFT side smoothly (29.20s -> 33.00s)
    horse3.updateGait(t, 0.0, 0.8);
    const mountP = smoothstep(29.85, 31.85, t);
    const k3Y = lerp(0.0, 0.72, mountP);
    const k3Z = lerp(0.62, 0.04, mountP);
    const k3RotY = lerp(Math.PI * 0.85, -Math.PI / 2, mountP);
    knight3.root.position.set(0.06, k3Y, k3Z);
    knight3.root.rotation.y = k3RotY;
    k3Shadow.material.opacity = lerp(0.42, 0.0, mountP);

    knight3.setExpression(mountP > 0.65 ? 'happy' : 'aha');
    knight3.updatePose(t, {
      baseY: lerp(0.556, 0.46, mountP),
      idleAmp: 0.5,
      rightArmX: -0.82,
      rightArmZ: -0.24,
      rightElbowX: -0.45,
      leftArmX: -0.88,
      leftArmZ: 0.24,
      leftElbowX: -0.42,
      rightHipX: lerp(0.0, -0.36, mountP),
      rightHipZ: lerp(0.0, -0.46, mountP),
      rightKneeX: lerp(0.0, 0.62, mountP),
      leftHipX: lerp(-0.55 * smoothstep(29.5, 30.2, t), -0.36, mountP),
      leftHipZ: lerp(0.08, 0.46, mountP),
      leftKneeX: lerp(0.75 * smoothstep(29.5, 30.2, t), 0.62, mountP),
    });

    // Camera Choreography:
    // 12.74s - 29.10s: 3/4 Medium-wide along medieval cobblestone road tracking the passing knights!
    // 29.10s - 33.00s: Smooth pan/dolly to the Beat 2B mounting clearing at x = +4.15!
    const toMount = smoothstep(28.95, 29.65, t);

    let camX = lerp(-1.02, 4.45, toMount);
    let camY = lerp(2.45, 2.08, toMount);
    let camZ = lerp(5.05 - passProgress * 0.55, 3.65, toMount);

    let lookX = lerp(0.02, 4.15, toMount);
    let lookY = lerp(1.22, 1.18, toMount);
    let lookZ = lerp(-1.55, -1.05, toMount);

    // Whip-pan IN from Babak 1 (12.74s -> 12.94s)
    const whipIn = 1.0 - smoothstep(12.74, 12.94, t);
    if (whipIn > 0.001) {
      camX -= whipIn * 4.6;
      lookX -= whipIn * 6.8;
      const blurPx = Math.sin(whipIn * Math.PI) * 26.0;
      if (whipBlurNode) whipBlurNode.setAttribute('stdDeviation', `${blurPx.toFixed(1)} 0`);
    }

    // Whip-pan OUT to Babak 3 (32.78s -> 33.00s)
    const whipOut = smoothstep(32.78, 33.00, t);
    if (whipOut > 0.001) {
      camX += whipOut * 5.0;
      lookX += whipOut * 7.8;
      const blurPx = Math.sin(whipOut * Math.PI) * 28.0;
      if (whipBlurNode) whipBlurNode.setAttribute('stdDeviation', `${blurPx.toFixed(1)} 0`);
    }

    camera.position.set(camX, camY, camZ);
    camera.lookAt(lookX, lookY, lookZ);
  }

  return { group, update };
}
