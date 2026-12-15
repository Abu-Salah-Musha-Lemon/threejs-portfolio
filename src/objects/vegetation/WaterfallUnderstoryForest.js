import * as THREE from 'three';
import { createTropicalCanopyTree } from './TropicalCanopyTree.js';
import { enqueueProgressiveBuild, cancelProgressiveBuilds } from '../../performance/ProgressiveBuildScheduler.js';

export const WATERFALL_UNDERSTORY_LAYOUT = Object.freeze([
  { depth: 3.0, lateral: -9.5, height: 5.7, radius: 1.95, scale: 0.92, seed: 503 },
  { depth: 6.0, lateral: -10.8, height: 6.3, radius: 2.15, scale: 1.00, seed: 509 },
  { depth: 8.4, lateral: -12.0, height: 5.2, radius: 1.8, scale: 0.86, seed: 521 },
  { depth: 3.8, lateral: 7.5, height: 5.5, radius: 1.9, scale: 0.90, seed: 523 },
  { depth: 6.6, lateral: 8.8, height: 6.1, radius: 2.1, scale: 0.98, seed: 541 },
  { depth: 9.8, lateral: 10.1, height: 5.4, radius: 1.85, scale: 0.88, seed: 547 },
  { depth: 13.2, lateral: 10.8, height: 5.0, radius: 1.7, scale: 0.82, seed: 557 },
]);

export function resolveWaterfallUnderstoryLayout(lip, outward, side, layout = WATERFALL_UNDERSTORY_LAYOUT) {
  return layout.map((item) => {
    const p = lip.clone().addScaledVector(outward, -item.depth).addScaledVector(side, item.lateral);
    return { ...item, x: p.x, z: p.z };
  });
}

export function createWaterfallUnderstoryForest({ parent, lip, outward, side, colliders = [], mobile = false, layout = WATERFALL_UNDERSTORY_LAYOUT } = {}) {
  const group = new THREE.Group(); group.name = 'WaterfallUnderstoryForest'; parent.add(group);
  const resolved = resolveWaterfallUnderstoryLayout(lip, outward, side, layout);
  const visibleTrees = mobile ? resolved.slice(0, 5) : resolved;
  const animatedTrees = [];
  visibleTrees.forEach((item, index) => {
    colliders.push({ t: 'c', x: item.x, z: item.z, r: 0.46 * item.scale });
    enqueueProgressiveBuild(group, () => {
      const tree = createTropicalCanopyTree({ height: item.height, canopyRadius: item.radius, trunkRadius: 0.19, canopyLayers: mobile ? 6 : 8, seed: item.seed, mobile });
      tree.name = `WaterfallUnderstoryTree_${index + 1}`;
      tree.position.set(item.x, 0, item.z);
      tree.scale.setScalar(item.scale);
      tree.rotation.y = index * 0.81 + 0.2;
      group.add(tree);
      animatedTrees.push(tree);
    }, { priority: 1 });
  });
  group.userData.update = (time, wind = 0.35, reduced = false) => {
    animatedTrees.forEach((tree) => tree.userData.updateWind?.(time, wind, reduced));
  };
  group.userData.animatedTrees = animatedTrees;
  group.userData.cancelProgressiveBuilds = () => cancelProgressiveBuilds(group);
  return group;
}
