import { createBroadleafTree } from './trees/BroadleafTree.js';

export const TROPICAL_TREE_DEFAULTS = Object.freeze({
  height: 7.4,
  canopyRadius: 2.65,
  trunkRadius: 0.26,
  canopyLayers: 12,
  branchCount: 7,
});

/**
 * Shared tropical tree entry point. All Spring Cove and waterfall tree variants
 * use the same parent-child skeleton and terminal twig leaf attachment rules.
 */
export function createTropicalCanopyTree({
  height = TROPICAL_TREE_DEFAULTS.height,
  canopyRadius = TROPICAL_TREE_DEFAULTS.canopyRadius,
  trunkRadius = TROPICAL_TREE_DEFAULTS.trunkRadius,
  canopyLayers = TROPICAL_TREE_DEFAULTS.canopyLayers,
  branchCount = TROPICAL_TREE_DEFAULTS.branchCount,
  seed = 1,
  mobile = false,
  leafColor = 0x397b45,
  barkMaterial,
  leafMaterial,
} = {}) {
  const tree = createBroadleafTree({
    name: 'TropicalCanopyTree',
    height,
    canopyRadius,
    trunkRadius,
    primaryCount: mobile ? Math.max(4, branchCount - 2) : Math.min(branchCount, 7),
    secondaryPerPrimary: mobile ? 1 : 2,
    twigsPerSecondary: mobile ? 1 : 2,
    leafCount: mobile ? 6 : 8,
    branchTiers: mobile ? 3 : 4,
    leafLength: 0.52,
    leafWidth: 0.14,
    seed,
    leafColor,
    barkMaterial,
    leafMaterial,
    mobile,
  });
  tree.name = 'TropicalCanopyTree';
  return tree;
}
