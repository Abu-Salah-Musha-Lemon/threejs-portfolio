import { createTreeSkeleton } from '../core/TreeSkeleton.js';
import { createTreeMaterials } from './treeMaterials.js';

export const BROADLEAF_TREE_DEFAULTS = Object.freeze({
  height: 7.2,
  canopyRadius: 2.55,
  trunkRadius: 0.30,
  primaryCount: 7,
  secondaryPerPrimary: 4,
  twigsPerSecondary: 3,
  leafCount: 12,
  leafLength: 0.48,
  leafWidth: 0.13,
});

export function createBroadleafTree(options = {}) {
  const materials = createTreeMaterials({
    barkColor: 0x60452f,
    leafColor: options.leafColor ?? 0x397b45,
    ...options,
  });
  return createTreeSkeleton({
    ...BROADLEAF_TREE_DEFAULTS,
    ...options,
    name: options.name || 'BroadleafTree',
    species: 'broadleaf',
    leafStyle: 'broad',
    barkMaterial: materials.barkMaterial,
    leafMaterial: materials.leafMaterial,
    fruitMaterial: materials.fruitMaterial,
  });
}
