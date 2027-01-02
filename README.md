# Aztec Jewel Saga — Reference UI Rebuild

The active app is a fresh lightweight Canvas 2D implementation based on the user's own unpublished APK screenshot. The previous experimental Three.js runtime is no longer loaded by the root entry point.

## Active runtime

- `index.html` loads only `v4/main.js` and `v4/style.css`.
- `v4/main.js` draws the 8×8 jewel board and six distinct Aztec-inspired gem silhouettes/glyphs directly on Canvas.
- `v4/style.css` reproduces the dark moss/temple palette, gold-framed HUD, level/moves/score panels, progress bar, and gold controls.
- Basic match-three selection, swaps, match clearing, gravity/refill, scoring and restart are implemented.
- Rendering is capped to a modest device pixel ratio for mobile performance.

## Design reference

Use the user's uploaded APK screenshot as the visual direction: “PERMATA AZTEC”, green-black temple background, bronze/gold frame, 8×8 stone tile board, six jewel colors/shapes with different glyphs, and compact gold buttons. Do not reintroduce the unrelated photorealistic 3D direction unless the user asks.

## Verification

GitHub files have been committed and the root entry point has been checked to load the v4 runtime rather than v3 or the legacy renderer. Actual Android browser gameplay, touch accuracy, audio, and frame rate still require testing on device. Do not claim those tests have passed.
