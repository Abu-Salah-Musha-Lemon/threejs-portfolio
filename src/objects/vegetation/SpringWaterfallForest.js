import * as THREE from 'three';
import { createTropicalCanopyTree } from './TropicalCanopyTree.js';
import {
  SPRING_WATERFALL_FOREST_LAYOUT,
  resolveSpringCoveLayout,
} from '../shared/SpringWaterfallLayout.js';

export { SPRING_WATERFALL_FOREST_LAYOUT };

export function resolveSpringWaterfallForestLayout(springLip, direction, side, layout = SPRING_WATERFALL_FOREST_LAYOUT) {
  return resolveSpringCoveLayout(springLip, direction, side, layout);
}

export function createSpringWaterfallForest({
  parent,
  springLip,
  direction,
  side,
  colliders = [],
  mobile = false,
  layout = SPRING_WATERFALL_FOREST_LAYOUT,
} = {}) {
  const group = new THREE.Group();
  group.name = 'SpringWaterfallTropicalForest';
  parent.add(group);

  const resolved = resolveSpringWaterfallForestLayout(springLip, direction, side, layout);
  const visibleTrees = mobile ? resolved.filter((_, index) => index % 2 === 0 || index === 3) : resolved;

  visibleTrees.forEach((item, index) => {
    const tree = createTropicalCanopyTree({
      height: item.height,
      canopyRadius: item.radius,
      trunkRadius: 0.30,
      canopyLayers: mobile ? 9 : 15,
      seed: item.seed,
      mobile,
    });
    tree.name = `SpringWaterfallForestTree_${index + 1}`;
    tree.position.set(item.x, 0, item.z);
    tree.scale.setScalar(item.scale);
    tree.rotation.y = item.seed * 0.31;
    group.add(tree);

    // Only trunk-sized collision circles are added; canopies remain non-solid.
    colliders.push({ t: 'c', x: item.x, z: item.z, r: 0.56 * item.scale });
  });

  return group;
}
