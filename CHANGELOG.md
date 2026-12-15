# Phase 3.2.16 — Visual Quality Restoration & Cross-Device Optimization (December 15, 2026)

- Added a shared, throttled tree LOD controller/registry used by every procedural tree built through `TreeSkeleton`, including the separate grove and waterfall/Spring Cove tree modules.
- Added cached, low-poly species-shaped far-distance canopy silhouettes for broadleaf, pine, birch, riverside and fruit trees. Near/mid trees retain detailed branch and leaf batches; far trees use the silhouette while trunk/root and collision remain intact.
- Added modest high-tier close-range trunk, branch and foliage detail while keeping balanced/low profiles on their previous geometry budgets.
- Added tree LOD diagnostics to `window.__lemonverse.debug.performance()` and a pure controller regression test.
- Validation: syntax check, relative import audit, performance recovery test and tree LOD controller test pass. Dependency installation timed out, so full Three.js tests, Vite build and browser profiling remain pending.

# Phase 3.2.13 — Tree Canopy & Branch Hierarchy Correction (December 14, 2026)

- Corrected the sparse, exposed branch-skeleton appearance reported in the Phase 3.2.12 screenshots.
- Rebuilt primary, secondary and terminal branch segments with curved centre-lines and continuous taper.
- Positioned child branches on the curved parent branch centre-line instead of on an approximate straight axis.
- Increased broadleaf, birch, riverside and fruit-tree foliage density through additional secondary branches, terminal twigs and larger leaf clusters.
- Added narrow lanceolate leaf geometry for birch/riverside species and denser needle tufts along pine boughs, not only at their tips.
- Preserved parent-child branch hierarchy and layered wind response while merging geometry per secondary branch to control draw calls.
- Added regression checks for curved branch geometry, foliage density and pine bough needle coverage.
- Validation status: syntax checks are available; full npm tests/build require successful installation of the locked Three.js/Vite dependencies.

# Phase 3.2.11 — Natural Environment Realism & Water Simulation (December 14, 2026)

- Replaced spherical tree crowns with instanced individual leaf blades, a fixed root/lower trunk, flexible upper trunk, and tapered primary/child branch segments.
- Replaced spring-cove bush blobs with individual leaves and woody stems; added wind response to trees, bushes, ferns, reeds, broadleaf patches and vines.
- Passed real weather gust strength into terrain and waterfall animation updates; reduced-motion mode resets foliage sway.
- Increased spring-cove rock subdivision, added deterministic surface irregularity, damp physical materials and separate moss patches.
- Added a gravel stream bed and stronger water clarity; corrected bank foam so it gathers near both river edges.
- Added a full-stream fish school with 13 desktop / 7 mobile fish, path-following movement and tail animation.
- Added tree, rock, fish and water-clarity regression tests.
- Added `PHASE3.2.11-NATURAL-ENVIRONMENT-REALISM.md`.
- JavaScript syntax checks pass. Full tests/build and browser visual acceptance remain pending because this workspace has an incomplete Three.js dependency (`node_modules/three/index.js` missing).

# Phase 3.2.10 — Spring Cove Realism Pass (December 14, 2026)

- Rebuilt the spring-cove tropical tree into a clearer root → trunk → child-branch hierarchy with softer crown/fringe foliage.
- Added gentle wind sway for spring-cove trees and bushes.
- Increased spring-cove rock geometry detail through a reusable spring rock factory.
- Tuned the stream shader for clearer water, stronger forward flow, and more readable bank interaction.
- Added a visible fish school to the spring stream and wired its animation into the waterfall-zone update loop.
- Added `PHASE3.2.10-SPRING-COVE-REALISM-PASS.md`.

# Phase 3.1 — Stream & Waterfall Visibility Fix (December 14, 2026)

- Repositioned spring boulders to frame the source channel and leave a clear central spillway.
- Added a small upper spring pool and a wider source cascade with an entry foam ring.
- Increased stream current speed and foam contrast; added low-amplitude stream-only surface displacement and a clearer daylight turquoise tint.
- Connected the stream endpoint to a waterfall lip beyond the island's radius-38 top edge.
- Widened the waterfall curtain, strengthened impact spray/mist/foam, and fixed the reversed GLSL `smoothstep` edge mask.
- Added `PHASE3.1-WATER-VISIBILITY-FIX.md` and `PHASE3.1-QA.md`.
- Automated pure-module tests and syntax checks pass in the implementation environment. Full `npm test`, Vite build, and real GPU/browser visual acceptance remain pending on the development PC.

