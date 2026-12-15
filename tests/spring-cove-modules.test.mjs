import assert from 'node:assert/strict';
import * as THREE from 'three';
import { SPRING, STREAM_POINTS } from '../src/terrain.js';
import { createWaterfallSource } from '../src/objects/waterfall/WaterfallSource.js';
import { buildSpringCove } from '../src/objects/spring-cove/SpringCove.js';

const root = new THREE.Group();
const colliders = [];
const source = createWaterfallSource({ parent: root, streamPoints: STREAM_POINTS, springCenter: new THREE.Vector3(SPRING.x, 0, SPRING.z), colliders, mobile: true });
const cove = buildSpringCove({ parent: root, lip: source.springLip, outward: source.direction, side: new THREE.Vector3(-source.direction.z, 0, source.direction.x), colliders, mobile: true });
assert.ok(cove.children.length >= 8, 'spring cove assembles multiple modular sub-groups');
assert.ok(root.getObjectByName('SpringBackRockWall'), 'spring cove includes a back rock wall');
assert.ok(root.getObjectByName('SpringTreeClusters'), 'spring cove includes layered tree clusters');
assert.ok(colliders.length >= 10, 'spring cove contributes collision volumes for rocks and trees');
console.log('spring cove modules tests passed');
