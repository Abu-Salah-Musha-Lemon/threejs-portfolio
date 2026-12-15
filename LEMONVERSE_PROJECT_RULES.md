# LEMONVERSE PROJECT RULES — READ BEFORE EVERY CHANGE

**Project:** LEMONVERSE — Three.js interactive portfolio / playable natural environment  
**Current phase:** Phase 3.2.16 — Visual Quality Restoration & Cross-Device Optimization  
**Last state update:** 2026-12-15  
**Purpose of this file:** This is the permanent operating contract for any AI, developer, or future ChatGPT conversation working on this project.

---

## 0. Mandatory instructions for a future AI

When the user uploads a new LEMONVERSE ZIP:

1. Read this file (`LEMONVERSE_PROJECT_RULES.md`) first.
2. Read `PROJECT_STATE.md`, `CHANGELOG.md`, `README.md`, `BASELINE_STATUS.md`, `TEST_REPORT.md`, and the newest `PHASE*.md` / QA files that exist in the ZIP.
3. Inspect the actual ZIP contents and source code. Do **not** trust phase names, previous AI summaries, or claims in documentation without checking them against the current source.
4. Treat the newly uploaded ZIP as the current project baseline. Do not silently combine it with old ZIPs or files from another phase.
5. Identify what is implemented, what is tested, what has been visually accepted by the user, and what remains pending. These are four different states.
6. Report conflicts between source code, changelog, QA report, and project state. Do not silently reconcile them.
7. Continue from the latest verified state. Do not rebuild a subsystem that already works unless a measured problem requires it.
8. Before editing, create a backup copy of the uploaded baseline in the working environment. Never overwrite the user's only source archive.
9. After editing, update `PROJECT_STATE.md`, `CHANGELOG.md`, the relevant phase report, and QA report. Keep this rules file stable unless a permanent rule changes.
10. Deliver a complete project ZIP and the rules/state files. Include a changed-modules ZIP only when it is genuinely useful.

If a required file is missing, say so and use the source code as the authority. Never invent a file, test result, visual result, or project decision.

## 1. Project goals

- Deliver a polished, responsive, playable Three.js portfolio.
- Preserve fast page loading, responsive controls, reliable gameplay, and a working non-3D/static fallback.
- Build a believable natural environment: trees, grass, rocks, pond, river, waterfall, weather, fish, and ambient life.
- Keep the project maintainable through small, clearly named modules.
- Prioritize stability and performance over adding more visual features.

## 2. Non-negotiable performance requirement

**The website must not freeze. Performance regressions are release-blocking defects.**

The user reported that Phase 3.2.13 and earlier ran smoothly, while Phase 3.2.14 caused the browser to freeze. This is a user-reported regression; exact FPS and memory measurements have not yet been captured.

Rules:

- Never create hundreds or thousands of independent `Mesh` objects for leaves, grass, pebbles, rocks, or repeated props when instancing or geometry batching is appropriate.
- Avoid per-leaf `Mesh` objects. Prefer `InstancedMesh`, merged `BufferGeometry`, or a small number of batched render meshes.
- Keep draw calls low. Measure `renderer.info.render.calls`, `renderer.info.render.triangles`, `renderer.info.memory.geometries`, and `renderer.info.memory.textures` in the browser.
- Do not build the entire forest synchronously before the first frame. Expensive procedural objects must use the shared progressive build scheduler or another measured, frame-budgeted approach.
- Build only a bounded number of expensive objects per frame. A single object must also be reasonably cheap; progressive loading is not an excuse for a 100 ms single-frame stall.
- Do not perform avoidable allocations, geometry generation, or scene traversal inside the main animation loop.
- Throttle secondary animation (for example wind) when full-frame updates are unnecessary.
- Update wind only for relevant/nearby objects; distant objects should not receive expensive per-frame updates.
- Use frustum culling and add distance-based LOD where it provides measurable benefit.
- Use adaptive render pixel ratio and shadow quality with hysteresis. Do not oscillate quality every frame.
- Disable or reduce expensive shadows on constrained devices. Foliage should not cast shadows by default unless the visual gain justifies the cost.
- Pause expensive scene updates and rendering when the document is hidden.
- Dispose geometries, materials, textures, render targets, and GPU simulations when their owning scene is removed.
- Cancel queued progressive builds when their owning scene/group is disposed.
- Do not create multiple independent `requestAnimationFrame` loops. The main game loop owns frame scheduling.
- Do not add new dependencies unless necessary. Prefer the existing Three.js version and browser APIs.
- Keep the static/Quick View fallback available if WebGL is unavailable or initialization fails.

