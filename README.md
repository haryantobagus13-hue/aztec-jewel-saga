# Aztec Jewel Saga — Rebuild 3D

Project ini sedang dibangun ulang dari fondasi baru. Aplikasi aktif menggunakan renderer 3D WebGL berbasis Three.js; renderer Canvas 2D dan modul game lama tidak dipakai oleh entry point baru.

## Active runtime

- Entry: `index.html`
- 3D scene, gemstone meshes, input, match-three prototype: `v3/main.js`
- Responsive interface: `v3/style.css`
- Three.js: pinned CDN version `0.180.0`
- Rendering: WebGLRenderer, ACES filmic tone mapping, environment lighting, directional/rim/fill lights, physical gemstone materials, faceted 3D geometry, shadowed obsidian-like board.
- Board: 8×8, six distinct cut profiles/material palettes, tap-to-select and adjacent swap, match/cascade, score and move counter.

## Important status

This is the first clean 3D foundation, not a finished AAA game. It has not yet passed real-device browser testing, WebGL compatibility checks, or FPS/memory profiling. Physical transmission/refraction quality depends on the device GPU/browser. No claim of photorealistic or AAA quality is made until verified on target phones.

## Next gates

1. Verify GitHub Pages loads Three.js modules and WebGL on Android Chrome.
2. Fix any runtime errors and test touch selection/swap/cascade.
3. Measure frame time and memory; tune pixel ratio, shadow map and physical material cost.
4. Upgrade gemstone topology/cuts and board architecture only after stable baseline.
5. Add polished menu, progression, audio and effects after core 3D gameplay is stable.

## Legacy status

The former Canvas 2D app is not imported by the new `index.html`. Old implementation files are retained temporarily only as historical source during this migration; they are not part of the active runtime.
