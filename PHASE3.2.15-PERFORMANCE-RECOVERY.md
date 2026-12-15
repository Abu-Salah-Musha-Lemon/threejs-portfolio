# Phase 3.2.15 — Performance Recovery & Adaptive Rendering

## Objective
Resolve the user-reported browser freeze introduced after Phase 3.2.14 while preserving the tree realism direction and existing gameplay/environment systems. The prior Phase 3.2.13 and earlier were reported by the user to run smoothly; Phase 3.2.14 was reported to freeze. Exact browser profiling is still pending.

## Suspected performance pressure points
Source inspection identified a high procedural workload in tree creation:

- Many logical primary/secondary/twig nodes and render meshes per tree.
- Leaf clusters were generated repeatedly using JS arrays and relatively dense leaf-blade grids.
- Many trees were created synchronously while the world/terrain was being initialized.
- Tree wind controller traversed and updated every animated branch/leaf rig for every tree each frame.
- The renderer used a fixed pixel-ratio cap and large shadow maps rather than runtime capability profiles.

These are source-based hypotheses. Browser profiling must confirm which costs dominate on the user's hardware.

## Implemented changes

### 1. Batched tree render geometry
File: `src/objects/vegetation/core/TreeSkeleton.js`

- Keeps the editable logical tree skeleton and twig attachment anchors.
- Bakes branch, foliage and fruit geometry into tree-local space.
- Merges visible branch geometry into one tree branch mesh.
- Merges visible leaf geometry into one foliage mesh.
- Uses a compact canopy wind rig and leaf flutter rig.
- Retains trunk and root meshes separately.
- Expected tree render mesh count is around four meshes (five when fruit is present), rather than a mesh for each secondary branch/leaf cluster.

Trade-off: independent movement of every branch is intentionally reduced. The logical branch structure remains in the scene graph, while the visible canopy receives low-cost hierarchical sway. This is a performance-first compromise and must be visually reviewed.

### 2. Lower-cost leaf geometry
File: `src/objects/vegetation/leaves/LeafClusterBuilder.js`

- Replaced growable JS number arrays with pre-sized typed arrays for generated positions, UVs, colours and indices.
- Added `low`, `balanced`, and `high` leaf geometry detail settings.
- Main tree builders use low detail on constrained devices and balanced detail otherwise.

### 3. Lower-cost tree skeleton and wind
Files:
- `src/objects/vegetation/core/TreeSkeleton.js`
- `src/objects/vegetation/core/TreeWindController.js`
- `src/objects/vegetation/TropicalCanopyTree.js`

- Reduced branch/secondary/twig counts while keeping species profiles and the root-to-trunk-to-branch hierarchy.
- Reduced unnecessary wind pivots to two render rigs per tree.
- Cached axis vectors and quaternions.
- Throttled wind updates to 24 Hz.
- Reduced-motion mode resets rigs and avoids ongoing sway.

### 4. Progressive scene construction
File: `src/performance/ProgressiveBuildScheduler.js`

- Adds a shared queue for expensive procedural scene objects.
- Builds one queued object at a time with a minimum interval, after the first scene frame.
- Supports priorities and cancellation when a parent group is disposed.

Integrated into:
- `src/nature.js`
- `src/objects/vegetation/WaterfallForest.js`
- `src/objects/vegetation/WaterfallUnderstoryForest.js`
- `src/objects/spring-cove/trees/SpringTreeClusters.js`
- `src/objects/vegetation/SpringWaterfallForest.js`
- `src/objects/vegetation/TropicalTreeCluster.js`
- `src/objects/vegetation/JungleBackdrop.js`

Tree collision volumes are registered when the tree is queued, so collision does not depend on when the visual tree finishes building.

### 5. Adaptive graphics profiles
Files:
- `src/performance/GraphicsProfile.js`
- `src/performance/AdaptiveQualityController.js`
- `src/world.js`

- Initial profile considers device memory, CPU concurrency, WebGL texture limit, viewport and pixel ratio where available.
- Initial render pixel ratio and shadow-map size vary by profile.
- Sustained low FPS reduces pixel ratio first, then disables shadows.
- Sustained recovered FPS restores quality gradually with hysteresis.
- Document-hidden state skips rendering and pauses progressive object construction.
- Added debug metrics through `window.__lemonverse.debug.performance()` when the page is opened with the existing `?debug` query option.

### 6. QA and project continuity
- Added `tests/performance-recovery.test.mjs`.
- Updated tree structure/realism tests for batched foliage and compact wind rigs.
- Added `LEMONVERSE_PROJECT_RULES.md` and `PROJECT_STATE.md` for future ZIP handovers.

## Files changed

- `src/objects/vegetation/core/TreeSkeleton.js`
- `src/objects/vegetation/core/TreeWindController.js`
- `src/objects/vegetation/leaves/LeafClusterBuilder.js`
- `src/objects/vegetation/TropicalCanopyTree.js`
- `src/objects/vegetation/WaterfallForest.js`
- `src/objects/vegetation/WaterfallUnderstoryForest.js`
- `src/objects/vegetation/TropicalTreeCluster.js`
- `src/objects/vegetation/JungleBackdrop.js`
- `src/objects/vegetation/SpringWaterfallForest.js`
- `src/objects/spring-cove/trees/SpringTreeClusters.js`
- `src/nature.js`
- `src/world.js`
- `src/performance/GraphicsProfile.js`
- `src/performance/AdaptiveQualityController.js`
- `src/performance/ProgressiveBuildScheduler.js`
- `tests/tree-structure.test.mjs`
- `tests/tree-realism.test.mjs`
- `tests/performance-recovery.test.mjs`
- `package.json`
- `LEMONVERSE_PROJECT_RULES.md`
- `PROJECT_STATE.md`
- `CHANGELOG.md`
- `README.md`

## QA status

### Passed
- All JavaScript source and test files passed `node --check`.
- Relative import audit passed.
- `node tests/performance-recovery.test.mjs` passed.

### Not completed in this environment
- `npm ci --ignore-scripts` timed out.
- `npm test` started and collision tests passed, but stopped when Node could not find `three` in `node_modules`.
- `npm run build` could not run because Vite is not installed (`vite: not found`).
- No browser/WebGL test or FPS/memory profiling was performed.
- User visual acceptance is pending.

Do not mark Phase 3.2.15 complete until local dependencies, full tests, production build, and browser performance checks pass.

## Local verification commands

```powershell
npm ci
npm test
npm run build
npm run dev
```

Open the Vite URL. For performance diagnostics, open the site with `?debug` and inspect:

```js
window.__lemonverse.debug.performance()
```

Expected fields: quality tier, sampled FPS, pixel ratio, shadow state, render calls, triangles, geometry count, texture count, planned/built/pending tree counts, and progressive queue count.

## Acceptance checklist

- [ ] No browser freeze during initial load.
- [ ] Scene appears immediately; trees populate progressively without long frame stalls.
- [ ] Desktop remains smooth while moving and changing camera modes.
- [ ] Constrained/mobile profile starts with lower render cost.
- [ ] Adaptive quality lowers pixel ratio/shadows only after sustained low FPS.
- [ ] No quality oscillation during normal gameplay or resize.
- [ ] Tree branches and foliage remain visually connected after batching.
- [ ] Pine/Birch/Broadleaf/Fruit silhouettes remain distinguishable.
- [ ] Player, collision, mission UI, pond, river, bridge, waterfall, weather and fish remain functional.
- [ ] No unbounded growth in geometry or texture memory.
- [ ] Full tests and production build pass.
