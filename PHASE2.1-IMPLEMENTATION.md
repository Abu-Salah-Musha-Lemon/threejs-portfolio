# LEMONVERSE Advanced Water — Phase 2.1 Final Candidate: Pond Physics Polish

## Phase 2.1 scope

Phase 2.1 completes the pond interaction layer before any Stream & Waterfall work begins. It preserves the floating-island hub, all four portfolio stations, navigation, existing weather controls and current animal models.

## Final candidate changes

### Water surface (`src/water.js`)
- Removed the high-contrast noise glitter that produced repetitive white speckles.
- Increased broad directional normal variation and made it respond to weather wind.
- Retained world-space normals derived from the GPU height field.
- Added a low-resolution environment cubemap reflection with Fresnel blending; the cubemap refreshes periodically and the pond surface is hidden during capture to avoid recursive rendering.
- The cubemap is an environment-reflection approximation, not a planar mirror reflection or physically accurate refraction pass.

### GPU simulation (`src/water/WaterSimulation.js`)
- Uses a bounded 2D height-field wave equation with two half-float ping-pong render targets.
- Validates both render-target framebuffers before enabling the simulation.
- Applies rain, animal, player and splash events as one-step height displacements; the wave equation then propagates the disturbance. This fixes the previous under-amplified velocity-only impulse path.
- Preserves fixed-step updates, bounded impulse queueing, shoreline mask and runtime fallback if a render step throws.
- Exposes `getDiagnostics()` for capability and queue status.

### Prop response (`src/water/WaterSurfaceEvents.js`, `src/pond.js`)
- Adds a bounded CPU wave-event proxy for floating props. It follows the same event positions and timing without synchronous GPU readback.
- Lily pads, lotus, leaves, swan and ducks now respond to the recent event field as well as ambient wind waves.
- Fixes the animal wake offset calculation: the previous formula multiplied by frame delta a second time, leaving wake impulses almost directly beneath the animal. Wake points now use a normalized movement direction and a fixed world-space trail distance.
- Adds a restrained three-point wake (center plus two side disturbances) behind the swan and ducks.

### Player and weather
- Moving player near the shoreline creates a subtle ripple.
- Descending landing inside the pond creates a splash and droplet burst, then recovers to the last safe grounded position. Swimming remains out of scope.
- Pond rain impacts feed the GPU simulation; stream-only decorative rings remain confined to the stream.
- If GPU water is unsupported, a limited visual ripple fallback is used.

## Tests

`npm test` now includes:
- collision tests
- terrain tests
- weather tests
- buoyancy/drag tests
- pond interaction and wake-position tests
- CPU surface-event propagation, coalescing, decay and bounds tests

## Local verification

Run on the development PC:

```powershell
npm ci
npm test
npm run build
npm run dev
```

At startup, check the browser console for:

- `[LEMONVERSE] Pond GPU water simulation active (256x256).`
- `[LEMONVERSE] Pond environment reflection initialized (128px cubemap).`
- `[LEMONVERSE] Pond environment reflection capture ready.`

If GPU simulation is unavailable, the console prints its reason and the visual fallback remains active.

## Manual visual acceptance gate

1. Clear daylight: water has broad moving highlights and visible environment reflections; no dense white speckled glitter.
2. Rain: pond impacts create outward-propagating ripples, with no duplicate white decorative pond rings.
3. Swan and ducks: a visible trailing wake appears behind the moving animal, not under its body.
4. Lily pads, lotus and floating leaves: subtle bobbing responds to nearby wave events.
5. Player: moving near the shoreline creates a small ripple; jumping and landing inside the pond produces a splash and safe-position recovery.
6. Day/night and weather transitions continue working.
7. Hub, four stations, navigation, bridge, stream and other gameplay remain unchanged.

## Limitations and release gate

- This is game-grade height-field wave simulation, not a full Navier–Stokes CFD solver.
- Buoyant props use a bounded CPU event proxy, not synchronous GPU texture readback.
- Environment reflections use a periodically refreshed cubemap approximation; planar reflection and physically correct refraction are not included.
- Actual GPU shader compilation, browser visual acceptance and desktop/mobile frame-time checks must pass on the user's machine before Phase 2.1 is marked fully verified and Phase 3 begins.
