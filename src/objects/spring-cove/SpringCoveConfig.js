export const SPRING_COVE_CONFIG = Object.freeze({
  rockWallHeight: 4.4,
  rockWallWidth: 7.8,
  rockDepth: 3.6,
  waterfallVisibleHalfWidth: 1.8,
  treeBandDepth: 2.0,
});

export const SPRING_COVE_TREE_LAYOUT = Object.freeze({
  large: [
    { depth: 3.2, lateral: -5.8, scale: 1.16, seed: 301 },
    { depth: 4.4, lateral: -8.6, scale: 1.06, seed: 307 },
    { depth: 3.1, lateral: 6.2, scale: 1.20, seed: 313 },
    { depth: 4.9, lateral: 8.9, scale: 1.08, seed: 317 },
  ],
  medium: [
    { depth: 2.6, lateral: -3.8, scale: 0.94, seed: 331 },
    { depth: 5.6, lateral: -6.8, scale: 0.90, seed: 337 },
    { depth: 2.5, lateral: 4.0, scale: 0.92, seed: 347 },
    { depth: 5.4, lateral: 6.8, scale: 0.88, seed: 349 },
  ],
  small: [
    { depth: 1.6, lateral: -2.9, scale: 0.86, seed: 353 },
    { depth: 3.8, lateral: -4.9, scale: 0.82, seed: 359 },
    { depth: 1.6, lateral: 2.9, scale: 0.86, seed: 367 },
    { depth: 4.0, lateral: 5.0, scale: 0.82, seed: 373 },
  ],
  bushes: [
    { depth: 1.2, lateral: -2.3, scale: 0.9, seed: 401 },
    { depth: 2.2, lateral: -4.4, scale: 1.0, seed: 409 },
    { depth: 3.0, lateral: -6.0, scale: 1.1, seed: 419 },
    { depth: 1.2, lateral: 2.3, scale: 0.9, seed: 421 },
    { depth: 2.2, lateral: 4.4, scale: 1.0, seed: 431 },
    { depth: 3.0, lateral: 6.0, scale: 1.1, seed: 433 },
  ],
});

export const SPRING_COVE_FOLIAGE_LAYOUT = Object.freeze({
  ferns: [
    { depth: 1.0, lateral: -3.0, scale: 1.0 }, { depth: 1.6, lateral: -4.8, scale: 1.1 }, { depth: 2.4, lateral: -6.8, scale: 1.15 },
    { depth: 1.0, lateral: 3.0, scale: 1.0 }, { depth: 1.6, lateral: 4.8, scale: 1.1 }, { depth: 2.4, lateral: 6.8, scale: 1.15 },
  ],
  broadleaf: [
    { depth: 0.8, lateral: -2.0, scale: 1.0 }, { depth: 2.0, lateral: -5.6, scale: 1.1 },
    { depth: 0.8, lateral: 2.0, scale: 1.0 }, { depth: 2.0, lateral: 5.6, scale: 1.1 },
  ],
  groundCover: [
    { depth: 0.7, lateral: -1.4 }, { depth: 1.4, lateral: -2.7 }, { depth: 2.2, lateral: -3.9 }, { depth: 2.8, lateral: -5.2 },
    { depth: 0.7, lateral: 1.4 }, { depth: 1.4, lateral: 2.7 }, { depth: 2.2, lateral: 3.9 }, { depth: 2.8, lateral: 5.2 },
  ],
  moss: [
    { depth: 0.4, lateral: -2.4, scale: 1.0 }, { depth: 1.6, lateral: -5.6, scale: 1.2 },
    { depth: 0.4, lateral: 2.4, scale: 1.0 }, { depth: 1.6, lateral: 5.6, scale: 1.2 },
  ],
  vines: [
    { depth: 2.2, lateral: -1.9, length: 2.2 }, { depth: 2.0, lateral: -0.9, length: 1.8 },
    { depth: 2.0, lateral: 1.1, length: 1.9 }, { depth: 2.2, lateral: 2.0, length: 2.3 },
  ],
});