### Device adaptation

Do not use viewport width as the only device-performance signal. Consider available runtime signals such as:

- `navigator.deviceMemory` when available;
- `navigator.hardwareConcurrency` when available;
- WebGL renderer capabilities such as `maxTextureSize`;
- viewport size and device pixel ratio;
- measured frame time / FPS after startup.

Missing browser capability data must use a conservative but not unnecessarily punitive default. Device labels alone ("mobile", "desktop") are not reliable GPU benchmarks.

### Performance acceptance targets

These are targets, not guaranteed results on every device:

- High-end desktop: aim for 60 FPS.
- Mid-range mobile: aim for stable 30 FPS or better.
- No long main-thread stall during startup or scene transitions.
- No steadily increasing geometry/texture memory during normal play.
- When frame rate drops for a sustained period, reduce render cost gradually.
- When performance recovers for a sustained period, restore quality gradually.

Record actual measurements and device/browser details. Never claim a target was met without measurement.

## 3. Visual and botanical requirements

### Tree hierarchy

Every procedural tree must preserve a clear logical hierarchy:

`root flare -> trunk -> primary branch -> secondary branch -> twig -> leaf cluster`

- A leaf cluster must be placed from a real twig/branch attachment transform. No floating foliage.
- Branches must connect to their parent and taper continuously.
- Root/trunk/branch thickness must be biologically plausible.
- The trunk top radius is 25% of the trunk base radius. Because diameter uses the same ratio, a base diameter of 2 ends at a top diameter of 0.5.
- Primary branches are thinner than the trunk; secondary branches and twigs taper progressively toward their tips.
- Canopy distribution must look natural from close and distant camera views.
- Different species must have distinct morphology; do not use one generic canopy for every tree.
- Wind response should be hierarchical: trunk subtle, canopy/branches moderate, leaf flutter subtle and higher-frequency.
- Performance batching may reduce independent branch animation, but it must not visually detach leaves or branches. Preserve the logical skeleton as editable scene nodes or explicit metadata.

### Species direction

- Broadleaf/Oak: rounded or spreading crown with dense, varied leaves.
- Birch: upright/slender trunk, light bark, smaller/narrower leaves.
- Pine: tapered conical silhouette, layered boughs, needle foliage.
- Riverside: softer, drooping or leaning branch profile.
- Fruit/Lemon: fruit attached to supporting twig/branch, never floating.

### Natural environment

- Avoid leaf geometry that looks like rocks, stones, flat ribbons, or disconnected green blobs.
- Rocks need varied silhouettes and believable scale; do not use excessive high-poly geometry for every pebble.
- Water should remain readable/clear where intended, with visible river flow, shoreline interaction, waterfall impact, and fish movement.
- Preserve the waterfall's source, drop, pool, stream connection, bridge, and existing player traversal unless the user explicitly requests a change.
- Preserve weather and day/night behaviour.

## 4. Architecture and file organization

- Keep the existing Vite + Three.js architecture and the currently locked dependency versions unless an upgrade is explicitly approved.
- One major editable object/system per module where practical.
- Keep geometry builders, materials, placement/layout, animation controllers, and scene integration separate.
- Prefer shared helpers over duplicated procedural algorithms.
- Do not put the entire environment into one giant file.
- Keep world/game orchestration in the existing world/main modules; do not move gameplay logic into decorative object modules.
- Preserve existing public function names and return contracts unless all call sites and tests are updated together.
- Use deterministic seeded randomness for procedural placement and tests.
- Keep collision data independent of visual mesh detail. Decorative LOD must not break player collision.
- Keep object cleanup/disposal explicit.

## 5. Preserve existing functionality

Unless the user explicitly requests otherwise, do not break or remove:

- Player movement, jump, collision, water-entry splash and recovery.
- Camera modes and camera controls.
- Mission panel, chapter/station interactions, map/fast travel, and portfolio content.
- Pond advanced physics, nearby ripple, and splash interaction.
- Stream flow, bridge, waterfall, waterfall impact pool, fish, and shoreline interactions.
- Weather, wind, rain, mist, day/night, and reduced-motion support.
- Responsive touch controls and static/Quick View fallback.

