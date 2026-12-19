---
description: Design a new level from a short idea and verify it is solvable
argument-hint: <idea, e.g. "parabola under a bridge, world 2">
---

Design a new level for Peethagoras from this idea: $ARGUMENTS
It must fit the difficulty curve (`docs/GAME_RULES.md > Difficulty curve`): say which existing levels it sits between and why. Insert it into `ORDER` in `scripts/build_levels.py`. The script renumbers ids and computes energy, stars and difficulty. Never set them by hand.

1. Follow the level schema used in `src/levels/levels.json` and the rules in `docs/GAME_RULES.md`.
2. Propose: id, world, name/nameVi, skill taught, layout (target, obstacles, collectibles, modifiers), a sample `solution`, and a hint in Vietnamese.
3. Add it with `add(...)` in `scripts/build_levels.py`, insert its id into `ORDER`, then run `python3 scripts/build_levels.py`. That regenerates `levels.json` with new ids, `energy`, `stars` and `difficulty`.
4. Run `npm run verify:levels` too. The sample solution must WIN within the new (tighter) budget and collect every collectible, and the difficulty tests must still pass.
5. Also show one "obvious naive" formula and prove it LOSES, so the level actually requires the skill.
6. Draw the map on Figma: run `python3 scripts/map_geometry.py`, then `use_figma` with `scripts/figma_draw_world.js` for that world (see the comment at the top of the script). Add the new frame id to `src/levels/figma-nodes.json` and `docs/FIGMA.md`.
