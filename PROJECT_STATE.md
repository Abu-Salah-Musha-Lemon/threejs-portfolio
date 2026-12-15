# LEMONVERSE — PROJECT STATE / AI HANDOVER

**Last updated:** 2026-12-15  
**Baseline ZIP inspected:** `threejs-portfolio(1).zip`  
**Baseline archive size:** 368,116 bytes  
**Current phase:** Phase 3.2.15 — Performance Recovery & Adaptive Rendering  
**Current release status:** In progress — local runtime/browser verification required.

## 1. Project identity and purpose

LEMONVERSE is a Vite + Three.js playable portfolio/environment. Preserve portfolio content, player controls, mission system, pond physics, river, bridge, waterfall, weather, day/night, animals, and static fallback while improving natural realism and performance.

## 2. User's confirmed requirements

- Website should load quickly and run smoothly; browser freeze is unacceptable.
- Must adapt to desktop, laptop, and mobile/low-power devices.
- Visual quality should remain high where hardware allows; use adaptive quality rather than one fixed quality setting.
- Keep separate editable files for important objects and geometry.
- Tree hierarchy: root flare -> trunk -> primary branch -> secondary branch -> twig -> leaf cluster.
- Branches must taper from thick attachment to thin tips.
- Trunk top radius ratio: 0.25 of trunk base radius. Example: base diameter 2, top diameter 0.5.
- Leaves must be attached to twigs/branches; no floating/disconnected leaves.
- Wind should affect the tree naturally without expensive per-frame work.
- Water preference: Advanced Physics; player nearby ripple and splash when falling into water; graphics quality adaptive.
- Keep the side/mission panel minimized by default and avoid excessive text over the scene.

## 3. Phase history (source/documentation status)

| Phase | Scope | Current record |
|---|---|---|
| Phase 2 / 2.1 | Pond water simulation, physics, ripple/splash, player entry/recovery | Implemented in source and documented; user reported tests/build passing during earlier local runs. |
| Phase 3.1 | Stream, waterfall visibility and water integration | Implemented/documented; prior local QA history exists. |
| Phase 3.2.1–3.2.10 | Waterfall scenery, Spring Cove, modular rocks/vegetation, stream flow and fish | Implemented/documented through successive project archives; preserve existing work. |
| Phase 3.2.11 | Natural environment realism and water simulation | Source/docs included; user supplied screenshots and requested further refinement. |
| Phase 3.2.12–3.2.13 | Tree structure, taper, canopy and foliage corrections | Source/docs included; user supplied visual feedback and further requested branch/leaf attachment fixes. |
| Phase 3.2.14 | Advanced botanical tree realism | Source/docs and modular tree files are included. User reports browser freezes when running this phase; treat as a performance regression, not accepted as complete. |
| Phase 3.2.15 | Performance recovery, adaptive rendering, progressive object construction | Current implementation in this archive. Static checks passed; full runtime QA is blocked by missing Three.js/Vite dependencies in the current build environment. |

Historical phase labels do not imply every phase received full browser QA. See the relevant phase QA files.

## 4. Phase 3.2.15 — changes made in current working source

### Tree render batching
- `TreeSkeleton.js` now retains logical branch/twig attachment groups but batches visible branch geometry, foliage geometry, and optional fruit geometry into a few render meshes per tree.
- Each tree now uses a compact canopy wind rig and leaf flutter rig instead of animating every branch/leaf rig independently.
- Main tree rendering target is approximately 4 meshes per tree (trunk, root, branch batch, foliage batch), or 5 when fruit is present. This is a source-level design target; browser draw-call counts still need measurement.
- Branch/leaf geometry is transformed into the tree's local render space before merging.

### Geometry and wind cost
- `LeafClusterBuilder.js` uses typed arrays and reduced balanced/low vertex detail for procedural leaf clusters.
- `TreeWindController.js` caches axes/quaternions and caps tree wind updates at 24 Hz.
- `TropicalCanopyTree.js` and `TreeSkeleton.js` use lower branch/leaf counts while preserving visible species silhouettes and logical attachments.

