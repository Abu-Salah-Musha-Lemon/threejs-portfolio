import assert from 'node:assert/strict';
import { WaterSurfaceEvents } from '../src/water/WaterSurfaceEvents.js';

const field = new WaterSurfaceEvents({ maxEvents: 4, waveSpeed: 0.8, decay: 1.15 });
assert.equal(field.add(0, 0, 0.5, 0.2), true);
assert.ok(field.sample(0, 0) > 0.01, 'new impact displaces the surface at its center');

field.update(0.08);
const waveFront = field.sample(0.8 * 0.08, 0);
assert.ok(waveFront > 0.002, 'impact energy propagates outward as a wavefront');
assert.ok(Math.abs(field.sample(3, 3)) < 1e-5, 'wave influence remains localized');

for (let i = 0; i < 40; i++) field.update(0.08);
assert.equal(field.events.length, 0, 'old wave events are removed after they dissipate');
assert.equal(field.sample(0, 0), 0);

const merged = new WaterSurfaceEvents({ maxEvents: 4 });
merged.add(1, 1, 0.2, 0.2);
merged.add(1.04, 1.02, 0.3, 0.18);
assert.equal(merged.events.length, 1, 'nearby surface events are coalesced');
assert.ok(merged.events[0].strength > 0.2, 'coalesced event retains impact strength');

const bounded = new WaterSurfaceEvents({ maxEvents: 2 });
bounded.add(0, 0, 0.1, 0.1);
bounded.add(1, 0, 0.2, 0.1);
assert.equal(bounded.add(2, 0, 0.05, 0.1), false, 'weak event is dropped when event field is full');
assert.equal(bounded.events.length, 2);
assert.equal(bounded.add(2, 0, 0.9, 0.1), true, 'strong event replaces weakest event');
assert.equal(bounded.events.length, 2);

console.log('water surface event tests passed');
