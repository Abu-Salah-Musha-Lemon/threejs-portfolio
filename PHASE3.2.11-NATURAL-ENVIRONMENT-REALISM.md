# Phase 3.2.11 — Natural Environment Realism & Water Simulation

**Date:** December 14, 2026  
**Scope:** Spring Cove, waterfall forest, stream bed, river clarity, fish movement, and weather-driven vegetation.

## Goals

- Replace rounded, stone-like tree crowns with clearly readable individual tropical leaves.
- Preserve a grounded root and trunk while the upper trunk, branches, and canopy react to wind.
- Increase rock surface detail and add damp stone / moss treatment near the water.
- Make the river bed visible through clearer water.
- Show fish travelling through the full stream rather than clustering only at the spring source.
- Make stream flow and bank foam read in the actual downstream direction.
- Keep reduced-motion and mobile quality paths.

## Implemented changes

### 1. Tree hierarchy and leaf geometry

Files:
- `src/objects/vegetation/LeafGeometry.js`
- `src/objects/vegetation/TropicalCanopyTree.js`
- `src/objects/spring-cove/trees/TropicalBush.js`
- `src/objects/spring-cove/trees/SpringTreeClusters.js`
- `src/objects/vegetation/WaterfallForest.js`
- `src/objects/vegetation/WaterfallUnderstoryForest.js`

Changes:
- Added a shared pointed leaf-blade geometry and natural green material palette.
- Replaced the tree's large spherical canopy blobs with instanced individual leaf blades.
- Split the trunk into a fixed lower trunk and flexible upper trunk.
- Added an instanced buttress-root system and tapered primary / child branch segments.
- Replaced rounded spring-cove bush blobs with instanced leaves and visible woody stems.
- Kept leaf and branch counts adaptive: fewer instances on mobile, denser canopy on desktop.

### 2. Wind animation across the environment

Files:
- `src/objects/vegetation/TropicalCanopyTree.js`
- `src/objects/spring-cove/trees/TropicalBush.js`
- `src/objects/vegetation/FernPatch.js`
- `src/objects/vegetation/ReedsPatch.js`
- `src/objects/vegetation/BroadleafPatch.js`
- `src/objects/spring-cove/vegetation/SpringVines.js`
- `src/objects/vegetation/WaterfallVines.js`
- `src/objects/spring-cove/SpringCove.js`
- `src/objects/waterfall/WaterfallZone.js`
- `src/terrain.js`
- `src/world.js`

Changes:
- Weather gust strength now passes from `world.js` into terrain and waterfall updates.
- Trees and bushes sway around an anchored base; the canopy has a smaller secondary flutter.
- Ferns, broadleaf patches, reeds, spring-cove vines and waterfall-cliff vines receive gentle wind movement.
- Reduced-motion mode resets these transforms instead of animating them.

### 3. Rock surface realism

Files:
- `src/objects/spring-cove/rocks/SpringRockFactory.js`
- `src/objects/spring-cove/rocks/SpringBackRockWall.js`
- `src/objects/spring-cove/rocks/SpringBackRockRidge.js`
- `src/objects/spring-cove/rocks/SpringLeftRockFormation.js`
- `src/objects/spring-cove/rocks/SpringRightRockFormation.js`
- `src/objects/spring-cove/rocks/SpringForegroundRocks.js`

Changes:
- Added deterministic vertex variation to the spring-cove icosahedron rock geometry.
- Desktop uses subdivision detail 2; mobile uses detail 1.
- Added wet physical materials with lower roughness and subtle clearcoat.
- Added separate small moss patches on rock tops.
- Kept per-rock seed, geometry detail, moss amount and layout independently adjustable.

### 4. Clear river and gravel bed

Files:
- `src/objects/water/StreamBed.js`
- `src/objects/water/StreamChannel.js`
- `src/water.js`
- `src/terrain.js`

Changes:
- Added a separate gravel river bed under the transparent stream surface.
- Added the `uClarity` water-shader control. Stream clarity is stronger than the default calm-water profile.
- Reduced reflection dominance for the clear stream so the river bed and fish can be seen more easily.
- Corrected bank-foam masks so foam gathers close to both stream edges rather than filling the middle of the channel.
- Kept the stream's UV animation aligned with its source-to-waterfall flow direction.

### 5. Fish across the full river

Files:
- `src/objects/water/StreamFishSchool.js`
- `src/terrain.js`

Changes:
- Added a separate stream fish-school module.
- Fish follow the full `STREAM_SAMPLES` centreline, with varied sizes, lateral offsets, body colours, tail movement and gentle vertical motion.
- Fish turn at the ends of the path instead of abruptly teleporting across the river.
- Fish are drawn after the transparent water surface so they remain readable from normal camera angles.
- Desktop / mobile counts are 13 / 7 respectively.
- Removed the source-only fish group from `SpringCove` to avoid duplicate fish clustering near the spring.

## New tests

- `tests/tree-realism.test.mjs`
- `tests/spring-rock-detail.test.mjs`
- `tests/stream-fish-school.test.mjs`
- `tests/water-clarity.test.mjs`

The new tests are included in the `npm test` script.

## Validation status

- `node --check` passed for all modified JavaScript modules and new tests.
- `package.json` parses successfully.
- Full `npm test` could not complete in this build workspace because `node_modules/three/index.js` is missing / incomplete.
- `npm ci` also failed in this workspace with an npm internal `Exit handler never called!` error.
- A Vite production build and browser/WebGL visual acceptance were therefore not completed here.

## Windows validation on the development PC

Stop the running Vite server with `Ctrl + C`, then run:

```powershell
npm ci
npm test
npm run build
npm run dev
```

Review the stream from both Follow and Overview camera modes. Check that:
- leaf silhouettes read as leaves rather than smooth boulders;
- roots remain planted while the upper tree moves gently;
- rock facets and moss remain visible without looking neon or glossy plastic;
- the gravel bed is visible through the stream;
- fish remain below the surface and move along the river;
- foam gathers at both banks and the flow still moves from the spring toward the waterfall.

## Next possible improvements

- Add shallow-water caustic light patterns on the gravel bed.
- Add a subtle wet/dry gradient and darker moisture staining on rocks nearest the water.
- Add small dragonflies and birds around the stream if performance allows.
- Add a browser-side visual regression capture for desktop and mobile camera modes.
