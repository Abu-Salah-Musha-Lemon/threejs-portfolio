# LEMONVERSE Advanced Water — Phase 2

## Included

- `src/water/WaterPhysics.js`: semi-implicit buoyancy, gravity, horizontal water drag, local-current coupling and wind response for small floating bodies.
- `src/pond.js`: floating leaf rigid-body approximations, irregular-pond boundary handling, lily-pad/lotus bobbing, swan/duck wake impulses, duck-dive impacts, kingfisher splash impulses and sampled rain impacts.
- `src/world.js`: passes the current weather state and wind gust into the pond update.
- `tests/water-physics.test.mjs`: tests buoyancy equilibrium, sinking, drag response, bounded surface motion and zero-delta safety.
- `package.json`: includes the new test in `npm test`.

## Verify on the development PC

```powershell
npm ci
npm test
npm run build
npm run dev
```

## Visual checks

1. Open the pond and observe leaves drifting slowly while remaining inside the shoreline.
2. Observe lily pads and lotus flowers gently bobbing and tilting.
3. Switch to Drizzle, Rain and Storm; the pond should receive a limited number of GPU wave impulses from rain.
4. Observe the swan and ducks moving; their wakes should now propagate into the pond simulation rather than relying only on decorative rings.
5. Observe duck dives and the kingfisher's water entry; both should create localized wave impacts.
6. Confirm that the original Hub, four stations, navigation, day/night, weather controls and stream remain intact.

## Scope and limitations

- This is a game-oriented buoyancy approximation, not a full Navier–Stokes CFD solver.
- The GPU height field drives visible propagated pond ripples. Floating props use a separate low-frequency CPU wave proxy to avoid synchronous GPU readback.
- Phase 2.1 adds player shoreline proximity ripples and water-entry splash/recovery; swimming is not included.
- Stream flow, waterfall spray physics and adaptive quality selection remain future phases.
- The implementation environment could not complete `npm ci`, so the full Vite build and browser/GPU shader validation must be run on the user's machine.
