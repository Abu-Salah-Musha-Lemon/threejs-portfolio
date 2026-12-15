import * as THREE from 'three';

/** Shared pointed tropical leaf blade. Local +Y is the leaf tip, +Z is its face normal. */
export function createLeafGeometry() {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(0.20, 0.18, 0.25, 0.62, 0, 1);
  shape.bezierCurveTo(-0.25, 0.62, -0.20, 0.18, 0, 0);
  shape.closePath();
  const geometry = new THREE.ShapeGeometry(shape, 8);
  geometry.computeVertexNormals();
  return geometry;
}

export function createLeafMaterial() {
  return new THREE.MeshStandardMaterial({
    color: 0xffffff,
    vertexColors: false,
    roughness: 0.88,
    metalness: 0,
    side: THREE.DoubleSide,
  });
}

export function createSeededRandom(seed = 1) {
  let state = seed >>> 0;
  return () => ((state = (1664525 * state + 1013904223) >>> 0) / 4294967296);
}
