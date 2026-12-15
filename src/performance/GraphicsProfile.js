/**
 * Conservative graphics profile selection using actual runtime capabilities.
 * Viewport size is only one signal; device memory, CPU concurrency and GPU
 * texture limits are considered as well. Callers may inject values in tests.
 */
export function detectGraphicsProfile(renderer, options = {}) {
  const nav = options.navigatorLike ?? (typeof navigator !== 'undefined' ? navigator : {});
  const width = options.width ?? (typeof window !== 'undefined' ? window.innerWidth : 1280);
  const height = options.height ?? (typeof window !== 'undefined' ? window.innerHeight : 720);
  const dpr = options.devicePixelRatio ?? (typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1);
  const cores = Number(nav.hardwareConcurrency) || 8;
  const memory = Number(nav.deviceMemory) || 8;
  const maxTextureSize = Number(renderer?.capabilities?.maxTextureSize) || 4096;
  const smallViewport = Math.min(width, height) < 620;
  const constrainedGpu = maxTextureSize <= 4096;

  let tier = 'high';
  if (memory <= 4 || cores <= 4 || (smallViewport && dpr >= 2.5) || (constrainedGpu && memory <= 6)) {
    tier = 'low';
  } else if (memory <= 8 || cores <= 8 || dpr >= 2.5 || smallViewport) {
    tier = 'balanced';
  }

  const profiles = {
    low: { minPixelRatio: 0.75, pixelRatio: 0.9, maxPixelRatio: 1.0, shadows: false, shadowMapSize: 512, treeMobile: true },
    balanced: { minPixelRatio: 0.85, pixelRatio: 1.15, maxPixelRatio: 1.25, shadows: true, shadowMapSize: 1024, treeMobile: false },
    high: { minPixelRatio: 1.0, pixelRatio: 1.35, maxPixelRatio: 1.5, shadows: true, shadowMapSize: 1536, treeMobile: false },
  };
  const profile = profiles[tier];
  return Object.freeze({ tier, ...profile, pixelRatio: Math.min(profile.pixelRatio, Math.max(0.75, dpr)), source: { cores, memory, maxTextureSize, width, height, dpr } });
}
