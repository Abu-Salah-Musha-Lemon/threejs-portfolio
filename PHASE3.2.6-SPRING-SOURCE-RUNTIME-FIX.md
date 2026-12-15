# Phase 3.2.6 — Spring Source Runtime Fix

## Root cause
The browser console reported `TypeError: Cannot read properties of undefined (reading 'add')` at `SpringSourceCliff.js` line 19. `createSpringSourceCliff()` attempted `parent.add(group)`, but the caller did not pass a `parent`. The caller already attaches the returned group with `group.add(createSpringSourceCliff(...))`.

## Fix
- Removed the unused `parent` argument from `createSpringSourceCliff()`.
- Removed the invalid `parent.add(group)` call.
- Kept the function's return contract unchanged: it returns a `THREE.Group`.
- The parent `WaterfallSource` remains responsible for attaching the group to the scene graph.
- Added `tests/spring-source-cliff.test.mjs` to verify group creation, seven configured rock meshes, and collider registration.
- Added the new regression test to `npm test`.

## Verification status
- `node --check src/objects/rocks/SpringSourceCliff.js` — passed.
- `node --check tests/spring-source-cliff.test.mjs` — passed.
- ZIP integrity — checked after packaging.
- Full `npm test` and `npm run build` — not run in this environment because project dependencies are not installed here. Run them locally after extracting the ZIP.

## Expected result
The initialization should no longer stop at `SpringSourceCliff.js`. If another runtime error appears, its own stack trace should now be visible and can be fixed separately.
