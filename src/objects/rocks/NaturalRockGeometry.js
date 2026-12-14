import * as THREE from 'three';

function hash3(x, y, z, seed) {
  const value = Math.sin(x * 127.1 + y * 311.7 + z * 74.7 + seed * 19.19) * 43758.5453123;
  return value - Math.floor(value);
}

/** Shared deterministic, faceted boulder geometry with damp lower faces and per-vertex mineral variation. */
export function createNaturalRockGeometry(radius = 1, detail = 2, seed = 1, {
  roughness = 0.16,
  wetness = 0.6,
} = {}) {
  const geometry = new THREE.IcosahedronGeometry(radius, detail);
  const position = geometry.getAttribute('position');
  const colors = new Float32Array(position.count * 3);
  const direction = new THREE.Vector3();
  const color = new THREE.Color();
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i), y = position.getY(i), z = position.getZ(i);
    direction.set(x, y, z).normalize();
    const broad = hash3(direction.x * 3.1, direction.y * 3.1, direction.z * 3.1, seed);
    const fine = hash3(direction.x * 11.7, direction.y * 11.7, direction.z * 11.7, seed + 31);
    const variation = 1 + ((broad - 0.5) * 0.20 + (fine - 0.5) * 0.09) * (roughness / 0.16);
    position.setXYZ(i, x * variation, y * variation, z * variation);
    const lowerWetness = 1 - THREE.MathUtils.smoothstep(direction.y, -0.18, 0.46);
    const damp = lowerWetness * THREE.MathUtils.clamp(wetness, 0, 1) * 0.19;
    const grain = 0.78 + broad * 0.14 + fine * 0.10;
    color.setRGB(grain * (1 - damp * 0.94), grain * (1 - damp * 0.78), grain * (1 - damp * 0.62));
    colors.set([color.r, color.g, color.b], i * 3);
  }
  position.needsUpdate = true;
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  return geometry;
}

export function createNaturalRockMaterial(color = 0x6d7880, { wetness = 0.6 } = {}) {
  const wet = THREE.MathUtils.clamp(wetness, 0, 1);
  return new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(color).multiplyScalar(1 - wet * 0.10),
    roughness: THREE.MathUtils.clamp(0.98 - wet * 0.38, 0.42, 0.98),
    metalness: 0.008 + wet * 0.018,
    clearcoat: wet * 0.18,
    clearcoatRoughness: 0.34 + (1 - wet) * 0.28,
    flatShading: true,
    vertexColors: true,
  });
}

export function addNaturalMossPatches(rock, radius, seed = 1, amount = 0.25, mobile = false) {
  if (amount <= 0) return [];
  let state = seed >>> 0;
  const random = () => ((state = (1664525 * state + 1013904223) >>> 0) / 4294967296);
  const count = mobile ? Math.max(1, Math.round(amount * 5)) : Math.max(2, Math.round(amount * 12));
  const geometry = new THREE.IcosahedronGeometry(1, 1);
  const material = new THREE.MeshStandardMaterial({ color: 0x547b43, roughness: 1, metalness: 0, flatShading: true });
  const up = new THREE.Vector3(0, 1, 0);
  const normal = new THREE.Vector3();
  const patches = [];
  for (let i = 0; i < count; i++) {
    const theta = 0.22 + random() * 0.88;
    const angle = random() * Math.PI * 2;
    normal.set(Math.sin(theta) * Math.cos(angle), Math.cos(theta), Math.sin(theta) * Math.sin(angle)).normalize();
    const patchRadius = radius * (0.075 + random() * 0.065) * Math.sqrt(amount / 0.28);
    const patch = new THREE.Mesh(geometry, material);
    patch.name = `RockMossPatch_${i + 1}`;
    patch.position.copy(normal).multiplyScalar(radius * (0.93 + random() * 0.025));
    patch.quaternion.setFromUnitVectors(up, normal);
    patch.scale.set(patchRadius * (1.15 + random() * 0.35), patchRadius * 0.10, patchRadius * (0.62 + random() * 0.3));
    patch.castShadow = false;
    patch.receiveShadow = true;
    rock.add(patch);
    patches.push(patch);
  }
  return patches;
}
