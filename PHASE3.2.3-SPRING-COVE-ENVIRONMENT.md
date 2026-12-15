# LEMONVERSE — Phase 3.2.3: Spring Waterfall Cove Environment

## Why this patch was needed

The latest user screenshot showed the player at the spring/source waterfall near `STREAM_POINTS[0]` (approximately `[-27.6, -23.1]`). The prior tropical forest (`WaterfallForest.js`) was attached only to the main waterfall at `STREAM_SAMPLES.at(-1)` (approximately `[29.3, -23.2]`). Consequently, the spring cascade still appeared on a largely empty grassy edge even though the far-end waterfall had forest modules.

## Implementation

### New independent modules
- `src/objects/waterfall/SpringWaterfallCove.js` — cove assembly only.
- `src/objects/rocks/SpringCoveCliff.js` — faceted rock shoulders and moss caps.
- `src/objects/vegetation/SpringWaterfallForest.js` — seven tall tropical canopy trees.
- `src/objects/vegetation/SpringCoveVines.js` — hanging vine stems and leaf clusters.
- `src/objects/vegetation/SpringCoveUnderstory.js` — assembles independent fern, broadleaf, reed and moss modules.
- `src/objects/shared/SpringWaterfallLayout.js` — editable spring-relative layout data and pure coordinate helpers.

### Integration
- `WaterfallZone.js` now assembles the spring cove immediately after creating the spring source.
- The cove is positioned relative to `source.springLip` and `source.direction`, not fixed world coordinates.
- The existing main waterfall forest remains independent and unchanged.
- `WaterfallSource.js` increases the upper pool footprint and widens/lengthens the spring cascade modestly for readability.
- Spring tree and rock placements are kept within the island's 37.2-unit top radius and clear of the 3.2-unit stream channel.

## Editing guide
- Change spring tree positions, height, canopy radius and scale in `shared/SpringWaterfallLayout.js`.
- Change spring cliff rock positions, radii and geometry scales in `shared/SpringWaterfallLayout.js`.
- Change vine positions and drop lengths in `shared/SpringWaterfallLayout.js`.
- Change fern, broadleaf, reed and moss patch positions in `shared/SpringWaterfallLayout.js`.
- Change reusable tree silhouette in `TropicalCanopyTree.js`.
- Change the source cascade dimensions in `WaterfallSource.js`.

## Verification performed in the build environment
- `node --check` for all `.js` and `.mjs` files under `src/` and `tests/`: passed.
- `node tests/spring-waterfall-cove.test.mjs`: passed.
- `node tests/collision.test.mjs`: passed.
- `node tests/weather.test.mjs`: passed.
- `node tests/water-physics.test.mjs`: passed.
- `node tests/pond-interaction.test.mjs`: passed.
- `node tests/water-surface-events.test.mjs`: passed.
- `node tests/stream-flow.test.mjs`: passed.
- `node tests/mission-panel.test.mjs`: passed.
- Tests importing Three.js (`terrain`, `waterfall-modules`, `waterfall-scenic-environment`) are blocked because `node_modules/three` is not installed in this environment.
- Production build not run because Vite dependencies are not installed.
- Real browser/WebGL visual verification remains pending on the user's PC.

## Local verification
Run:
```powershell
npm ci
npm test
npm run build
npm run dev
```

Capture the spring cascade from the same viewpoint as the latest screenshot. Confirm that the cove trees, rock shoulders and understory are visible without obstructing the stream or the player's approach route.

## Scope protection
- Phase 2 pond simulation and interaction files were not changed.
- Mission panel UI files were not changed.
- Hub, stations, bridge, world navigation and weather systems were not intentionally changed.
