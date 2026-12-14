# LEMONVERSE Advanced Water — Phase 0 Baseline

Date: 2026-12-13
Source archive: `threejs-portfolio-fixed.zip`
Reference water implementation: `jeantimex/threejs-water` (MIT)

## Project facts verified from source

- Runtime: JavaScript ES modules, Vite, Three.js `0.180.0`.
- Renderer: `WebGLRenderer`, ACES Filmic tone mapping, shadow maps enabled, pixel ratio capped at 1.6 (lower on narrow viewports).
- Main simulation/update orchestration: `src/world.js` `createWorld()` and `tick()`.
- Existing pond surface: procedural `ShaderMaterial` from `src/water.js`, created in `src/pond.js`.
- Existing stream and waterfall surfaces: built in `src/terrain.js`, also using `src/water.js`.
- Existing rain rings: cosmetic instanced `RingGeometry` in `src/weather.js`; these are not currently coupled to a water heightfield.
- Player motion: vertical jump/gravity integration in `src/world.js`; low pond colliders currently constrain ground-level movement while allowing airborne traversal.
- Existing unit test command: collision, terrain, weather tests via `npm test`.

## Phase 0 checks

| Check | Result | Notes |
|---|---|---|
| Archive extraction | PASS | Working copy extracted separately from uploaded source archive. |
| JavaScript syntax (`node --check src/*.js vite.config.js`) | PASS | All checked source files parse. |
| Collision unit tests | PASS | `node tests/collision.test.mjs` passes. |
| Terrain tests | BLOCKED | Requires installed `three` package; install did not complete. |
| Weather tests | BLOCKED | Full `npm test` stops at terrain import because `three` is missing. |
| Production build | BLOCKED | `vite` is not installed. |
| Real WebGL / GPU baseline | NOT RUN | Requires dependencies and a browser/WebGL runtime. |

## Dependency installation issue

`npm ci --no-audit --no-fund` did not complete in the available environment. The npm cache is empty and the resulting `node_modules` directory is incomplete. The source archive and lockfile remain unchanged. No dependency version was upgraded.

## Safety / rollback

- The uploaded original archive remains untouched at `/mnt/data/threejs-portfolio-fixed.zip`.
- Implementation work is isolated in this extracted working copy.
- A local Git baseline commit is created before implementation changes.

## Implementation constraints carried forward

- Keep Three.js at `0.180.0` unless compatibility testing proves an upgrade is necessary.
- Preserve the Floating Island, Hub, four portfolio stations, navigation, weather presets, animal/nature systems, and GitHub Pages configuration.
- Water entry is a splash event followed by recovery to the last safe shoreline position; swimming is out of scope.
- Nearby player ripples should be emitted only when the player is near water and moving.
- Adaptive graphics must use runtime capability/performance signals and hysteresis, not device labels alone.

## Phase 1 implementation notes (GPU pond wave foundation)

- Added `src/water/WaterSimulation.js` with a fixed-step, ping-pong half-float height/velocity field, bounded pond mask, queued localized impulses, and capability fallback. The selected wave speed is conservatively set for the 256 × 256 desktop grid using a 60 Hz step.
- Added a pond boundary mask generated from the existing `pondPt`/`edgeF` outline.
- Connected the simulation texture to the existing pond water shader for small vertex displacement and wave-derived surface normals.
- Increased only the pond surface tessellation to support visible vertex displacement; portfolio geometry and station/navigation structure are unchanged.
- Added explicit simulation disposal to the world lifecycle.
- Not yet implemented: player proximity events, water-entry splash/recovery, rain impact coupling, buoyancy, stream flow, waterfall particle physics, and adaptive quality controller.
- Runtime verification is still blocked by unavailable npm dependencies in this environment. Syntax and static checks are performed separately; GPU shader compilation must be completed on a machine with the locked dependencies and WebGL2.


## Phase 2 implementation notes (pond buoyancy and physical events)

- Added `src/water/WaterPhysics.js` with semi-implicit Euler integration, Archimedean buoyancy, water drag, current coupling and wind response.
- Added floating leaf instances with physical drift and pond-boundary containment.
- Lily pads and lotus instances bob/tilt using a low-frequency CPU surface proxy; no synchronous GPU readback is used.
- Swan/duck movement, duck dives, kingfisher water entry and sampled rain impacts now enqueue localized impulses into the GPU pond height field.
- `world.js` passes weather intensity and gust data to the pond update.
- Added a dedicated pure Node water-physics test and included it in `npm test`.
- Local syntax checks, the new water physics test and collision test pass in the implementation environment. Full project tests/build and real WebGL validation should be rerun on the user's machine after replacing the project with this archive.

## Phase 2.1 final-candidate polish (December 14, 2026)

- Increased GPU impact visibility by applying impulses as bounded height displacements before the fixed-step wave propagation pass.
- Corrected the swan/duck wake trail direction and distance, which previously multiplied displacement by frame delta and placed the wake almost under the animal.
- Added CPU wave-event sampling for floating props without GPU readback.
- Added a periodically refreshed 64/128 px environment cubemap reflection and safe renderer-state restoration around reflection capture.
- Added explicit framebuffer checks and GPU simulation diagnostics. No Three.js version change or new npm dependency.
- Phase 3 is deliberately not started until the user's local test/build and manual browser acceptance checklist pass.
