import * as THREE from 'three';
import { createFernPatch } from './FernPatch.js';
import { createBroadleafPatch } from './BroadleafPatch.js';
import { createReedsPatch } from './ReedsPatch.js';
import { createMossPatch } from './MossPatch.js';
import { springCovePoint, SPRING_COVE_UNDERSTORY_LAYOUT } from '../shared/SpringWaterfallLayout.js';
export { SPRING_COVE_UNDERSTORY_LAYOUT };

function resolvePoints(springLip, direction, side, entries) {
  return entries.map(([depth, lateral]) => {
    const point = springCovePoint(springLip, direction, side, depth, lateral);
    return [point.x, point.z];
  });
}

export function createSpringCoveUnderstory({ parent, springLip, direction, side, mobile = false, layout = SPRING_COVE_UNDERSTORY_LAYOUT } = {}) {
  const group = new THREE.Group();
  group.name = 'SpringWaterfallCoveUnderstory';
  parent.add(group);

  createFernPatch({
    parent: group,
    mobile,
    seed: 401,
    positions: resolvePoints(springLip, direction, side, mobile ? layout.ferns.slice(0, 4) : layout.ferns),
  });
  createBroadleafPatch({
    parent: group,
    mobile,
    seed: 409,
    positions: resolvePoints(springLip, direction, side, mobile ? layout.broadleaf.slice(0, 3) : layout.broadleaf),
  });
  createReedsPatch({
    parent: group,
    mobile,
    seed: 419,
    positions: resolvePoints(springLip, direction, side, layout.reeds),
  });
  createMossPatch({
    parent: group,
    mobile,
    positions: resolvePoints(springLip, direction, side, mobile ? layout.moss.slice(0, 4) : layout.moss),
  });

  return group;
}
