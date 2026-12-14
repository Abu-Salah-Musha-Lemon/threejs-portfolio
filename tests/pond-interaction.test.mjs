import assert from 'node:assert/strict';
import { measurePondEdge, playerShoreRippleStrength, shouldTriggerWaterEntry, getWakePoint, waterEntrySubmergeOffset } from '../src/water/PondInteraction.js';
import { enqueueWaterImpulse } from '../src/water/WaterImpulseQueue.js';

const circleEdge = () => 1;
const inside = measurePondEdge({ x: 0, z: 0, centerX: 0, centerZ: 0, radiusX: 10, radiusZ: 6, edgeFunction: circleEdge });
assert.equal(inside.valid, true);
assert.equal(inside.inside, true);
assert.ok(inside.distance < 0);

const outsideNear = measurePondEdge({ x: 10.5, z: 0, centerX: 0, centerZ: 0, radiusX: 10, radiusZ: 6, edgeFunction: circleEdge });
assert.equal(outsideNear.inside, false);
assert.ok(Math.abs(outsideNear.distance - 0.3) < 1e-9, 'edge distance uses scene units');
assert.ok(Math.abs(outsideNear.boundaryX - 10) < 1e-9, 'nearest edge point is correct');

assert.equal(playerShoreRippleStrength(7.1, 0.3) > 0, true, 'moving player near shore creates a ripple');
assert.equal(playerShoreRippleStrength(0.1, 0.3), 0, 'stationary player does not create ripples');
assert.equal(playerShoreRippleStrength(7.1, -0.1), 0, 'player inside pond does not create proximity ripples');
assert.equal(playerShoreRippleStrength(7.1, 2), 0, 'distant player does not create ripples');

assert.equal(shouldTriggerWaterEntry({ justLanded: true, insideWater: true, impactSpeed: 5, cooldown: 0 }), true);
assert.equal(shouldTriggerWaterEntry({ justLanded: false, insideWater: true, impactSpeed: 5, cooldown: 0 }), false);
assert.equal(shouldTriggerWaterEntry({ justLanded: true, insideWater: false, impactSpeed: 5, cooldown: 0 }), false);
assert.equal(shouldTriggerWaterEntry({ justLanded: true, insideWater: true, impactSpeed: 0.2, cooldown: 0 }), false);
assert.equal(shouldTriggerWaterEntry({ justLanded: true, insideWater: true, impactSpeed: 5, cooldown: 1 }), false);

// Nearby events merge, keeping the pending queue compact during heavy rain.
const queue = [];
assert.equal(enqueueWaterImpulse(queue, { uv: { x: 0.5, y: 0.5 }, strength: 0.2, radius: 0.12 }, { resolution: 128, worldWidth: 8, worldHeight: 6 }), true);
assert.equal(enqueueWaterImpulse(queue, { uv: { x: 0.505, y: 0.502 }, strength: 0.3, radius: 0.14 }, { resolution: 128, worldWidth: 8, worldHeight: 6 }), true);
assert.equal(queue.length, 1, 'nearby water events are coalesced');
assert.ok(queue[0].strength > 0.2, 'merged event retains accumulated energy');

const bounded = [];
for (let i = 0; i < 4; i++) {
  assert.equal(enqueueWaterImpulse(bounded, { uv: { x: 0.1 + i * 0.2, y: 0.1 }, strength: 0.2 + i * 0.1, radius: 0.04 }, { resolution: 128, worldWidth: 8, worldHeight: 6, maxPending: 4 }), true);
}
assert.equal(enqueueWaterImpulse(bounded, { uv: { x: 0.95, y: 0.95 }, strength: 0.1, radius: 0.04 }, { resolution: 128, worldWidth: 8, worldHeight: 6, maxPending: 4 }), false, 'weak events are dropped when queue is full');
assert.equal(bounded.length, 4, 'impulse queue remains bounded');
assert.equal(enqueueWaterImpulse(bounded, { uv: { x: 0.95, y: 0.95 }, strength: 1.2, radius: 0.04 }, { resolution: 128, worldWidth: 8, worldHeight: 6, maxPending: 4 }), true, 'strong impacts can replace the weakest queued event');
assert.equal(bounded.length, 4);

const wake = getWakePoint(2, 0, 1, 0, 0.4);
assert.ok(Math.abs(wake.x - 1.6) < 1e-9, 'wake point stays a fixed distance behind the moving animal');
assert.equal(wake.z, 0);
assert.equal(wake.directionX, 1);
assert.equal(wake.directionZ, 0);
const stillWake = getWakePoint(2, 3, 2, 3, 0.4);
assert.deepEqual(stillWake, { x: 2, z: 3, directionX: 0, directionZ: 0, distance: 0 });


// The non-swimming water-entry sequence visibly submerges the full character.
assert.equal(waterEntrySubmergeOffset(0), 0, 'entry begins at the water surface');
assert.ok(waterEntrySubmergeOffset(0.16) < -1.5, 'player is already substantially submerged halfway through the sink phase');
assert.ok(Math.abs(waterEntrySubmergeOffset(0.32) + 3.45) < 1e-9, 'player fully submerges below the character height');
assert.ok(Math.abs(waterEntrySubmergeOffset(1) + 3.45) < 1e-9, 'player remains submerged during the recovery hold');

console.log('pond interaction tests passed');
