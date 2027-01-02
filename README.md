# Aztec Jewel Saga — 3D Rebuild

Active app is a clean rebuild. The root `index.html` loads only `v3/main.js` and `v3/style.css`; legacy Canvas 2D modules are not part of the active runtime.

## Latest correction

- Replaced the previous rounded/bulb-like gemstone profile with explicit triangular crown, girdle and pavilion facets.
- Added per-facet vertex shading so each cut has visible planes instead of a smooth plastic surface.
- Removed the large ground plane that filled the camera view with a flat grey studio background.
- Moved to a near top-down board camera so the 8×8 grid reads as a match-three board rather than a distant perspective tray.
- Reduced transmission, environment intensity, lighting and render pixel ratio to avoid the washed-out plastic look and reduce mobile GPU load.
- Reduced shadow map size to 512 and kept the renderer pixel ratio capped at 1.15.

## Active files

- `index.html`: new application entry and Three.js import map.
- `v3/main.js`: WebGL scene, faceted 3D gemstones, board and basic match-three loop.
- `v3/style.css`: responsive dark interface.

## Verification status

The latest changes are committed, but no Android browser session or GPU profiling has been run by the developer. Visual quality, WebGL compatibility and frame rate still require user-device verification. Do not describe the current build as AAA or photorealistic until it passes those checks.

## Next work

1. Verify current render on Android Chrome and inspect any visual defects.
2. Profile frame pacing and memory on the target device.
3. Convert gem rendering to instanced batches if needed to reduce draw calls.
4. Refine each gem's distinct silhouette, optical response, facet layout and jewel-specific palette.
5. Add the premium Aztec temple setting and complete game UI only after the board is stable.
