import * as THREE from 'three';
import { createToonMaterial, createGlossyLiquidMaterial } from '../toonMaterials.js';
import { createArticulatedCharacterRig } from '../cabai/cabaiRig.js';
import {
  createBathroomTileTexture,
  createBathroomFloorTexture,
} from './jariTextures.js';
import {
  createBathtub3D,
  createRubberDuck3D,
  createPorousBathSpongeAndStamp,
  createBathroomMirrorAndSconce,
  createBathAccessories,
  createWallTowelRack,
  createWrinkledHandProps,
  createDiegeticBathSign,
} from './jariProps.js';

function clamp01(x) { return Math.max(0, Math.min(1, x)); }
function smoothstep(a, b, x) { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); }
function lerp(a, b, t) { return a + (b - a) * t; }

/**
 * ACT 1 (00:00 - 14.00s): Steam-Filled Ceramic Bathroom Diorama & Sponge Myth Busting!
 * - Foreground: Beveled porcelain bathtub, clearcoat bath water, 18 glossy bubbles, rubber duck,
 *     SHAMPOO & SABUN pump bottles, rising translucent warm bath steam clouds.
 * - Midground: Articulated Protagonist seated soaking in the tub with bent elbows raising his
 *     sculpted wrinkled fingertips toward his curious eyes (00:00-06.26s); yellow porous bath
 *     sponge on the right wooden tub caddy swells huge sucking flying blue droplets (06.26-11.06s)
 *     beneath diegetic sign "SPONS AIR?", then 3D red wood stamp "SALAH BESAR!" slams *BAM!* flat!
 * - Background: Glazed cream & aqua ceramic tiled corner walls, round chrome mirror + glowing
 *     practical wall sconce lamp (PointLight + Halo), coral towel on chrome rail.
 */
