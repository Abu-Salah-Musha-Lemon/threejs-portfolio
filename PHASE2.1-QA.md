# Phase 2.1 — Local acceptance checklist

## A. Install and automated checks

```powershell
npm ci
npm test
npm run build
npm run dev
```

## B. GPU/shader diagnostic

Open `tests/shader-validation.html` directly in Chrome. Expected results on a supported WebGL2 GPU:

- `EXT_color_buffer_float: available`
- `RGBA16F framebuffer: complete`
- `Pond water shader PASS`
- `GPU wave simulation shader PASS`

If the extension is unavailable or the framebuffer is incomplete, the application should report the reason and use the visual fallback.

## C. In-game visual tests

1. **Clear / Day:** inspect the pond from a low camera angle. Look for broad moving highlights and environment reflections; dense white speckled glitter should be gone.
2. **Rain:** press `R` until Rain/Storm. Pond impacts should produce outward-propagating waves. Decorative stream rings should not appear as duplicate pond rings.
3. **Animal wake:** watch the swan and ducks for 10–15 seconds. A trailing wake should be behind the animal, not centered beneath its body.
4. **Floating props:** lily pads, lotus and floating leaves should bob gently and react to recent wave events.
5. **Player proximity:** walk along the pond shoreline. A subtle ripple should appear near the closest water edge while moving.
6. **Player water entry:** jump into the pond with Space. A splash/droplet burst should appear, then the player should return to the last safe grounded position. Swimming is not part of this phase.
7. **Regression:** confirm Hub, all four stations, navigation, bridge, stream, day/night and all weather presets remain functional.

## D. Browser console messages

Expected on a supported GPU:

- `[LEMONVERSE] Pond GPU water simulation active (256x256).`
- `[LEMONVERSE] Pond environment reflection initialized (128px cubemap).`
- `[LEMONVERSE] Pond environment reflection capture ready.`

Send the automated test/build output, the shader diagnostic output, and a short clip showing the animal wake and player splash before marking Phase 2.1 complete.

## Pond entry control note (Phase 2.1.1)

- Normal walking into the pond remains blocked by design.
- To test entry, stand near the pond edge, press Space and keep the forward direction held during the jump. The pond barrier becomes passable once upward jump motion begins.
- The player must land inside the water boundary for the splash/recovery event to trigger. Swimming is not part of this phase.