### Progressive construction
- Added `src/performance/ProgressiveBuildScheduler.js`.
- Main grove trees, waterfall forest trees, waterfall understory trees, and Spring Cove tree clusters are queued and built after the first frame, one expensive tree at a time.
- Colliders are registered when the tree is queued so gameplay collision does not wait for its visual mesh.
- Queued builds can be cancelled when the owning group/scene is disposed.

### Adaptive rendering
- Added `src/performance/GraphicsProfile.js` to choose a conservative initial profile using available device memory, CPU concurrency, WebGL max texture size, viewport and pixel ratio.
- Added `src/performance/AdaptiveQualityController.js` to adjust pixel ratio and shadow enablement using sustained FPS windows and hysteresis.
- `world.js` now applies adaptive pixel ratio/shadows, updates progressive builds, skips rendering when the document is hidden, and exposes debug performance counters.

### Tests/docs
- Added `tests/performance-recovery.test.mjs` for graphics profile, adaptive quality, and progressive queue behaviour.
- Updated tree tests to expect batched foliage and two wind rigs.
- Added this handover and rules documentation.

## 5. Verification status for current working source

| Check | Result | Notes |
|---|---|---|
| JavaScript syntax check | PASS | All `.js` in `src/` and `.mjs` in `tests/` passed `node --check`. |
| Relative import audit | PASS | All relative imports resolved to existing source files. |
| Performance recovery unit test | PASS | `node tests/performance-recovery.test.mjs` passed without Three.js dependency. |
| Full `npm test` | NOT PASSED / BLOCKED | It started; collision test passed, then failed because `node_modules/three/index.js` is missing. |
| `npm run build` | NOT RUN SUCCESSFULLY | Failed because Vite is not installed (`vite: not found`). |
| Browser/WebGL profiling | NOT RUN | Requires local `npm ci` and browser test. |
| User visual acceptance | PENDING | Need local screenshots/video after the user runs this archive. |

A `npm ci --ignore-scripts` attempt timed out in the current environment. Do not describe the full suite or production build as passing.

## 6. Next actions (strict order)

1. User runs the updated ZIP locally after backup.
2. Run `npm ci`.
3. Run `npm test` and send the complete output if any test fails.
4. Run `npm run build`.
5. Run `npm run dev` and inspect startup for freezing.
6. In browser devtools, inspect `window.__lemonverse.debug.performance()` while the scene is visible. Record FPS, draw calls, triangles, geometries, textures, quality tier, and queued/built tree counts.
7. Capture one desktop and one mobile/constrained-device result if available.
8. Check that tree visuals still look acceptable after batching and reduced complexity; ensure no detached leaves or broken branch placement.
9. Only after these checks, decide whether to proceed to Phase 3.2.16 or further tune Phase 3.2.15.

## 7. Known pending items

- Full Three.js tree test suite and production build.
- Real browser FPS and memory measurements.
- Mobile and low-power device testing.
- Visual review of batched canopy/branch appearance and progressive tree loading.
- Consider distance-based LOD after measured performance and visual QA.
- Confirm that adaptive shadow toggling and pixel-ratio changes remain stable during resize and gameplay.

## 8. Files to inspect first in the next conversation

1. `LEMONVERSE_PROJECT_RULES.md`
2. `PROJECT_STATE.md`
3. `PHASE3.2.15-PERFORMANCE-RECOVERY.md`
4. `PHASE3.2.15-QA.md`
5. `src/performance/GraphicsProfile.js`
6. `src/performance/AdaptiveQualityController.js`
7. `src/performance/ProgressiveBuildScheduler.js`
8. `src/objects/vegetation/core/TreeSkeleton.js`
9. `src/objects/vegetation/core/TreeWindController.js`
10. `src/nature.js` and `src/world.js`
