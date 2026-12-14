import * as THREE from 'three';
import { SPRING_COVE_TREE_LAYOUT } from '../SpringCoveConfig.js';
import { createLargeCanopyTree } from './LargeCanopyTree.js';
import { createMediumTropicalTree } from './MediumTropicalTree.js';
import { createSmallTropicalTree } from './SmallTropicalTree.js';
import { createTropicalBush } from './TropicalBush.js';

function resolve(lip, outward, side, item) {
  return lip.clone().addScaledVector(outward, -item.depth).addScaledVector(side, item.lateral);
}

export function createSpringTreeClusters({ parent, lip, outward, side, colliders = [], mobile = false } = {}) {
  const group = new THREE.Group(); group.name = 'SpringTreeClusters'; parent.add(group);
  const addSet = (items, maker, baseRadius) => {
    items.forEach((item, i) => {
      const p = resolve(lip, outward, side, item);
      const node = maker({ mobile, seed: item.seed });
      node.position.set(p.x, 0, p.z); node.scale.setScalar(item.scale); node.rotation.y = i * 0.63;
      group.add(node); colliders.push({ t: 'c', x: p.x, z: p.z, r: baseRadius * item.scale });
    });
  };
  addSet(SPRING_COVE_TREE_LAYOUT.large, createLargeCanopyTree, 0.75);
  addSet(SPRING_COVE_TREE_LAYOUT.medium, createMediumTropicalTree, 0.62);
  addSet(SPRING_COVE_TREE_LAYOUT.small, createSmallTropicalTree, 0.48);
  SPRING_COVE_TREE_LAYOUT.bushes.forEach((item, i) => {
    const p = resolve(lip, outward, side, item);
    const bush = createTropicalBush({ mobile, seed: item.seed });
    bush.position.set(p.x, 0, p.z); bush.scale.setScalar(item.scale); bush.rotation.y = i * 0.8; group.add(bush);
    colliders.push({ t: 'c', x: p.x, z: p.z, r: 0.42 * item.scale });
  });
  return group;
}
