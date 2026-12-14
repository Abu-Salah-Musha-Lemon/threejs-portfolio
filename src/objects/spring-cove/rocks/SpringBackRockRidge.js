import * as THREE from 'three';

export function createSpringBackRockRidge({ parent, lip, outward, side, mobile = false } = {}) {
  const group = new THREE.Group();
  group.name = 'SpringBackRockRidge';
  parent.add(group);
  const mat = new THREE.MeshStandardMaterial({ color: 0x74828b, roughness: 1, flatShading: true });
  const positions = [
    { depth: 3.6, lateral: -2.8, y: 3.2, s: [1.4, 0.9, 1.1] },
    { depth: 4.0, lateral: 0.0, y: 3.5, s: [2.2, 0.9, 1.0] },
    { depth: 3.6, lateral: 2.8, y: 3.2, s: [1.4, 0.9, 1.1] },
  ];
  positions.forEach((item, idx) => {
    const p = lip.clone().addScaledVector(outward, -item.depth).addScaledVector(side, item.lateral);
    const mesh = new THREE.Mesh(new THREE.DodecahedronGeometry(0.9, 0), mat);
    mesh.name = `SpringRidgeRock_${idx + 1}`;
    mesh.position.set(p.x, item.y, p.z);
    mesh.scale.set(...item.s);
    mesh.castShadow = !mobile; mesh.receiveShadow = true;
    group.add(mesh);
  });
  return group;
}
