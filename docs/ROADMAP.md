# Roadmap

Each milestone ends with: `npm run build && npm run test` green, plus a short summary in Vietnamese of what to check by hand.

## M0 — Scaffold
- Vite + React + TS strict, eslint, vitest, mathjs, katex, zustand
- Folder structure from CLAUDE.md, `levels.json` in place, typed with a `Level` interface
- `npm run verify:levels` script stub

## M1 — Engine (no UI)
- `parse.ts` with restricted mathjs scope + f(0) check + helpful errors
- `sample.ts`, `collision.ts`, `simulate.ts`, `scoring.ts` exactly per `docs/GAME_RULES.md`
- `tests/levels.test.ts`: all 20 sample solutions WIN within energy and collect all collectibles
- Negative tests: `0` on 1-5 (stall), `x` on 4-3 (mirror), `0` on 4-4 (fan) must LOSE with the right reason; the lazy arc `-0.1x^2 + 1.74x` on 2-5 must LOSE with `energy`
- Difficulty tests: ranks are 1..20 in play order, `energyFactor` strictly decreases across non-boss levels and every boss is below its non-boss neighbours, `previewUnits` never increases
- `verify:levels` prints a table like `scripts/build_levels.py` and `ALL OK`

## M2 — Playable playfield that matches the Figma maps
- Canvas at 1280×900 design resolution with the mapping from `docs/FIGMA.md` (`px = 150 + 54x`, `py = 660 − 54y`), uniform scale to fit
- World themes, grid (with the on/off toggle: HUD `GRID` button + key `G`, saved in `store/settings.ts`), axis labels, ground strip; obstacles drawn in code per `docs/ART_DIRECTION.md` (sprite table)
- Export the 10 components of the Figma "Map kit" (`7:295`) as SVG into `src/assets/sprites/`; draw mascot + stool + puddle, targets, collectibles from them
- Formula input + **PISS!** button, dashed typing preview limited to `difficulty.previewUnits`, stream animation (3-stroke yellow ribbon, drips, splash), win/lose text
- Level switcher dropdown; use `/figma-map <id>` to compare each level with its Figma frame

## M3 — Figma UI
- Implement Main Menu, World Map, Gameplay HUD, Win/Lose modals from Page 1 (`2:2`, `2:7`, `2:15`, `2:20`, `2:22`) with the crude copy from `docs/ART_DIRECTION.md`
- The Gameplay screen's mock playfield is replaced by the M2 canvas
- Lose modal reason text comes from the engine's `reason` (see the copy glossary)
- Progress (stars, unlocked levels, "EYEBALLED IT" badges) saved in localStorage (wrapped in try/catch); unlock rules from `docs/GAME_RULES.md > Difficulty curve`
- World map shows each level's tier (Tutorial / Easy / Medium / Hard / Final) and a skull on bosses; Settings screen has the Grid switch
- Rename everything visible to **Peethagoras** (logo text, page title, favicon alt)

## M4 — Juice
- Stream particles, splash, screen shake on miss, bladder energy bar draining with bubbles
- Sounds (mute toggle), character reactions (relieved / embarrassed)
- Mobile layout + on-screen math keyboard (x, ^, sin, cos, abs, π, ?: )

## M5 — Extras (optional)
- Level editor that exports JSON and auto-verifies a solution
- Share replay link: level id + formula encoded in the URL
- Leaderboard (shortest formula / least energy) with a small backend
