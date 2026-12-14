import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createNaturalFallStripGeometry } from '../src/objects/shared/waterGeometry.js';
import { MAIN_WATERFALL_CONFIG } from '../src/objects/waterfall/MainWaterfall.js';
import { WATERFALL_MIST_CONFIG } from '../src/objects/waterfall/WaterfallMist.js';
import { WATERFALL_FOAM_CONFIG } from '../src/objects/waterfall/WaterfallFoam.js';
import { WATERFALL_UNDERSTORY_LAYOUT, resolveWaterfallUnderstoryLayout } from '../src/objects/vegetation/WaterfallUnderstoryForest.js';
import { STREAM_POINTS } from '../src/terrain.js';

const lip = new THREE.Vector3(29.9, 0, -23.6);
const outward = new THREE.Vector3(0.78, 0, -0.62).normalize();
const geometry = createNaturalFallStripGeometry(
  lip, outward, 0, -MAIN_WATERFALL_CONFIG.drop, MAIN_WATERFALL_CONFIG.width,
  MAIN_WATERFALL_CONFIG.push, MAIN_WATERFALL_CONFIG.rows, MAIN_WATERFALL_CONFIG.columns,
  { sway: MAIN_WATERFALL_CONFIG.sway, widthVariation: MAIN_WATERFALL_CONFIG.widthVariation },
);
assert.equal(geometry.getAttribute('position').count, (MAIN_WATERFALL_CONFIG.rows + 1) * (MAIN_WATERFALL_CONFIG.columns + 1));
assert.ok(geometry.index.count > MAIN_WATERFALL_CONFIG.rows * 6, 'natural curtain uses a subdivided grid');
assert.ok(geometry.getAttribute('normal'), 'natural curtain has computed surface normals');
assert.equal(Object.keys(WATERFALL_MIST_CONFIG).length, 3, 'mist is split into three depth layers');
assert.ok(WATERFALL_FOAM_CONFIG.rings.length >= 3, 'impact foam has multiple expanding ripple rings');

const streamEnd = STREAM_POINTS.at(-1);
const end = new THREE.Vector3(streamEnd[0], 0, streamEnd[1]);
const fallLip = end.clone().addScaledVector(end.clone().setY(0).normalize(), 0.92);
const fallOut = end.clone().setY(0).normalize();
const fallSide = new THREE.Vector3(-fallOut.z, 0, fallOut.x);
const trees = resolveWaterfallUnderstoryLayout(fallLip, fallOut, fallSide);
assert.equal(trees.length, WATERFALL_UNDERSTORY_LAYOUT.length, 'all understory trees resolve into world coordinates');
assert.ok(trees.every((tree) => Number.isFinite(tree.x) && Number.isFinite(tree.z)), 'understory positions are finite');
const distanceToSegment = (p, a, b) => {
  const dx = b[0] - a[0], dz = b[1] - a[1];
  const t = Math.max(0, Math.min(1, ((p.x - a[0]) * dx + (p.z - a[1]) * dz) / (dx * dx + dz * dz)));
  return Math.hypot(p.x - (a[0] + dx * t), p.z - (a[1] + dz * t));
};
for (const tree of trees) {
  assert.ok(Math.hypot(tree.x, tree.z) < 38, 'understory tree remains on the island top');
  const streamDistance = Math.min(...STREAM_POINTS.slice(0, -1).map((point, i) => distanceToSegment(tree, point, STREAM_POINTS[i + 1])));
  assert.ok(streamDistance > 4.5, 'understory tree remains clear of the stream corridor');
}
console.log('waterfall enhancement tests passed');
