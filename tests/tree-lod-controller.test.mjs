import assert from 'node:assert/strict';
import { TreeLodController, TREE_LOD_DISTANCE_PROFILES } from '../src/performance/TreeLodController.js';

const makeTree = (x, z = 0) => ({
  position: { x, z },
  userData: {
    lodLevel: 'near',
    setLod(level) { this.lodLevel = level; },
  },
});

const trees = [makeTree(8), makeTree(28), makeTree(60)];
const controller = new TreeLodController({ tier: 'balanced', interval: 0.25 });
trees.forEach((tree) => assert.equal(controller.register(tree), true));
assert.equal(controller.register({ userData: {} }), false, 'objects without a tree LOD adapter are ignored');

assert.equal(controller.update({ x: 0, z: 0 }, 0), true);
assert.deepEqual(trees.map((tree) => tree.userData.lodLevel), ['near', 'mid', 'far']);
assert.deepEqual(controller.getStatus(), {
  tier: 'balanced',
  tracked: 3,
  near: 1,
  mid: 1,
  far: 1,
  updates: 1,
  thresholds: { near: 18, mid: 46 },
});
assert.equal(controller.update({ x: 0, z: 0 }, 0.1), false, 'LOD updates are throttled');
assert.equal(controller.update({ x: 28, z: 0 }, 0.3), true);
assert.deepEqual(trees.map((tree) => tree.userData.lodLevel), ['mid', 'near', 'mid']);
assert.equal(controller.unregister(trees[2]), true);
assert.equal(controller.getStatus().tracked, 2);
assert.deepEqual(TREE_LOD_DISTANCE_PROFILES.low, { near: 12, mid: 30 });
assert.deepEqual(TREE_LOD_DISTANCE_PROFILES.high, { near: 25, mid: 64 });
controller.clear();
assert.equal(controller.getStatus().tracked, 0, 'clear releases all tracked trees when a world is disposed');

console.log('tree LOD controller tests passed');
