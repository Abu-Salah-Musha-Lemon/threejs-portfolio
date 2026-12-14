const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

/** Signed distance from a point to an irregular elliptical pond boundary. */
export function measurePondEdge({ x, z, centerX, centerZ, radiusX, radiusZ, edgeFunction }) {
  if (![x, z, centerX, centerZ, radiusX, radiusZ].every(Number.isFinite) || radiusX <= 0 || radiusZ <= 0 || typeof edgeFunction !== 'function') {
    return { valid: false, inside: false, distance: Infinity, angle: 0, boundaryX: centerX, boundaryZ: centerZ };
  }
  const nx = (x - centerX) / radiusX;
  const nz = (z - centerZ) / radiusZ;
  const radial = Math.hypot(nx, nz);
  const angle = Math.atan2(nz, nx);
  const edge = Math.max(0.01, edgeFunction(angle));
  const distance = (radial - edge) * Math.min(radiusX, radiusZ);
  return {
    valid: true,
    inside: distance <= 0,
    distance,
    angle,
    boundaryX: centerX + Math.cos(angle) * radiusX * edge,
    boundaryZ: centerZ + Math.sin(angle) * radiusZ * edge,
  };
}

/** Returns a subtle shoreline disturbance strength, or zero when out of range. */
export function playerShoreRippleStrength(speed, edgeDistance, maxDistance = 1.35) {
  if (!Number.isFinite(speed) || !Number.isFinite(edgeDistance) || speed <= 0.35 || edgeDistance < 0 || edgeDistance >= maxDistance) return 0;
  const proximity = 1 - edgeDistance / maxDistance;
  return clamp(speed * 0.0045 * proximity, 0.012, 0.045);
}


/** Returns a point a fixed world-space distance behind a moving water animal. */
export function getWakePoint(currentX, currentZ, previousX, previousZ, trailDistance = 0.3) {
  if (![currentX, currentZ, previousX, previousZ, trailDistance].every(Number.isFinite)) return null;
  const dx = currentX - previousX;
  const dz = currentZ - previousZ;
  const distance = Math.hypot(dx, dz);
  if (distance < 1e-6) return { x: currentX, z: currentZ, directionX: 0, directionZ: 0, distance: 0 };
  const directionX = dx / distance;
  const directionZ = dz / distance;
  const offset = Math.max(0, trailDistance);
  return {
    x: currentX - directionX * offset,
    z: currentZ - directionZ * offset,
    directionX,
    directionZ,
    distance,
  };
}

/** Only a descending landing inside the pond should trigger the water-entry event. */
export function shouldTriggerWaterEntry({ justLanded, insideWater, impactSpeed, cooldown = 0 }) {
  return Boolean(justLanded && insideWater && Number.isFinite(impactSpeed) && impactSpeed > 0.65 && cooldown <= 0);
}
