# Phase 3.2.9 — Tree Canopy & River Visual Fix

## User feedback addressed
1. Tree leaves looked like rocks.
2. River water needed a more natural flowing look.

## What changed

### 1) Tree canopy improvement
File changed:
- `src/objects/vegetation/TropicalCanopyTree.js`

Updates:
- Replaced the old rock-like canopy clusters with softer rounded canopy blobs.
- Added a layered canopy structure: main crown, fringe foliage, and crown accent.
- Switched materials from harsh faceted flat-shaded leaf masses to smoother leaf-like materials.
- Kept the modular architecture unchanged, so all spring-cove and waterfall tree systems still use a single reusable tree geometry file.

Expected result:
- Leaves should now read as foliage instead of stone.
- Trees should still match the stylized low-poly world, but with a more organic silhouette.

### 2) Stream / river water improvement
File changed:
- `src/water.js`

Updates:
- Tuned stream shallow and deep water colors.
- Added directional ribbon-like highlights along the water flow.
- Softened foam strength so the river reads more like moving water and less like noisy surface breakup.
- Added subtle central flow-line accents for a stronger stream identity.

Expected result:
- Water should appear more river-like and readable from medium distance.
- The stream should feel more directional and less flat.

## Files changed
- `src/objects/vegetation/TropicalCanopyTree.js`
- `src/water.js`

## QA note
- Source edits completed successfully.
- Direct dependency-based full test execution could not be completed in this workspace because local package resolution for `three` was unavailable during validation.
- Syntax-safe code structure was preserved and the changes are isolated to visual modules.

## Suggested next step
If needed, the next phase can focus on:
- Phase 3.2.10: better trunk variation and mixed tree species
- Phase 3.2.11: waterfall spray + rock wetness shading
- Phase 3.2.12: riverbank biome pass (flowers, moss, reeds, stones)
