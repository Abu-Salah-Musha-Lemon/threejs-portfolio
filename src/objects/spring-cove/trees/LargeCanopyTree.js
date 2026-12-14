import { createTropicalCanopyTree } from '../../vegetation/TropicalCanopyTree.js';

export function createLargeCanopyTree({ mobile = false, seed = 1 } = {}) {
  const tree = createTropicalCanopyTree({ height: 9.4, canopyRadius: 3.35, trunkRadius: 0.32, canopyLayers: mobile ? 10 : 16, seed, mobile });
  tree.name = 'SpringLargeCanopyTree';
  return tree;
}
