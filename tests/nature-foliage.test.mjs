import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const source = readFileSync(new URL('../src/nature.js', import.meta.url), 'utf8');
const broadleafStart = source.indexOf('function makeBroadleaf(');
const birchStart = source.indexOf('function makeBirch(', broadleafStart);
assert.ok(broadleafStart >= 0 && birchStart > broadleafStart, 'main grove broadleaf prototype exists');
const broadleafSource = source.slice(broadleafStart, birchStart);
assert.match(broadleafSource, /makeLeafClusterGeometry/, 'oak and lemon canopies are built from individual leaves');
assert.doesNotMatch(broadleafSource, /blob\(/, 'broadleaf crowns no longer use rounded rock-like blobs');
assert.match(source, /TreeCanopySwayRig/, 'main grove canopy has an independent sway pivot');
assert.match(source, /AnchoredTreeTrunk/, 'main grove lower trunk remains outside the sway pivot');
assert.match(source, /foliageRigs/, 'trees and leaf bushes receive wind updates');
console.log('main nature foliage tests passed');