The user prefers the mission/side panel minimized by default and does not want excessive explanatory text covering the 3D scene.

## 6. Water and graphics decisions already made

- Water physics preference: **Advanced Physics**.
- Player interaction: **nearby ripple** and **splash when falling into water**.
- Graphics quality preference: **Adaptive**.
- Keep water physics and visuals separate enough that visual optimization does not silently change gameplay physics.
- Never remove fish, current, waterfall, or shoreline behaviour as a shortcut to improve FPS without explaining the trade-off and getting approval when it changes the requested experience.

## 7. Development workflow for every phase

1. Inspect current ZIP and project state.
2. Reproduce or identify the exact issue from source, tests, screenshots, video, or browser profiling.
3. Write a small scope and list untouched systems.
4. Back up the baseline.
5. Make the smallest coherent change.
6. Add or update tests for the changed behaviour.
7. Run static syntax checks for all changed JS files.
8. Run relative-import validation.
9. Run `npm ci` using the lockfile.
10. Run `npm test`.
11. Run `npm run build`.
12. Run `npm run test:e2e` when supported.
13. Run the browser and inspect the real rendered scene; capture FPS, draw calls, triangles, memory, startup time, and screenshots/video.
14. Check at least one desktop profile and one constrained/mobile profile where possible.
15. Update documentation and state.
16. Package the full project ZIP.

If dependencies cannot be installed or the browser is unavailable, clearly label runtime tests and visual QA as **NOT RUN**. Static checks must never be described as full QA.

### Commands on Windows PowerShell

```powershell
npm ci
npm test
npm run build
npm run dev
```

Use the URL printed by Vite. Do not open `index.html` directly using `file://`.

If `npm ci` fails with `EPERM`, identify and stop only the exact project Vite/Node process that is locking files. Never terminate unrelated Node processes (for example Adobe Creative Cloud). Do not use the literal word `PID` in `Stop-Process`; substitute the numeric process ID found from the process listing.

## 8. Testing and reporting rules

Every QA report must distinguish:

- **Implemented:** code is present.
- **Static checked:** syntax/import checks passed.
- **Unit tested:** named tests actually ran and passed.
- **Built:** production build actually completed.
- **Browser tested:** application ran in a real browser/WebGL context.
- **User accepted:** the user reviewed screenshots/video and accepted the result.

Report failures honestly, including exact command and relevant error. Never mark a phase complete just because a ZIP exists or a static check passed.

## 9. Change management and delivery

- Keep the user's latest uploaded ZIP as the source baseline for that task.
- Do not copy files from a different phase unless the version history proves they belong to the current baseline.
- Do not change Three.js version, Vite version, or lockfile without a technical reason and explicit note.
- Do not delete user-authored content or working systems to reduce size.
- Avoid unrelated refactors during a bug-fix phase.
- Deliver a complete ZIP, phase report, QA report, and updated project state.
- List the important changed files and explain how to test them.
- State any unverified runtime behaviour.
- Keep a rollback path to the last user-accepted ZIP.

## 10. Current known issue and priority

The Phase 3.2.14 browser-freeze regression was addressed by Phase 3.2.15 batching, progressive construction, throttled wind and adaptive rendering. The user later reported that the browser no longer freezes, loading is faster, the tree/water/player systems work, and desktop/mobile rendering appears smooth in screenshots. These are user observations, not instrumented performance measurements.

Current work is Phase 3.2.16. Preserve the Phase 3.2.15 performance recovery while restoring close-range visual detail and using distance-based tree LOD. Read `PROJECT_STATE.md`, `PHASE3.2.16-VISUAL-QUALITY-CROSS-DEVICE.md`, and `PHASE3.2.16-QA.md` before further changes.

## 11. Future AI response style

- Guide the user in clear, numbered steps and simple language.
- When asking for terminal output, ask for the exact command output needed next; do not overwhelm the user with unrelated commands.
- Do not claim that you edited the user's local PC. You only edit the ZIP/source files available in the current working environment and provide an updated archive.
- Ask one focused question only when a missing decision blocks implementation.
- Keep the user's visual goal, performance requirement, and existing working systems in balance.
