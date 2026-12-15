import * as THREE from 'three';

/**
 * Shared taper rules. All values are radius ratios (diameters use the same ratio).
 * A base trunk diameter of 2 therefore ends at a top diameter of 0.5.
 */
export const TREE_TAPER_RULES = Object.freeze({
  trunkTopRatio: 0.25,
  primaryStartRatio: 0.36,
  primaryEndRatio: 0.14,
  secondaryStartRatio: 0.62,
  secondaryEndRatio: 0.16,
  twigStartRatio: 0.58,
  twigEndRatio: 0.12,
  rootTipRatio: 0.08,
});

const clampRadius = (value) => Math.max(0.0025, Number(value) || 0.0025);

/** Straight tapered segment, with its base at local y=0 and tip at +Y. */
export function createTaperedSegmentGeometry(length, startRadius, endRadius, radialSegments = 8) {
  const h = Math.max(0.02, length);
  const geometry = new THREE.CylinderGeometry(
    clampRadius(endRadius),
    clampRadius(startRadius),
    h,
    Math.max(5, radialSegments),
    3,
    false,
  );
  geometry.translate(0, h * 0.5, 0);
  geometry.computeVertexNormals();
  geometry.userData.taper = { length: h, startRadius, endRadius };
  return geometry;
}

/**
 * Curved, ring-built branch. It follows a gently arcing centreline and tapers
 * continuously from its attachment point to the terminal tip.
 */
export function createCurvedTaperedSegmentGeometry({
  length = 1,
  startRadius = 0.08,
  endRadius = 0.01,
  radialSegments = 8,
  segments = 7,
  bendX = 0,
  bendY = 0,
  bendZ = 0,
} = {}) {
  const h = Math.max(0.02, length);
  const rings = Math.max(3, Math.floor(segments));
  const sides = Math.max(5, Math.floor(radialSegments));
  const positions = [];
  const uvs = [];
  const indices = [];
  const up = new THREE.Vector3(0, 1, 0);
  const tangent = new THREE.Vector3();
  const radial = new THREE.Vector3();
  const quaternion = new THREE.Quaternion();

  for (let row = 0; row <= rings; row++) {
    const t = row / rings;
    const curve = t * t;
    const center = new THREE.Vector3(bendX * curve, h * t + bendY * curve, bendZ * curve);
    tangent.set(2 * bendX * t, h + 2 * bendY * t, 2 * bendZ * t).normalize();
    quaternion.setFromUnitVectors(up, tangent);
    const radius = THREE.MathUtils.lerp(clampRadius(startRadius), clampRadius(endRadius), t);

    for (let side = 0; side <= sides; side++) {
      const angle = (side / sides) * Math.PI * 2;
      radial.set(Math.cos(angle), 0, Math.sin(angle)).applyQuaternion(quaternion).multiplyScalar(radius);
      positions.push(center.x + radial.x, center.y + radial.y, center.z + radial.z);
      uvs.push(side / sides, t);
    }
  }

  for (let row = 0; row < rings; row++) {
    for (let side = 0; side < sides; side++) {
      const a = row * (sides + 1) + side;
      const b = a + sides + 1;
      indices.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  geometry.userData.taper = { length: h, startRadius, endRadius, curved: true };
  return geometry;
}

/** Curved, continuously tapered trunk with a mild natural lean. */
export function createTaperedTrunkGeometry({
  height,
  baseRadius,
  topRadius = baseRadius * TREE_TAPER_RULES.trunkTopRatio,
  radialSegments = 12,
  heightSegments = 12,
  bend = 0.035,
} = {}) {
  const h = Math.max(0.5, height || 1);
  const rings = Math.max(3, heightSegments);
  const sides = Math.max(6, radialSegments);
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let row = 0; row <= rings; row++) {
    const t = row / rings;
    const radius = THREE.MathUtils.lerp(clampRadius(baseRadius), clampRadius(topRadius), t);
    const offsetX = Math.sin(t * Math.PI * 1.15) * bend * h;
    const offsetZ = Math.sin(t * Math.PI * 0.82 + 0.5) * bend * h * 0.55;
    for (let side = 0; side <= sides; side++) {
      const a = (side / sides) * Math.PI * 2;
      positions.push(Math.cos(a) * radius + offsetX, t * h, Math.sin(a) * radius + offsetZ);
      uvs.push(side / sides, t);
    }
  }

  for (let row = 0; row < rings; row++) {
    for (let side = 0; side < sides; side++) {
      const a = row * (sides + 1) + side;
      const b = a + sides + 1;
      indices.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  geometry.userData.taper = { height: h, baseRadius, topRadius };
  return geometry;
}

export function createOrientedSegment({
  start = new THREE.Vector3(),
  direction = new THREE.Vector3(0, 1, 0),
  length = 1,
  startRadius = 0.1,
  endRadius = 0.02,
  radialSegments = 7,
  material,
  name = 'TaperedBranch',
  castShadow = true,
} = {}) {
  const dir = direction.clone().normalize();
  const mesh = new THREE.Mesh(
    createTaperedSegmentGeometry(length, startRadius, endRadius, radialSegments),
    material,
  );
  mesh.name = name;
  mesh.position.copy(start);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = true;
  return mesh;
}
