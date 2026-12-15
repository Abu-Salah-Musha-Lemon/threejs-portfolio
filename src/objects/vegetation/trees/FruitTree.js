import { createTreeSkeleton } from '../core/TreeSkeleton.js';
import { createTreeMaterials } from './treeMaterials.js';

export const FRUIT_TREE_DEFAULTS = Object.freeze({
  height: 5.8,
  canopyRadius: 2.0,
  trunkRadius: 0.25,
  primaryCount: 6,
  secondaryPerPrimary: 3,
  twigsPerSecondary: 3,
  leafCount: 11,
  leafLength: 0.46,
  leafWidth: 0.13,
});

export function createFruitTree(options = {}) {
  const materials = createTreeMaterials({
    barkColor: 0x69452c,
    leafColor: options.leafColor ?? 0x5d9840,
    fruitColor: options.fruitColor ?? 0xffc928,
    ...options,
  });
  return createTreeSkeleton({
    ...FRUIT_TREE_DEFAULTS,
    ...options,
    name: options.name || 'FruitTree',
    species: 'fruit',
    leafStyle: 'broad',
    fruit: true,
    barkMaterial: materials.barkMaterial,
    leafMaterial: materials.leafMaterial,
    fruitMaterial: materials.fruitMaterial,
  });
}
