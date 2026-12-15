# Phase 2.1.2 — Pond entry and full-submerge QA

## Scope
This update addresses the player stopping at the pond boundary while descending from a jump. It preserves the agreed non-swimming interaction: jump into pond, splash, submerge, then return to the last safe shoreline position.

## Root cause
The previous collision patch only bypassed pond barriers while the vertical velocity was positive. During descent, the collision query used the actual player height again. Once the player dropped below the barrier clearance, the collision resolver pushed the player back toward the shoreline before landing.

## Changes
- `src/collision.js`: added `getCollisionQueryHeight(y, grounded)`. The collision query stays above the water-barrier clearance for the entire airborne arc, including descent. Grounded movement continues to use the real height and remains blocked by the pond barriers.
- `src/world.js`: uses the new collision-query helper during movement.
- `src/world.js`: extended the water-entry recovery sequence to sink the full character 3.45 scene units below the surface, hold briefly, then return the player to the last safe shoreline position. No swimming controls were added.
- `src/world.js`: keeps first-person camera above the water surface during the submerge sequence and hides the ground shadow while submerged.
- `src/water/PondInteraction.js`: added a smooth, testable submerge offset helper.
- `tests/collision.test.mjs`: added ascent/descent clearance tests and a 60 Hz jump trajectory through the three pond barrier circles. The simulated landing is checked against the pond's irregular edge function and must trigger the water-entry event.
- `tests/pond-interaction.test.mjs`: added submerge-depth and hold-phase tests.

## Local verification performed in this environment
- JavaScript syntax checks across `src/` and `tests/`: passed.
- `tests/collision.test.mjs`: passed.
- `tests/pond-interaction.test.mjs`: passed.
- `tests/weather.test.mjs`: passed.
- `tests/water-physics.test.mjs`: passed.
- `tests/water-surface-events.test.mjs`: passed.
- Full `npm test` and `npm run build`: not run to completion here because dependency installation could not complete in this environment. Run them locally after `npm ci`.

## Manual gameplay acceptance still required
1. Approach the pond from a clear shoreline segment.
2. Hold forward movement and press jump together (W + SPACE in keyboard mode).
3. Confirm the player crosses the pond barrier during both ascent and descent.
4. Confirm landing inside the pond creates a splash.
5. Confirm the character visibly submerges below the surface, remains there briefly, then returns to the last safe shoreline position.
6. Confirm ordinary grounded movement still cannot walk through the pond barrier.

## Expected limitation
This is an arcade-style scripted water-entry sequence, not swimming or full fluid-body coupling. The water surface is not physically displaced by the player mesh; the splash and wave impulse are visual/interactive effects.


## Phase 2.1.3 follow-up
The former three-circle shoreline approximation left gaps in the irregular pond perimeter. The current implementation uses one ellipse-boundary collider matching the water mesh's `edgeF` function. See `PHASE2.1.3-SHORELINE-BARRIER-FIX.md` and the 360-angle regression test in `tests/collision.test.mjs`.
