import * as THREE from 'three';
import { createDetailedSpringRock, createSpringRockMaterial } from './SpringRockFactory.js';

export function createSpringBackRockRidge({ parent, lip, outward, side, mobile = false } = {}) {
  const group = new THREE.Group();
  group.name = 'SpringBackRockRidge';
  parent.add(group);
  const mat = createSpringRockMaterial(0x74828b, { wetness: 0.72, mossAmount: 0.22 });
  const positions = [
    { depth: 3.6, lateral: -2.8, y: 3.2, s: [1.4, 0.9, 1.1] },
    { depth: 4.0, lateral: 0.0, y: 3.5, s: [2.2, 0.9, 1.0] },
    { depth: 3.6, lateral: 2.8, y: 3.2, s: [1.4, 0.9, 1.1] },
  ];
  positions.forEach((item, idx) => {
    const p = lip.clone().addScaledVector(outward, -item.depth).addScaledVector(side, item.lateral);
    const mesh = createDetailedSpringRock({
      radius: 0.9,
      scale: item.s,
      position: [p.x, item.y, p.z],
      rotation: [0.04 * idx, idx * 0.5, 0.02 * (idx + 1)],
      material: mat,
      mobile,
      seed: 1120 + idx * 19,
      detail: mobile ? 1 : 2,
      mossAmount: mobile ? 0.16 : 0.30,
      name: `SpringRidgeRock_${idx + 1}`,
    });
    group.add(mesh);
  });
  return group;
}
