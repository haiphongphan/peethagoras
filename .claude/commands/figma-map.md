---
description: Make a level's in-game rendering match its Figma map frame
argument-hint: <level id, e.g. 2-4>
---

Sync level $ARGUMENTS with its Figma map.

1. Look up the node id in `src/levels/figma-nodes.json > maps`. Call Figma MCP `get_screenshot` on it, then `get_metadata` for exact positions.
2. Load the level in the dev build (on the world map; unlock everything in the test browser with a star per level in the localStorage key `peethagoras.progress`: `{"1-1":1,…}`) and take a screenshot of the canvas at the 1280×900 design resolution.
3. Compare: background theme, grid, obstacle sprites (`docs/ART_DIRECTION.md`), target art and scale, collectibles, mascot + stool position (censor box on the origin).
4. Ignore everything inside `DEV overlays` in Figma. That is solution/debug art, not game art.
5. Fix the renderer (not `levels.json`). List anything left that differs.
