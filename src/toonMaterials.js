import * as THREE from 'three';

/**
 * Legacy 2/3-step DataTexture gradient maps (only used if { legacyToon: true } is explicitly passed).
 */
let _gradientMap3 = null;
let _gradientMap2 = null;

export function getToonGradientMap(steps = 3) {
  if (steps === 2) {
    if (!_gradientMap2) {
      const data = new Uint8Array([95, 255]);
      _gradientMap2 = new THREE.DataTexture(data, 2, 1, THREE.RedFormat);
      _gradientMap2.minFilter = THREE.NearestFilter;
      _gradientMap2.magFilter = THREE.NearestFilter;
      _gradientMap2.generateMipmaps = false;
      _gradientMap2.needsUpdate = true;
    }
    return _gradientMap2;
  }

  if (!_gradientMap3) {
    const data = new Uint8Array([88, 178, 255]);
    _gradientMap3 = new THREE.DataTexture(data, 3, 1, THREE.RedFormat);
    _gradientMap3.minFilter = THREE.NearestFilter;
    _gradientMap3.magFilter = THREE.NearestFilter;
    _gradientMap3.generateMipmaps = false;
    _gradientMap3.needsUpdate = true;
  }
  return _gradientMap3;
}

/**
 * Create a Blender-grade Soft Matte PBR Material (MeshStandardMaterial) paired with
 * uniform black contour outline parameters for Three.js OutlineEffect.
 *
 * Replaces flat 3-step MeshToonMaterial so curved 3D dioramas receive smooth directional
 * falloff, crisp shadow contrast, RoomEnvironment IBL bounce, and practical PointLight warmth
 * while preserving the signature @MimpibasahWNI black comic outline.
 */
export function createToonMaterial(color, options = {}) {
  const {
    outline = true,
    outlineThickness = 0.0030,
    outlineColor = [0.05, 0.05, 0.07],
    steps = 3,
    legacyToon = false,
    roughness = 0.84,
    metalness = 0.04,
    envMapIntensity = 0.52,
    bumpMap = null,
    bumpScale = 0.02,
    transparent = false,
    opacity = 1.0,
    side = THREE.FrontSide,
    map = null,
    emissive = 0x000000,
    emissiveIntensity = 0,
    depthWrite = true,
    polygonOffset = false,
    polygonOffsetFactor = 0,
    polygonOffsetUnits = 0,
  } = options;

  let mat;
  if (legacyToon) {
    mat = new THREE.MeshToonMaterial({
      color,
      gradientMap: getToonGradientMap(steps),
      transparent,
      opacity,
      side,
      map,
      emissive,
      emissiveIntensity,
      depthWrite,
      polygonOffset,
      polygonOffsetFactor,
      polygonOffsetUnits,
    });
  } else {
    mat = new THREE.MeshStandardMaterial({
      color,
      roughness,
      metalness,
      envMapIntensity,
      bumpMap,
      bumpScale,
      transparent,
      opacity,
      side,
      map,
      emissive,
      emissiveIntensity,
      depthWrite,
      polygonOffset,
      polygonOffsetFactor,
      polygonOffsetUnits,
    });
  }

  mat.userData.outlineParameters = {
    thickness: outlineThickness,
    color: outlineColor,
    alpha: 1.0,
    visible: outline,
    keepAlive: true,
  };

  return mat;
}

/**
 * Brushed/polished metallic PBR material (gold sarcophagus, brass gauges, tools, car rims)
 * that catches RoomEnvironment IBL and practical lights cleanly while keeping black outlines.
 */
export function createMetallicMaterial(color, options = {}) {
  return createToonMaterial(color, {
    roughness: 0.30,
    metalness: 0.82,
    envMapIntensity: 1.25,
    outlineThickness: 0.0028,
    ...options,
  });
}

/**
 * Glossy translucent / clearcoat PBR material for liquid honey, glass jars, and water droplets.
 */
