import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  SPRING_WATERFALL_FOREST_LAYOUT,
  SPRING_COVE_ROCK_LAYOUT,
  SPRING_COVE_VINE_LAYOUT,
  SPRING_COVE_UNDERSTORY_LAYOUT,
  resolveSpringCoveLayout,
  springCovePoint,
} from '../src/objects/shared/SpringWaterfallLayout.js';

const streamStart = { x: -27.6, z: -23.1 };
const nextPoint = { x: -20.5, z: -25.0 };
const length = Math.hypot(nextPoint.x - streamStart.x, nextPoint.z - streamStart.z);
const direction = {
  x: (nextPoint.x - streamStart.x) / length,
  z: (nextPoint.z - streamStart.z) / length,
};
const springLip = {
  x: streamStart.x - direction.x * 1.55,
  z: streamStart.z - direction.z * 1.55,
};
const side = { x: -direction.z, z: direction.x };

const distanceToSegment = (p, a, b) => {
  const dx = b.x - a.x, dz = b.z - a.z;
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.z - a.z) * dz) / (dx * dx + dz * dz)));
  return Math.hypot(p.x - (a.x + dx * t), p.z - (a.z + dz * t));
};

const forest = resolveSpringCoveLayout(springLip, direction, side, SPRING_WATERFALL_FOREST_LAYOUT);
assert.equal(forest.length, 7, 'spring cove has a dense, independent seven-tree layout');
for (const tree of forest) {
  assert.ok(Math.hypot(tree.x, tree.z) < 37.2, 'spring cove tree stays on the island top');
  assert.ok(tree.height >= 8, 'spring cove trees provide a tall canopy backdrop');
  assert.ok(tree.radius >= 2.8, 'spring cove canopy is large enough to read as a forest');
  assert.ok(Math.abs(tree.lateral) - tree.radius * tree.scale > 1.6, 'tree canopy does not intrude into the stream surface');
  assert.ok(distanceToSegment(tree, streamStart, nextPoint) > 4.8, 'tree trunk remains clear of the spring stream');
}

const rocks = resolveSpringCoveLayout(springLip, direction, side, SPRING_COVE_ROCK_LAYOUT);
assert.equal(rocks.length, 7, 'spring cove has independently editable rock shoulders');
for (const rock of rocks) {
  assert.ok(Math.hypot(rock.x, rock.z) < 37.2, 'spring cove rock stays on the island top');
  assert.ok(Math.abs(rock.lateral) - rock.radius * rock.scale[0] > 1.9, 'rock shoulder leaves a water-channel clearance');
}

for (const vine of SPRING_COVE_VINE_LAYOUT) {
  const p = springCovePoint(springLip, direction, side, vine.depth, vine.lateral);
  assert.ok(Math.hypot(p.x, p.z) < 37.2, 'vine anchor stays on the island top');
}
for (const family of Object.values(SPRING_COVE_UNDERSTORY_LAYOUT)) {
  for (const [depth, lateral] of family) {
    const p = springCovePoint(springLip, direction, side, depth, lateral);
    assert.ok(Math.hypot(p.x, p.z) < 37.2, 'understory plant stays on the island top');
  }
}

const zoneSource = readFileSync(new URL('../src/objects/waterfall/WaterfallZone.js', import.meta.url), 'utf8');
const sourceModule = readFileSync(new URL('../src/objects/waterfall/WaterfallSource.js', import.meta.url), 'utf8');
assert.match(zoneSource, /createSpringWaterfallCove/, 'spring cove environment is wired into the waterfall zone');
assert.match(sourceModule, /cascadeWidth:\s*2\.05/, 'spring cascade is widened for visibility');
assert.match(sourceModule, /cascadeDrop:\s*1\.25/, 'spring cascade has a stronger visible drop');

console.log('spring waterfall cove tests passed');
