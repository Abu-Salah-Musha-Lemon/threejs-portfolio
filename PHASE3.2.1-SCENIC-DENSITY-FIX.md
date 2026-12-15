# LEMONVERSE — Phase 3.2.1: Waterfall Scenic Density Fix

## Why this follow-up was needed

The first Phase 3.2 integration added separate waterfall, rock, and vegetation modules, but the in-game screenshot showed that the waterfall still read as an isolated water curtain beside a mostly empty grassy island edge. The environment lacked a strong jungle backdrop and a continuous cliff frame.

## Changes in this update

1. Added `WaterfallForest.js` with ten large tropical canopy trees arranged around the waterfall using waterfall-relative `depth` and `lateral` coordinates.
2. Increased the canopy detail of `TropicalCanopyTree.js` so trees read as dense, layered crowns rather than small isolated clumps.
3. Added `WaterfallCliffWall.js` with stacked faceted rocks on both sides of the falling water, preserving the central opening for the main curtain.
4. Added `WaterfallVines.js` for hanging stems and leaves along the cliff edges.
5. Repositioned ferns, broadleaf plants, reeds, and moss relative to the waterfall lip rather than relying on unrelated fixed world coordinates.
6. Kept each major asset family in its own source file so dimensions, geometry, and layout can be tuned independently.
7. Added `waterfall-scenic-environment.test.mjs` to validate forest layout bounds, canopy scale, and the two-sided cliff layout.

## Quality adaptation

- Desktop: all ten forest trees, fourteen canopy clusters per tree, and seven vines.
- Mobile: eight forest trees, a reduced canopy cluster count, and four vines.
- Existing water simulation and waterfall animation remain unchanged.

## Validation status

- JavaScript syntax checks: passed.
- Full `npm test`: not run in this build environment because dependency installation did not complete (`npm ci` timed out before installing `three` and `vite`).
- Production build: pending local verification.
- Visual verification: pending a new screenshot from the user's local browser.

## Local verification

```powershell
npm ci
npm test
npm run build
npm run dev
```

Inspect the waterfall from the same viewpoint used for the previous screenshot. Confirm that both sides of the curtain are framed by rock, tall tree crowns are visible behind the waterfall, and the stream remains unobstructed.
