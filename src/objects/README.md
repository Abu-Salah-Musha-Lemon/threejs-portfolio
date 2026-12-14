# Modular Scenic Objects

Phase 3.2 separates the waterfall scene into independently editable Three.js object modules.

## Folder map

- `waterfall/WaterfallZone.js` — assembly/orchestration only.
- `waterfall/WaterfallLip.js` — calculates the outer rim source position.
- `waterfall/WaterfallSource.js` — upper spring pool and source cascade.
- `waterfall/MainWaterfall.js` — primary water curtain.
- `waterfall/SideCascadeLeft.js` and `SideCascadeRight.js` — side curtains.
- `waterfall/WaterfallImpactPool.js` — lower turquoise impact pool.
- `waterfall/WaterfallFoam.js` — impact foam rings.
- `waterfall/WaterfallMist.js` — three depth layers of animated mist.
- `waterfall/SpringSourcePoolRim.js` — separate source-pool rim stones, moss caps and ripples.
- `waterfall/WaterfallSplashParticles.js` — ballistic spray field.
- `rocks/SourceBoulders.js` — spring-side boulders and their colliders.
- `rocks/WaterfallCliff.js` — rock shoulders framing the fall.
- `rocks/BasinRocks.js` and `ShorelineRocks.js` — lower basin framing rocks.
- `vegetation/TropicalCanopyTree.js` — shared compatibility entry point for the modular tree builders.
- `vegetation/LeafGeometry.js` — legacy shared leaf geometry retained for bushes; tree leaf clusters use `vegetation/leaves/LeafClusterBuilder.js`.
- `vegetation/WaterfallVines.js` — separate hanging cliff vines with pointed leaves and wind response.
- `vegetation/TropicalTreeCluster.js` — editable tree placements.
- `vegetation/JungleBackdrop.js` — background tree layer.
- `vegetation/FernPatch.js`, `BroadleafPatch.js`, `ReedsPatch.js`, `MossPatch.js` — independent ground vegetation.
- `water/StreamChannel.js` — stream ribbon and clear-water material.
- `water/StreamBed.js` — visible gravel bed below the transparent stream.
- `water/StreamFishSchool.js` — animated fish following the complete river centreline.
- `water/StreamFoamStreaks.js` — independent animated foam overlay.
- `shared/waterGeometry.js` — reusable ribbon, basic falling-sheet and natural multi-column waterfall geometry helpers.

## Editing rules

1. Change geometry dimensions in the object's exported `*_CONFIG` constant or pass a `config` object to its factory.
2. Change tree positions in `TropicalTreeCluster.js` or `JungleBackdrop.js` only.
3. Change species geometry in `vegetation/trees/` and shared hierarchy/taper rules in `vegetation/core/`.
4. Change plant placement in the individual patch module.
5. Keep `WaterfallZone.js` limited to composition and wiring; do not put individual object geometry there.
6. Keep the existing hub, four stations, bridge, pond and Phase 2 interaction systems intact.

All dimensions are in the existing world-unit scale. Vegetation layouts are kept inside the island's 38-unit top radius and away from the stream centreline where practical.

## Waterfall scenic environment (Phase 3.2.1)

The waterfall environment is assembled in `waterfall/WaterfallZone.js`, while each major asset remains independently editable:

- `vegetation/WaterfallForest.js` — waterfall-relative tall tree layout and canopy instances.
- `vegetation/WaterfallUnderstoryForest.js` — medium-height trees filling the gaps between the tall canopy trees.
- `vegetation/TropicalCanopyTree.js` — shared tree-builder adapter; actual trunk/branch/leaf geometry is in the modular `core/`, `trees/` and `leaves/` folders.
- `vegetation/WaterfallVines.js` — hanging vines and individual leaves on the cliff edges.
- `rocks/WaterfallCliffWall.js` — stacked faceted cliff rocks framing the waterfall curtain.
- `vegetation/FernPatch.js`, `BroadleafPatch.js`, `ReedsPatch.js`, and `MossPatch.js` — separate understory layers placed relative to the waterfall lip.

Forest positions are defined by `depth` and `lateral` offsets from the waterfall lip, so the tree composition follows the waterfall if the stream endpoint or direction changes. Desktop uses the full layout; mobile uses a reduced tree count and canopy layer count.

## Waterfall enhancement (Phase 3.2.8)

- `MainWaterfall.js`, `SideCascadeLeft.js`, and `SideCascadeRight.js` now use a subdivided natural-fall geometry with configurable sway, width variation and depth ripple.
- `WaterfallMist.js` separates lower, middle and upper mist clouds; tune each layer in `WATERFALL_MIST_CONFIG`.
- `WaterfallFoam.js` provides three animated ripple rings and a separate foam-fleck field; tune them in `WATERFALL_FOAM_CONFIG`.
- Impact foam and mist are aligned to the actual lower-pool surface height, rather than the island ground plane.
- `SpringSourcePoolRim.js` independently controls the upper pool's framing stones and surface ripples.
- `WaterfallUnderstoryForest.js` adds a middle tree layer; edit its `WATERFALL_UNDERSTORY_LAYOUT` without changing the tall-tree layout.


## Natural environment realism (Phase 3.2.11)

- Tree silhouette and branch hierarchy are controlled by the species modules in `vegetation/trees/`; taper rules live in `vegetation/core/TreeTaper.js`; leaf blade geometry lives in `vegetation/leaves/LeafClusterBuilder.js`.
- Spring-cove tree placement remains in `spring-cove/SpringCoveConfig.js`; tree and bush wind response is exposed through each object's `userData.updateWind`.
- Rock detail, wetness and moss amount are controlled in `spring-cove/rocks/SpringRockFactory.js` and the individual rock layout modules.
- Stream clarity and flow are controlled by `water/StreamChannel.js`; gravel bed geometry/material live in `water/StreamBed.js`; fish count, speed and depth live in `water/StreamFishSchool.js`.


## Phase 3.2.12 — modular tree structure

Tree geometry is split into independent modules under `vegetation/`: 

- `core/TreeTaper.js` — trunk, root, branch and twig radius rules.
- `core/TreeSkeleton.js` — connected root → trunk → primary branch → secondary branch → twig hierarchy.
- `core/TreeWindController.js` — independent primary/secondary branch sway.
- `leaves/LeafClusterBuilder.js` — curved leaf blades and clusters attached at terminal twig tips.
- `trees/BroadleafTree.js`, `RiversideTree.js`, `BirchTree.js`, `FruitTree.js`, `PineTree.js` — separately editable tree species.
- `trees/TreeFactory.js` — selects a species builder.
- `TropicalCanopyTree.js` — compatibility entry point used by Waterfall Forest and Spring Cove tree variants.

All radii are actual radii, not diameters. The default trunk top radius is 25% of the base radius; therefore a base diameter of 2 units produces a top diameter of 0.5 units. Leaf clusters are built at terminal twig endpoints, not scattered independently through the canopy.

Change tree dimensions in each species file's `*_TREE_DEFAULTS`. Change shared taper ratios in `vegetation/core/TreeTaper.js`. Tree placement remains controlled by the existing layout files.
