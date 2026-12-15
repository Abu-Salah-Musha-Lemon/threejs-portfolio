# LEMONVERSE Phase 3.2.16 Hotfix 01

## Fix
The leaf-cluster builder created a `Uint32Array` index and passed it directly to `BufferGeometry.setIndex()`. Three.js stores a non-Array input as-is, but `BufferGeometry.clone()` expects `geometry.index.clone()`. This caused `TypeError: index.clone is not a function` during tree render compaction.

## Apply
From the project root, replace these two files with the matching files in this patch:
- `src/objects/vegetation/leaves/LeafClusterBuilder.js`
- `tests/tree-structure.test.mjs`

The fix wraps the typed index in `new THREE.BufferAttribute(indices, 1)` and adds a regression assertion.

## Verify
Run:
```powershell
npm test
```
Do not consider the phase complete until all tests pass and `npm run build` succeeds, followed by browser QA on desktop and mobile.
