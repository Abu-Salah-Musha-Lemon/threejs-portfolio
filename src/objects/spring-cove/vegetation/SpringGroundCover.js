import { createReedsPatch } from '../../vegetation/ReedsPatch.js';
import { SPRING_COVE_FOLIAGE_LAYOUT } from '../SpringCoveConfig.js';

export function createSpringGroundCover({ parent, lip, outward, side, mobile = false } = {}) {
  const positions = SPRING_COVE_FOLIAGE_LAYOUT.groundCover.map((item) => {
    const p = lip.clone().addScaledVector(outward, -item.depth).addScaledVector(side, item.lateral);
    return [p.x, p.z];
  });
  return createReedsPatch({ parent, positions, mobile });
}
