import * as THREE from 'three';
import { createDetailedSpringRock, createSpringRockMaterial } from './SpringRockFactory.js';

export function createSpringRightRockFormation({ parent, lip, outward, side, colliders = [], mobile = false } = {}) {
  const group = new THREE.Group(); group.name = 'SpringRightRockFormation'; parent.add(group);
  const mat = createSpringRockMaterial(0x6d7880, { wetness: 0.76, mossAmount: 0.30 });
  const layout = [
    { depth: 0.9, lateral: 2.9, y: 0.55, r: 0.62, s: [1.3, 0.95, 1.1] },
    { depth: 1.9, lateral: 3.9, y: 0.9, r: 0.9, s: [1.6, 1.1, 1.2] },
    { depth: 2.9, lateral: 5.2, y: 1.25, r: 1.1, s: [1.8, 1.2, 1.35] },
  ];
  layout.forEach((item, i) => {
    const p = lip.clone().addScaledVector(outward, -item.depth).addScaledVector(side, item.lateral);
    const rock = createDetailedSpringRock({
      radius: item.r,
      scale: item.s,
      position: [p.x, item.y, p.z],
      rotation: [0.05 * i, i * 0.6 + 0.2, 0.03 * (i + 1)],
      material: mat,
      mobile,
      seed: 1020 + i * 23,
      detail: mobile ? 1 : 2,
      mossAmount: mobile ? 0.16 : 0.30,
      name: `SpringRightRock_${i + 1}`,
    });
    group.add(rock);
    colliders.push({ t: 'c', x: p.x, z: p.z, r: item.r * 0.7 });
  });
  return group;
}
