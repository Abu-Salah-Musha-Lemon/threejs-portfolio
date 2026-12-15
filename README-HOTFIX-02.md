# LEMONVERSE Phase 3.2.16 — Hotfix 02

## Why this patch is needed
Hotfix 01 corrected the leaf-cluster geometry index so `BufferGeometry.clone()` works. The next test failure is a Pine structure assertion: the mobile Pine preset intentionally creates 6 tiers with 2 primary boughs per tier (12 total), while the test incorrectly required at least 16 primary boughs.

## Changes
- `src/objects/vegetation/core/TreeSkeleton.js`: expose `branchTiers` and `primaryBranchesPerTier` in immutable tree structure metadata.
- `tests/tree-structure.test.mjs`: validate Pine's actual tier layout and ensure the total primary branch count matches it. The mobile geometry budget remains unchanged; no additional branches or draw calls are introduced.
- Preserves the Hotfix 01 regression assertion for the leaf-cluster index.

## Apply
Extract this ZIP into the project root and replace the matching files:
- `src/objects/vegetation/core/TreeSkeleton.js`
- `tests/tree-structure.test.mjs`

Do not replace `LeafClusterBuilder.js`; keep the Hotfix 01 version already installed.

## Verify
Run from the project root:
```powershell
npm test
```
If all tests pass, then run:
```powershell
npm run build
```
Browser visual/performance QA is still required before declaring Phase 3.2.16 complete.
