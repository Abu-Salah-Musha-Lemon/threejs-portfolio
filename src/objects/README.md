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
- `waterfall/WaterfallMist.js` — mist sprites and animation.
- `waterfall/WaterfallSplashParticles.js` — ballistic spray field.
- `rocks/SourceBoulders.js` — spring-side boulders and their colliders.
- `rocks/WaterfallCliff.js` — rock shoulders framing the fall.
- `rocks/BasinRocks.js` and `ShorelineRocks.js` — lower basin framing rocks.
- `vegetation/TropicalCanopyTree.js` — reusable tree geometry.
- `vegetation/TropicalTreeCluster.js` — editable tree placements.
- `vegetation/JungleBackdrop.js` — background tree layer.
- `vegetation/FernPatch.js`, `BroadleafPatch.js`, `ReedsPatch.js`, `MossPatch.js` — independent ground vegetation.
- `water/StreamChannel.js` — stream ribbon and water material.
- `water/StreamFoamStreaks.js` — independent animated foam overlay.
- `shared/waterGeometry.js` — reusable ribbon and falling-sheet geometry helpers.

## Editing rules

1. Change geometry dimensions in the object's exported `*_CONFIG` constant or pass a `config` object to its factory.
2. Change tree positions in `TropicalTreeCluster.js` or `JungleBackdrop.js` only.
3. Change tree silhouette in `TropicalCanopyTree.js` only.
4. Change plant placement in the individual patch module.
5. Keep `WaterfallZone.js` limited to composition and wiring; do not put individual object geometry there.
6. Keep the existing hub, four stations, bridge, pond and Phase 2 interaction systems intact.

All dimensions are in the existing world-unit scale. Vegetation layouts are kept inside the island's 38-unit top radius and away from the stream centreline where practical.

## Waterfall scenic environment (Phase 3.2.1)

The waterfall environment is assembled in `waterfall/WaterfallZone.js`, while each major asset remains independently editable:

- `vegetation/WaterfallForest.js` — waterfall-relative tree layout and canopy instances.
- `vegetation/TropicalCanopyTree.js` — trunk, branches, canopy geometry, and canopy density.
- `vegetation/WaterfallVines.js` — hanging vines and individual leaves on the cliff edges.
- `rocks/WaterfallCliffWall.js` — stacked faceted cliff rocks framing the waterfall curtain.
- `vegetation/FernPatch.js`, `BroadleafPatch.js`, `ReedsPatch.js`, and `MossPatch.js` — separate understory layers placed relative to the waterfall lip.

Forest positions are defined by `depth` and `lateral` offsets from the waterfall lip, so the tree composition follows the waterfall if the stream endpoint or direction changes. Desktop uses the full layout; mobile uses a reduced tree count and canopy layer count.
