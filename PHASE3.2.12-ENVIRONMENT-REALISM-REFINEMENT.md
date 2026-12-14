# Phase 3.2.12 — Environment Realism Refinement

**Date:** December 14, 2026  
**Scope:** Existing tree canopy silhouettes, branch hierarchy, wind response, waterfall/source rock formations, river clarity, current direction, and fish readability.  
**Compatibility:** Preserves the existing world layout, waterfall position, stream centreline, bridge, player movement, missions, pond interactions, camera modes, weather, and mobile quality path.

## 1. Main grove and waterfall vegetation

Files:
- `src/objects/vegetation/LeafGeometry.js`
- `src/objects/vegetation/TropicalCanopyTree.js`
- `src/objects/spring-cove/trees/TropicalBush.js`
- `src/nature.js`

Changes:
- Replaced the flat leaf silhouette with a curved, cupped leaf blade carrying a visible midrib and vertex shading.
- Increased desktop leaf density according to tree size; mobile retains a reduced count.
- Corrected branch attachment heights and branch lengths so primary branches emerge from the upper trunk and child branches remain within the tree crown.
- Kept buttress roots and lower trunks fixed; the upper trunk, branches and canopy now sway around a higher pivot.
- Added a second, faster leaf-cluster flutter layer; reduced-motion mode resets every foliage pivot.
- Replaced the rounded blob crowns used by the main oak, birch and lemon grove prototypes with merged individual leaf blades.
- Split the main grove's fixed trunk from the swaying branches/canopy. Bushes now use leaf blades and woody stems rather than green rock-like blobs.
- Kept pine crowns as tiered conifer foliage; they now sway independently of their anchored trunks.

## 2. Rock geometry and surface treatment

Files:
- `src/objects/rocks/NaturalRockGeometry.js`
- `src/objects/spring-cove/rocks/SpringRockFactory.js`
- `src/objects/spring-cove/rocks/SpringBackRockWall.js`
- `src/objects/spring-cove/rocks/SpringBackRockRidge.js`
- `src/objects/spring-cove/rocks/SpringLeftRockFormation.js`
- `src/objects/spring-cove/rocks/SpringRightRockFormation.js`
- `src/objects/spring-cove/rocks/SpringForegroundRocks.js`
- `src/objects/rocks/WaterfallCliffWall.js`
- `src/objects/rocks/WaterfallCliff.js`
- `src/objects/rocks/SourceBoulders.js`
- `src/objects/rocks/SpringSourceCliff.js`
- `src/objects/rocks/BasinRocks.js`
- `src/objects/rocks/ShorelineRocks.js`
- `src/objects/waterfall/SpringSourcePoolRim.js`
- `src/terrain.js`

Changes:
- Added one shared deterministic irregular-rock geometry factory with per-vertex mineral variation and a darkened damp lower-face gradient.
- Desktop spring-cove and waterfall cliff rocks use higher subdivision; mobile keeps a lighter mesh.
- Added small moss patches oriented to upper-facing rock surfaces rather than large floating moss caps.
- Applied the same geometry family to source boulders, source cliff, pool rim, basin rocks, shoreline rocks and river-bank rocks.
- Wetness, geometry detail, seed and moss amount remain adjustable per rock module.

## 3. River clarity and flow

Files:
- `src/objects/water/StreamBed.js`
- `src/objects/water/StreamChannel.js`
- `src/objects/water/StreamFoamStreaks.js`
- `src/water.js`
- `src/terrain.js`

Changes:
- Increased stream clarity and reduced the stream's clear-water alpha so the gravel bed can read through the surface.
- Added subtle moving caustic-like highlights without replacing the gravel texture.
- Added a low-strength bump treatment to the gravel bed for better pebble relief.
- Routed the water shader's streak, foam and bank-pulse animation through the configured flow direction. The UV direction remains spring source → waterfall.
- Kept the stream centreline, width, water level and bank placement unchanged.

## 4. Fish model and swimming

File:
- `src/objects/water/StreamFishSchool.js`

Changes:
- Corrected the fish body axis so the head, body and tail all align with the swimming direction.
- Added a distinct tail pivot, tail fin, dorsal fin, anal fin, pectoral fins, eyes and gill details.
- Reduced vertical body size and moved fish deeper into the water column so they no longer read as floating on the surface.
- Fish are rendered before the transparent stream surface so the water is composited over them.
- Preserved full-stream path following, turning at the path ends, varied fish sizes and the 13 desktop / 7 mobile count.

## 5. Regression coverage

Updated tests:
- `tests/tree-realism.test.mjs`
- `tests/spring-rock-detail.test.mjs`
- `tests/stream-fish-school.test.mjs`
- `tests/water-clarity.test.mjs`

Added:
- `tests/nature-foliage.test.mjs`

Coverage includes leaf curvature/density, branch hierarchy and height, separate leaf flutter, reduced-motion reset, rock vertex colours/moss/detail, fish axis/tail/depth/render order, configured downstream flow and removal of blob-based broadleaf crowns.

## 6. Validation status

- `node --check` passed for all JavaScript files in `src/` and `tests/`.
- `package.json` parses successfully.
- Full `npm test` and `npm run build` were **not run successfully in this workspace**: dependency installation could not complete because the npm registry request timed out, leaving `node_modules` empty. This is an environment/dependency-install limitation, not a passing test/build claim.
- Browser/WebGL visual acceptance still requires running the project on the development PC.

On Windows, stop the Vite server with `Ctrl + C` before reinstalling packages, then run:

```powershell
npm ci
npm test
npm run build
npm run dev
```

Inspect the forest from Overview and Follow modes, then inspect the river and fish from a low bank-side camera angle. Confirm the lower trunks remain fixed, leaf clusters move gently, rocks retain visible facets/moss, gravel is visible below the water, fish remain under the water surface, and surface streaks move from the spring toward the waterfall.
