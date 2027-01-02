# Aztec Jewel Saga

## Active game source

The active game is a standalone replacement based on the uploaded **Permata Aztec - Demo.html** source.

- `index.html` is the single active game implementation.
- It contains its own markup, styling, Canvas renderer, gem sprites, board, input handling, match detection, cascades, scoring, effects, audio synthesis and result overlay.
- The previous experimental v3 Three.js and v4 Canvas rebuild files have been removed.
- No previous renderer is imported or combined with this implementation.

## Current game features

- 8×8 match-three board, six distinct gem silhouettes and glyphs.
- Swipe / adjacent selection and swap.
- Match detection, cascade, gravity and refill.
- Score target 3,000 and 20 moves.
- Gem shards, sparks, dust, flashes, combo text, shake and vibration.
- Restart, sound toggle and win/loss overlay.

## Verification status

The root `index.html` replacement was committed to `main`. It has not yet been verified in a live Android browser or profiled on the user's device. The source currently uses devicePixelRatio directly; mobile performance tuning should be performed only as a separate, measured follow-up while keeping this single implementation as the only source of truth.
