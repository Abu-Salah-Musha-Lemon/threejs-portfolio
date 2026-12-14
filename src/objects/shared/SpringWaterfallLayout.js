/**
 * Spring Waterfall Cove layouts.
 * Coordinates are relative to the spring lip:
 * - depth: inward along the stream direction
 * - lateral: across the stream (positive is the island-interior bank here)
 * All placements are independent of the actual tree/rock geometry modules.
 */
export const SPRING_WATERFALL_FOREST_LAYOUT = Object.freeze([
  { depth: 6.5, lateral: 8.0, height: 9.2, radius: 3.4, scale: 1.00, seed: 307 },
  { depth: 10.0, lateral: 10.0, height: 10.0, radius: 3.7, scale: 1.05, seed: 311 },
  { depth: 13.5, lateral: 12.0, height: 8.8, radius: 3.3, scale: 0.96, seed: 313 },
  { depth: 17.0, lateral: 9.5, height: 9.4, radius: 3.5, scale: 1.00, seed: 317 },
  { depth: 11.5, lateral: -5.4, height: 8.6, radius: 3.0, scale: 0.92, seed: 331 },
  { depth: 15.5, lateral: -6.0, height: 9.2, radius: 3.3, scale: 0.98, seed: 337 },
  { depth: 18.5, lateral: -5.2, height: 8.0, radius: 2.8, scale: 0.90, seed: 347 },
]);

export const SPRING_COVE_ROCK_LAYOUT = Object.freeze([
  { depth: 2.2, lateral: 3.8, y: 0.12, radius: 1.4, scale: [1.25, 1.08, 1.30], seed: 0.17, blocksPlayer: true },
  { depth: 4.0, lateral: 4.7, y: 0.18, radius: 1.8, scale: [1.30, 1.18, 1.22], seed: 0.39, blocksPlayer: true },
  { depth: 6.0, lateral: 6.0, y: 0.10, radius: 1.6, scale: [1.35, 1.12, 1.28], seed: 0.61, blocksPlayer: true },
  { depth: 8.4, lateral: 7.3, y: 0.20, radius: 1.9, scale: [1.40, 1.24, 1.30], seed: 0.83, blocksPlayer: true },
  { depth: 5.5, lateral: -3.2, y: 0.08, radius: 1.0, scale: [1.20, 0.90, 1.18], seed: 1.07, blocksPlayer: false },
  { depth: 9.0, lateral: -4.0, y: 0.10, radius: 1.2, scale: [1.20, 0.96, 1.24], seed: 1.29, blocksPlayer: false },
  { depth: 12.5, lateral: -5.0, y: 0.12, radius: 1.3, scale: [1.20, 1.00, 1.26], seed: 1.51, blocksPlayer: false },
]);

export function resolveSpringCoveLayout(springLip, direction, side, layout) {
  return layout.map((item) => {
    const x = springLip.x + direction.x * item.depth + side.x * item.lateral;
    const z = springLip.z + direction.z * item.depth + side.z * item.lateral;
    return { ...item, x, z };
  });
}

export function springCovePoint(springLip, direction, side, depth, lateral) {
  return {
    x: springLip.x + direction.x * depth + side.x * lateral,
    z: springLip.z + direction.z * depth + side.z * lateral,
  };
}


export const SPRING_COVE_VINE_LAYOUT = Object.freeze([
  { depth: 2.8, lateral: 4.2, drop: 1.8, seed: 13 },
  { depth: 4.2, lateral: 5.0, drop: 2.2, seed: 29 },
  { depth: 5.8, lateral: 6.1, drop: 2.5, seed: 43 },
  { depth: 7.2, lateral: 7.0, drop: 2.0, seed: 59 },
  { depth: 9.0, lateral: -4.1, drop: 1.6, seed: 71 },
  { depth: 11.0, lateral: -4.8, drop: 1.9, seed: 89 },
]);

export const SPRING_COVE_UNDERSTORY_LAYOUT = Object.freeze({
  ferns: [[3.0, 4.5], [5.2, 5.8], [7.8, 7.2], [10.5, 9.0], [9.0, -4.0], [13.0, -5.0]],
  broadleaf: [[4.8, 6.8], [8.2, 8.8], [12.0, 10.4], [16.0, 8.8], [14.0, -5.5]],
  reeds: [[0.9, 2.2], [3.4, -2.2], [3.2, 2.6], [4.6, -2.7]],
  moss: [[2.5, 4.0], [4.4, 5.0], [6.4, 6.2], [8.5, 7.5], [6.5, -3.5], [10.0, -4.4], [13.0, -5.2]],
});
