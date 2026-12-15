## Phase 3.2.13 — Tree Canopy & Branch Hierarchy Correction

- JavaScript syntax checks: passed for all `src/` and `tests/` `.js` / `.mjs` files.
- Relative import-path checks: passed (no missing local imports).
- `package.json` JSON validation: passed.
- `npm ci`: not completed in the implementation environment because registry DNS access failed (`EAI_AGAIN registry.npmjs.org`); therefore `npm test` and `npm run build` were not run here.
- Browser/WebGL visual acceptance: pending on the user's development PC.

# Phase 3.1 — Stream & Waterfall Visibility Fix · December 14, 2026

- Reviewed five user-provided screenshots from the Phase 3.0 local run and identified the obscured spring spillway, low-contrast stream flow, waterfall lip inside the island top radius, and reversed waterfall shader edge fade.
- Updated the spring rock layout, source pool/cascade, stream shader motion/colour/foam, spillway connector, waterfall lip/curtain, spray, mist and impact foam.
- Passed all JS/MJS syntax checks. Passed collision, weather, water-physics, pond-interaction, water-surface-events and stream-flow Node tests.
- Added terrain integration assertions for waterfall lip placement and spring boulder clearance; they require the `three` dependency to run.
- Full `npm test` is BLOCKED in this implementation environment because `npm ci` timed out and the `three` package is unavailable. `npm run build`, real WebGL shader compilation, and desktop/mobile visual acceptance remain pending on the user's PC.

---

# LEMONVERSE test report · v2.5 · December 13, 2026

- `npm test` (collision, terrain, weather) and `npm run build` pass. Build output: app 131 kB, three.js 537 kB in its own chunk.
- Real Chromium with software WebGL: no JavaScript errors. Checked: start, jump, camera cycle, day and night, all four chapters through the map, weather presets (rain, storm, mist) and the R key. Rain streaks confirmed in a screenshot after fixing a culling bug found during this test.
- Scene cost measured before this release: about 1,500 draw calls and 358,000 triangles per frame (shadow pass included). Lamp halos are now hidden by day, which removes about 130 calls.
- Not tested: real GPU frame rate, real phones (touch layout changes are CSS only), Safari and Firefox, lightning appearance in motion, GitHub Pages deployment. If a phone stutters, lower `n` in `createWeather` (`src/weather.js`), the counts in `src/animals.js` or `src/nature.js`.

# LEMONVERSE test report · v2.4 · October 28, 2026

- `npm test` and `npm run build` pass.
- Real browser, software WebGL, no JavaScript errors. 198 colliders, 40 trees, 65 lamps, 13 ground animals, 10 birds, 16 butterflies, 8 fish, 1 tiger.
- Looked at in screenshots: stream and bank, pond with egret, lotus, kingfisher and picnic table, forest with tiger, stag, deer, ferns and mushrooms, meadow with dirt trail.
- Collision walks (295 straight walks into obstacles): 0 pass throughs. Edge, bridge crossing and stream blocking still work.
- Not looked at in screenshots: the swan and ducks, rabbits close up, night view of the pond and forest, phones.
- Not tested: real phone frame rate. This version has the most objects so far. If it stutters, reduce counts in `src/nature.js`, `src/animals.js` and `lamps.initLights` in `src/world.js`.

# LEMONVERSE test report · v2.3 · October 27, 2026

## v2.3 checks
- `npm test` passes (collision and terrain tests). `npm run build` passes.
- Real browser, software WebGL, no JavaScript errors on desktop and on an emulated touch phone.
- Walked to radius 37 (the island edge) in 6 of 7 straight lines, the seventh was stopped by a tree, as intended.
- Walked over the bridge from the south bank to the north rim. Walking into the stream away from the bridge is blocked.
- Jump with sprint carried the robot over the stream (apex 1.4, landed on the far bank).
- Touch phone: JUMP and VIEW buttons visible and working. First person and Follow views render.
- Not tested: real frame rate on phones. This version adds grass, animals, water shaders and more lights. If it stutters, lower `grassCount` in `src/nature.js`, the animal counts in `src/animals.js`, or `lamps.initLights` in `src/world.js`.
- Not tested: pointer lock with a real mouse (headless browsers cannot do it), click to look in first person.

# v2.2 report

## v2.2 checks
- `npm test` passes (collision unit tests, including 20,000 random points).
- Real browser, software WebGL: 78 reachable colliders, 359 walks straight into them, 0 pass throughs.
- 59 lamps registered, 30 trees in 9 groves, no JavaScript errors.
- Night and day render correctly (instant switch). The animated switch takes about 2 seconds at 60 fps. In the slow software renderer it takes much longer, which is a test artifact.
- Not tested: frame rate on real phones with 760 grass blades, 7 lights and tree shadows. If a low end phone stutters, lower `grassCount` in `src/nature.js` or the light pool in `src/world.js` (`lamps.initLights`).

# v2.1 report (same day)

