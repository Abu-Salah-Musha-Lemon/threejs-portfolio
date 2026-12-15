# Phase 3.2 — Local QA

Run from the extracted project root:

```powershell
npm ci
npm test
npm run build
npm run dev
```

## Visual checks

- Spring: upper pool visible; source cascade emerges between shoulder boulders.
- Main waterfall: broad continuous curtain, no thin diagonal stripe.
- Side cascades: left/right sheets visible and not buried behind cliff rocks.
- Impact zone: turquoise pool overlay, foam rings, droplets and mist visible.
- Trees: layered canopy silhouette frames the falls; trunks and canopies remain on the island and avoid the stream centreline.
- Vegetation: ferns, broadleaf plants, reeds and moss add density without covering the water.
- Stream: foam streaks move downstream; bridge and water collision remain functional.
- Regression: hub, four stations, bridge, pond, animals, weather and Phase 2 player interactions remain intact.
- Mobile: reduced tree layers and spray count remain readable without a major frame-time increase.

## Screenshots to report

1. Spring source, from the upstream side.
2. Main waterfall and both side cascades, from the island side.
3. Waterfall impact pool, from the outside/rim view.
4. Wide shot showing tree framing and stream connection.


## Phase 3.2.1 visual density recheck

- [ ] Tall tropical canopy trees visible behind and to both sides of the waterfall.
- [ ] Stacked cliff rocks frame the waterfall without covering the central water curtain.
- [ ] Hanging vines and understory plants are visible near the cliff edges.
- [ ] Existing stream, bridge, and player routes remain unobstructed.
- [ ] Run `npm test` and `npm run build` after `npm ci`.
