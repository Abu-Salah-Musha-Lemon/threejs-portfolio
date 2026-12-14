# Phase 3.2.4 — Spring Source Layout Fix

## Requested changes
- Remove the crossed rocks and trees around the spring/source area.
- Build the waterfall inside the circled zone.
- Keep rocks around the waterfall.
- Make water fall clearly from top to bottom.

## Implemented
1. Increased the spring clear zone in `terrain.js` so random trees, rocks, grass banks and other clutter stay away from the source area.
2. Re-authored `SPRING_BOULDERS` / `SOURCE_BOULDER_LAYOUT` so the source rocks sit beside the waterfall instead of blocking the approach.
3. Added a new modular file: `src/objects/rocks/SpringSourceCliff.js`.
   - This creates a dedicated rocky spring cove around the waterfall.
   - Rocks are placed on the left, right and top, while the center stays open.
4. Reworked `src/objects/waterfall/WaterfallSource.js`.
   - Larger upper pool.
   - Wider waterfall sheet.
   - Higher start point.
   - Lower bottom point.
   - Stronger forward fall so the water visually drops from above into the stream.

## Editable files
- `src/terrain.js`
- `src/objects/rocks/SourceBoulders.js`
- `src/objects/rocks/SpringSourceCliff.js`
- `src/objects/waterfall/WaterfallSource.js`

## Notes
This update is layout-focused. The goal is to make the spring area cleaner and turn the circled region into the visual source waterfall.
