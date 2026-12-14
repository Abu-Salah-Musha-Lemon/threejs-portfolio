import * as THREE from 'three';
import { SPRING_COVE_CONFIG } from '../SpringCoveConfig.js';

export const SPRING_BACK_ROCK_WALL_LAYOUT = Object.freeze([
  { depth: 2.1, lateral: -4.2, y: 1.8, radius: 1.25, scale: [1.7, 1.8, 1.25] },
  { depth: 2.3, lateral: -2.4, y: 2.1, radius: 1.05, scale: [1.35, 2.0, 1.1] },
  { depth: 2.8, lateral: 0.0, y: 2.45, radius: 1.15, scale: [2.2, 1.5, 1.2] },
  { depth: 2.3, lateral: 2.4, y: 2.1, radius: 1.05, scale: [1.35, 2.0, 1.1] },
  { depth: 2.1, lateral: 4.2, y: 1.8, radius: 1.25, scale: [1.7, 1.8, 1.25] },
]);

export function createSpringBackRockWall({ parent, lip, outward, side, mobile = false, layout = SPRING_BACK_ROCK_WALL_LAYOUT } = {}) {
  const group = new THREE.Group();
  group.name = 'SpringBackRockWall';
  parent.add(group);
  const mat = new THREE.MeshStandardMaterial({ color: 0x6b7881, roughness: 1, flatShading: true });
  layout.forEach((item, index) => {
    const p = lip.clone().addScaledVector(outward, -item.depth).addScaledVector(side, item.lateral);
    const mesh = new THREE.Mesh(new THREE.DodecahedronGeometry(item.radius, 0), mat);
    mesh.name = `SpringBackRock_${index + 1}`;
    mesh.position.set(p.x, item.y, p.z);
    mesh.scale.set(...item.scale);
    mesh.rotation.set(0.08 * (index % 2), index * 0.55, 0.06 * ((index + 1) % 2));
    mesh.castShadow = !mobile;
    mesh.receiveShadow = true;
    group.add(mesh);
  });
  return group;
}
