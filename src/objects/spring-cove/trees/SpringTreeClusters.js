import * as THREE from 'three';
import { SPRING_COVE_TREE_LAYOUT } from '../SpringCoveConfig.js';
import { createLargeCanopyTree } from './LargeCanopyTree.js';
import { createMediumTropicalTree } from './MediumTropicalTree.js';
import { createSmallTropicalTree } from './SmallTropicalTree.js';
import { createTropicalBush } from './TropicalBush.js';
import { enqueueProgressiveBuild, cancelProgressiveBuilds } from '../../../performance/ProgressiveBuildScheduler.js';

function resolve(lip, outward, side, item) {
  return lip.clone().addScaledVector(outward, -item.depth).addScaledVector(side, item.lateral);
}

function applySway(node, time, wind = 0.35, reduced = false) {
  if (typeof node.userData?.updateWind === 'function') {
    node.userData.updateWind(time, wind, reduced);
    return;
  }
  const rig = node.userData?.swayRig;
  if (rig && reduced) rig.rotation.set(0, 0, 0);
}

export function createSpringTreeClusters({ parent, lip, outward, side, colliders = [], mobile = false } = {}) {
  const group = new THREE.Group(); group.name = 'SpringTreeClusters'; parent.add(group);
  const animated = [];

  const addSet = (items, maker, baseRadius, priority = 3) => {
    items.forEach((item, i) => {
      const p = resolve(lip, outward, side, item);
      colliders.push({ t: 'c', x: p.x, z: p.z, r: baseRadius * item.scale });
      enqueueProgressiveBuild(group, () => {
        const node = maker({ mobile, seed: item.seed });
        node.position.set(p.x, 0, p.z);
        node.scale.setScalar(item.scale);
        node.rotation.y = i * 0.63;
        group.add(node);
        animated.push(node);
      }, { priority });
    });
  };

  addSet(SPRING_COVE_TREE_LAYOUT.large, createLargeCanopyTree, 0.75, 4);
  addSet(SPRING_COVE_TREE_LAYOUT.medium, createMediumTropicalTree, 0.62, 3);
  addSet(SPRING_COVE_TREE_LAYOUT.small, createSmallTropicalTree, 0.48, 2);
  SPRING_COVE_TREE_LAYOUT.bushes.forEach((item, i) => {
    const p = resolve(lip, outward, side, item);
    const bush = createTropicalBush({ mobile, seed: item.seed });
    bush.position.set(p.x, 0, p.z);
    bush.scale.setScalar(item.scale);
    bush.rotation.y = i * 0.8;
    group.add(bush);
    animated.push(bush);
    colliders.push({ t: 'c', x: p.x, z: p.z, r: 0.42 * item.scale });
  });

  group.userData.update = (time, wind = 0.35, reduced = false) => {
    animated.forEach((node) => applySway(node, time, wind, reduced));
  };
  group.userData.animated = animated;
  group.userData.cancelProgressiveBuilds = () => cancelProgressiveBuilds(group);
  return group;
}
