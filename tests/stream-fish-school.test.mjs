import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createStreamFishSchool, STREAM_FISH_CONFIG } from '../src/objects/water/StreamFishSchool.js';

const root = new THREE.Group();
const samples = Array.from({ length: 41 }, (_, i) => new THREE.Vector3(i * 1.25, 0, Math.sin(i * 0.12) * 2));
const school = createStreamFishSchool({ parent: root, samples, width: 3.2, mobile: false });
assert.equal(school.userData.fish.length, STREAM_FISH_CONFIG.desktopCount, 'desktop stream has a visible fish school');
assert.ok(school.userData.totalLength > 40, 'fish path covers the complete river');
const first = school.userData.fish[0].mesh.position.clone();
school.userData.update(8, false);
const moved = school.userData.fish[0].mesh.position;
assert.ok(first.distanceTo(moved) > 0.01, 'fish move along the river over time');
assert.ok(school.userData.fish.every(({ mesh }) => [mesh.position.x, mesh.position.y, mesh.position.z].every(Number.isFinite)), 'fish positions remain finite');
school.userData.update(8, true);
assert.ok(school.userData.fish.every(({ mesh }) => [mesh.position.x, mesh.position.y, mesh.position.z].every(Number.isFinite)), 'reduced motion keeps fish safely positioned');
console.log('stream fish school tests passed');
