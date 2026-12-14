import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createSpringSourceCliff, SPRING_SOURCE_CLIFF_LAYOUT } from '../src/objects/rocks/SpringSourceCliff.js';

const colliders = [];
const cliff = createSpringSourceCliff({
  springLip: new THREE.Vector3(0, 1.9, 0),
  direction: new THREE.Vector3(0, 0, 1),
  colliders,
  mobile: true,
  random: () => 0.5,
});

assert.ok(cliff instanceof THREE.Group, 'spring cliff returns a Three.js Group');
assert.equal(cliff.name, 'SpringSourceCliff');
assert.equal(cliff.children.length, SPRING_SOURCE_CLIFF_LAYOUT.length, 'all configured source rocks are created');
assert.equal(colliders.length, 2, 'side rocks register their collision bounds');
assert.ok(cliff.children.every((child) => child instanceof THREE.Mesh), 'all cliff pieces are meshes');

console.log('spring source cliff tests passed');
