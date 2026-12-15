import assert from 'node:assert/strict';
import { detectGraphicsProfile } from '../src/performance/GraphicsProfile.js';
import { AdaptiveQualityController } from '../src/performance/AdaptiveQualityController.js';
import { enqueueProgressiveBuild, updateProgressiveBuilds, cancelProgressiveBuilds, getProgressiveBuildQueueStatus } from '../src/performance/ProgressiveBuildScheduler.js';

const renderer = () => ({
  capabilities: { maxTextureSize: 8192 },
  shadowMap: { enabled: true },
  setPixelRatio(value) { this.pixelRatio = value; },
  setSize(width, height) { this.size = [width, height]; },
});

const highProfile = detectGraphicsProfile(renderer(), {
  navigatorLike: { hardwareConcurrency: 16, deviceMemory: 16 },
  width: 1920, height: 1080, devicePixelRatio: 1.5,
});
assert.equal(highProfile.tier, 'high');
assert.equal(highProfile.shadows, true);

const lowProfile = detectGraphicsProfile(renderer(), {
  navigatorLike: { hardwareConcurrency: 4, deviceMemory: 4 },
  width: 390, height: 844, devicePixelRatio: 3,
});
assert.equal(lowProfile.tier, 'low');
assert.equal(lowProfile.shadows, false);

const mockRenderer = renderer();
const controller = new AdaptiveQualityController(mockRenderer, { clientWidth: 800, clientHeight: 600 }, lowProfile);
assert.equal(mockRenderer.shadowMap.enabled, false);
assert.ok(mockRenderer.pixelRatio <= 1);
for (let i = 0; i < 84; i++) controller.update(0.05);
assert.ok(controller.getStatus().pixelRatio < lowProfile.pixelRatio, 'sustained low FPS reduces render pixel ratio');
assert.ok(controller.getStatus().pixelRatio >= lowProfile.minPixelRatio, 'pixel ratio respects the low quality floor');

const owner = { userData: {} };
let built = 0;
enqueueProgressiveBuild(owner, () => { built++; });
enqueueProgressiveBuild(owner, () => { built++; });
assert.equal(owner.userData.pendingBuildCount, 2);
assert.equal(updateProgressiveBuilds(1), true);
assert.equal(built, 1);
assert.equal(updateProgressiveBuilds(1.01), false, 'build scheduler enforces a time gap');
assert.equal(updateProgressiveBuilds(1.03), true);
assert.equal(built, 2);
assert.equal(owner.userData.pendingBuildCount, 0);

enqueueProgressiveBuild(owner, () => { built++; });
cancelProgressiveBuilds(owner);
assert.equal(owner.userData.pendingBuildCount, 0);
assert.equal(updateProgressiveBuilds(1.1), false, 'cancelled owner tasks do not build');
assert.equal(getProgressiveBuildQueueStatus().pending, 0);

console.log('performance recovery tests passed');