# Phase 3.0 — Stream Flow & Waterfall Spray (December 14, 2026)

- Added a deterministic, bounded stream-current helper and ballistic waterfall spray field in `src/water/StreamFlow.js`.
- Added directional flow uniforms and restrained moving micro-foam streaks to the stream shader; the calm pond path remains unchanged.
- Added a compact waterfall-impact spray point system (64 desktop / 24 mobile) with reduced-motion support.
- Added `tests/stream-flow.test.mjs` and included it in `npm test`.
- Syntax checks and the new pure stream-flow test pass. Full `npm test` and `npm run build` remain pending on a machine with the locked dependencies installed; browser/GPU visual acceptance is not yet complete.

# Phase 2.1.3 — Pond shoreline collision follow-up (December 14, 2026)

- Replaced the three approximate pond-centre circle barriers with one irregular elliptical shoreline collider that uses the same `edgeF` function as the rendered pond boundary.
- Closed diagonal gaps that allowed grounded movement to enter the pond without a jump, which bypassed the landing-only splash/submerge trigger.
- Preserved airborne passage for the full jump arc; the barrier is ignored above its configured jump-clearance threshold and grounded movement remains blocked.
- Extended collision regression coverage to sweep all 360 degrees of the shoreline and verify grounded blocking plus airborne passage.

# Phase 2.1 — Pond Physics Polish (December 14, 2026)

- Replaced dense noise glitter with restrained water specular/Fresnel shading and world-space height-field normals.
- Coalesced nearby GPU water impulses and bounded the pending event queue.
- Removed detached white swan/duck wake rings; their trailing movement now drives GPU wave impulses.
- Reworked kingfisher splash with a subtle expanding ring and ballistic droplets.
- Routed pond rain impacts through the pond wave simulation; decorative rain rings remain on the stream.
- Added fallback ripple rings for devices without supported floating-point render targets.
- Added player shoreline proximity ripples and water-entry splash/recovery to the last safe position.
- Increased pond surface tessellation for smoother vertex displacement.
- Added `tests/pond-interaction.test.mjs` for shoreline distance, event gating and impulse queue bounds.

# Changelog v2.5 (weather from the Code Frames skill, bug fixes, tooling)

## New: weather (press R or the umbrella button)
- Clear, drizzle, rain, storm and mist. The choice is remembered. Built from the Code Frames rain and weather guides, ported to Three.js (the original engines render video with Remotion and are not used at runtime).
- Rain is a volume in three depth bands: a fine veil, thin mid streaks and a few soft streaks at the lens. Drops are stateless and computed on the GPU from time, so there is no per frame CPU cost.
- Ripples spread on the pond and the stream, the ground gets darker and glossier, trees, grass and reeds bend harder in gusts, lamps light up in a dark storm.
- Moods morph: the sky darkens first, rain starts once it is dark and stops first when it clears. Storms add lightning: two short pulses and one dim afterflash, lighting only faces that look at the bolt. Lightning is off with reduced motion.
- Logic lives in `src/weather-core.js` (tested in Node), rendering in `src/weather.js`.

## Fixes
- Touch controls (joystick, Jump, Explore, View) now show on every touch device. Before, phones in landscape and tablets had no way to move.
- Opening a dialog now releases the mouse in first person view. Before, the cursor stayed locked and the dialog could not be clicked.
- Rock colliders were rotated the wrong way and did not match the rocks.
- `test_ui.py` was broken (it failed on the `settings` import and used a stub world). Replaced by `tests/e2e_smoke.py`, which drives the real WebGL world.
- Social preview tags pointed to a hard coded repository name. They now use `SITE_URL`, which the GitHub workflow sets from the real repository. Without it the canonical tag is removed.
- Lamp halos and light pools are hidden in daylight (about 130 fewer draw calls per frame).
- HUD text is only written when it changes, instead of every frame.
- Three.js is split into its own cached chunk, so the build warning is gone and the app code is 131 kB.
- CI uses `npm ci` (lockfile included) and runs the tests before building. `package.json` declares the Node version and the right version number.
- Accessibility: the game container has a proper role, canvas has `touch-action: none`, Twitter card has a description.

