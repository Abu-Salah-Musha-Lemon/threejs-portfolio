# Phase 2.1.2 — Full airborne pond-entry collision fix

## Root cause
The previous fix only raised the collision query height while the player was ascending (`vy > 0`). During descent, the query height returned to the actual player height. Once it fell below the water barrier clearance, the pond collider pushed the player back toward the shoreline before landing.

## Change
- Added `getCollisionQueryHeight(y, grounded)` in `src/collision.js`.
- While airborne, the collision query height is clamped to 0.2 scene units for the full ascent and descent.
- Once grounded, the actual player height is used again, so walking into the pond remains blocked.
- Added unit checks for ascending, descending, and grounded states.
- Added a 60 Hz jump-trajectory simulation across the three pond barrier circles to verify that the player can land inside the pond footprint.
- Extended the non-swimming recovery sequence so the complete character sinks below the surface before being returned to the last safe shoreline position. The first-person camera is held above the surface during the recovery, and the ground shadow is hidden.

## Expected gameplay
W + SPACE (or forward movement + jump) lets the player clear the pond barrier for the entire jump arc. On landing inside the pond, the existing water-entry trigger should create a splash and start the safe-shore recovery. Swimming is not introduced.

## Verification
Run `npm ci`, `npm test`, `npm run build`, then test the jump in the browser. Browser/GPU rendering and the actual splash/recovery still require local gameplay verification.
