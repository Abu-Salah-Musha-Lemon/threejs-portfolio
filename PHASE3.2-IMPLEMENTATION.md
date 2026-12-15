# LEMONVERSE — Phase 3.2: Modular Waterfall Scenic Overhaul

Date: 2026-12-14
Base project: Phase 3.1 Stream & Waterfall Visibility Fix
Status: **Implementation candidate; local install/build and browser/GPU visual acceptance pending.**

## Objectives

- Improve the waterfall corner so it reads as a lush, reference-inspired tropical cove rather than an exposed edge with a thin water strip.
- Make the spring -> stream -> waterfall -> impact-pool path visually continuous.
- Put each major geometry/prop type in its own module so dimensions, shapes and placements can be edited independently.
- Preserve the Phase 2 pond systems, hub, stations, bridge, navigation and player systems.

## Modular architecture added

### Waterfall
- `src/objects/waterfall/WaterfallZone.js` — composition/assembly only.
- `WaterfallLip.js` — calculates waterfall lip position from stream endpoint.
- `WaterfallSource.js` — upper spring pool and source cascade.
- `MainWaterfall.js` — main curtain geometry.
- `SideCascadeLeft.js` / `SideCascadeRight.js` — independent side cascades.
- `WaterfallImpactPool.js` — lower pool overlay.
- `WaterfallFoam.js` — independent impact foam rings.
- `WaterfallMist.js` — animated mist sprites.
- `WaterfallSplashParticles.js` — ballistic spray field.

### Rocks
- `SourceBoulders.js` — individually named source boulders and shoreline colliders.
- `WaterfallCliff.js` — left/right rock shoulders framing the fall.
- `BasinRocks.js` — lower impact-basin rocks.
- `ShorelineRocks.js` — smaller rocks around the pool edge.

### Vegetation
- `TropicalCanopyTree.js` — reusable tree geometry with editable height, trunk radius, canopy radius and canopy-layer count.
- `TropicalTreeCluster.js` — independently editable tree placements.
- `JungleBackdrop.js` — background tree layer.
- `FernPatch.js`, `BroadleafPatch.js`, `ReedsPatch.js`, `MossPatch.js` — separate ground-vegetation modules.

### Water
- `StreamChannel.js` — stream ribbon and water material.
- `StreamFoamStreaks.js` — independent animated foam overlay.
- `shared/waterGeometry.js` — reusable ribbon and falling-sheet geometry helpers.

See `src/objects/README.md` for the file-by-file editing guide.

## Visual changes

- Replaced the single inline waterfall construction block in `terrain.js` with the modular `buildWaterfallZone()` assembly.
- Added one broad main waterfall curtain and two narrower side cascades.
- Added an impact pool overlay, two animated foam rings, mist sprites and a ballistic spray emitter.
- Added framing cliff shoulders and basin/shoreline rock groups.
- Added layered tropical canopy trees and separate fern, broadleaf, reed and moss patches.
- Added a separate stream foam overlay while retaining the existing stream material and Phase 2 calm-pond path.
- Reworked the waterfall fragment shader to use softer, vertically flowing streaks rather than the previous high-frequency checker-like shimmer.

## Editability

Each object has its own module. Common editable values are exported as `*_CONFIG` constants or layout arrays. For example:

- Main fall width/drop/push: `MainWaterfall.js`.
- Side cascade offsets and widths: `SideCascadeLeft.js`, `SideCascadeRight.js`.
- Source pool/cascade dimensions: `WaterfallSource.js`.
- Tree geometry: `TropicalCanopyTree.js`.
- Tree placements: `TropicalTreeCluster.js`, `JungleBackdrop.js`.
- Rock shape and layout: individual files under `rocks/`.

`WaterfallZone.js` should remain an assembler; object geometry belongs in the individual object modules.

## Phase 2 preservation

The Phase 2 pond simulation and interaction modules were not intentionally changed. The stream-only foam overlay is a separate object and the waterfall source/cascade materials are separate from the calm pond material.

## Verification

Passed in this implementation environment:
- `node --check` for every `.js` and `.mjs` file under `src/` and `tests/`.
- Collision, weather, water-physics, pond-interaction, water-surface-events and stream-flow unit tests.

Added:
- `tests/waterfall-modules.test.mjs` — geometry dimensions, waterfall lip radius, cascade sizing and tree placement checks.

Not yet verified here:
- `npm ci` (attempt timed out in this environment).
- Full `npm test` including tests that import Three.js.
- `npm run build`.
- Real WebGL shader compilation and in-browser visual QA on the target GPU.

## Local acceptance checklist

1. Confirm upper spring pool and source cascade are visible between source boulders.
2. Confirm the main curtain and both side cascades are visible from the island side.
3. Confirm the impact pool, foam, mist and spray are visible from the outside/rim view.
4. Confirm tropical trees frame the waterfall without blocking the stream, bridge or path.
5. Confirm stream foam travels along the stream UV direction and does not appear as a static overlay.
6. Confirm Phase 2 pond, animals, weather, hub, four stations and bridge still work.
7. Run `npm ci`, `npm test`, `npm run build`, then inspect desktop and mobile views.


## Phase 3.2.1 follow-up — scenic density

The first in-game review showed that the modular waterfall was working but the surrounding area still appeared empty. Phase 3.2.1 adds a waterfall-relative tropical forest, a stacked two-sided cliff wall, hanging vines, and denser understory placement. See `PHASE3.2.1-SCENIC-DENSITY-FIX.md`. Full dependency-based tests and browser visual QA remain pending local verification.
