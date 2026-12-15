import { createFernPatch } from '../../vegetation/FernPatch.js';
import { SPRING_COVE_FOLIAGE_LAYOUT } from '../SpringCoveConfig.js';

export function createSpringFerns({ parent, lip, outward, side, mobile = false } = {}) {
  const positions = SPRING_COVE_FOLIAGE_LAYOUT.ferns.map((item) => {
    const p = lip.clone().addScaledVector(outward, -item.depth).addScaledVector(side, item.lateral);
    return [p.x, p.z];
  });
  return createFernPatch({ parent, positions, mobile });
}
