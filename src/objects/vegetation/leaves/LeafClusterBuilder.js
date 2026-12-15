import * as THREE from 'three';

const UP = new THREE.Vector3(0, 1, 0);
const TAU = Math.PI * 2;

function seededRandom(seed = 1) {
  let state = seed >>> 0;
  return () => ((state = (1664525 * state + 1013904223) >>> 0) / 4294967296);
}

/** A thin, pointed leaf blade with a raised midrib and a gently cupped surface. */
export function createLeafBladeGeometry({
  length = 0.48,
  width = 0.12,
  curve = 0.045,
  rows = 9,
  columns = 4,
} = {}) {
  const positions = [];
  const uvs = [];
  const indices = [];
  for (let row = 0; row <= rows; row++) {
    const t = row / rows;
    const profile = Math.pow(Math.sin(Math.PI * t), 0.78) * (0.70 + 0.30 * (1 - t));
    const halfWidth = profile * width * 0.5;
    for (let col = 0; col <= columns; col++) {
      const across = (col / columns) * 2 - 1;
      const ridge = Math.max(0, 1 - Math.abs(across));
      const asymmetry = 1 + across * 0.035 * Math.sin(t * Math.PI * 2);
      positions.push(
        across * halfWidth * asymmetry,
        t * length,
        Math.sin(Math.PI * t) * curve * ridge,
      );
      uvs.push(col / columns, t);
    }
  }
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < columns; col++) {
      const a = row * (columns + 1) + col;
      const b = a + columns + 1;
      indices.push(a, a + 1, b, a + 1, b + 1, b);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

/**
 * Generates a botanically varied leaf rosette around one twig attachment.
 * Each blade has a slightly different azimuth, pitch, size and green tint.
 */
export function createLeafClusterGeometry({
  seed = 1,
  count = 9,
  length = 0.46,
  width = 0.115,
  style = 'broad',
  spread = 0.16,
  detail = 'balanced',
} = {}) {
  const rnd = seededRandom(seed);
  const needle = style === 'needle';
  const narrow = style === 'narrow';
  const blade = createLeafBladeGeometry({
    length,
    width: needle ? width * 0.42 : narrow ? width * 0.58 : width,
    curve: needle ? 0.004 : narrow ? 0.018 : 0.045,
    rows: needle ? 3 : detail === 'low' ? 4 : detail === 'high' ? 9 : 6,
    columns: needle ? 2 : detail === 'low' ? 2 : narrow ? 3 : 3,
  });
  const sourcePositions = blade.getAttribute('position');
  const sourceUvs = blade.getAttribute('uv');
  const sourceIndex = blade.index;
  const vertexCount = sourcePositions.count;
  const positions = new Float32Array(count * vertexCount * 3);
  const uvs = new Float32Array(count * vertexCount * 2);
  const colors = new Float32Array(count * vertexCount * 3);
  const indices = new Uint32Array(count * sourceIndex.count);
  const point = new THREE.Vector3();
  const direction = new THREE.Vector3();
  const quaternion = new THREE.Quaternion();
  const position = new THREE.Vector3();
  const scale = new THREE.Vector3();
  const matrix = new THREE.Matrix4();
  const color = new THREE.Color();

  for (let leafIndex = 0; leafIndex < count; leafIndex++) {
    const angle = (leafIndex / count) * TAU + (rnd() - 0.5) * 0.48;
    const pitch = needle
      ? 0.02 + rnd() * 0.46
      : narrow
        ? -0.04 + rnd() * 0.68
        : -0.12 + rnd() * 0.78;
    direction.set(
      Math.cos(angle) * (0.72 + rnd() * 0.25),
      pitch,
      Math.sin(angle) * (0.72 + rnd() * 0.25),
    ).normalize();
    quaternion.setFromUnitVectors(UP, direction);
    position.set(
      Math.cos(angle) * spread * (0.22 + rnd() * 0.55),
      (rnd() - 0.5) * spread * 0.32,
      Math.sin(angle) * spread * (0.22 + rnd() * 0.55),
    );
    const leafScale = needle ? 0.72 + rnd() * 0.48 : 0.82 + rnd() * 0.38;
    scale.set(leafScale, leafScale * (0.92 + rnd() * 0.16), leafScale);
    matrix.compose(position, quaternion, scale);
    const shade = 0.82 + rnd() * 0.22;
    const redTint = 0.88 + rnd() * 0.12;
    const blueTint = 0.72 + rnd() * 0.16;
    const offset = leafIndex * vertexCount;

    for (let vertex = 0; vertex < vertexCount; vertex++) {
      point.set(
        sourcePositions.getX(vertex),
        sourcePositions.getY(vertex),
        sourcePositions.getZ(vertex),
      ).applyMatrix4(matrix);
      const vertexOffset = (offset + vertex) * 3;
      const uvOffset = (offset + vertex) * 2;
      positions[vertexOffset] = point.x;
      positions[vertexOffset + 1] = point.y;
      positions[vertexOffset + 2] = point.z;
      uvs[uvOffset] = sourceUvs.getX(vertex);
      uvs[uvOffset + 1] = sourceUvs.getY(vertex);
      color.setRGB(shade * redTint, shade, shade * blueTint);
      colors[vertexOffset] = color.r;
      colors[vertexOffset + 1] = color.g;
      colors[vertexOffset + 2] = color.b;
    }
    for (let index = 0; index < sourceIndex.count; index++) {
      indices[leafIndex * sourceIndex.count + index] = sourceIndex.getX(index) + offset;
    }
  }

  blade.dispose();
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  // BufferGeometry.setIndex() accepts plain arrays or a BufferAttribute.
  // `indices` is a Uint32Array here, so wrap it explicitly; otherwise Three.js
  // stores the typed array directly and geometry.clone() later fails because
  // it expects index.clone().
  geometry.setIndex(new THREE.BufferAttribute(indices, 1));
  geometry.computeVertexNormals();
  geometry.userData.leafCluster = { count, style, length, width, spread, detail, verticesPerLeaf: vertexCount };
  return geometry;
}
