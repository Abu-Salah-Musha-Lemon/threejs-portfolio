import assert from 'node:assert/strict';
import { createFloatingBody, sampleSurfaceWave, stepFloatingBody } from '../src/water/WaterPhysics.js';

// A low-density leaf should settle near its Archimedean equilibrium height.
const surfaceY = -0.03;
const leaf = createFloatingBody({
  y: surfaceY + 0.05,
  mass: 0.006,
  volume: 0.000016,
  height: 0.04,
});
for (let i = 0; i < 1800; i++) stepFloatingBody(leaf, 1 / 120, { surfaceY });
const expectedSubmersion = leaf.mass / (1000 * leaf.volume);
const expectedY = surfaceY + leaf.height * 0.5 - expectedSubmersion * leaf.height;
assert.ok(Math.abs(leaf.y - expectedY) < 0.012, `floating body equilibrium: ${leaf.y} vs ${expectedY}`);
assert.ok(leaf.submergedFraction > 0 && leaf.submergedFraction < 1, 'floating body is partially submerged');

// A dense body whose maximum displacement cannot support its mass sinks.
const stone = createFloatingBody({
  y: surfaceY + 0.01,
  mass: 0.08,
  volume: 0.00001,
  height: 0.04,
});
const initialStoneY = stone.y;
for (let i = 0; i < 120; i++) stepFloatingBody(stone, 1 / 60, { surfaceY });
assert.ok(stone.y < initialStoneY - 0.1, 'dense body sinks');

// Fluid drag reduces horizontal speed and tends toward the local current.
const driftwood = createFloatingBody({ y: surfaceY - 0.005, mass: 0.006, volume: 0.00002 });
driftwood.vx = 1.2;
const initialSpeed = Math.abs(driftwood.vx);
for (let i = 0; i < 180; i++) stepFloatingBody(driftwood, 1 / 60, { surfaceY, currentX: 0.08 });
assert.ok(Math.abs(driftwood.vx - 0.08) < initialSpeed, 'horizontal drag moves velocity toward current');

// Ambient wave proxy remains small and bounded for the pond's floating props.
for (let i = 0; i < 1000; i++) {
  const h = sampleSurfaceWave(Math.sin(i) * 20, Math.cos(i * 0.3) * 20, i * 0.07, 1.2);
  assert.ok(Number.isFinite(h) && Math.abs(h) < 0.03, 'surface wave proxy is bounded');
}

const unchanged = { ...leaf };
stepFloatingBody(leaf, 0, { surfaceY });
assert.equal(leaf.x, unchanged.x, 'zero timestep does not move body');
console.log('water physics tests passed');
