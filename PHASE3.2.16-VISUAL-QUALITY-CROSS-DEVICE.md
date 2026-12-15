# Phase 3.2.16 — Visual Quality Restoration & Cross-Device Optimization

**Date:** 2026-12-15  
**Baseline:** `LEMONVERSE-Phase3.2.15-Performance-Recovery.zip`  
**Scope:** Restore close-range botanical detail while reducing distant tree rendering cost and applying device-tier-aware detail.

## Goals

- Preserve the user-verified Phase 3.2.15 improvements: no observed browser freeze, faster loading, working waterfall/river/player, and smooth desktop/mobile rendering.
- Improve close-range tree detail on capable devices without increasing the cost of every tree at every distance.
- Apply distance-based tree LOD consistently to every tree built through the shared `TreeSkeleton` factory, including the main grove and waterfall/Spring Cove tree groups.
- Keep low-end/mobile tree geometry conservative.
- Preserve tree trunk colliders, player movement, water physics, wind, weather, and all portfolio/gameplay systems.

## Implementation

### 1. Shared procedural-tree LOD registry

- Added `src/performance/TreeLodController.js`.
- Added `src/performance/TreeLodRegistry.js`.
- The shared `TreeSkeleton` builder registers each completed procedural tree automatically, so tree groups created by separate forest modules use the same distance policy.
- LOD evaluation is throttled to 4 updates per second; it does not run every animation frame.
- Only decorative mesh visibility changes. Trunks, roots, colliders, transforms, wind metadata, and gameplay are not changed.

### 2. Three visual distance levels

| Tier | Near detail | Mid detail | Far detail |
|---|---:|---:|---:|
| Low | 12 units | 30 units | Beyond 30 |
| Balanced | 18 units | 46 units | Beyond 46 |
| High | 25 units | 64 units | Beyond 64 |

- Near: detailed batched branches, foliage, fruit and trunk remain visible.
- Mid: detailed branches and foliage remain visible; small fruit details are hidden.
- Far: detailed branch/leaf/fruit batches are hidden and replaced by a low-poly species-shaped canopy silhouette. Trunk and root geometry remain visible.
- Pine, birch, riverside, fruit and broadleaf trees use distinct silhouette proportions.

### 3. High-tier close-range detail

When the detected profile is `high` and the viewport is not using the conservative mobile tree path:

- Trunk radial/height segmentation increases modestly.
- Buttress root count increases from 5 to 6.
- Curved branch segment resolution increases modestly.
- Leaf blade detail and cluster count increase.
- Pine bough needle clusters receive an additional placement along the bough.

Balanced and low profiles retain their previous geometry budgets. Progressive construction remains enabled.

### 4. Runtime diagnostics

`window.__lemonverse.debug.performance()` now includes `treeLod`:

- selected tier and distance thresholds;
- number of tracked trees;
- near/mid/far tree counts;
- number of LOD evaluation passes.

## Files changed

- `src/objects/vegetation/core/TreeSkeleton.js`
- `src/objects/vegetation/lod/TreeCanopyImpostor.js` (new)
- `src/performance/TreeLodController.js` (new)
- `src/performance/TreeLodRegistry.js` (new)
- `src/nature.js`
- `src/world.js`
- `tests/tree-structure.test.mjs`
- `tests/tree-lod-controller.test.mjs` (new)
- `package.json`
- `src/objects/vegetation/README.md`
- project handover and QA documentation

## Untouched systems

- Pond/stream water simulation and player water-entry behaviour.
- Waterfall, waterfall impact pool, bridge, fish paths and shoreline collision.
- Player controls, camera modes, map, mission panel and portfolio content.
- Weather, rain, wind, day/night and reduced-motion behaviour.
- Static/Quick View fallback.

## Verification status

- JavaScript syntax check across all `src/**/*.js` and `tests/**/*.mjs`: PASS.
- Relative import audit: PASS.
- `node tests/performance-recovery.test.mjs`: PASS.
- `node tests/tree-lod-controller.test.mjs`: PASS.
- `npm ci --ignore-scripts --prefer-offline`: BLOCKED by timeout in this environment.
- Full `npm test`: NOT RUN because locked Three.js dependency could not be installed here.
- `npm run build`: NOT RUN because Vite dependency could not be installed here.
- Browser/WebGL, actual FPS, draw-call and GPU-memory benchmark: NOT RUN in this environment.
- User visual acceptance for this new Phase 3.2.16 build: PENDING.

## Local verification

```powershell
npm ci
npm test
npm run build
npm run dev
```

Open the page with `?debug` and inspect:

```js
window.__lemonverse.debug.performance()
```

Check the `treeLod` object while moving between close forest views and overview. Confirm that near/mid/far counts change as the camera moves, with no leaf/branch pop-in artifacts or browser stalls.

## Rollback

Use the untouched `LEMONVERSE-Phase3.2.15-Performance-Recovery.baseline.zip` as the rollback source if any regression appears.
