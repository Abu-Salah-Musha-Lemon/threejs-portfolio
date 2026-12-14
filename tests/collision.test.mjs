import assert from 'node:assert/strict';
import { resolve, overlaps, avoid, getCollisionQueryHeight } from '../src/collision.js';
import { shouldTriggerWaterEntry } from '../src/water/PondInteraction.js';

const box = { t: 'b', x: 5, z: 5, hw: .5, hd: .5, rot: 0 };
const rotBox = { t: 'b', x: -4, z: 2, hw: 1.2, hd: .4, rot: Math.PI / 5 };
const circle = { t: 'c', x: 0, z: -6, r: .6 };
const all = [box, rotBox, circle];

// Points inside any collider get pushed out.
for (const c of all) {
  const r = resolve(c.x, c.z, all, .45);
  assert.equal(overlaps(r.x, r.z, all, .45), false, 'pushed point must be free: ' + JSON.stringify(c));
}
// Walking straight into a tree box never ends inside it, and slides along the side.
let x = 2, z = 5.2;
for (let i = 0; i < 80; i++) { ({ x, z } = resolve(x + .12, z, all, .45)); assert.equal(overlaps(x, z, all, .45), false); }
assert.ok(x < box.x - .9 || x > box.x + .9 || Math.abs(z - box.z) > .9, 'stays outside box');
// Dense random walk across the island: nothing ever ends overlapping.
let s = 1; const rnd = () => ((s = (1664525 * s + 1013904223) >>> 0) / 4294967296);
for (let i = 0; i < 20000; i++) {
  const p = resolve((rnd() - .5) * 20, (rnd() - .5) * 20, all, .45);
  assert.equal(overlaps(p.x, p.z, all, .45), false);
}
// Open ground is untouched.
assert.deepEqual(resolve(10, 10, all, .45), { x: 10, z: 10 });
// Steering pushes away from an obstacle on the right.
assert.ok(avoid(5.8, 5, [box], 2).x > 0);
// Water colliders block walking but not jumping.
const water = { t: 'b', x: 0, z: 20, hw: 2, hd: 1.5, rot: 0, low: true };
assert.ok(overlaps(0, 20, [water], .45, 0), 'on the ground the water blocks');
assert.equal(overlaps(0, 20, [water], .45, 1.2), false, 'in the air the water does not block');
const edgeF = (th) => 1 + .1 * Math.sin(3 * th + 1) + .06 * Math.sin(5 * th + 2);
const pondBarrier = { t: 'e', x: -24, z: 20.5, rx: 4.2, rz: 3.2, edgeFunction: edgeF, low: true, waterBarrier: true, jumpClearance: .12 };
assert.equal(overlaps(-24, 20.5, [pondBarrier], .45, 0), true, 'pond interior is blocked while grounded');
assert.equal(overlaps(-24, 20.5, [pondBarrier], .45, .2), false, 'pond barrier becomes passable immediately after jump begins');
assert.equal(overlaps(0, 20, [water], .45, .2), true, 'non-water low obstacles keep their original jump clearance');

// The complete irregular shoreline must block walking, including the diagonal gaps
// left by the former three-circle approximation.
for (let i = 0; i < 360; i++) {
  const angle = i / 360 * Math.PI * 2;
  const edge = edgeF(angle);
  const x = pondBarrier.x + Math.cos(angle) * pondBarrier.rx * edge;
  const z = pondBarrier.z + Math.sin(angle) * pondBarrier.rz * edge;
  assert.equal(overlaps(x, z, [pondBarrier], .46, 0), true, `shoreline blocks grounded entry at angle ${angle}`);
  assert.equal(overlaps(x, z, [pondBarrier], .46, .2), false, `jump clears shoreline at angle ${angle}`);
}
assert.ok(avoid(-18, 20.5, [pondBarrier], 2).x > 0, 'click-to-walk steering avoids the pond boundary');

// Water barrier remains passable for the complete jump arc, including descent.
assert.equal(getCollisionQueryHeight(0, true), 0, 'grounded player remains blocked by water');
assert.equal(getCollisionQueryHeight(0.2, false), 0.2, 'ascending player clears the water barrier');
assert.equal(getCollisionQueryHeight(0.04, false), 0.2, 'descending player still clears the water barrier');
assert.equal(getCollisionQueryHeight(0, true), 0, 'after landing the water barrier blocks again');

// Simulate a complete forward jump across the pond shoreline barrier.
const pondBarriers = [pondBarrier];
let jumpX = -28.8, jumpZ = 20.5, jumpY = 0, jumpVY = 9.4, airborne = true, landedInside = false, landingImpactSpeed = 0;
const jumpDt = 1 / 60;
for (let frame = 0; frame < 90 && airborne; frame++) {
  const queryY = getCollisionQueryHeight(jumpY, !airborne);
  const next = resolve(jumpX + 7.1 * jumpDt, jumpZ, pondBarriers, 0.46, queryY);
  jumpX = next.x; jumpZ = next.z;
  jumpVY -= 27 * jumpDt;
  jumpY += jumpVY * jumpDt;
  if (jumpY <= 0 && jumpVY <= 0) {
    landingImpactSpeed = Math.abs(jumpVY);
    jumpY = 0; airborne = false;
    const nx = (jumpX + 24) / 4.2, nz = (jumpZ - 20.5) / 3.2;
    const angle = Math.atan2(nz, nx);
    const edge = 1 + 0.1 * Math.sin(3 * angle + 1) + 0.06 * Math.sin(5 * angle + 2);
    landedInside = Math.hypot(nx, nz) <= edge;
  }
}
assert.equal(airborne, false, 'jump simulation reaches landing');
assert.equal(landedInside, true, 'player completes the jump and lands inside the actual irregular pond footprint');
assert.equal(shouldTriggerWaterEntry({ justLanded: true, insideWater: landedInside, impactSpeed: landingImpactSpeed, cooldown: 0 }), true, 'landing inside the pond triggers the splash/recovery event');

console.log('collision tests passed');
