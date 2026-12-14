import * as THREE from 'three';

export function createRibbonGeometry(points, widthAt, y = 0, vScale = 1) {
  const n = points.length;
  const positions = new Float32Array(n * 6);
  const uvs = new Float32Array(n * 4);
  const indices = [];
  let distance = 0;
  for (let i = 0; i < n; i++) {
    const p = points[i];
    const a = points[Math.max(0, i - 1)];
    const b = points[Math.min(n - 1, i + 1)];
    let tx = b.x - a.x, tz = b.z - a.z;
    const length = Math.hypot(tx, tz) || 1;
    tx /= length; tz /= length;
    const nx = -tz, nz = tx;
    const width = widthAt(i / Math.max(1, n - 1)) / 2;
    if (i > 0) distance += Math.hypot(p.x - points[i - 1].x, p.z - points[i - 1].z);
    positions.set([
      p.x + nx * width, y, p.z + nz * width,
      p.x - nx * width, y, p.z - nz * width,
    ], i * 6);
    uvs.set([0, distance * vScale, 1, distance * vScale], i * 4);
    if (i < n - 1) {
      const q = i * 2;
      indices.push(q, q + 2, q + 1, q + 1, q + 2, q + 3);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

export function createFallStripGeometry(lip, outward, yTop, yBottom, width, horizontalPush, rows = 24) {
  const positions = [], uvs = [], indices = [];
  const sideX = -outward.z, sideZ = outward.x;
  for (let i = 0; i <= rows; i++) {
    const t = i / rows;
    const push = horizontalPush * (1 - (1 - t) ** 3);
    const y = yTop + (yBottom - yTop) * t;
    const cx = lip.x + outward.x * push;
    const cz = lip.z + outward.z * push;
    const halfWidth = width * 0.5 * (1 + t * 0.12);
    positions.push(
      cx + sideX * halfWidth, y, cz + sideZ * halfWidth,
      cx - sideX * halfWidth, y, cz - sideZ * halfWidth,
    );
    uvs.push(0, t, 1, t);
    if (i < rows) {
      const q = i * 2;
      indices.push(q, q + 1, q + 2, q + 1, q + 3, q + 2);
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
 * A multi-column waterfall curtain with subtle lateral sway and an irregular lip.
 * The grid gives the shader enough vertices for a less rigid, ribbon-like fall.
 */
export function createNaturalFallStripGeometry(
  lip,
  outward,
  yTop,
  yBottom,
  width,
  horizontalPush,
  rows = 44,
  columns = 12,
  options = {},
) {
  const { sway = 0.16, widthVariation = 0.055, depthRipple = 0.045, phase = 0, uvRepeat = 1.8 } = options;
  const positions = new Float32Array((rows + 1) * (columns + 1) * 3);
  const uvs = new Float32Array((rows + 1) * (columns + 1) * 2);
  const indices = [];
  const sideX = -outward.z, sideZ = outward.x;

  for (let row = 0; row <= rows; row++) {
    const t = row / rows;
    const envelope = Math.sin(Math.PI * t);
    const push = horizontalPush * (1 - Math.pow(1 - t, 3));
    const centerSway = Math.sin(t * Math.PI * 2.1 + phase) * sway * envelope;
    const widthPulse = 1 + Math.sin(t * Math.PI * 3.2 + phase * 0.7) * widthVariation * envelope;
    const centerX = lip.x + outward.x * push + sideX * centerSway;
    const centerZ = lip.z + outward.z * push + sideZ * centerSway;
    const y = yTop + (yBottom - yTop) * t;

    for (let col = 0; col <= columns; col++) {
      const u = col / columns;
      const across = u * 2 - 1;
      const edgeSoft = Math.sin(Math.PI * u);
      const localRuffle = Math.sin(t * 17 + u * 8.5 + phase) * depthRipple * envelope * edgeSoft;
      const localWidth = width * 0.5 * widthPulse * across;
      const idx = row * (columns + 1) + col;
      positions[idx * 3] = centerX + sideX * localWidth + outward.x * localRuffle;
      positions[idx * 3 + 1] = y + Math.sin(t * 12 + u * 9 + phase) * 0.012 * envelope;
      positions[idx * 3 + 2] = centerZ + sideZ * localWidth + outward.z * localRuffle;
      uvs[idx * 2] = u;
      uvs[idx * 2 + 1] = t * uvRepeat;

      if (row < rows && col < columns) {
        const a = idx;
        const b = a + columns + 1;
        indices.push(a, b, a + 1, a + 1, b, b + 1);
      }
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

export function createSeededRandom(seed = 0x51a7) {
  let state = seed >>> 0;
  return () => ((state = (1664525 * state + 1013904223) >>> 0) / 4294967296);
}
