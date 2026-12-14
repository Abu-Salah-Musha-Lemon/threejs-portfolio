import * as THREE from 'three';
import { createDetailedSpringRock, createSpringRockMaterial } from './SpringRockFactory.js';

export function createSpringForegroundRocks({ parent, lip, outward, side, mobile = false } = {}) {
  const group = new THREE.Group(); group.name = 'SpringForegroundRocks'; parent.add(group);
  const mat = createSpringRockMaterial(0x7a868f, { wetness: 0.58, mossAmount: 0.12 });
  const layout = [
    { depth: 0.0, lateral: -2.6, y: 0.16, r: 0.28 },
    { depth: 0.5, lateral: -3.5, y: 0.12, r: 0.22 },
    { depth: 0.0, lateral: 2.6, y: 0.16, r: 0.28 },
    { depth: 0.5, lateral: 3.5, y: 0.12, r: 0.22 },
  ];
  layout.forEach((item, idx) => {
    const p = lip.clone().addScaledVector(outward, -item.depth).addScaledVector(side, item.lateral);
    const rock = createDetailedSpringRock({
      radius: item.r,
      scale: [1.0 + idx * 0.12, 0.88 + idx * 0.08, 0.95 + idx * 0.10],
      position: [p.x, item.y, p.z],
      rotation: [0.04 * idx, idx * 0.34, 0.03 * idx],
      material: mat,
      mobile,
      seed: 720 + idx * 17,
      detail: mobile ? 1 : 2,
      mossAmount: mobile ? 0.16 : 0.30,
      name: `SpringForegroundRock_${idx + 1}`,
    });
    group.add(rock);
  });
  return group;
}
