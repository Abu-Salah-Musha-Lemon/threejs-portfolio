import * as THREE from 'three';
import { createDetailedSpringRock, createSpringRockMaterial } from './SpringRockFactory.js';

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
  const mat = createSpringRockMaterial(0x6b7881, { wetness: 0.82, mossAmount: 0.34 });
  layout.forEach((item, index) => {
    const p = lip.clone().addScaledVector(outward, -item.depth).addScaledVector(side, item.lateral);
    const mesh = createDetailedSpringRock({
      radius: item.radius,
      scale: item.scale,
      position: [p.x, item.y, p.z],
      rotation: [0.08 * (index % 2), index * 0.55, 0.06 * ((index + 1) % 2)],
      material: mat,
      mobile,
      seed: 820 + index * 19,
      detail: mobile ? 1 : 2,
      mossAmount: mobile ? 0.16 : 0.30,
      name: `SpringBackRock_${index + 1}`,
    });
    group.add(mesh);
  });
  return group;
}
