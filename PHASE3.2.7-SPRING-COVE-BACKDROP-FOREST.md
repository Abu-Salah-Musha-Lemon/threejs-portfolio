# Phase 3.2.7 — Spring Cove Backdrop + Layered Forest

## Goal
Turn the spring-source area into a fuller cove by adding:
- a rock wall behind the upper spring waterfall,
- left/right rock formations,
- layered large/medium/small trees,
- bushes, ferns, broadleaf plants, moss, reeds and vines,
- separate object files so each object family can be edited independently later.

## New modular structure
- `src/objects/spring-cove/SpringCove.js`
- `src/objects/spring-cove/SpringCoveConfig.js`
- `src/objects/spring-cove/rocks/*`
- `src/objects/spring-cove/trees/*`
- `src/objects/spring-cove/vegetation/*`

## Integration point
`buildWaterfallZone()` now calls `buildSpringCove()` immediately after creating the spring-source waterfall. This keeps the cove aligned to the spring lip and stream direction.

## Result
- The spring area no longer relies on only a few isolated stones.
- There is now a dedicated backdrop and a layered forest silhouette around the source.
- Trees and rocks add colliders for future gameplay safety.

## Notes
If any tree or rock feels too close or too dense later, you only need to edit the authored layout data in `SpringCoveConfig.js` or the relevant object file.
