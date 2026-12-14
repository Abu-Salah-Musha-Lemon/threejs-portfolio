const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

/**
 * Bounded impulse queue shared by rain, animals and player interactions.
 * Nearby events are merged in UV space to avoid a growing backlog during storms.
 */
export function enqueueWaterImpulse(queue, impulse, {
  resolution = 128,
  worldWidth = 1,
  worldHeight = 1,
  maxPending = 48,
} = {}) {
  if (!Array.isArray(queue) || !impulse?.uv || !Number.isFinite(impulse.uv.x) || !Number.isFinite(impulse.uv.y) || !Number.isFinite(impulse.strength)) return false;
  const capacity = Math.max(1, Math.floor(Number.isFinite(maxPending) ? maxPending : 48));
  const strength = clamp(impulse.strength, -1.5, 1.5);
  const radius = clamp(Number.isFinite(impulse.radius) ? impulse.radius : 0.28, 0.04, 1.25);
  const mergeDistance = Math.max(1.5 / Math.max(1, resolution), radius * 0.48 / Math.max(worldWidth, worldHeight, 0.001));
  const mergeDistanceSq = mergeDistance * mergeDistance;
  let nearest = null;
  let nearestDistanceSq = mergeDistanceSq;

  for (const pending of queue) {
    const dx = pending.uv.x - impulse.uv.x;
    const dy = pending.uv.y - impulse.uv.y;
    const distanceSq = dx * dx + dy * dy;
    if (distanceSq < nearestDistanceSq) {
      nearest = pending;
      nearestDistanceSq = distanceSq;
    }
  }

  if (nearest) {
    const oldWeight = Math.max(0.05, Math.abs(nearest.strength));
    const newWeight = Math.max(0.05, Math.abs(strength));
    const totalWeight = oldWeight + newWeight;
    nearest.uv.x = (nearest.uv.x * oldWeight + impulse.uv.x * newWeight) / totalWeight;
    nearest.uv.y = (nearest.uv.y * oldWeight + impulse.uv.y * newWeight) / totalWeight;
    nearest.strength = clamp(nearest.strength + strength * 0.72, -1.5, 1.5);
    nearest.radius = Math.min(1.25, Math.max(nearest.radius, radius) * 1.04);
    return true;
  }

  if (queue.length >= capacity) {
    let weakestIndex = 0;
    for (let i = 1; i < queue.length; i++) {
      if (Math.abs(queue[i].strength) < Math.abs(queue[weakestIndex].strength)) weakestIndex = i;
    }
    if (Math.abs(strength) <= Math.abs(queue[weakestIndex].strength)) return false;
    queue.splice(weakestIndex, 1);
  }

  queue.push({ uv: impulse.uv, strength, radius });
  return true;
}
