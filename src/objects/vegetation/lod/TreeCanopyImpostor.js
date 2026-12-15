import * as THREE from 'three';

const geometryCache = new Map();

function createCanopyGeometry(species) {
  if (geometryCache.has(species)) return geometryCache.get(species);

  const geometry = species === 'pine'
    ? new THREE.ConeGeometry(1, 1, 7, 2)
    : new THREE.DodecahedronGeometry(1, 0);
  const positions = geometry.getAttribute('position');
  const colors = new Float32Array(positions.count * 3);

  for (let i = 0; i < positions.count; i++) {
    const heightShade = THREE.MathUtils.clamp(0.91 + positions.getY(i) * 0.09, 0.78, 1.02);
    const variation = 0.94 + ((i * 17) % 7) * 0.012;
    colors[i * 3] = heightShade * variation * 0.91;
    colors[i * 3 + 1] = heightShade * variation;
    colors[i * 3 + 2] = heightShade * variation * 0.82;
  }

  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  geometryCache.set(species, geometry);
  return geometry;
}

/**
 * Low-poly far-distance canopy used by the tree LOD controller.
 * The detailed branch and leaf batches remain intact and are restored when
 * the camera returns to the near or mid range.
 */
export function createTreeCanopyImpostor({
  species = 'broadleaf',
  height = 6,
  canopyRadius = 2,
  trunkHeight = height * 0.8,
  pivotY = trunkHeight * 0.42,
  material,
} = {}) {
  const mesh = new THREE.Mesh(createCanopyGeometry(species), material);
  mesh.name = 'TreeCanopyImpostor';
  mesh.visible = false;
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  mesh.frustumCulled = true;

  const shape = {
    pine: { x: 0.92, y: 0.68, z: 0.92, center: 0.64 },
    birch: { x: 0.72, y: 0.23, z: 0.72, center: 0.72 },
    riverside: { x: 1.04, y: 0.22, z: 0.96, center: 0.67 },
    fruit: { x: 0.90, y: 0.24, z: 0.90, center: 0.66 },
    broadleaf: { x: 1.00, y: 0.25, z: 0.98, center: 0.70 },
  }[species] || { x: 1, y: 0.25, z: 1, center: 0.70 };

  mesh.position.set(0, trunkHeight * shape.center - pivotY, 0);
  mesh.scale.set(canopyRadius * shape.x, height * shape.y, canopyRadius * shape.z);
  mesh.userData.treeCanopyImpostor = { species, sharedGeometry: true };
  return mesh;
}
