/**
 * Shared scene-build queue. Expensive procedural objects are constructed after
 * the first frame, one at a time, to avoid a long synchronous startup stall.
 */
const queue = [];
let lastBuildTime = -Infinity;
let nextSequence = 0;
let totalBuilt = 0;
let totalErrors = 0;

export function enqueueProgressiveBuild(owner, build, { priority = 0 } = {}) {
  if (typeof build !== 'function') return false;
  owner.userData.pendingBuildCount = (owner.userData.pendingBuildCount || 0) + 1;
  queue.push({ owner, build, priority, sequence: nextSequence++ });
  if (queue.length > 1) queue.sort((a, b) => b.priority - a.priority || a.sequence - b.sequence);
  return true;
}

export function cancelProgressiveBuilds(owner) {
  if (!owner) return;
  for (let i = queue.length - 1; i >= 0; i--) {
    if (queue[i].owner === owner) {
      queue.splice(i, 1);
      owner.userData.pendingBuildCount = Math.max(0, (owner.userData.pendingBuildCount || 0) - 1);
    }
  }
  owner.userData.progressiveBuildCancelled = true;
}

export function updateProgressiveBuilds(time, { hidden = false, interval = 0.025 } = {}) {
  if (hidden || !queue.length || time - lastBuildTime < interval) return false;
  const task = queue.shift();
  if (!task) return false;
  const { owner, build } = task;
  owner.userData.pendingBuildCount = Math.max(0, (owner.userData.pendingBuildCount || 0) - 1);
  if (owner.userData.progressiveBuildCancelled) return false;
  try {
    build();
    totalBuilt += 1;
    lastBuildTime = time;
    return true;
  } catch (error) {
    owner.userData.progressiveBuildErrors = (owner.userData.progressiveBuildErrors || 0) + 1;
    totalErrors += 1;
    console.error('LEMONVERSE progressive scene build failed:', error);
    lastBuildTime = time;
    return false;
  }
}

export function getProgressiveBuildQueueStatus() {
  return { pending: queue.length, completed: totalBuilt, errors: totalErrors };
}
