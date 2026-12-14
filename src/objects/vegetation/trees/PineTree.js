import { createTreeSkeleton } from '../core/TreeSkeleton.js';
import { createTreeMaterials } from './treeMaterials.js';

export const PINE_TREE_DEFAULTS = Object.freeze({
  height: 8.2,
  canopyRadius: 2.45,
  trunkRadius: 0.27,
  primaryCount: 10,
  secondaryPerPrimary: 3,
  twigsPerSecondary: 3,
  branchTiers: 6,
  leafCount: 18,
  leafLength: 0.42,
  leafWidth: 0.07,
});

export function createPineTree(options = {}) {
  const materials = createTreeMaterials({
    barkColor: 0x5b432f,
    leafColor: options.leafColor ?? 0x285b3a,
    ...options,
  });
  return createTreeSkeleton({
    ...PINE_TREE_DEFAULTS,
    ...options,
    name: options.name || 'PineTree',
    species: 'pine',
    leafStyle: 'needle',
    barkMaterial: materials.barkMaterial,
    leafMaterial: materials.leafMaterial,
    fruitMaterial: materials.fruitMaterial,
  });
}
