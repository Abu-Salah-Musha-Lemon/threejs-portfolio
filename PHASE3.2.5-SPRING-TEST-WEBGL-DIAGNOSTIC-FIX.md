# Phase 3.2.5 — Spring Test and WebGL Diagnostic Fix

## Spring test correction
- Corrected the spring boulder coordinates that failed `tests/terrain.test.mjs`.
- All four boulder centers are inside the island's radius-38 boundary.
- Each boulder preserves the test's minimum clear width around the 1.35-unit spillway.
- Moved the spring-side cliff rocks into the island footprint and aligned their colliders with the authored rocks.
- Increased the spring clutter exclusion radius to 7.2 units.

## 3D startup diagnostics
- The 3D fallback screen now displays the actual startup exception when `createWorld()` fails.
- Added `tests/webgl-diagnostic.html`, which checks whether the current browser can create the WebGL2 context required by Three.js r180.
- Added a link to this diagnostic from the fallback screen.

## Verification in this environment
- JavaScript syntax checks: passed for all edited JavaScript modules.
- Spring coordinate/boundary calculations: passed (all four boulders inside radius 38 and spillway clear-width checks passed).
- Full `npm test` and `npm run build`: not rerun here because dependency installation timed out in this environment. The previous user-side build succeeded; rerun the full test suite on the user's PC with this updated archive.

## User-side QA
1. Replace the project files with this archive.
2. Run `npm test` and `npm run build`.
3. Start with `npm run dev`.
4. If 3D mode is still unavailable, open `http://localhost:5173/tests/webgl-diagnostic.html` and check whether WebGL2 passes.
5. If WebGL2 passes, copy the detailed startup error displayed on the fallback screen. If WebGL2 fails, check Chrome hardware acceleration and the GPU status at `chrome://gpu`.
