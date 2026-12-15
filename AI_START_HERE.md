# AI START HERE — LEMONVERSE

If this project ZIP is uploaded to a new ChatGPT conversation, follow these instructions before answering or editing code:

1. Extract and inspect the uploaded ZIP. Do not assume that the ZIP name tells you the current implementation state.
2. Read `LEMONVERSE_PROJECT_RULES.md` completely.
3. Read `PROJECT_STATE.md` and `CHANGELOG.md` completely.
4. Read the latest phase implementation and QA reports referenced by `PROJECT_STATE.md`.
5. Inspect the actual `package.json`, source modules, tests, and current file structure.
6. Treat the uploaded ZIP as the only current source baseline unless the user explicitly provides another source.
7. Summarize: current phase, verified completed work, unverified work, known bugs, and the single next recommended action.
8. Do not mark a phase complete until its pending tests/build/browser checks and user visual review are resolved.
9. Follow every permanent rule in `LEMONVERSE_PROJECT_RULES.md`.
10. After making changes, update `PROJECT_STATE.md`, `CHANGELOG.md`, the phase report, and QA report, then return a complete updated ZIP.

## Current snapshot

- Current phase: **Phase 3.2.16 — Visual Quality Restoration & Cross-Device Optimization**.
- Phase 3.2.15 user-reported verification: browser no longer freezes, loading is faster, trees/foliage/branches are present, waterfall/river/player work, and desktop/mobile rendering appears smooth in the user's screenshots.
- Phase 3.2.16 adds a shared distance-based tree LOD registry, low-poly species canopy impostors for far trees, and slightly richer close-range tree geometry on high-tier devices.
- Static syntax/import checks and two pure JavaScript tests pass.
- Full Three.js test suite, Vite production build, and browser/WebGL profiling remain pending because dependency installation timed out in the implementation environment.
- Read `PROJECT_STATE.md`, `PHASE3.2.16-VISUAL-QUALITY-CROSS-DEVICE.md`, and `PHASE3.2.16-QA.md` for exact status and next actions.
