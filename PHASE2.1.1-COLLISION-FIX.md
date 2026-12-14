# Phase 2.1.1 — Pond entry collision fix

## User-observed issue
The player reached the pond edge and stopped, so the planned water-entry splash could not be tested.

## Root cause
Pond collision circles were marked `low: true`, but `resolve()` only ignored low colliders above `y > 0.55`. In `world.js`, horizontal movement was resolved before vertical integration on the jump-start frame, so the player could be pushed back at the shoreline before the jump height had updated.

## Fix
- Marked the three pond barriers with `waterBarrier: true` and `jumpClearance: 0.12`.
- Water barriers alone can be crossed as soon as a jump has started. Other low obstacles retain their previous 0.55 clearance.
- On the jump-start movement frame, `world.js` passes a 0.2 collision-height hint only while upward jump velocity is active.
- Circle collision resolution now handles the exact-centre case with a deterministic escape vector.

## Expected behavior
- Walking into the pond still stops at the barrier.
- Pressing Space while holding forward lets the player jump across the pond barrier.
- A descending landing inside the pond triggers the splash and then returns the player to the last safe grounded position.
- Swimming is not added.

## Verification performed in the implementation environment
- `node tests/collision.test.mjs` — passed.
- `node tests/pond-interaction.test.mjs` — passed.
- `node --check src/collision.js` — passed.
- `node --check src/pond.js` — passed.
- `node --check src/world.js` — passed.
- Full `npm test`, Vite build, GPU shader compilation and browser gameplay still require verification on the user's PC.
