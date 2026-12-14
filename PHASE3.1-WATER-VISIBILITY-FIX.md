# LEMONVERSE Phase 3.1 — Stream & Waterfall Visibility Fix

Date: 2026-12-14
Base: `LEMONVERSE-Phase3.0-Stream-Waterfall-Initial.zip`
Status: **Implementation candidate; local browser/GPU acceptance still required.**

## Why the Phase 3.0 screenshots failed visual acceptance

The five user screenshots show three separate presentation defects:

1. The stream under the bridge reads as a dark, nearly static channel. The stream shader used a low flow speed (`0.32`), low foam strength (`0.82`), subtle foam contrast, and no stream-specific surface displacement.
2. The spring cascade was only about one metre wide and one metre tall. Four large boulders were arranged around the spring centre, overlapping the narrow water entry and hiding most of the source.
3. The waterfall lip was placed at the stream endpoint, which was about `0.63` world units inside the island's 38-unit top radius. The curtain therefore began behind/inside the rim rather than clearly outside it. The waterfall fragment shader also used a reversed `smoothstep` edge fade (`smoothstep(1.0, 0.925, x)`), which is undefined in GLSL and can make the curtain edge mask unreliable.

## Changes in this candidate

### Spring source
- Repositioned the four spring boulders to flank the source channel rather than cover its centre.
- Reduced the boulder radii and checked their positions against the island rim.
- Added a small upper spring pool.
- Widened the source cascade to `1.35` world units and made its vertical drop about `0.85` units, with a visible foam ring where it joins the main stream.

### Stream under the bridge
- Increased the stream flow speed from `0.32` to `0.82` and foam strength from `0.82` to `1.35`.
- Added low-amplitude, time-based vertex displacement for the non-calm stream material; the calm pond path is gated off.
- Increased stream colour separation toward a clearer turquoise daylight appearance.
- Added higher-contrast broken foam streaks moving along the stream UV direction.

### Waterfall at the island rim
- Added a short spillway connector from the stream endpoint to the waterfall lip so there is no visible gap.
- Moved the waterfall lip `0.92` units radially outward. Its centre is now at radius approximately `38.29`, beyond the island's radius-38 top disk.
- Increased the main curtain width to about `4.22` units and retained a second narrower layer for variation.
- Increased spray to `110` desktop / `40` mobile particles, enlarged the visible droplets, and strengthened the impact foam and mist.
- Corrected the waterfall shader's edge fade to use valid ascending `smoothstep` edges.

## Phase 2 preservation

The pond GPU simulation, pond buoyancy, shoreline interaction, player splash/recovery, animal wakes, and their supporting modules/tests were not intentionally changed. Stream-only vertex displacement is disabled when `uCalm` is true.

## Verification status

### Passed in the available implementation environment
- `node --check src/terrain.js`
- `node --check src/water.js`
- `node --check src/water/StreamFlow.js`
- `node --check tests/terrain.test.mjs`
- `node tests/collision.test.mjs`
- `node tests/weather.test.mjs`
- `node tests/water-physics.test.mjs`
- `node tests/pond-interaction.test.mjs`
- `node tests/water-surface-events.test.mjs`
- `node tests/stream-flow.test.mjs`
- Manual coordinate check: spring rocks remain within the island top radius; the waterfall lip is outside radius 38.

### Still required on the development PC
- `npm ci`
- `npm test` (including the Three.js terrain integration test)
- `npm run build`
- Real-browser WebGL shader compilation and visual review on the user's GPU.
- Confirm the spring pool/cascade, flow under the bridge, and full waterfall curtain from both island-side and outside/rim viewpoints.

A successful syntax/unit-test run is not a substitute for the final WebGL visual acceptance gate.
