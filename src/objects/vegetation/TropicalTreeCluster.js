import * as THREE from 'three';
import { createTropicalCanopyTree } from './TropicalCanopyTree.js';
import { enqueueProgressiveBuild, cancelProgressiveBuilds } from '../../performance/ProgressiveBuildScheduler.js';

// Coordinates are deliberately editable independently of the tree geometry.
export const WATERFALL_TREE_LAYOUT = Object.freeze([
  { x: 17.0, z: -29.0, scale: 1.02, height: 6.7, radius: 2.25, seed: 11 },
  { x: 21.2, z: -31.0, scale: 0.88, height: 6.0, radius: 2.0, seed: 23 },
  { x: 29.0, z: -17.8, scale: 0.96, height: 6.4, radius: 2.15, seed: 37 },
  { x: 24.0, z: -15.7, scale: 0.78, height: 5.4, radius: 1.9, seed: 41 },
  { x: 12.0, z: -29.0, scale: 0.72, height: 5.0, radius: 1.75, seed: 53 },
]);

export function createTropicalTreeCluster({ parent, colliders = [], mobile = false, layout = WATERFALL_TREE_LAYOUT } = {}) {
  const group = new THREE.Group();
  group.name = 'WaterfallTropicalTreeCluster';
  parent.add(group);
  const animatedTrees = [];
  layout.forEach((item, index) => {
    colliders.push({ t: 'c', x: item.x, z: item.z, r: 0.42 * item.scale });
    enqueueProgressiveBuild(group, () => {
      const tree = createTropicalCanopyTree({ height: item.height, canopyRadius: item.radius, seed: item.seed, mobile });
      tree.name = `WaterfallTree_${index + 1}`;
      tree.position.set(item.x, 0, item.z);
      tree.scale.setScalar(item.scale);
      tree.rotation.y = index * 0.71;
      group.add(tree);
      animatedTrees.push(tree);
    }, { priority: 2 });
  });
  group.userData.update = (time, wind = 0.35, reduced = false) => {
    animatedTrees.forEach((tree) => tree.userData.updateWind?.(time, wind, reduced));
  };
  group.userData.animatedTrees = animatedTrees;
  group.userData.cancelProgressiveBuilds = () => cancelProgressiveBuilds(group);
  return group;
}