## Passed (real browser, software WebGL via SwiftShader)
- `npm install` and `npm run build` succeed (Vite 7, three 0.180).
- Production preview: the real Three.js world initializes (`__devverseReady` true), no JavaScript errors, no failed requests other than Google Fonts (blocked in the test sandbox).
- Intro, in-game HUD, world map warp to Projects, Quick View open, jump links, Escape to close: desktop (1100×680) and mobile (390×760).
- Screenshots in this package are from this real build.

## Not tested
- Real GPU frame rate and battery behavior. SwiftShader is software rendering and says nothing about speed on user devices.
- Touch joystick on a physical phone, orientation changes, Safari and Firefox.
- GitHub Pages deployment and the og:image preview on WhatsApp or LinkedIn.

---

# Earlier report (v2.0, October 23, 2026)

# LEMONVERSE test report · October 23, 2026

## Passed

- `node --check`: `src/content.js`, `src/main.js`, `src/world.js`, `src/fallback.js`, `vite.config.js`.
- Browser UI integration tests with a stub/mock world adapter at 320×720, 390×844, 768×1024, 1440×900, and 1920×1080.
- On each tested viewport, opening the site, entering the game, map navigation, browsing About → Skills → Projects → Contact, 6 verified project cards, external project-link presence, functional public contact links, quest completion and day/night UI controls.
- Zero uncaught JavaScript errors and zero reported horizontal page overflow in these tests.

## Not tested / limitation

The test environment has no access to `registry.npmjs.org`: `npm install` fails with DNS `EAI_AGAIN`, and packages are not cached. Therefore **a real Three.js WebGLRenderer session, GPU frame-rate, 3D model visuals, actual raycast movement, mobile joystick in WebGL, and production Vite build have NOT been verified here**.

The included screenshots show HTML/CSS UI rendered against a **mock/stub Three.js scene**, not the actual production 3D world. They are not claimed to be gameplay screenshots.

## Local release checklist

1. Run `npm install && npm run build && npm run dev` on a machine with npm access.
2. Confirm the floating island, all four 3D landmarks, the player avatar, point lights and labels render in Chrome/Firefox.
3. Walk using WASD, hold Shift to sprint, press E near each landmark, click a landmark, use M for the map, and test auto-walk.
4. Test mobile touch joystick & Explore, including orientation changes.
5. Check performance under battery saver / integrated GPU and record a real screenshot.
6. Test GitHub Pages deployment before linking from an existing portfolio.

# Advanced water Phase 2 · implementation checks

- Added a pure Node water-physics test covering Archimedean floating equilibrium, dense-body sinking, horizontal drag toward current, bounded low-frequency surface motion, and zero-delta safety.
- `node --check` passes for `src/pond.js`, `src/world.js`, `src/water/WaterPhysics.js`, and the new test.
- `node tests/water-physics.test.mjs` passes in the implementation environment.
- `node tests/collision.test.mjs` passes in the implementation environment.
- Full `npm test`, Vite production build, and real WebGL shader/render validation are pending re-run on the user's machine because dependency installation in this isolated implementation environment timed out.


# Advanced water Phase 2.1 — implementation checks

- `node --check` passed for all JavaScript/MJS files under `src/` and `tests/`.
- `node tests/collision.test.mjs` passed.
- `node tests/weather.test.mjs` passed.
- `node tests/water-physics.test.mjs` passed.
- `node tests/pond-interaction.test.mjs` passed (shoreline proximity, water-entry gating, impulse coalescing and queue bounds).
- Full `npm ci` and Vite build were not available in this isolated implementation container: npm registry DNS lookup failed with `EAI_AGAIN`. Re-run `npm ci`, `npm test` and `npm run build` on the user's PC before treating this phase as release-verified.
- Actual WebGL shader compilation, visual output, player water-entry animation and device performance remain pending local browser QA.

# Advanced water Phase 2.1 final-candidate update · December 14, 2026

- Corrected the animal wake offset: wake points now use normalized movement direction and a fixed world-space trailing distance. Added unit coverage for this calculation.
- Changed GPU impact semantics from a small velocity-only impulse to a bounded one-step surface-height displacement, allowing the wave solver to propagate a visible disturbance.
- Added a bounded CPU event-wave proxy so lily pads, lotus, floating leaves and animals respond to the same recent pond events without synchronous GPU readback.
- Added low-resolution periodic cubemap environment reflection and renderer-state restoration around capture failures.
- Added render-target framebuffer validation, runtime GPU simulation diagnostics and a standalone WebGL2 shader/FBO validation page at `tests/shader-validation.html`.
- `node --check` passed for all JavaScript/MJS files under `src/` and `tests/`.
- Passed in this isolated environment: collision, buoyancy/drag, pond interaction/wake-position and CPU surface-event tests.
- Full `npm test` and `npm run build` could not be completed in this container because the isolated npm installation timed out and left `three`/`vite` package folders incomplete. Re-run them on the user's PC using the locked dependencies.
- Headless Chromium WebGL validation could not run in this container because the SwiftShader/EGL display backend failed to initialize. Actual GPU shader compilation, visual reflection quality, player splash and desktop/mobile frame-time remain local acceptance gates.
