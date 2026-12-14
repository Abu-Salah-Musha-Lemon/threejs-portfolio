import { createBroadleafPatch } from '../../vegetation/BroadleafPatch.js';
import { SPRING_COVE_FOLIAGE_LAYOUT } from '../SpringCoveConfig.js';

export function createSpringBroadleaf({ parent, lip, outward, side, mobile = false } = {}) {
  const positions = SPRING_COVE_FOLIAGE_LAYOUT.broadleaf.map((item) => {
    const p = lip.clone().addScaledVector(outward, -item.depth).addScaledVector(side, item.lateral);
    return [p.x, p.z];
  });
  return createBroadleafPatch({ parent, positions, mobile });
}
