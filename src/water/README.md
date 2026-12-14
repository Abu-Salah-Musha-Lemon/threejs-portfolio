# LEMONVERSE Water Engine

## Pond simulation

- `WaterSimulation.js`: bounded GPU height-field simulation using half-float ping-pong render targets, a pond mask and fixed 60 Hz steps.
- `WaterImpulseQueue.js`: bounded/coalescing event queue for rain, animal wakes, player ripples and splash impacts.
- `WaterSurfaceEvents.js`: small CPU-side wave proxy used by lily pads, lotus, leaves and animal bobbing. It mirrors event timing and location without GPU readback.
- `WaterReflection.js`: low-resolution periodically refreshed cubemap environment reflection. It hides the pond surface during capture to avoid recursion.
- `WaterPhysics.js`: buoyancy, fluid drag, local current and wind response for floating debris.
- `PondInteraction.js`: shoreline distance, player ripple conditions, water-entry conditions and fixed-distance animal wake points.

This is a real-time game-oriented height-field simulation, not a full Navier–Stokes fluid solver. The environment cubemap is an approximation, not a planar reflection pass. Stream flow and waterfall effects remain outside Phase 2.1.

## GPU support and fallback

The GPU simulation requires WebGL2 and `EXT_color_buffer_float`. Both render-target framebuffers are checked before enabling the simulation. If initialization or a later render step fails, the pond uses the visual fallback. `WaterSimulation.getDiagnostics()` reports support, reason, resolution and queue sizes.

## Stream and waterfall effects

- `StreamFlow.js`: pure, deterministic helpers for bounded stream-current vectors and ballistic waterfall spray particles.
- `water.js`: the non-calm stream shader uses directional flow uniforms and restrained moving micro-foam streaks; the calm pond shader path is unchanged.
- `terrain.js`: a bounded point-spray emitter is placed at the waterfall impact zone (64 desktop / 24 mobile) and respects reduced-motion settings.

These effects are a lightweight visual/current foundation. They do not yet add a second GPU height-field solver to the stream.
