import assert from 'node:assert/strict';
import * as THREE from 'three';
import { STREAM_POINTS } from '../src/terrain.js';
import { createWaterfallLip } from '../src/objects/waterfall/WaterfallLip.js';
import { WATERFALL_FOREST_LAYOUT, resolveWaterfallForestLayout } from '../src/objects/vegetation/WaterfallForest.js';
import { WATERFALL_CLIFF_WALL_LAYOUT } from '../src/objects/rocks/WaterfallCliffWall.js';

const end = new THREE.Vector3(STREAM_POINTS.at(-1)[0], 0, STREAM_POINTS.at(-1)[1]);
const { position: lip, outward, side } = createWaterfallLip(end);
const forest = resolveWaterfallForestLayout(lip, outward, side);
assert.equal(forest.length, WATERFALL_FOREST_LAYOUT.length, 'all authored forest trees resolve around the waterfall');
const distanceToSegment = (p, a, b) => {
  const dx = b[0] - a[0], dz = b[1] - a[1];
  const t = Math.max(0, Math.min(1, ((p.x - a[0]) * dx + (p.z - a[1]) * dz) / (dx * dx + dz * dz)));
  return Math.hypot(p.x - (a[0] + dx * t), p.z - (a[1] + dz * t));
};
for (const tree of forest) {
  assert.ok(Math.hypot(tree.x, tree.z) < 37, `forest tree at ${tree.x.toFixed(1)}, ${tree.z.toFixed(1)} remains on the island top`);
  assert.ok(tree.height >= 7.5, 'waterfall forest has a visible tall canopy layer');
  assert.ok(tree.radius >= 2.8, 'canopies are large enough to read as a forest');
  const streamDistance = Math.min(...STREAM_POINTS.slice(0, -1).map((point, i) => distanceToSegment(tree, point, STREAM_POINTS[i + 1])));
  assert.ok(streamDistance > 5, `forest tree at ${tree.x.toFixed(1)}, ${tree.z.toFixed(1)} stays clear of the stream`);
}
assert.equal(WATERFALL_CLIFF_WALL_LAYOUT.length, 6, 'the waterfall has a separate multi-rock cliff wall on both sides');
assert.ok(WATERFALL_CLIFF_WALL_LAYOUT.filter((rock) => rock.lateral < 0).length >= 3);
assert.ok(WATERFALL_CLIFF_WALL_LAYOUT.filter((rock) => rock.lateral > 0).length >= 3);
for (const rock of WATERFALL_CLIFF_WALL_LAYOUT) {
  const innerEdge = Math.abs(rock.lateral) - rock.radius * rock.scale[0];
  assert.ok(innerEdge > 2.4, 'cliff wall leaves the main waterfall curtain unobstructed');
}
console.log('waterfall scenic environment tests passed');