# Changelog v2.4 (realistic nature pass, from your reference photos)

- Water: clear turquoise stream with a pebble bed, white riffles and sparkle; calm pond water with lily pads and pink lotus flowers.
- Banks: moss covered stones, pebbles, ferns, daisies, tall grass and reeds. A meadow now covers the open ground, with a worn dirt trail and grass fringe.
- Pond (west of the hub) with an egret on a rock, a swan and ducks, a kingfisher on a shore branch, and a picnic bench and table with a coffee cup under an oak, like your lake photo.
- Small forest south of the hub, reached by a dirt trail: tall pines, oaks and birches, ferns, red mushrooms, fallen logs.
- Animals from your photos: spotted deer with antlers, a fawn, fluffy rabbits and a tiger that lives in the forest.
- Fix: pines now have a bare trunk below head height, so first person view is no longer inside the foliage. Pine collision is wider.
- Fix: the new modules were not wired into the world (`buildPond`, forest for animals) and one texture helper had two different signatures, which stopped the world from starting. Both fixed.
- Tests updated for the pond.

# Changelog v2.3 (robot, whole island, stream, bridge, animals, jump, cameras)

## Robot
- New model: white shell, lemon accents, glowing chest core, visor with blinking eyes, swaying antenna, jet pack.
- Better animation: walk and sprint cycle, breathing when idle, lean while running, arms up and jet flames when jumping, squash on landing, shadow that shrinks in the air.

## Whole island
- You can walk to the very edge of the disk (circle of radius 37, was a box of 56 by 48). Rim bollards are solid.

## Jump
- Space on desktop, JUMP button on phones. Apex about 1.4 units, you can jump over the stream.

## Camera views
- V key, VIEW button in the top bar, or the VIEW button on phones cycles: Overview (as before), Follow (behind the robot), First person.
- In Follow and First person, WASD moves relative to where you look. Desktop: click the scene in first person and move the mouse (Esc releases). Phones: drag the screen to look.

## Stream, waterfall, bridge
- A stream runs from a spring on the west rim to a waterfall off the north east rim, with animated water, banks, rocks and reeds. Fish swim in it.
- An arched wooden bridge crosses it (walkable, lanterns at the ends), with a stone trail from the hub and a lookout deck on the far bank.
- The stream blocks walking, but you can jump over it.
- All of it lives in `src/terrain.js`. Positions are listed at the top of that file.

## Animals
- 7 rabbits and 3 deer wander and run away when you come close, 11 birds circle overhead, 16 butterflies by day, fireflies by night, 8 fish. Birds and butterflies rest at night.
- Code in `src/animals.js`. Counts are lower on phones.

## Tests
- `npm test` now also checks the terrain (bridge height, stream clearance, jump over water).

# Changelog v2.2 (world pass: lamps, collisions, trees, day and night)

## Lamps
- Every post now has a lamp: 24 walkway posts, 12 outer obelisks, station and hub pillars, rim bollards. 59 lamps in total.
- Each lamp has a glowing head, a halo and a pool of light on the ground. They turn on at dusk and off at dawn.
- Only 7 real lights (4 on phones) follow the player and switch to the nearest lamps, so the GPU stays fast. The player also carries a small headlamp at night.
- Station beacons are dimmer by day.

## Collisions
- Trees have box colliders, bushes circles, rocks rotated boxes, obelisks and walkway posts also block. 120 colliders in total.
- You slide along trunks instead of stopping dead. Click to walk steers around obstacles and gives up cleanly if stuck.
- Logic lives in `src/collision.js` with a Node test: `npm test`.

## Trees and nature
- New `src/nature.js`: 9 groves with 30 trees in four kinds (pine, oak, birch, and a lemon tree with yellow fruit), 4 to 5 bushes per grove, rocks, moss patches, 760 swaying grass tufts, flowers.
- Trunks have bark textures and branches, canopies are lumpy and textured, trees sway in wind and cast shadows (shadows off on phones).
- Fireflies appear at night.

