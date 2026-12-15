# AI START HERE — LEMONVERSE

If this project ZIP was uploaded to a new ChatGPT conversation, follow these instructions before answering or editing code:

1. Extract and inspect the uploaded ZIP. Do not assume that the ZIP name tells you the current implementation state.
2. Read `LEMONVERSE_PROJECT_RULES.md` completely.
3. Read `PROJECT_STATE.md` completely.
4. Read the latest phase implementation and QA reports referenced by `PROJECT_STATE.md`.
5. Inspect the actual `package.json`, source modules, tests, and current file structure.
6. Treat the uploaded ZIP as the only current source baseline unless the user explicitly provides another source.
7. Summarize: current phase, verified completed work, unverified work, known bugs, and the single next recommended action.
8. Do not start the next feature until the current phase's pending tests/build/browser checks are resolved or the user explicitly changes priority.
9. Follow every permanent rule in `LEMONVERSE_PROJECT_RULES.md`.
10. After making changes, update `PROJECT_STATE.md`, `CHANGELOG.md`, the phase report, and QA report, then return a complete updated ZIP.

## Current snapshot

- Current phase: **Phase 3.2.15 — Performance Recovery & Adaptive Rendering**.
- Highest priority: resolve the user-reported browser freeze after Phase 3.2.14.
- Static syntax/import checks and the isolated performance-controller unit test passed in the current working environment.
- Full Three.js tests, Vite production build, and real browser/WebGL profiling remain pending because the required dependencies were unavailable in the build environment.
- Read `PROJECT_STATE.md` for the exact status and next actions.
