import * as THREE from 'three';

const UP = new THREE.Vector3(0, 1, 0);
const TAU = Math.PI * 2;

function seededRandom(seed = 1) {
  let state = seed >>> 0;
  return () => ((state = (1664525 * state + 1013904223) >>> 0) / 4294967296);
}

/** A gently cupped lanceolate blade. Its base is at the origin and its tip is +Y. */
export function createLeafBladeGeometry({ length = 0.48, width = 0.12, curve = 0.045, rows = 8, columns = 4 } = {}) {
  const positions = [];
  const uvs = [];
  const indices = [];
  for (let row = 0; row <= rows; row++) {
    const t = row / rows;
    const halfWidth = Math.pow(Math.sin(Math.PI * t), 0.82) * width * 0.5;
    for (let col = 0; col <= columns; col++) {
      const across = (col / columns) * 2 - 1;
      const ridge = Math.max(0, 1 - Math.abs(across));
      positions.push(across * halfWidth, t * length, Math.sin(Math.PI * t) * curve * ridge);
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
 * Creates a leaf cluster at a terminal twig. All blade vertices are transformed
 * into one BufferGeometry so a dense tree does not create hundreds of leaf meshes.
 */
export function createLeafClusterGeometry({
  seed = 1,
  count = 6,
  length = 0.46,
  width = 0.115,
  style = 'broad',
  spread = 0.22,
} = {}) {
  const rnd = seededRandom(seed);
  const needle = style === 'needle';
  const narrow = style === 'narrow';
  const blade = createLeafBladeGeometry({
    length,
    width: needle ? width * 0.55 : narrow ? width * 0.62 : width,
    curve: needle ? 0.008 : narrow ? 0.024 : 0.045,
    rows: needle ? 4 : 8,
    columns: needle ? 2 : narrow ? 3 : 4,
  });
  const sourcePositions = blade.getAttribute('position');
  const sourceUvs = blade.getAttribute('uv');
  const sourceIndex = blade.index;
  const vertexCount = sourcePositions.count;
  const positions = [];
  const uvs = [];
  const colors = [];
  const indices = [];
  const position = new THREE.Vector3();
  const point = new THREE.Vector3();
  const direction = new THREE.Vector3();
  const quaternion = new THREE.Quaternion();
  const scale = new THREE.Vector3();
  const baseColor = new THREE.Color();

  for (let leafIndex = 0; leafIndex < count; leafIndex++) {
    const angle = (leafIndex / count) * TAU + (rnd() - 0.5) * 0.38;
    const pitch = needle
      ? -0.06 + rnd() * 0.48
      : narrow
        ? -0.18 + rnd() * 0.78
        : -0.30 + rnd() * 0.88;
    direction.set(
      Math.cos(angle) * (0.55 + rnd() * 0.3),
      pitch,
      Math.sin(angle) * (0.55 + rnd() * 0.3),
    ).normalize();
    quaternion.setFromUnitVectors(UP, direction);
    position.set(
      Math.cos(angle) * spread * (0.35 + rnd() * 0.65),
      (rnd() - 0.5) * spread * 0.5,
      Math.sin(angle) * spread * (0.35 + rnd() * 0.65),
    );
    const leafScale = needle ? 0.78 + rnd() * 0.42 : 0.84 + rnd() * 0.34;
    scale.set(leafScale, leafScale, leafScale);
    const matrix = new THREE.Matrix4().compose(position, quaternion, scale);
    const shade = 0.86 + rnd() * 0.16;
    baseColor.setRGB(shade, shade, shade);
    const offset = leafIndex * vertexCount;

    for (let vertex = 0; vertex < vertexCount; vertex++) {
      point.set(
        sourcePositions.getX(vertex),
        sourcePositions.getY(vertex),
        sourcePositions.getZ(vertex),
      ).applyMatrix4(matrix);
      positions.push(point.x, point.y, point.z);
      uvs.push(sourceUvs.getX(vertex), sourceUvs.getY(vertex));
      colors.push(baseColor.r, baseColor.g, baseColor.b);
    }
    for (let index = 0; index < sourceIndex.count; index++) indices.push(sourceIndex.getX(index) + offset);
  }

  blade.dispose();
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  geometry.userData.leafCluster = { count, style, length, width };
  return geometry;
}
