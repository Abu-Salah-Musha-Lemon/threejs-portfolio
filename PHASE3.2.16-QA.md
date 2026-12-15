# Phase 3.2.16 QA Report

## Static checks — passed

- `node --check` on every JavaScript source file and `.mjs` test file.
- Relative import path audit.
- `node tests/performance-recovery.test.mjs`.
- `node tests/tree-lod-controller.test.mjs`.

## Blocked / not run

- `npm ci --ignore-scripts --prefer-offline` timed out in this environment.
- Full `npm test` was not run because `three@0.180.0` could not be installed here.
- `npm run build` was not run because Vite could not be installed here.
- Browser/WebGL rendering and visual inspection of the new LOD silhouettes were not run here.
- FPS, draw calls, triangles, geometry/texture memory and startup time were not measured here.
- Real mobile-device testing was not run here.

## Required local QA

1. `npm ci`
2. `npm test`
3. `npm run build`
4. `npm run dev`
5. Open the app with `?debug` and run `window.__lemonverse.debug.performance()`.
6. Check `treeLod.near`, `treeLod.mid`, and `treeLod.far` while switching between first-person/follow and overview views.
7. Confirm close trees retain full foliage/branches and distant trees use the correct species silhouette.
8. Confirm no detached leaves, missing tree crowns, visible LOD popping, or collider changes.
9. Repeat on a desktop/laptop and a mobile or constrained-device profile.
10. Confirm water, waterfall, fish, player, weather, day/night and Quick View remain functional.

**Release status:** Implementation and static checks complete. Full tests, production build, browser QA and user visual acceptance remain pending.