export function createGlossyLiquidMaterial(color, options = {}) {
  const {
    outline = true,
    outlineThickness = 0.0024,
    outlineColor = [0.08, 0.05, 0.02],
    roughness = 0.14,
    metalness = 0.05,
    clearcoat = 1.0,
    clearcoatRoughness = 0.08,
    envMapIntensity = 1.2,
    transparent = false,
    opacity = 1.0,
    emissive = 0x000000,
    emissiveIntensity = 0,
    side = THREE.FrontSide,
    depthWrite = true,
  } = options;

  const mat = new THREE.MeshPhysicalMaterial({
    color,
    roughness,
    metalness,
    clearcoat,
    clearcoatRoughness,
    envMapIntensity,
    transparent,
    opacity,
    emissive,
    emissiveIntensity,
    side,
    depthWrite,
  });

  mat.userData.outlineParameters = {
    thickness: outlineThickness,
    color: outlineColor,
    alpha: 1.0,
    visible: outline,
    keepAlive: true,
  };

  return mat;
}

/**
 * Crisp unlit material with outlines disabled (for decals, glowing LEDs, light shafts, FX).
 */
export function createFlatMaterial(color, options = {}) {
  const mat = new THREE.MeshBasicMaterial({
    color,
    ...options,
  });
  mat.userData.outlineParameters = {
    visible: false,
    keepAlive: true,
  };
  return mat;
}

let _softShadowTex = null;
function getSoftContactShadowTexture() {
  if (_softShadowTex) return _softShadowTex;
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
  grad.addColorStop(0.0, 'rgba(8, 10, 16, 0.92)');
  grad.addColorStop(0.45, 'rgba(8, 10, 16, 0.55)');
  grad.addColorStop(0.78, 'rgba(8, 10, 16, 0.16)');
  grad.addColorStop(1.0, 'rgba(8, 10, 16, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  _softShadowTex = new THREE.CanvasTexture(c);
  _softShadowTex.colorSpace = THREE.SRGBColorSpace;
  return _softShadowTex;
}

/**
 * Feathered radial-gradient contact shadow (soft AO disc under feet, jars, furniture).
 */
export function createSoftContactShadow(rx = 0.55, rz = 0.45, opacity = 0.52) {
  const geo = new THREE.PlaneGeometry(rx * 2.2, rz * 2.2);
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.MeshBasicMaterial({
    map: getSoftContactShadowTexture(),
    transparent: true,
    opacity,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  mat.userData.outlineParameters = { visible: false, keepAlive: true };
  const mesh = new THREE.Mesh(geo, mat);
  mesh.userData.noOutline = true;
  return mesh;
}

const _haloCache = new Map();
function getGlowHaloTexture(hexColor) {
  if (_haloCache.has(hexColor)) return _haloCache.get(hexColor);
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  const col = new THREE.Color(hexColor);
  const r = Math.round(col.r * 255);
  const g = Math.round(col.g * 255);
  const b = Math.round(col.b * 255);
  const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
  grad.addColorStop(0.0, `rgba(${Math.min(255, r + 60)}, ${Math.min(255, g + 60)}, ${Math.min(255, b + 60)}, 0.92)`);
  grad.addColorStop(0.32, `rgba(${r}, ${g}, ${b}, 0.45)`);
  grad.addColorStop(0.68, `rgba(${r}, ${g}, ${b}, 0.12)`);
  grad.addColorStop(1.0, `rgba(${r}, ${g}, ${b}, 0.0)`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  _haloCache.set(hexColor, tex);
  return tex;
}

/**
 * Soft additive glow halo sprite for practical light sources (torches, bulbs, honey glow, sirens).
 */
export function createLightHaloSprite(hexColor = 0xffae42, size = 1.6, opacity = 0.72) {
  const mat = new THREE.SpriteMaterial({
    map: getGlowHaloTexture(hexColor),
    transparent: true,
    opacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  mat.userData.outlineParameters = { visible: false, keepAlive: true };
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(size, size, 1);
  sprite.userData.noOutline = true;
  return sprite;
}

/**
 * Add crisp black architectural edge lines to a box/panel mesh for clean comic framing.
 */
export function addCrispEdges(mesh, thresholdAngle = 25, color = 0x111318, opacity = 1.0) {
  const edgesGeo = new THREE.EdgesGeometry(mesh.geometry, thresholdAngle);
  const lineMat = new THREE.LineBasicMaterial({
    color,
    transparent: opacity < 1.0,
    opacity,
  });
  const lines = new THREE.LineSegments(edgesGeo, lineMat);
  lines.renderOrder = 2;
  mesh.add(lines);
  return lines;
}
