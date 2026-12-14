import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createStreamChannel, STREAM_CHANNEL_CONFIG } from '../src/objects/water/StreamChannel.js';
import { makeWaterMaterial } from '../src/water.js';

const base = makeWaterMaterial(false);
assert.equal(base.uniforms.uClarity.value, 0, 'non-stream water keeps the default clarity setting');
const root = new THREE.Group();
const samples = [new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0, 4), new THREE.Vector3(2, 0, 8)];
const stream = createStreamChannel({ parent: root, samples, width: 3.2 });
assert.equal(stream.material.uniforms.uClarity.value, STREAM_CHANNEL_CONFIG.clarity, 'stream uses the higher clarity profile');
assert.ok(stream.material.uniforms.uFlowStrength.value > 1, 'stream current remains visually active');
assert.ok(stream.mesh.name === 'StreamChannelSurface', 'clear stream shader remains attached to the river surface');
console.log('water clarity tests passed');
