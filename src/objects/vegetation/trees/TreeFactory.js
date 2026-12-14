import { createBroadleafTree } from './BroadleafTree.js';
import { createPineTree } from './PineTree.js';
import { createBirchTree } from './BirchTree.js';
import { createRiversideTree } from './RiversideTree.js';
import { createFruitTree } from './FruitTree.js';

export const TREE_SPECIES = Object.freeze({
  oak: createBroadleafTree,
  broadleaf: createBroadleafTree,
  pine: createPineTree,
  birch: createBirchTree,
  riverside: createRiversideTree,
  lemon: createFruitTree,
  fruit: createFruitTree,
});

export function createTreeForSpecies(species, options = {}) {
  const builder = TREE_SPECIES[species] || createBroadleafTree;
  return builder({ ...options, name: options.name || `${species || 'broadleaf'}Tree` });
}
