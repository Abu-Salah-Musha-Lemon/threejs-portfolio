# Phase 3.1 — Local Visual Acceptance Checklist

Run in PowerShell from the extracted project folder:

```powershell
npm ci
npm test
npm run build
npm run dev
```

## Visual checks

1. **Spring source:** the upper pool should be visible between the smaller shoulder boulders; a clear sheet of water should spill from the rock gap into the stream. The boulders must not cover the water curtain.
2. **Bridge:** the stream must show visible downstream movement, soft turquoise colour, and broken foam streaks. The effect must remain visible from both the bridge deck and a low camera angle.
3. **Mid-stream:** the current pattern must follow the winding channel rather than appearing to flow sideways across it.
4. **Waterfall lip:** the stream surface must connect continuously to the outer lip. The waterfall must begin outside the island edge and form a broad vertical curtain, not a thin diagonal stripe.
5. **Waterfall impact:** droplets, mist, and a visible foam pool should appear below the curtain.
6. **Regression:** the hub, four stations, bridge, stream collision, day/night, weather, pond, swan/ducks, and Phase 2 pond interactions must still work.
7. **Mobile:** confirm the reduced spray count still leaves a recognizable waterfall and does not cause frame-time spikes.

## Report back

Send one screenshot of the spring source, one from the bridge, and one showing the waterfall from the island rim. Also send the `npm test` and `npm run build` outputs.
