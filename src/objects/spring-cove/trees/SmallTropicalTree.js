import { createTropicalCanopyTree } from '../../vegetation/TropicalCanopyTree.js';

export function createSmallTropicalTree({ mobile = false, seed = 1 } = {}) {
  const tree = createTropicalCanopyTree({ height: 4.9, canopyRadius: 1.55, trunkRadius: 0.18, canopyLayers: mobile ? 6 : 8, seed, mobile });
  tree.name = 'SpringSmallTropicalTree';
  return tree;
}
