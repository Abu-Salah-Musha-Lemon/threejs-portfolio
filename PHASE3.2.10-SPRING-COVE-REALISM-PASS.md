# Phase 3.2.10 — Spring Cove Realism Pass

## User feedback addressed
1. Add more geometry detail to the rocks.
2. Make spring-cove tree leaves match the other trees more clearly.
3. Keep the root -> trunk -> child branch shape believable.
4. Trees should sway gently as if wind is moving through them.
5. Stream flow should read more clearly in the forward direction and along the banks.
6. Water should stay clean and allow visible fish movement.

## What changed

### 1) Tree structure and canopy realism
Files changed:
- `src/objects/vegetation/TropicalCanopyTree.js`
- `src/objects/spring-cove/trees/TropicalBush.js`
- `src/objects/spring-cove/trees/SpringTreeClusters.js`

Updates:
- Rebuilt the tropical tree as a small hierarchy: root flares, main trunk, child branches, canopy rig, crown and fringe foliage.
- Kept the canopy soft and rounded so it reads as leaves instead of stone.
- Updated spring-cove bushes to use the same softer foliage language.
- Added lightweight sway animation data per tree and bush.
- Added a per-frame spring-cove animation update so the trees and bushes move gently in the wind.

Expected result:
- Tree silhouettes should feel more organic.
- The trunk-to-branch proportions should look more believable.
- The spring-cove trees should feel alive instead of static.

### 2) Rock geometry detail increase
Files changed:
- `src/objects/spring-cove/rocks/SpringRockFactory.js`
- `src/objects/spring-cove/rocks/SpringBackRockWall.js`
- `src/objects/spring-cove/rocks/SpringBackRockRidge.js`
- `src/objects/spring-cove/rocks/SpringLeftRockFormation.js`
- `src/objects/spring-cove/rocks/SpringRightRockFormation.js`
- `src/objects/spring-cove/rocks/SpringForegroundRocks.js`

Updates:
- Added a reusable spring rock factory.
- Switched the spring-cove rocks to more detailed icosahedron-based geometry.
- Preserved the stylized look while increasing visible surface complexity.

Expected result:
- The rocks should look less blocky and more shaped.
- The spring waterfall area should have stronger depth and form.

### 3) River clarity and flow pass
Files changed:
- `src/water.js`

Updates:
- Rebalanced shallow/deep stream tint for cleaner water.
- Strengthened forward-moving flow ribbons and central current lines.
- Added better bank-interaction highlights so the stream feels like it pushes along the sides.
- Kept the water transparent enough to better show underwater motion.

Expected result:
- Flow direction should be easier to read.
- The water should feel cleaner and more natural.
- Bank interaction should look more believable.

### 4) Visible fish in the spring stream
Files changed:
- `src/objects/spring-cove/SpringCove.js`
- `src/objects/spring-cove/water/SpringFishSchool.js`
- `src/objects/waterfall/WaterfallZone.js`
- `src/terrain.js`

Updates:
- Added a small animated school of fish to the spring-cove stream.
- Wired the fish update into the waterfall-zone update loop.
- Also connected spring-cove tree sway to the same update cycle.

Expected result:
- Fish should now be visible moving through the clean stream.
- The whole spring-cove zone should feel more active and natural.

## Files changed
- `src/objects/vegetation/TropicalCanopyTree.js`
- `src/objects/spring-cove/trees/TropicalBush.js`
- `src/objects/spring-cove/trees/SpringTreeClusters.js`
- `src/objects/spring-cove/water/SpringFishSchool.js`
- `src/objects/spring-cove/SpringCove.js`
- `src/objects/spring-cove/rocks/SpringRockFactory.js`
- `src/objects/spring-cove/rocks/SpringBackRockWall.js`
- `src/objects/spring-cove/rocks/SpringBackRockRidge.js`
- `src/objects/spring-cove/rocks/SpringLeftRockFormation.js`
- `src/objects/spring-cove/rocks/SpringRightRockFormation.js`
- `src/objects/spring-cove/rocks/SpringForegroundRocks.js`
- `src/objects/waterfall/WaterfallZone.js`
- `src/terrain.js`
- `src/water.js`

## QA note
- Source edits completed successfully.
- In this CAAS workspace, the existing `node_modules/three` package is incomplete, so full runtime validation (`npm test` / `npm run build`) could not be completed here after the visual pass.
- The new code was kept modular and isolated to spring-cove, waterfall update wiring, and water rendering.

## Suggested next step
Possible follow-up phases:
- Phase 3.2.11: wet rock shading + moss moisture darkening
- Phase 3.2.12: waterfall-edge foam collision pass
- Phase 3.2.13: dynamic birds / dragonflies around the spring source