## Day and night
- New `src/atmosphere.js`. A single value drives sky dome, fog, sun and moonlight, exposure, sea color, clouds, stars, sun and moon. It passes through a warm dusk tint.
- First visit follows the visitor's local time (day 06:00 to 18:00). The choice is remembered after the button is used. Set `settings.autoDayByClock = false` in `src/content.js` to always start at night.
- In day mode the HUD gets a soft dark scrim so text stays readable.
- Load with `?debug` in the URL to get `window.__lemonverse` for testing.

# Changelog v2.1 (design and usability pass)

## Colors
New palette. Update `:root` in `src/style.css` to change it.
- Background `#0B1220`, surface `#121B2D`, surface 2 `#1A2540`
- Text `#F3F6FB`, muted text `#A9B4C8`
- Primary accent (lemon) `#FFC83D`, secondary `#4CC9F0`
- Chapter colors: About `#FFC83D`, Skills `#5B8CFF`, Projects `#35D0C0`, Contact `#FF8A5B`
- All six project cards use the primary accent. Muted text colors were lifted to pass 4.5:1 contrast.

## Readability
- No text below 11px (was 8px). Mono labels 11 to 12px, body copy 14 to 16px.
- Heading letter-spacing reduced from -0.07/-0.09em to -0.03em so letters no longer touch.
- Buttons have a 44px minimum height.

## Usability
- Quick View: every chapter on one scrollable page, from the intro and the in-game top bar. No game needed.
- Intro text now says what Lemon builds. Stats are real numbers (6 projects, 32+ ERP pages, 5 certifications).
- Removed filler: "BUILD 01", "SYSTEM ONLINE", "1 player", "infinite possibilities".
- Projects: 3 featured cards plus a compact list. Optional `image` field for real screenshots (put files in `public/projects/`).
- Contact: copy email button. Optional `replyTime` and `resume` fields in `src/content.js`.
- Mobile: mission panel is collapsible and starts collapsed on screens up to 800px wide.
- Title changed to "Laravel Developer · UI & Graphic Designer" (edit `profile.title` if you prefer the old one).

## Fixes
- `src/fallback.js` returned 404 in production builds (plain script tag). It is now a module, so the static fallback can work.
- Reduced motion: 3D ornaments and stars stop animating when the OS asks for reduced motion.

## SEO and sharing
- Added og:image (`public/og-image.png`), Twitter card, canonical URL, og:url, updated description.
- The URLs assume `https://abu-salah-musha-lemon.github.io/LEMONVERSE-ASM-Lemon-3D-Portfolio/`. Change them in `index.html` if your repo name or domain differs.

## Not changed
- `test_ui.py` (mock world test) was not re-run after this pass.
- The 3D geometry colors in `src/world.js` (trees, rocks, platforms) are unchanged except the night sky. Chapter colors now follow the new palette.

# v2.6 · Advanced pond physics foundation

- Added `src/water/WaterPhysics.js`: semi-implicit buoyancy, gravity, water drag and current/wind coupling for floating rigid-body approximations.
- Added physically simulated floating leaf instances constrained to the irregular pond boundary.
- Lily pads and lotus flowers now bob and tilt with a bounded low-frequency surface-motion proxy.
- Swan and duck movement, duck dives, kingfisher water entry and sampled rain impacts enqueue localized impulses into the GPU pond wave field.
- Weather state and gust strength are passed from the world update loop into pond physics.
- Added `tests/water-physics.test.mjs` to verify floating equilibrium, sinking, drag response and bounded surface motion.

# Phase 2.1.1 · Pond entry collision fix (December 14, 2026)

- Made pond-specific low collision barriers passable immediately after a jump starts, using an explicit `waterBarrier` flag and a small jump-clearance threshold. Other low obstacles keep their existing 0.55-unit clearance.
- Fixed jump-start movement ordering: the first horizontal movement frame now supplies a small collision clearance when the player has upward jump velocity, avoiding the one-frame shoreline lock caused by resolving movement before vertical integration.
- Fixed exact-centre circle collision resolution by choosing a deterministic escape direction when the player position exactly matches a circular collider centre.
- Added collision tests confirming: walking remains blocked, a jump can cross the pond barrier, and unrelated low obstacles retain their original clearance.
- Controls: hold the forward direction while pressing/holding Space to jump across the pond barrier. Swimming remains out of scope; landing inside the pond should trigger splash and return the player to the last safe grounded position.

