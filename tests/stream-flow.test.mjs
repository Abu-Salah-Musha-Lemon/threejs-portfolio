import assert from 'node:assert/strict';
import { sampleStreamCurrent, StreamSprayField } from '../src/water/StreamFlow.js';

const current = sampleStreamCurrent({ x: 3, z: 4 }, 2);
assert.ok(Math.abs(current.x - 1.2) < 1e-9, 'current x follows the normalized stream tangent');
assert.ok(Math.abs(current.z - 1.6) < 1e-9, 'current z follows the normalized stream tangent');
assert.deepEqual(sampleStreamCurrent({ x: 0, z: 0 }, 2), { x: 0, z: 0 }, 'zero tangent is safe');
assert.deepEqual(sampleStreamCurrent(null, 2), { x: 0, z: 0 }, 'missing tangent is safe');
assert.ok(Math.hypot(...Object.values(sampleStreamCurrent({ x: 1, z: 0 }, 99))) <= 4, 'current speed is bounded');

const options = { count: 32, seed: 12345 };
const first = new StreamSprayField(options);
const second = new StreamSprayField(options);
const origin = { x: 8, y: -4.02, z: -22 };
const tangent = { x: 0.8, z: -0.6 };

const a0 = first.update(0, origin, tangent);
const b0 = second.update(0, origin, tangent);
assert.equal(a0.length, 32, 'spray particle count is fixed');
assert.deepEqual(a0, b0, 'seeded spray initialization is deterministic');
assert.ok(a0.every((p) => [p.x, p.y, p.z, p.age, p.life].every(Number.isFinite)), 'initial particle state is finite');

const ageBeforeZeroStep = a0[0].age;
first.update(0, origin, tangent);
assert.equal(first.particles[0].age, ageBeforeZeroStep, 'zero delta does not advance particles');

for (let i = 0; i < 160; i++) first.update(0.05, origin, tangent);
assert.ok(first.particles.every((p) => p.age >= 0 && p.age <= p.life), 'expired particles recycle within their lifetime');
assert.ok(first.particles.every((p) => [p.x, p.y, p.z].every(Number.isFinite)), 'particle positions remain finite');
assert.ok(first.particles.every((p) => Math.hypot(p.x - origin.x, p.z - origin.z) < 5), 'spray remains bounded near the impact zone');
assert.ok(first.particles.every((p) => p.y >= origin.y - 0.100001), 'droplets recycle before falling below the impact water plane');

const beforeInvalid = first.particles.map((p) => ({ ...p }));
first.update(0.05, { x: NaN, y: 0, z: 0 }, tangent);
assert.deepEqual(first.particles, beforeInvalid, 'invalid origin leaves the particle field unchanged');

console.log('stream flow tests passed');