export function createJariAct1Scene() {
  const group = new THREE.Group();
  group.name = 'jari_act1_bathroom_and_sponge';

  // Bathroom Stone Floor
  const floorMat = createToonMaterial(0xffffff, {
    map: createBathroomFloorTexture(),
    roughness: 0.72,
    outlineThickness: 0.0001,
  });
  const floor = new THREE.Mesh(new THREE.BoxGeometry(12, 0.24, 10), floorMat);
  floor.position.set(0, -0.12, 0);
  floor.receiveShadow = true;
  floor.userData.noOutline = true;
  group.add(floor);

  // Corner Glazed Ceramic Bathroom Walls (3/4 spatial depth!)
  const wallMat = createToonMaterial(0xffffff, {
    map: createBathroomTileTexture(),
    roughness: 0.58,
    envMapIntensity: 0.45,
    outlineThickness: 0.0001,
  });
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(11, 6.2, 0.3), wallMat);
  backWall.position.set(0, 2.8, -2.05);
  backWall.receiveShadow = true;
  backWall.userData.noOutline = true;
  group.add(backWall);

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.3, 6.2, 9), wallMat);
  leftWall.position.set(-2.95, 2.8, 1.0);
  leftWall.receiveShadow = true;
  leftWall.userData.noOutline = true;
  group.add(leftWall);

  // Soft Bathmat in front of tub
  const matMesh = new THREE.Mesh(
    new THREE.BoxGeometry(1.55, 0.04, 0.72),
    createToonMaterial(0x38bdf8, { roughness: 0.94, outlineThickness: 0.0022 })
  );
  matMesh.position.set(-0.2, 0.02, 1.25);
  matMesh.receiveShadow = true;
  group.add(matMesh);

  // Background Mirror + Practical Wall Sconce Lamp + Towel Rack
  const mirrorSet = createBathroomMirrorAndSconce();
  mirrorSet.group.position.set(-0.08, 2.55, -1.86);
  group.add(mirrorSet.group);

  const towelRack = createWallTowelRack();
  towelRack.position.set(1.22, 2.25, -1.86);
  group.add(towelRack);

  // Hero Porcelain Bathtub + Clearcoat Water + Chrome Faucet + 18 Bubbles!
  const tub = createBathtub3D();
  tub.root.position.set(-0.05, 0, 0.05);
  group.add(tub.root);

  // Wooden Bath Caddy Tray across right section of tub rim holding Sponge & Soap!
  const woodTrayMat = createToonMaterial(0xb47b48, { roughness: 0.78, outlineThickness: 0.0028 });
  const tray = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.055, 1.46), woodTrayMat);
  tray.position.set(0.66, 0.91, 0.06);
  tray.castShadow = true;
  tray.receiveShadow = true;
  group.add(tray);

  // Bathroom Shampoo & Soap Bottles sitting on left-back rim & tray!
  const accessories = createBathAccessories();
  accessories.position.set(-0.78, 0.89, -0.45);
  accessories.rotation.y = 0.25;
  group.add(accessories);

  // Bobbing Yellow Rubber Ducky on left-front bath water!
  const ducky = createRubberDuck3D(1.02);
  ducky.position.set(-0.56, 0.70, 0.26);
  ducky.rotation.y = -0.35;
  group.add(ducky);

  // Articulated Soaking Protagonist genuinely seated INSIDE bathtub (waist submerged below water y=0.69!)
  const protagonist = createArticulatedCharacterRig({
    archetype: 'protagonist',
    shirtHex: '#24949B', // Iconic @MimpibasahWNI teal shirt / swim rashguard!
    shirtAccentHex: '#17676D',
    pantsColor: 0x1e3a8a,
  });
  // Seated deep inside tub cavity (z = -0.16, y = 0.19) so belt/waist sit comfortably submerged!
  protagonist.root.position.set(-0.26, 0.19, -0.16);
  protagonist.root.rotation.y = 0.26;
  group.add(protagonist.root);

  // Hide default spherical knob hands on both elbows to avoid double-bulb wrist artifacts
  [protagonist.leftHandMount.parent, protagonist.rightHandMount.parent].forEach((elbow) => {
    elbow.children.forEach((child) => {
      if (child.isMesh && child.geometry?.type === 'SphereGeometry') child.visible = false;
    });
  });

  // Mount -Y-aligned sculpted wrinkled hands flush at the forearm wrist tips
  const rightWrinkleHand = createWrinkledHandProps(-1);
  rightWrinkleHand.position.set(0, 0.02, -0.03);
  rightWrinkleHand.rotation.set(0.08, -0.45, 0);
  protagonist.rightHandMount.add(rightWrinkleHand);

  const leftWrinkleHand = createWrinkledHandProps(1);
  leftWrinkleHand.position.set(0, 0.02, -0.03);
  leftWrinkleHand.rotation.set(0.08, 0.45, 0);
  protagonist.leftHandMount.add(leftWrinkleHand);

  // Porous Yellow Bath Sponge + Slammable 3D Red Stamp ("SALAH BESAR!") on wooden bath caddy!
  const spongeRig = createPorousBathSpongeAndStamp();
  spongeRig.root.position.set(0.64, 0.94, 0.20);
  spongeRig.root.rotation.y = -0.18;
  group.add(spongeRig.root);

  // Diegetic Wood Sign: "SPONS AIR?" positioned cleanly inside y = 18%-32% with full right-edge margin!
  const spongeSign = createDiegeticBathSign('SPONS AIR?', '', 1.04, 0.44, {
    bgTop: '#fef3c7',
    bgBot: '#fde047',
    border: '#92400e',
    text1: '#78350f',
  });
  spongeSign.position.set(0.42, 2.04, -0.25);
  spongeSign.rotation.y = -0.14;
  spongeSign.visible = false;
  group.add(spongeSign);

  // Glossy Blue Water Droplets sucked into Sponge (6.4s-11.0s) & Splashing out on Stamp Slam (11.45s+)!
  const dropMat = createGlossyLiquidMaterial(0x38bdf8, {
    transparent: true,
    opacity: 0.88,
    clearcoat: 1.0,
    outlineThickness: 0.002,
  });
  const waterDrops = [];
  for (let i = 0; i < 10; i++) {
    const d = new THREE.Mesh(new THREE.SphereGeometry(0.044, 10, 8), dropMat);
    d.visible = false;
    group.add(d);
    waterDrops.push(d);
  }

  // Rising Warm Translucent Bath Steam Puffs!
  const steamMat = createToonMaterial(0xffffff, {
    transparent: true,
    opacity: 0.42,
    roughness: 0.95,
    outline: false,
  });
  const steamPuffs = [];
  for (let i = 0; i < 8; i++) {
    const st = new THREE.Mesh(new THREE.SphereGeometry(0.11 + (i % 3) * 0.04, 10, 8), steamMat);
    st.userData.noOutline = true;
    group.add(st);
    steamPuffs.push(st);
  }

  // =========================================================================
  // DETERMINISTIC UPDATE (t in [0, 14.00])
  // =========================================================================
  function update(t, camera, lightsController, whipBlurNode) {
    lightsController.setMood('bathroomSteam');

    // Subtle warm sconce flicker
    mirrorSet.sconceLight.intensity = 8.5 + Math.sin(t * 9.5) * 0.40;

    // Bobbing rubber duck & gentle bubble float
    ducky.position.y = 0.70 + Math.sin(t * 2.8) * 0.022;
    ducky.rotation.z = Math.sin(t * 2.1) * 0.07;
    tub.bubbles.forEach((b, idx) => {
      b.mesh.position.y = b.baseY + Math.sin(t * 3.2 + idx * 0.9) * 0.014;
    });

    // Warm bath steam rising gracefully from tub water
    steamPuffs.forEach((st, idx) => {
      const ph = (t * 0.42 + idx / 8) % 1.0;
      st.position.set(
        -0.75 + (idx % 4) * 0.44 + Math.sin(t * 1.4 + idx) * 0.08,
        0.82 + ph * 1.45,
        -0.30 + ((idx % 2) - 0.5) * 0.45
      );
      st.scale.setScalar(Math.sin(ph * Math.PI) * 1.05);
    });

    // Protagonist Pose & Facial Expression:
    // 0.00 - 6.26s: Raised asymmetrical inspection of wrinkled fingers ("curious")
    // 6.26 - 11.44s: Lowered relaxed arms watching the sponge swell
    // 11.44 - 14.00s: Lively 'aha' reaction clear of ducky, sponge, and stamp
    const watchSponge = smoothstep(6.2, 7.0, t);
    const reactAha = smoothstep(11.40, 11.78, t);
    const stamped = t >= 11.45;
    protagonist.setExpression(stamped ? 'aha' : 'curious');

    const rArmX = lerp(lerp(-0.68, -0.38, watchSponge), -0.68, reactAha);
    const rArmY = lerp(lerp(0.36, 0.05, watchSponge), 0.18, reactAha);
    const rArmZ = lerp(lerp(-0.42, -0.32, watchSponge), -0.52, reactAha);
    const rElbX = lerp(lerp(-1.92, -0.78, watchSponge), -1.42, reactAha);
    const rElbZ = lerp(lerp(0.24, 0.10, watchSponge), 0.14, reactAha);

    const lArmX = lerp(lerp(-0.60, -0.42, watchSponge), -0.36, reactAha);
    const lArmY = lerp(lerp(-0.40, -0.08, watchSponge), -0.05, reactAha);
    const lArmZ = lerp(lerp(0.38, 0.24, watchSponge), 0.20, reactAha);
    const lElbX = lerp(lerp(-1.74, -0.82, watchSponge), -0.78, reactAha);
    const lElbZ = lerp(lerp(-0.20, -0.04, watchSponge), -0.04, reactAha);

    protagonist.updatePose(t, {
      seated: true,
      headRotY: lerp(0.04, 0.34, watchSponge),
      headRotX: lerp(0.10, 0.04, watchSponge),
      bodyTiltX: lerp(0.05, 0.02, watchSponge),
      rightArmX: rArmX,
      rightArmY: rArmY,
      rightArmZ: rArmZ,
      rightElbowX: rElbX,
      rightElbowZ: rElbZ,
      leftArmX: lArmX,
      leftArmY: lArmY,
      leftArmZ: lArmZ,
      leftElbowX: lElbX,
      leftElbowZ: lElbZ,
    });

    // Sponge Swell & Stamp Slam Choreography!
    const swell = smoothstep(6.4, 10.6, t);
    const slamAge = t - 11.22; // Stamp descends 11.22 -> 11.46s!
    const slamContact = smoothstep(11.22, 11.44, t);

    if (t < 11.44) {
      const sScale = lerp(1.0, 1.64, swell);
      spongeRig.spongeGroup.scale.set(sScale, sScale * 1.05, sScale);
    } else {
      // Squashed flat under stamp!
      const squashBounce = Math.exp(-(t - 11.44) * 14) * Math.sin((t - 11.44) * 40) * 0.14;
      spongeRig.spongeGroup.scale.set(1.88, Math.max(0.35, 0.44 - squashBounce), 1.82);
    }

    // Diegetic Sign "SPONS AIR?" pops cleanly 6.5s -> 11.2s (disappears right before Red Stamp slams down!)
    if (t >= 6.45 && t < 11.22) {
      spongeSign.visible = true;
      const sp = smoothstep(6.45, 6.85, t);
      spongeSign.scale.setScalar(Math.max(0.001, sp));
    } else {
      spongeSign.visible = false;
    }

    // Slammable 3D Red Stamp ("SALAH BESAR!")
    if (slamAge >= 0) {
      spongeRig.stampGroup.visible = true;
      spongeRig.stampGroup.position.y = lerp(1.45, 0.34, slamContact);
      const recoil = t >= 11.44 ? Math.exp(-(t - 11.44) * 12) * Math.sin((t - 11.44) * 44) * 0.06 : 0;
      spongeRig.stampGroup.rotation.z = recoil;
    } else {
      spongeRig.stampGroup.visible = false;
    }

    // Blue Water Droplets: (A) sucked into swelling sponge 6.6-11.1s, (B) burst outward on slam 11.44-12.9s!
    waterDrops.forEach((d, idx) => {
      if (t >= 6.6 && t < 11.15) {
        d.visible = true;
        const ph = ((t - 6.6) * 1.15 + idx / 10) % 1.0;
        const ang = (idx / 10) * Math.PI * 2;
        const rad = lerp(0.58, 0.08, ph);
        d.position.set(0.66 + Math.cos(ang) * rad, 1.05 + Math.sin(ph * Math.PI) * 0.25, 0.20 + Math.sin(ang) * rad * 0.8);
        d.scale.setScalar(1.0 - ph * 0.4);
      } else if (t >= 11.44 && t <= 13.0) {
        d.visible = true;
        const st = t - 11.44;
        const ang = (idx / 10) * Math.PI * 2;
        const spd = 0.72 + (idx % 3) * 0.22;
        d.position.set(
          0.66 + Math.cos(ang) * spd * st,
          Math.max(0.95, 1.12 + 1.15 * st - 1.45 * st * st),
          0.20 + Math.sin(ang) * spd * st
        );
        d.scale.setScalar(Math.max(0.01, 1.0 - st / 1.6));
      } else {
        d.visible = false;
      }
    });

    // Horizontal whip-pan blur out at 13.78s - 14.00s
    const whipPeak = t >= 13.78 ? smoothstep(13.78, 14.00, t) : 0;
    if (whipBlurNode) {
      whipBlurNode.setAttribute('stdDeviation', `${(whipPeak * 26).toFixed(1)} 0`);
    }

    // Sealed 3/4 Bathroom Camera:
    // 0.00 - 6.26s: Rich 3/4 establishing shot slowly pushing toward Protagonist examining wrinkled fingers!
    // 6.26 - 14.00s: Smooth arc panning gently right to showcase Sponge swelling + Stamp Slam!
    const push1 = smoothstep(0.0, 6.1, t);
    const focusSponge = smoothstep(6.2, 7.6, t);
    const camX = lerp(lerp(1.62, 1.38, push1), 1.56, focusSponge) + whipPeak * 2.2;
    const camY = lerp(lerp(2.08, 1.92, push1), 1.88, focusSponge);
    const camZ = lerp(lerp(4.78, 4.18, push1), 4.05, focusSponge);
    camera.position.set(camX, camY, camZ);
    camera.lookAt(
      lerp(lerp(-0.04, -0.08, push1), 0.28, focusSponge) + whipPeak * 0.8,
      lerp(lerp(1.22, 1.24, push1), 1.16, focusSponge),
      lerp(-0.05, 0.08, focusSponge)
    );
  }

  return { group, update };
}
