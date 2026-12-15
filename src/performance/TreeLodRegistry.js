import * as THREE from 'three';
import { TreeLodController } from './TreeLodController.js';

const worldPosition = new THREE.Vector3();
let controller = createController('balanced');

function createController(tier) {
  return new TreeLodController({
    tier,
    interval: 0.25,
    getDistanceSquared: (tree, cameraPosition) => {
      tree.getWorldPosition(worldPosition);
      return worldPosition.distanceToSquared(cameraPosition);
    },
  });
}

/** Configure the shared registry before world objects are progressively built. */
export function configureTreeLodRegistry(tier = 'balanced') {
  controller.clear();
  controller = createController(tier);
  return controller.getStatus();
}

/** Called by the common procedural tree builder so every forest uses the same LOD policy. */
export function registerTreeForLod(tree) {
  return controller.register(tree);
}

export function updateTreeLodRegistry(cameraPosition, time) {
  return controller.update(cameraPosition, time);
}

export function getTreeLodRegistryStatus() {
  return controller.getStatus();
}

export function clearTreeLodRegistry() {
  controller.clear();
}
