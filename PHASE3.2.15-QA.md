# Phase 3.2.15 QA Report

## Passed
- `node --check` on every JavaScript source file and `.mjs` test file.
- Relative import path audit.
- `node tests/performance-recovery.test.mjs`.

## Blocked / not run successfully
- `npm ci --ignore-scripts` timed out in the current environment.
- `npm test`: collision tests passed, then stopped because `node_modules/three/index.js` is missing.
- `npm run build`: Vite unavailable (`vite: not found`).
- Browser/WebGL visual QA: not run.
- FPS, draw-call, triangle and GPU-memory profiling: not run.
- Mobile-device testing: not run.

## Required local verification

```powershell
npm ci
npm test
npm run build
npm run dev
```

Open the page with `?debug`, then inspect `window.__lemonverse.debug.performance()` in DevTools Console.

**Status:** Static checks pass. Phase 3.2.15 is not complete until local runtime, build, browser and visual acceptance checks pass.
