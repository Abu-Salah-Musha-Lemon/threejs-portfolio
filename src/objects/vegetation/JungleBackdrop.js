import * as THREE from 'three';
import { createTropicalCanopyTree } from './TropicalCanopyTree.js';

export const JUNGLE_BACKDROP_LAYOUT = Object.freeze([
  { x: 14.5, z: -32.0, h: 7.3, r: 2.55, s: 1.05 },
  { x: 18.5, z: -32.0, h: 7.8, r: 2.7, s: 0.98 },
  { x: 22.0, z: -30.0, h: 6.9, r: 2.35, s: 0.92 },
  { x: 30.0, z: -17.0, h: 6.4, r: 2.2, s: 0.82 },
]);

export function createJungleBackdrop({ parent, colliders = [], mobile = false, layout = JUNGLE_BACKDROP_LAYOUT } = {}) {
  const group = new THREE.Group();
  group.name = 'WaterfallJungleBackdrop';
  parent.add(group);
  const animatedTrees = [];
  layout.forEach((item, i) => {
    const tree = createTropicalCanopyTree({ height: item.h, canopyRadius: item.r, seed: 211 + i * 17, mobile });
    tree.name = `JungleBackdropTree_${i + 1}`;
    tree.position.set(item.x, 0, item.z);
    tree.scale.setScalar(item.s);
    tree.rotation.y = i * 0.83;
    group.add(tree);
    animatedTrees.push(tree);
    colliders.push({ t: 'c', x: item.x, z: item.z, r: 0.42 * item.s });
  });
  group.userData.update = (time, wind = 0.35, reduced = false) => {
    animatedTrees.forEach((tree) => tree.userData.updateWind?.(time, wind, reduced));
  };
  group.userData.animatedTrees = animatedTrees;
  return group;
}
