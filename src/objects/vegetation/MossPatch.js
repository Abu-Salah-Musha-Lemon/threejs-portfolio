import * as THREE from 'three';
export function createMossPatch({ parent, positions = [], mobile = false } = {}) {
  const group = new THREE.Group(); group.name = 'WaterfallMossPatch'; parent.add(group);
  const mat = new THREE.MeshStandardMaterial({ color: 0x477b43, roughness: 1, flatShading: true });
  const points = positions.length ? positions : [[18, -28], [22, -30], [28, -18], [25, -16], [15, -27], [30, -20]];
  points.forEach(([x, z], i) => {
    const moss = new THREE.Mesh(new THREE.IcosahedronGeometry(0.42 + (i % 3) * 0.12, 0), mat);
    moss.name = `MossClump_${i + 1}`; moss.position.set(x, 0.08, z); moss.scale.set(1.4, 0.24, 1.0); group.add(moss);
  });
  return group;
}
