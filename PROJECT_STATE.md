# LEMONVERSE — PROJECT STATE / AI HANDOVER

**Last updated:** 2026-12-15  
**Baseline ZIP inspected:** `LEMONVERSE-Phase3.2.15-Performance-Recovery.zip`  
**Current phase:** Phase 3.2.16 — Visual Quality Restoration & Cross-Device Optimization  
**Current release status:** Implementation complete; static checks pass; full local tests/build/browser QA pending.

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
- Leaves must be attached to twigs/branches; no floating/disconnected foliage.
- Wind should affect the tree naturally without expensive per-frame work.
- Water preference: Advanced Physics; player nearby ripple and splash when falling into water; graphics quality adaptive.
- Keep the side/mission panel minimized by default and avoid excessive text over the scene.

## 3. Phase history

| Phase | Scope | Current record |
|---|---|---|
| Phase 2 / 2.1 | Pond water simulation, physics, ripple/splash, player entry/recovery | Implemented and documented; user reported tests/build passing during earlier local runs. |
| Phase 3.1 | Stream, waterfall visibility and water integration | Implemented/documented; prior local QA history exists. |
| Phase 3.2.1–3.2.10 | Waterfall scenery, Spring Cove, modular rocks/vegetation, stream flow and fish | Implemented/documented through successive project archives; preserve existing work. |
| Phase 3.2.11 | Natural environment realism and water simulation | Source/docs included; user supplied screenshots and requested further refinement. |
| Phase 3.2.12–3.2.13 | Tree structure, taper, canopy and foliage corrections | Source/docs included; user supplied visual feedback and requested branch/leaf attachment fixes. |
| Phase 3.2.14 | Advanced botanical tree realism | Source/docs and modular tree files included. User reported browser freezes when running this phase. |
| Phase 3.2.15 | Performance recovery, adaptive rendering, progressive object construction | Implemented. User subsequently reported no browser freeze, faster loading, working tree/foliage/branch, waterfall/river/player, and smooth desktop/mobile rendering in screenshots. Actual FPS and memory measurements remain unrecorded. |
| Phase 3.2.16 | Visual quality restoration and cross-device optimization | Shared tree LOD registry, species-shaped far canopy impostors, high-tier close-range tree detail, diagnostics and tests added. Static checks pass; full local/browser QA pending. |

Historical phase labels do not imply every phase received full browser QA. See the relevant phase QA files.

## 4. Phase 3.2.15 accepted user observations

The user reported these observations after running Phase 3.2.15 locally:

1. Browser no longer freezes.
2. Website loads faster.
3. Trees, leaves and branches are present.
4. Waterfall, river and player work.
5. Desktop and mobile rendering appears smooth.

These are user-reported observations, not instrumented benchmark results. Do not convert them into measured FPS, draw-call, memory, or startup-time claims.

## 5. Phase 3.2.16 — implementation

### Shared tree LOD
- Added `src/performance/TreeLodController.js` and `src/performance/TreeLodRegistry.js`.
- Every tree built through `TreeSkeleton` registers with the shared LOD registry, including trees created by separate forest modules.
- LOD updates are throttled to 4 Hz.
- Low profile thresholds: near 12, mid 30 world units.
- Balanced profile thresholds: near 18, mid 46 world units.
- High profile thresholds: near 25, mid 64 world units.
- Near: full branch, foliage, fruit and trunk detail.
- Mid: branch and foliage remain; fruit detail is hidden.
- Far: detailed branch/foliage/fruit batches are hidden and a low-poly species silhouette is shown; trunk/root remain.
- Decorative LOD does not change colliders or gameplay.

### Species canopy impostors
- Added `src/objects/vegetation/lod/TreeCanopyImpostor.js`.
- Low-poly silhouette geometry is cached by species and shared between trees.
- Pine, birch, riverside, fruit and broadleaf silhouettes have different proportions.

### High-tier close-range detail
- `TreeSkeleton` accepts `detailTier`.
- High-tier desktop trees receive modestly higher trunk/branch/leaf geometry resolution, one additional buttress root, and slightly denser foliage.
- Balanced and low profiles retain their previous geometry budgets.
- Existing progressive construction and wind throttling remain in place.

### Diagnostics
- `window.__lemonverse.debug.performance()` now includes tree LOD tier, thresholds, tracked tree count, near/mid/far counts and update count.

## 6. Phase 3.2.16 verification status

| Check | Result | Notes |
|---|---|---|
| JavaScript syntax check | PASS | All `.js` in `src/` and `.mjs` in `tests/` passed `node --check`. |
| Relative import audit | PASS | All relative imports resolved to existing source files. |
| Performance recovery unit test | PASS | `node tests/performance-recovery.test.mjs` passed. |
| Tree LOD controller test | PASS | `node tests/tree-lod-controller.test.mjs` passed. |
| `npm ci` | BLOCKED | `npm ci --ignore-scripts --prefer-offline` timed out in this environment. |
| Full `npm test` | NOT RUN | Locked Three.js dependency could not be installed here. |
| `npm run build` | NOT RUN | Vite dependency could not be installed here. |
| Browser/WebGL profiling | NOT RUN | Requires local dependency install and browser run. |
| User visual acceptance | PENDING | Need screenshots after running this Phase 3.2.16 ZIP. |

## 7. Next actions (strict order)

1. User backs up the current local project and extracts the Phase 3.2.16 ZIP into a new folder.
2. Run `npm ci`.
3. Run `npm test` and share the complete output if any test fails.
4. Run `npm run build`.
5. Run `npm run dev` and inspect startup for freezing.
6. Open with `?debug`; run `window.__lemonverse.debug.performance()`.
7. Move between close forest, river/waterfall and overview views; confirm near/mid/far LOD counts change and silhouettes do not pop or disappear.
8. Capture desktop and mobile/constrained-device screenshots and record FPS, draw calls, triangles, geometry/texture counts and startup time where available.
9. Check tree species, branch/leaf attachment, wind, player collision, water, waterfall, fish, weather, day/night, camera, mission panel and Quick View.
10. Only after tests/build/browser/user review, close Phase 3.2.16 and plan the next phase.

## 8. Files to inspect first in the next conversation

1. `LEMONVERSE_PROJECT_RULES.md`
2. `PROJECT_STATE.md`
3. `PHASE3.2.16-VISUAL-QUALITY-CROSS-DEVICE.md`
4. `PHASE3.2.16-QA.md`
5. `src/performance/TreeLodController.js`
6. `src/performance/TreeLodRegistry.js`
7. `src/objects/vegetation/lod/TreeCanopyImpostor.js`
8. `src/objects/vegetation/core/TreeSkeleton.js`
9. `src/performance/GraphicsProfile.js`
10. `src/performance/AdaptiveQualityController.js` and `src/world.js`
