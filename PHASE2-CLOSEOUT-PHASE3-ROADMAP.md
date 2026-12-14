# LEMONVERSE — Phase 2 Closeout & Phase 3 Roadmap

**Updated:** 14 December 2026  
**Project:** LEMONVERSE — Three.js interactive 3D portfolio  
**Baseline:** `LEMONVERSE-Phase2.1.3-Pond-Shoreline-Fix.zip`

## 1. Purpose and phase boundary

This document records the Phase 2 water work, the user-confirmed Phase 2.1.3 result, deferred improvements, and the first implementation slice of Phase 3.

**Phase 2 is frozen.** Do not refactor or extend the pond implementation as part of Phase 3. Reopen Phase 2 only if a reproducible critical regression is reported. Phase 3 work must remain isolated from the pond and preserve the Floating Island, Hub, four portfolio stations, navigation, weather, animals, stream bridge, and existing controls.

## 2. Phase 2 — completed scope

### 2.1 GPU pond-wave foundation (Phase 1 of the Advanced Water track)

- Added a bounded 2D GPU height-field wave simulation using half-float ping-pong render targets and fixed-step updates.
- Generated a pond mask from the same irregular pond outline used by the visible water geometry.
- Connected simulated height displacement and height-derived normals to the pond shader.
- Added bounded event queueing, capability checks, render-target framebuffer validation, diagnostics, and a visual fallback when the required floating-point render-target support is unavailable.
- Kept the implementation game-oriented; it is not a full Navier–Stokes/CFD solver.

### 2.2 Buoyancy and physical water events (Phase 2)

- Added `src/water/WaterPhysics.js` for semi-implicit buoyancy, gravity, water drag, local-current coupling, and wind response.
- Added floating leaf bodies constrained to the irregular pond boundary.
- Added low-frequency bobbing/tilting for lily pads and lotus without synchronous GPU readback.
- Connected swan/duck movement, duck dives, kingfisher water entry, and sampled rain impacts to localized GPU water impulses.
- Passed weather intensity and gust information into the pond update.
- Added automated coverage for buoyancy equilibrium, sinking, drag response, bounded surface motion, and zero-delta safety.

### 2.3 Pond physics polish (Phase 2.1)

- Replaced high-contrast white noise glitter with restrained specular/Fresnel shading and broad moving wave normals.
- Added periodic low-resolution cubemap environment reflections. This is an approximation, not planar mirror reflection or physically accurate refraction.
- Improved GPU impact semantics and impulse coalescing so localized disturbances propagate visibly while the event queue remains bounded.
- Added a bounded CPU-side surface-event proxy for floating props; it mirrors event timing and location without GPU readback.
- Corrected swan/duck wake placement and added a restrained three-point trailing wake.
- Added kingfisher splash rings/droplets and connected pond rain impacts to the pond simulation.
- Added player shoreline-proximity ripples and jump/landing water-entry splash, submersion, and recovery to the last safe grounded position. Swimming was explicitly out of scope.
- Preserved a limited ripple fallback for unsupported GPU features.

### 2.4 Pond entry/collision follow-ups (Phases 2.1.1–2.1.3)

- Fixed airborne collision handling so the player can clear the low water barrier during ascent and descent.
- Replaced three approximate overlapping pond circles with one irregular elliptical shoreline collider based on the actual pond `edgeF` outline.
- Grounded movement is blocked at the shoreline; the low barrier remains jump-clearable. The existing landing event then handles splash and recovery.
- Added perimeter-angle collision tests, grounded-entry blocking tests, jump-clearance tests, and landing-trigger coverage.

### 2.5 Phase 2 verification record

**User runtime confirmation:** On 14 December 2026, the user stated that the current result is now okay and supplied `Screen Recording 2026-12-14 121355.mp4` as the latest runtime evidence. Treat this as the user's acceptance of the current Phase 2 behaviour; do not claim independent exhaustive hardware/GPU validation from the recording alone.

