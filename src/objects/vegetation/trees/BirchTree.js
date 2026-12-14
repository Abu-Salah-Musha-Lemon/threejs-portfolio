import { createTreeSkeleton } from '../core/TreeSkeleton.js';
import { createTreeMaterials } from './treeMaterials.js';

export const BIRCH_TREE_DEFAULTS = Object.freeze({
  height: 7.4,
  canopyRadius: 2.05,
  trunkRadius: 0.20,
  primaryCount: 6,
  secondaryPerPrimary: 4,
  twigsPerSecondary: 3,
  leafCount: 12,
  leafLength: 0.47,
  leafWidth: 0.075,
});

export function createBirchTree(options = {}) {
  const materials = createTreeMaterials({
    barkColor: 0xe0ddd2,
    leafColor: options.leafColor ?? 0x91bd59,
    ...options,
  });
  return createTreeSkeleton({
    ...BIRCH_TREE_DEFAULTS,
    ...options,
    name: options.name || 'BirchTree',
    species: 'birch',
    leafStyle: 'narrow',
    barkMaterial: materials.barkMaterial,
    leafMaterial: materials.leafMaterial,
    fruitMaterial: materials.fruitMaterial,
  });
}
