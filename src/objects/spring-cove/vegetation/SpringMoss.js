import { createMossPatch } from '../../vegetation/MossPatch.js';
import { SPRING_COVE_FOLIAGE_LAYOUT } from '../SpringCoveConfig.js';

export function createSpringMoss({ parent, lip, outward, side, mobile = false } = {}) {
  const positions = SPRING_COVE_FOLIAGE_LAYOUT.moss.map((item) => {
    const p = lip.clone().addScaledVector(outward, -item.depth).addScaledVector(side, item.lateral);
    return [p.x, p.z];
  });
  return createMossPatch({ parent, positions, mobile });
}
