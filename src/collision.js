/**
 * Pure 2D collision helpers (no Three.js), so they can be unit tested in Node.
 * Colliders live on the XZ plane:
 *   { t:'c', x, z, r }                    circle (bushes, lamp posts)
 *   { t:'b', x, z, hw, hd, rot }          box, half width/depth, rotation around Y (trees, rocks, towers)
 *   { t:'e', x, z, rx, rz, edgeFunction } irregular elliptical boundary (pond shoreline)
 */
export function resolve(x, z, colliders, pr = 0.45, y = 0) {
  for (let pass = 0; pass < 3; pass++) {
    let moved = false;
    for (const c of colliders) {
      // Water barriers become passable as soon as a jump has genuinely started.
      // Other low obstacles retain the higher clearance threshold.
      if (c.low && y > (c.waterBarrier ? (c.jumpClearance ?? 0.12) : 0.55)) continue;
      if (c.t === 'c') {
        const dx = x - c.x, dz = z - c.z, min = c.r + pr, d2 = dx * dx + dz * dz;
        if (d2 < min * min) {
          const d = Math.sqrt(d2);
          // At the exact collider centre choose a stable escape direction instead of
          // multiplying a zero vector (which would leave the player trapped).
          const nx = d > 1e-4 ? dx / d : 1;
          const nz = d > 1e-4 ? dz / d : 0;
          x = c.x + nx * min; z = c.z + nz * min; moved = true;
        }
      } else if (c.t === 'e') {
        // One-sided shoreline barrier. Unlike a few overlapping centre circles,
        // this follows the complete pond outline and closes diagonal entry gaps.
        if (![c.x, c.z, c.rx, c.rz].every(Number.isFinite) || c.rx <= 0 || c.rz <= 0) continue;
        const nx = (x - c.x) / c.rx, nz = (z - c.z) / c.rz;
        const radial = Math.hypot(nx, nz);
        const angle = radial > 1e-8 ? Math.atan2(nz, nx) : 0;
        const edgeFn = typeof c.edgeFunction === 'function' ? c.edgeFunction : () => 1;
        const edge = Math.max(0.01, edgeFn(angle));
        const eps = 1e-3;
        const edgeSlope = (edgeFn(angle + eps) - edgeFn(angle - eps)) / (2 * eps);
        // Outward unit normal of the parametric, irregular ellipse boundary.
        const tx = c.rx * (-Math.sin(angle) * edge + Math.cos(angle) * edgeSlope);
        const tz = c.rz * ( Math.cos(angle) * edge + Math.sin(angle) * edgeSlope);
        let normalX = tz, normalZ = -tx;
        const normalLength = Math.hypot(normalX, normalZ) || 1;
        normalX /= normalLength; normalZ /= normalLength;
        const radialX = Math.cos(angle) * c.rx, radialZ = Math.sin(angle) * c.rz;
        if (radialX * normalX + radialZ * normalZ < 0) { normalX = -normalX; normalZ = -normalZ; }
        const normalProjection = Math.max(1e-4, radialX * normalX + radialZ * normalZ);
        const signedDistance = (radial - edge) * normalProjection;
        if (signedDistance < pr) {
          const targetRadial = edge + pr / normalProjection;
          x = c.x + Math.cos(angle) * c.rx * targetRadial;
          z = c.z + Math.sin(angle) * c.rz * targetRadial;
          moved = true;
        }
      } else {
        const rot = c.rot || 0, cos = Math.cos(rot), sin = Math.sin(rot);
        const ox = x - c.x, oz = z - c.z;
        const lx = ox * cos + oz * sin, lz = -ox * sin + oz * cos;
        const hw = c.hw + pr, hd = c.hd + pr;
        if (Math.abs(lx) < hw && Math.abs(lz) < hd) {
          let nx = lx, nz = lz;
          if (hw - Math.abs(lx) < hd - Math.abs(lz)) nx = (lx < 0 ? -1 : 1) * hw;
          else nz = (lz < 0 ? -1 : 1) * hd;
          x = c.x + nx * cos - nz * sin; z = c.z + nx * sin + nz * cos; moved = true;
        }
      }
    }
    if (!moved) break;
  }
  return { x, z };
}


/**
 * Water barriers must stay passable for the full airborne arc, including descent.
 * Without this, a jump can enter the pond while rising but gets pushed back to
 * the shore as soon as the player descends below the water barrier clearance.
 */
export function getCollisionQueryHeight(y, grounded) {
  return grounded ? y : Math.max(y, 0.2);
}

/** True when a point (with player radius) overlaps any collider. */
export function overlaps(x, z, colliders, pr = 0.45, y = 0) {
  const r = resolve(x, z, colliders, pr, y);
  return Math.abs(r.x - x) > 1e-6 || Math.abs(r.z - z) > 1e-6;
}

/** Soft steering vector that pushes click-to-walk paths around nearby obstacles. */
export function avoid(x, z, colliders, range = 2.4) {
  let ax = 0, az = 0;
  for (const c of colliders) {
    const reach = (c.t === 'c' ? c.r : c.t === 'e' ? Math.max(c.rx, c.rz) : Math.max(c.hw, c.hd)) + range;
    const dx = x - c.x, dz = z - c.z, d = Math.hypot(dx, dz);
    if (d < reach && d > 1e-4) {
      const w = (reach - d) / reach;
      ax += (dx / d) * w; az += (dz / d) * w;
    }
  }
  return { x: ax, z: az };
}
