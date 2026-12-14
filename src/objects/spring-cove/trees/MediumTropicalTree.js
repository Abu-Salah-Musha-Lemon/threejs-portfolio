import { createTropicalCanopyTree } from '../../vegetation/TropicalCanopyTree.js';

export function createMediumTropicalTree({ mobile = false, seed = 1 } = {}) {
  const tree = createTropicalCanopyTree({ height: 7.2, canopyRadius: 2.5, trunkRadius: 0.24, canopyLayers: mobile ? 8 : 12, seed, mobile });
  tree.name = 'SpringMediumTropicalTree';
  return tree;
}
