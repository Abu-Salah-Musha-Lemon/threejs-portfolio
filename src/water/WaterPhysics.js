const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

/**
 * Create a small floating rigid-body approximation for pond debris and leaves.
 * Units are scene-relative; waterDensity defaults to 1000 and body volume is
 * selected in matching scene-volume units. This is game physics, not CFD.
 */
export function createFloatingBody({
  x = 0,
  y = 0,
  z = 0,
  mass = 0.01,
  volume = 0.00002,
  height = 0.04,
  drag = 3.2,
  verticalDrag = 4.5,
  windResponse = 0.025,
  scale = 1,
  yaw = 0,
  seed = 0,
} = {}) {
  return {
    x, y, z,
    vx: 0, vy: 0, vz: 0,
    mass: Math.max(0.0001, mass),
    volume: Math.max(0.000001, volume),
    height: Math.max(0.005, height),
    drag: Math.max(0, drag),
    verticalDrag: Math.max(0, verticalDrag),
    windResponse: Math.max(0, windResponse),
    scale: Math.max(0.01, scale),
    yaw,
    seed,
    impulseCooldown: 0,
    submergedFraction: 0,
  };
}

/**
 * Semi-implicit Euler integration of gravity, Archimedean buoyancy and fluid
 * drag. Horizontal velocity relaxes toward the local water current; wind adds
 * a small surface force. The body is expected to be kept inside its water zone
 * by the owning pond/stream system.
 */
export function stepFloatingBody(body, dt, {
  surfaceY = 0,
  gravity = 9.81,
  waterDensity = 1000,
  currentX = 0,
  currentZ = 0,
  windX = 0,
  windZ = 0,
} = {}) {
  if (!body || !Number.isFinite(dt) || dt <= 0) {
    return { submergedFraction: body?.submergedFraction ?? 0, speed: 0 };
  }

  const step = Math.min(dt, 0.05);
  const halfHeight = body.height * 0.5;
  const bottomY = body.y - halfHeight;
  const submergedFraction = clamp((surfaceY - bottomY) / body.height, 0, 1);
  body.submergedFraction = submergedFraction;

  const displacedMass = waterDensity * body.volume * submergedFraction;
  const buoyancyAcceleration = (displacedMass * gravity) / body.mass;
  const verticalAcceleration = buoyancyAcceleration - gravity;
  body.vy += verticalAcceleration * step;
  body.vy *= Math.exp(-body.verticalDrag * submergedFraction * step);
  body.vy = clamp(body.vy, -3.5, 3.5);
  body.y += body.vy * step;

  const dragBlend = 1 - Math.exp(-body.drag * submergedFraction * step);
  body.vx += (currentX - body.vx) * dragBlend + windX * body.windResponse * step;
  body.vz += (currentZ - body.vz) * dragBlend + windZ * body.windResponse * step;
  body.vx *= Math.exp(-0.18 * step);
  body.vz *= Math.exp(-0.18 * step);
  body.x += body.vx * step;
  body.z += body.vz * step;

  const speed = Math.hypot(body.vx, body.vz);
  if (speed > 0.015) body.yaw = Math.atan2(body.vx, body.vz);
  return { submergedFraction, speed, buoyancyAcceleration };
}

/** Small low-frequency surface motion for buoyant props without GPU readback. */
export function sampleSurfaceWave(x, z, time, wind = 0) {
  const amplitude = 0.0065 * (1 + clamp(wind, 0, 1.5) * 0.48);
  return amplitude * (
    Math.sin(x * 0.68 + time * 0.82) +
    Math.cos(z * 0.57 - time * 0.69) +
    0.35 * Math.sin((x + z) * 1.1 + time * 0.43)
  );
}
