import { createTreeSkeleton } from '../core/TreeSkeleton.js';
import { createTreeMaterials } from './treeMaterials.js';

export const RIVERSIDE_TREE_DEFAULTS = Object.freeze({
  height: 7.8,
  canopyRadius: 2.25,
  trunkRadius: 0.23,
  primaryCount: 6,
  secondaryPerPrimary: 4,
  twigsPerSecondary: 3,
  leafCount: 12,
  leafLength: 0.62,
  leafWidth: 0.075,
});

export function createRiversideTree(options = {}) {
  const materials = createTreeMaterials({
    barkColor: 0x6a5038,
    leafColor: options.leafColor ?? 0x4d8a48,
    ...options,
  });
  return createTreeSkeleton({
    ...RIVERSIDE_TREE_DEFAULTS,
    ...options,
    name: options.name || 'RiversideTree',
    species: 'riverside',
    leafStyle: 'narrow',
    barkMaterial: materials.barkMaterial,
    leafMaterial: materials.leafMaterial,
    fruitMaterial: materials.fruitMaterial,
  });
}