**Previously recorded passing checks:**

- `node --check` for the relevant JavaScript/MJS source files.
- Collision, pond-interaction, weather, water-physics, and water-surface-event tests were reported passing during the Phase 2.1.3 implementation.
- The new Phase 2.1.3 collision test covers the 360-degree shoreline, grounded blocking, jump clearance, and landing trigger.

**Current isolated-container check on 14 December 2026:**

- Full JavaScript/MJS syntax sweep: **PASS**.
- `node tests/collision.test.mjs`: **PASS**.
- Full `npm test`: **BLOCKED** at `tests/terrain.test.mjs` because the extracted source archive has no installed `three` dependency (`ERR_MODULE_NOT_FOUND`). The remaining suite therefore did not run in this attempt.
- `npm run build`: **BLOCKED** because Vite is not installed (`vite: not found`).
- The latest local `npm ci`, full suite, and production build must be run on the development PC before claiming those checks passed.

**Phase 2 status:** User-accepted runtime result; code-level checks were recorded as passing in the implementation log. Full dependency-backed test/build verification remains a separate pending environment check. This does not reopen the Phase 2 feature scope.

## 3. Phase 2 — possible future improvements (deferred)

These are backlog ideas, not unfinished Phase 2 requirements:

1. **Adaptive quality controller:** adjust simulation resolution, reflection refresh rate, particle counts, and other expensive effects from measured frame time and runtime GPU capability, with hysteresis to avoid quality oscillation.
2. **Higher-fidelity reflection/refraction:** optional planar reflection or screen-space/refraction approximation, only after profiling the current cubemap path.
3. **Richer buoyant-object interactions:** more varied floating debris and better object-specific drag/rotation, while retaining bounded CPU work and avoiding GPU readback.
4. **Expanded water gameplay:** swimming or underwater exploration could be a separate, explicitly scoped feature. It is not part of the frozen Phase 2 scope.
5. **Device profiling:** measure real GPU frame time, memory, and battery impact on desktop and physical mobile devices; adjust mobile simulation resolution and counts from evidence.
6. **Shader compatibility checks:** run the WebGL2/float-render-target diagnostic on supported and fallback devices.

The previously deferred **stream flow and waterfall spray** are not being added back into Phase 2. They are the selected subject of Phase 3.

## 4. Phase 3 — Stream & Waterfall Dynamics

### Why this is the next phase

The Phase 2 implementation notes explicitly state that the pond interaction layer should be completed before Stream & Waterfall work begins. The stream and waterfall already exist geometrically in `src/terrain.js`, but their current water animation is primarily scrolling shader detail with decorative waterfall streaks, mist sprites, and a static impact-foam ring. Phase 3 extends that existing environment without changing the pond.

### Phase 3 objectives

- Make stream flow direction and speed visually legible along the existing curved channel.
- Add controlled foam/current streaks without introducing dense glitter or excessive white noise.
- Add lightweight ballistic spray at the waterfall impact zone.
- Keep particle counts bounded and lower on mobile; respect reduced-motion settings.
- Preserve stream collision, bridge traversal, lookout, pond behaviour, weather, and portfolio navigation.

### Phase 3 milestones

#### Phase 3.0 — first implementation slice (in progress)

- [x] Add a pure stream-current helper with normalized, bounded world-space velocity.
- [x] Add a deterministic, bounded ballistic spray-particle field that can be tested without Three.js/WebGL.
- [x] Add directional flow uniforms and restrained moving foam streaks to the non-calm stream shader; the calm pond path is unchanged.
- [x] Add a waterfall-base point-spray emitter: 64 particles on desktop, 24 on mobile.
- [x] Respect reduced motion by holding the spray field static and reducing its opacity.
- [x] Add `tests/stream-flow.test.mjs` and include it in the `npm test` script.
- [ ] Run dependency-backed full tests and production build on the development PC.
- [ ] Inspect the stream and waterfall in the real browser on desktop and mobile; confirm flow direction, spray visibility, and no visual artifacts.

