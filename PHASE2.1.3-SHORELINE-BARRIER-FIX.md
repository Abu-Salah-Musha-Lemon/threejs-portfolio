# Phase 2.1.3 — Pond shoreline barrier follow-up

## Observed symptom
The supplied gameplay recording shows the player remaining at or moving across the pond surface for an extended sequence without the expected splash, full submersion and safe-shore recovery.

## Root cause
`pond.js` approximated the pond boundary with three overlapping circles centred inside the pond. That approximation did not cover the complete irregular ellipse. A perimeter sweep against the actual `edgeF` outline found uncovered shoreline arcs, allowing the player to walk into the water while grounded. The entry event in `world.js` intentionally requires a descending landing (`justLanded`) inside the pond, so walking through a collider gap does not trigger splash/recovery.

## Change
- `src/collision.js` now supports an irregular elliptical boundary collider (`t: 'e'`). It projects a grounded player outside the shoreline using the boundary tangent/normal and the player's collision radius.
- `src/pond.js` now registers one shoreline collider using `POND.x`, `POND.z`, `POND.rx`, `POND.rz` and the same `edgeF` used to generate the visible pond. The separate egret-rock collider is retained.
- The collider remains a low water barrier with `jumpClearance: 0.12`, so the existing airborne query height (`0.2`) allows the player to cross during both ascent and descent.
- `tests/collision.test.mjs` checks all 360 shoreline angles, verifies that grounded entry is blocked, verifies that jumping clears the boundary, and retains the complete jump/landing trigger simulation.

## Verification
Passed in this environment:
- `node --check src/collision.js`
- `node --check src/pond.js`
- `node tests/collision.test.mjs`
- `node tests/pond-interaction.test.mjs`
- `node tests/weather.test.mjs`
- `node tests/water-physics.test.mjs`
- `node tests/water-surface-events.test.mjs`

Not completed here: full `npm test` and `npm run build`. Dependency installation (`npm ci`) timed out and the local Three.js/Vite installation remained incomplete. Run `npm ci`, `npm test`, and `npm run build` on the development PC. Browser/GPU gameplay acceptance is still required.

## Manual acceptance
1. Walk toward the pond from several directions: the player must stop at the shoreline and must not walk onto the water.
2. Hold forward movement and press jump together: the player must cross the boundary on ascent and descent.
3. Land inside the pond: splash should trigger, the full character should sink below the surface, hold briefly, then return to the last safe grounded position.
4. Confirm ordinary grounded movement remains blocked and other colliders still work.
