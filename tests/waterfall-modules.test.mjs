import assert from 'node:assert/strict';
import { createFallStripGeometry } from '../src/objects/shared/waterGeometry.js';
import { WATERFALL_LIP_CONFIG, createWaterfallLip } from '../src/objects/waterfall/WaterfallLip.js';
import { MAIN_WATERFALL_CONFIG } from '../src/objects/waterfall/MainWaterfall.js';
import { SIDE_CASCADE_LEFT_CONFIG } from '../src/objects/waterfall/SideCascadeLeft.js';
import { SIDE_CASCADE_RIGHT_CONFIG } from '../src/objects/waterfall/SideCascadeRight.js';
import { WATERFALL_TREE_LAYOUT } from '../src/objects/vegetation/TropicalTreeCluster.js';
import { JUNGLE_BACKDROP_LAYOUT } from '../src/objects/vegetation/JungleBackdrop.js';
import { STREAM_POINTS } from '../src/terrain.js';

const end = { x: 29.3, y: 0, z: -23.2 };
const lip = createWaterfallLip(end, WATERFALL_LIP_CONFIG);
assert.ok(Math.hypot(lip.position.x, lip.position.z) > 38, 'waterfall lip is outside the island rim');
assert.ok(Math.hypot(lip.position.x, lip.position.z) < 40, 'waterfall lip remains close to the island rim');
assert.ok(MAIN_WATERFALL_CONFIG.width > 4, 'main curtain has a broad visible width');
assert.ok(SIDE_CASCADE_LEFT_CONFIG.width > 0.5 && SIDE_CASCADE_RIGHT_CONFIG.width > 0.5, 'side cascades are independently visible');

const outward = lip.outward;
const geometry = createFallStripGeometry(lip.position, outward, 0, -4.5, MAIN_WATERFALL_CONFIG.width, MAIN_WATERFALL_CONFIG.push, MAIN_WATERFALL_CONFIG.rows);
assert.equal(geometry.getAttribute('position').count, (MAIN_WATERFALL_CONFIG.rows + 1) * 2);
assert.ok(geometry.index.count > 0, 'fall curtain has indexed triangles');

const segmentDistance = (p, a, b) => {
  const dx = b[0] - a[0], dz = b[1] - a[1];
  const t = Math.max(0, Math.min(1, ((p.x - a[0]) * dx + (p.z - a[1]) * dz) / (dx * dx + dz * dz)));
  return Math.hypot(p.x - (a[0] + dx * t), p.z - (a[1] + dz * t));
};
for (const tree of [...WATERFALL_TREE_LAYOUT, ...JUNGLE_BACKDROP_LAYOUT.map(t => ({ x: t.x, z: t.z }))]) {
  assert.ok(Math.hypot(tree.x, tree.z) < 38, `tree at ${tree.x}, ${tree.z} stays on the island top`);
  const streamDistance = Math.min(...STREAM_POINTS.slice(0, -1).map((point, i) => segmentDistance(tree, point, STREAM_POINTS[i + 1])));
  assert.ok(streamDistance > 4.5, `tree at ${tree.x}, ${tree.z} stays clear of the stream`);
}

console.log('waterfall modules tests passed');