#### Phase 3.1 — stream current field (planned)

- Derive a stable local current direction from the existing stream spline at each sample.
- Use the current field for a small number of stream-surface disturbances and, if useful, a few floating debris instances.
- Keep event count, update work, and memory bounded; do not add a second full-resolution GPU solver without profiling evidence.

#### Phase 3.2 — waterfall impact zone (planned)

- Improve the plunge-pool foam and mist response at the waterfall base.
- Couple spray/impact timing to the visible water flow so the waterfall reads as one continuous source-to-impact system.
- Keep the existing waterfall geometry and island boundary intact.

#### Phase 3.3 — performance and compatibility (planned)

- Profile particle and shader cost at desktop/mobile resolutions.
- Add or refine adaptive quality only from measured runtime capability/frame-time signals with hysteresis.
- Verify reduced-motion behaviour and GPU fallback paths.

## 5. Phase 3.0 implementation record

The following source changes are present in the Phase 3 working copy:

| File | Change |
|---|---|
| `src/water/StreamFlow.js` | New pure helpers: normalized bounded stream-current vector and deterministic bounded waterfall spray simulation. |
| `src/water.js` | Added stream flow speed/direction/strength uniforms and restrained directional micro-foam streaks for non-calm water only. |
| `src/terrain.js` | Configured the stream shader flow and added a bounded waterfall-base spray point system (64 desktop / 24 mobile). Reduced-motion mode freezes particle movement. |
| `tests/stream-flow.test.mjs` | Added tests for current normalization/bounds, deterministic initialization, finite particle state, zero-delta safety, lifetime recycling, and bounded spray area. |
| `package.json` | Added the stream-flow test to the `npm test` command. |

**Checks run for this Phase 3 slice:**

- `node --check` for every JavaScript/MJS file under `src/` and `tests/`: **PASS**.
- `node tests/stream-flow.test.mjs`: **PASS**.
- `node tests/collision.test.mjs`: **PASS**.
- Full `npm test`: **BLOCKED** because `three` is not installed in this isolated extracted copy.
- `npm run build`: **BLOCKED** because Vite is not installed in this isolated extracted copy.
- Browser/GPU visual acceptance: **NOT YET RUN** for the new Phase 3 stream and waterfall effects.

## 6. Phase 3 acceptance checklist

- [ ] Stream streaks visibly move from the spring toward the waterfall, following the stream's UV direction.
- [ ] Flow detail is restrained and does not resemble dense white glitter.
- [ ] Waterfall spray is visible around the impact zone and stays within a compact area.
- [ ] Spray does not create obvious clipping, z-fighting, or particles floating far from the waterfall.
- [ ] Mobile uses the lower particle count without affecting controls or frame pacing.
- [ ] Reduced-motion mode does not animate the spray field.
- [ ] Pond waves, player splash/recovery, shoreline collision, swan/duck wakes, bridge traversal, weather, and all four stations remain unchanged.
- [ ] `npm ci`, `npm test`, and `npm run build` pass on the development PC.

## 7. Local verification commands

Run from the project root in PowerShell:

```powershell
npm ci
npm test
npm run build
npm run dev
```

Then inspect the spring, the stream mid-channel, the bridge crossing, and the waterfall from both overview and low camera angles. Test desktop and mobile layouts and confirm the existing pond behaviour still works.

## 8. Preservation rules

- Keep Three.js at `0.180.0` unless a demonstrated compatibility issue requires a change.
- Do not change the pond simulation, pond shoreline collider, player water-entry/recovery logic, or pond shader while implementing Phase 3.
- Do not remove the static fallback, GitHub Pages workflow, existing controls, four portfolio stations, or current animal/nature systems.
- Do not claim full Phase 3 completion until automated tests/build and user browser/runtime acceptance are confirmed.