## 2026-12-14 — Phase 3.2 Modular Waterfall Scenic Overhaul
- Split the waterfall, source cascade, impact pool, foam, mist, spray, cliff rocks, basin rocks and shoreline rocks into independent object modules.
- Added editable tropical canopy tree, tree-cluster, jungle-backdrop, fern, broadleaf, reed and moss modules.
- Split stream surface and animated stream foam streaks into separate modules.
- Added a shared water-geometry helper for independently editable ribbon and waterfall-curtain geometry.
- Replaced the inline waterfall block in `terrain.js` with a modular scene assembler.
- Added waterfall module tests and local visual QA documentation.

## 2026-12-14 — Phase 3.2.2 Compact Mission Panel
- Added a desktop and mobile mission panel collapse/expand control.
- Made the compact mission bar the default and persisted the user's preference.
- Removed verbose mission title, paragraph and progress details from the in-game HUD.
- Added mission panel UI regression test.

## Phase 3.2.7 — Spring Cove Backdrop + Layered Forest
- Added a new modular `src/objects/spring-cove/` object family.
- Added a rock wall and ridge behind the spring waterfall.
- Added left/right rock formations and foreground rocks.
- Added large, medium and small tropical trees plus bushes.
- Added spring ferns, broadleaf plants, ground cover, vines and moss.
- Integrated the spring cove into `buildWaterfallZone()` so it stays aligned to the spring source.

## Phase 3.2.8 — Waterfall & Jungle Environment Enhancement
- Added a subdivided, naturally swaying water-curtain geometry for the main and side waterfalls.
- Rebuilt waterfall mist as lower, middle and upper animated layers.
- Added multiple expanding foam rings and animated foam flecks at the impact pool.
- Aligned impact foam and mist to the lower pool's actual surface height.
- Added independent upper spring-pool rim stones, moss caps and ripples.
- Added a medium-height understory tree layer to fill gaps in the waterfall forest.
- Added `tests/waterfall-enhancement.test.mjs` and documented all new modules.

## Phase 3.2.12 — Tree Structure & Foliage Realism

- Replaced detached/random canopy leaf placement with leaf clusters generated at terminal twig endpoints.
- Added an explicit `TreeRootSystem` parent, a curved tapered trunk, tapered primary/secondary branches and narrow terminal twigs.
- Added independent wind pivots for primary branches, secondary branches and leaf clusters.
- Split broadleaf, riverside, birch, fruit and pine trees into editable species modules.
- Migrated main-world groves and shared waterfall/Spring Cove tropical trees to the modular tree builder.
- Added taper and branch/leaf hierarchy regression tests.
- Validation: JavaScript syntax and local import-path checks passed; npm runtime tests/build remain pending because dependency installation timed out in the build environment.

## Phase 3.2.14 — Advanced Botanical Tree Realism
- Added species-specific botanical morphology profiles for broadleaf, birch, pine, riverside and fruit trees.
- Added explicit terminal twig attachment nodes and twig-local foliage placement.
- Refined pointed leaf blades, per-leaf tint variation and canopy distribution.
- Added subtle trunk sway and more distinct hierarchical wind response.
- Increased desktop trunk geometry detail while preserving lower-cost mobile geometry.

## 2026-12-15 — Phase 3.2.15 Performance Recovery (in progress)

- Batched procedural tree branch, foliage and fruit geometry to reduce per-tree render meshes.
- Reduced leaf geometry vertex detail and moved leaf buffers to pre-sized typed arrays.
- Limited tree wind animation to compact canopy/leaf rigs and throttled it to 24 Hz.
- Added shared progressive construction queue for main grove, waterfall forest and Spring Cove trees.
- Added capability-based initial graphics profiles and FPS-hysteresis adaptive pixel ratio/shadow control.
- Added runtime performance diagnostics and hidden-tab render/build pause.
- Added `LEMONVERSE_PROJECT_RULES.md` and `PROJECT_STATE.md` for reliable future ZIP handovers.
- Static syntax/import checks and performance-controller unit test pass. Full Three.js tests, production build and browser profiling remain pending because dependencies were unavailable in the build environment.
