import * as THREE from 'three';
import { createTropicalCanopyTree } from './TropicalCanopyTree.js';
import { enqueueProgressiveBuild, cancelProgressiveBuilds } from '../../performance/ProgressiveBuildScheduler.js';

/**
 * Tree positions are authored in waterfall-local coordinates:
 * depth is measured back into the island from the lip; lateral follows the
 * left/right axis of the waterfall. This keeps the forest attached to the
 * waterfall even if the stream direction changes later.
 */
export const WATERFALL_FOREST_LAYOUT = Object.freeze([
  { depth: 4.5, lateral: -12.0, height: 8.8, radius: 3.3, scale: 1.05, seed: 101 },
  { depth: 7.5, lateral: -13.0, height: 8.1, radius: 3.0, scale: 0.92, seed: 113 },
  { depth: 9.0, lateral: -15.0, height: 9.5, radius: 3.5, scale: 1.10, seed: 127 },
  { depth: 11.0, lateral: -16.0, height: 7.8, radius: 3.0, scale: 0.90, seed: 139 },
  { depth: 4.5, lateral: 10.5, height: 9.4, radius: 3.5, scale: 1.08, seed: 151 },
  { depth: 7.5, lateral: 8.5, height: 8.5, radius: 3.2, scale: 1.00, seed: 163 },
  { depth: 10.0, lateral: 12.5, height: 10.2, radius: 3.7, scale: 1.12, seed: 179 },
  { depth: 13.0, lateral: 13.0, height: 8.8, radius: 3.4, scale: 0.98, seed: 191 },
  { depth: 16.0, lateral: 10.0, height: 8.2, radius: 3.1, scale: 0.92, seed: 199 },
  { depth: 18.0, lateral: 9.0, height: 7.5, radius: 2.8, scale: 0.86, seed: 211 },
]);

export function resolveWaterfallForestLayout(lip, outward, side, layout = WATERFALL_FOREST_LAYOUT) {
  return layout.map((item) => {
    const position = lip.clone()
      .addScaledVector(outward, -item.depth)
      .addScaledVector(side, item.lateral);
    return { ...item, x: position.x, z: position.z };
  });
}

export function createWaterfallForest({ parent, lip, outward, side, colliders = [], mobile = false, layout = WATERFALL_FOREST_LAYOUT } = {}) {
  const group = new THREE.Group();
  group.name = 'WaterfallTropicalForest';
  parent.add(group);

  const resolved = resolveWaterfallForestLayout(lip, outward, side, layout);
  const visibleTrees = mobile ? resolved.slice(0, 8) : resolved;
  const animatedTrees = [];
  visibleTrees.forEach((item, index) => {
    colliders.push({ t: 'c', x: item.x, z: item.z, r: 0.58 * item.scale });
    enqueueProgressiveBuild(group, () => {
      const tree = createTropicalCanopyTree({ height: item.height, canopyRadius: item.radius, trunkRadius: 0.28, canopyLayers: mobile ? 7 : 10, seed: item.seed, mobile });
      tree.name = `WaterfallForestTree_${index + 1}`;
      tree.position.set(item.x, 0, item.z);
      tree.scale.setScalar(item.scale);
      tree.rotation.y = index * 0.63;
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
