import * as THREE from 'three';

export const SPRING_ROCK_DEFAULTS = Object.freeze({
  desktopDetail: 2,
  mobileDetail: 1,
  surfaceRoughness: 0.16,
  wetness: 0.68,
  mossAmount: 0.28,
});

function hash3(x, y, z, seed) {
  const value = Math.sin(x * 127.1 + y * 311.7 + z * 74.7 + seed * 19.19) * 43758.5453123;
  return value - Math.floor(value);
}

export function createSpringRockMaterial(color = 0x6d7880, {
  wetness = SPRING_ROCK_DEFAULTS.wetness,
  mossAmount = SPRING_ROCK_DEFAULTS.mossAmount,
} = {}) {
  const wet = THREE.MathUtils.clamp(wetness, 0, 1);
  const tint = new THREE.Color(color).multiplyScalar(1 - wet * 0.13);
  const material = new THREE.MeshPhysicalMaterial({
    color: tint,
    roughness: THREE.MathUtils.clamp(0.96 - wet * 0.48, 0.34, 0.96),
    metalness: 0.015 + wet * 0.035,
    clearcoat: wet * 0.24,
    clearcoatRoughness: 0.28 + (1 - wet) * 0.28,
    flatShading: true,
    vertexColors: false,
  });
  material.userData.wetness = wet;
  material.userData.mossAmount = mossAmount;
  return material;
}

function createIrregularRockGeometry(radius, detail, seed, roughness) {
  const geometry = new THREE.IcosahedronGeometry(radius, detail);
  const position = geometry.getAttribute('position');
  const direction = new THREE.Vector3();
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i), y = position.getY(i), z = position.getZ(i);
    direction.set(x, y, z).normalize();
    const broad = hash3(direction.x * 3.1, direction.y * 3.1, direction.z * 3.1, seed);
    const fine = hash3(direction.x * 11.7, direction.y * 11.7, direction.z * 11.7, seed + 31);
    const variation = 1 + ((broad - 0.5) * 0.17 + (fine - 0.5) * 0.08) * (roughness / 0.16);
    position.setXYZ(i, x * variation, y * variation, z * variation);
  }
  position.needsUpdate = true;
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  return geometry;
}

function addMossPatches(rock, radius, seed, amount, mobile) {
  if (amount <= 0) return;
  const random = (() => {
    let state = seed >>> 0;
    return () => ((state = (1664525 * state + 1013904223) >>> 0) / 4294967296);
  })();
  const material = new THREE.MeshStandardMaterial({
    color: 0x426b3c,
    roughness: 1,
    metalness: 0,
    flatShading: false,
  });
  const count = mobile ? 1 : Math.max(1, Math.round(amount * 7));
  const geometry = new THREE.SphereGeometry(1, mobile ? 7 : 10, mobile ? 5 : 7);
  for (let i = 0; i < count; i++) {
    const angle = random() * Math.PI * 2;
    const patchRadius = radius * (0.15 + random() * 0.12) * Math.sqrt(amount / 0.28);
    const patch = new THREE.Mesh(geometry, material);
    patch.name = `RockMossPatch_${i + 1}`;
    patch.position.set(Math.cos(angle) * radius * 0.34, radius * (0.58 + random() * 0.16), Math.sin(angle) * radius * 0.34);
    patch.scale.set(patchRadius * (1.2 + random() * 0.6), patchRadius * 0.16, patchRadius * (0.65 + random() * 0.5));
    patch.rotation.y = angle;
    patch.castShadow = false;
    patch.receiveShadow = true;
    rock.add(patch);
  }
}

export function createDetailedSpringRock({
  radius = 1,
  detail = null,
  scale = [1, 1, 1],
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  material,
  mobile = false,
  name = 'SpringRock',
  seed = 1,
  roughness = SPRING_ROCK_DEFAULTS.surfaceRoughness,
  mossAmount = SPRING_ROCK_DEFAULTS.mossAmount,
} = {}) {
  const geometryDetail = detail ?? (mobile ? SPRING_ROCK_DEFAULTS.mobileDetail : SPRING_ROCK_DEFAULTS.desktopDetail);
  const geometry = createIrregularRockGeometry(radius, geometryDetail, seed, roughness);
  const rock = new THREE.Mesh(geometry, material || createSpringRockMaterial());
  rock.name = name;
  rock.position.set(position[0], position[1], position[2]);
  rock.scale.set(scale[0], scale[1], scale[2]);
  rock.rotation.set(rotation[0], rotation[1], rotation[2]);
  rock.castShadow = !mobile;
  rock.receiveShadow = true;
  rock.userData.wetness = material?.userData?.wetness ?? 0;
  const patchAmount = mossAmount === SPRING_ROCK_DEFAULTS.mossAmount && material?.userData?.mossAmount !== undefined
    ? material.userData.mossAmount
    : mossAmount;
  addMossPatches(rock, radius, seed, patchAmount, mobile);
  return rock;
}
