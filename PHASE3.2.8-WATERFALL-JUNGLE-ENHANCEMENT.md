# Phase 3.2.8 — Waterfall & Jungle Environment Enhancement

## Implemented

1. **Natural waterfall geometry**
   - Main and side curtains now use a subdivided multi-column mesh.
   - Added independent sway, width variation, depth ripple, row and column controls.
   - Existing `createFallStripGeometry()` remains available for the source cascade and existing geometry tests.

2. **Layered mist**
   - `WaterfallMist.js` now creates lower, middle and upper mist layers.
   - Each layer has separate count, spread, height, scale, opacity and drift settings.
   - Mobile uses a reduced sprite count.

3. **Foam and splash detail**
   - `WaterfallFoam.js` now creates three expanding ripple rings and a separate foam-fleck field.
   - Existing splash particles remain independently controlled in `WaterfallSplashParticles.js`.
   - Foam and mist now use the lower pool's actual surface height instead of the island ground plane.

4. **Spring source pool framing**
   - Added `SpringSourcePoolRim.js` with separate rim stones, moss caps and upper-pool ripples.
   - The downstream lip remains open for the water to flow over.

5. **Denser tropical silhouette**
   - Added `WaterfallUnderstoryForest.js` for a medium-height tree layer between existing tall trees.
   - Layout and tree geometry remain separately editable.

## Main files

- `src/objects/shared/waterGeometry.js`
- `src/objects/waterfall/MainWaterfall.js`
- `src/objects/waterfall/SideCascadeLeft.js`
- `src/objects/waterfall/SideCascadeRight.js`
- `src/objects/waterfall/WaterfallMist.js`
- `src/objects/waterfall/WaterfallFoam.js`
- `src/objects/waterfall/SpringSourcePoolRim.js`
- `src/objects/waterfall/WaterfallImpactPool.js`
- `src/objects/waterfall/WaterfallSource.js`
- `src/objects/waterfall/WaterfallZone.js`
- `src/objects/vegetation/WaterfallUnderstoryForest.js`
- `tests/waterfall-enhancement.test.mjs`

## QA status

- JavaScript syntax checks: passed for all changed runtime modules and the new test file.
- Full `npm test` and `npm run build`: not run successfully in this workspace because dependency installation did not complete; `node_modules/three` was unavailable after the install timeout. Run `npm ci`, `npm test`, and `npm run build` on the development machine before merging.

## Tuning guide

- Waterfall sheet shape: `MAIN_WATERFALL_CONFIG`, `SIDE_CASCADE_LEFT_CONFIG`, `SIDE_CASCADE_RIGHT_CONFIG`.
- Mist density and height: `WATERFALL_MIST_CONFIG`.
- Foam ring sizes and opacity: `WATERFALL_FOAM_CONFIG`.
- Source pool stone arrangement: `SPRING_SOURCE_POOL_RIM_LAYOUT`.
- Mid-height tree placements: `WATERFALL_UNDERSTORY_LAYOUT`.
