# LEMONVERSE — Phase 3.2.2: Compact Mission Panel

## User request
- Provide a clear minimize/expand control for the left mission side panel.
- Avoid showing unnecessary mission description and progress detail over the 3D scene.

## Changes
- Mission panel is collapsed by default on desktop and mobile.
- Compact collapsed bar shows only `MISSION` and the discovered count (`00/04`).
- Clicking the bar expands a concise list of four station shortcuts.
- Clicking again collapses the panel.
- Expanded/collapsed preference persists in localStorage under `lemonverse-mission-panel`.
- Removed the large mission headline, explanatory paragraph, progress bar and verbose discovered-zones label from the in-game HUD.
- Retained station navigation and reset progress control in the expanded panel.
- Added accessible `aria-expanded`, `aria-controls`, `aria-hidden`, and dynamic labels.
- Existing game controls, map, content dialogs, Three.js scene and Phase 2 systems were not intentionally changed.

## Files changed
- `index.html`
- `src/main.js`
- `src/style.css`
- `package.json`
- `README.md`
- Added `tests/mission-panel.test.mjs`

## Verification
- `node --check src/main.js` — passed.
- `node --check tests/mission-panel.test.mjs` — passed.
- `node tests/mission-panel.test.mjs` — passed.
- Full `npm test` — blocked because `three` is not installed in the working environment.
- `npm ci` — timed out in this environment.
- `npm run build` — not run because dependencies could not be installed.
- Browser/WebGL visual verification — pending on the user's PC.

## Expected UI
Collapsed by default: a small `MISSION 00/04` strip at the upper-left.
Expanded on demand: four compact station shortcuts and a small reset action.
