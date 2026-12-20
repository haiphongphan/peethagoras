# Game Rules (source of truth for the engine)

## World
- World coordinates: `x ∈ [0, 20]`, `y ∈ [-3, 10]`. y points **up**.
- The stream starts at the origin `(0, 0)` (the character's nozzle). Ground is the line `y = -3`.
- `streamSpeed = 6` world units per second, measured **along the curve** (arc length).
- All of these come from `levels.json > world`.

## Input
- The player types an expression in `x` (mathjs syntax). Allowed: `+ - * / ^`, parentheses, implicit multiplication (`2x`, `2sin(x)`), `pi`, `e`, `sin cos tan asin acos atan abs sqrt log exp floor ceil min max`, comparison operators and the conditional `cond ? a : b`.
- Decimals can be written with a point or a comma: `0.25x` = `0,25x`. Directly inside `min`, `max` and `log` a comma separates the values, so decimals need a point there: `min(0.5x, 2)`.
- Anything else (assignments, function definitions, `import`, matrices, units, strings) → reject with a friendly error before firing.
- **f(0) rule:** `|f(0)| ≤ 0.1`, otherwise reject: "Tia nước phải bắt đầu từ vị trí nhân vật (f(0) = 0)".
- Formula length (for stars) = number of characters after removing spaces.

## Path sampling
- Path parameter `s` goes from 0 upward in steps of `dx = 0.005`.
- Effective height: `y(s) = f(s) + wind(s)` where `wind` comes from `modifiers.wind` (default 0).
- Effective x: `X(s) = s`, or if `modifiers.mirrorX = M` is set: `X(s) = s` for `s ≤ M`, else `2M − s` (the stream bounces back off a vertical mirror, `f` keeps being evaluated at `s`).
- Stop the stream (LOSE) when:
  - `y` is `NaN` or `±Infinity` → reason `"undefined"`
  - `|y(s_i) − y(s_{i−1})| > 50·dx + 0.5` → reason `"discontinuity"` (graph is broken)
  - accumulated arc length exceeds the level `energy` → reason `"energy"`
  - `y < -3` → `"ground"`; `y > 10`, `X > 20` or `X < 0` → `"out"`

## Collision order (per segment from point i−1 to point i)
1. Arc length += segment length; `t = arcLength / streamSpeed`.
2. Collectibles (circle radius 0.4) touched by the segment are marked collected (does not stop the stream).
3. Segment intersects the **target** rect (at time `t`) → **WIN**, even if the energy runs out on this same segment.
4. Arc length exceeds the level `energy` → LOSE `"energy"`.
5. Segment intersects any obstacle (rect or circle) → LOSE `"hit <sprite>"`.
6. Fan (if any) closed at time `t` and segment intersects the fan column → LOSE `"fan"`.
7. Ground / out-of-bounds checks above.

## Target
- Rect centered at `(x, y)` with size `w × h`.
- `modifiers.movingTarget = { axis: "y", amplitude: A, omega: ω }` → center y becomes `y + A·sin(ω·t)`.

## Fan
- `modifiers.fan = { x1, x2, period, openFrom, openTo }`: a column from `x1` to `x2` across the full height. It is open when `(t mod period) ∈ [openFrom, openTo)`, closed otherwise.

## Stars
- ⭐ win.
- ⭐⭐ win and `energyUsed ≤ stars.energy2`.
- ⭐⭐⭐ win, ⭐⭐ condition, and: all collectibles collected if the level has any, otherwise formula length ≤ `stars.formulaMaxLen`.

## Difficulty curve
- Levels are played in order 1-1 → 4-5. `levels.json > levels[i].difficulty` holds `rank` (1–20), `tier` (Tutorial / Easy / Medium / Hard / Final), `boss` (true for every x-5), `previewUnits` and `energyFactor`.
- Every level is a bit harder than the one before. The knobs (all computed by `scripts/build_levels.py`, never by hand):
  - **New idea per level:** constant → slope → negative slope → collinear → precision · x² → ax²+bx → vertex form → window → efficiency · abs → sin → a·sin(bx) → trend+wave → combo · wind → piecewise → mirror → timing → everything.
  - **Energy budget** = sample-solution arc length × `energyFactor`, falling linearly from 1.60 (1-1) to 1.12 (4-5). Bosses get an extra −0.12, so a lazy high arc runs out of pee.
  - **⭐⭐ threshold** = arc length × (1.15 → 1.05).
  - `previewUnits` is still in the data, but the game does not use it: there is no typing preview.
- A level unlocks when the previous one has ≥ 1 star. A world unlocks when the previous boss is cleared.
- Adding a level means inserting its old id into `ORDER` in `scripts/build_levels.py` at the right difficulty spot. The script renumbers ids and recomputes the knobs.

## Grid toggle
- The coordinate system (1-unit grid lines, axes, tick marks and numbers) can be switched **on/off**: a `GRID` toggle button in the gameplay HUD, the same switch in Settings, and the keyboard shortcut `G`. Default **on**. The choice is saved per player (localStorage, wrapped in try/catch) and applies to every level.
- Grid off hides all of it. Background, ground, obstacles, modifiers, target and collectibles stay.
- The grid is purely visual: it never changes collisions, energy or stars.
- Bonus (cosmetic only): a win with the grid off shows the badge **"EYEBALLED IT"** on the win modal and stores it per level for bragging rights.

## Presentation (not logic)
- Layout of every level = its frame on the Figma "Maps (20 levels)" page (`docs/FIGMA.md`). The mascot stands on a plastic stool and the stream comes out from behind the censor box at the origin. The stool is decoration only.
- The **PISS!** button runs `simulate()` instantly, then the renderer animates the stream along `path` at `streamSpeed` using the returned timeline. The end splash appears at the stop point. Stream style: `docs/ART_DIRECTION.md`.
- Map lose reasons to the crude copy in `docs/ART_DIRECTION.md` (e.g. `hit crates` → "Splashed a crate at x = 5.2").
- While typing, nothing of the curve is shown on the playfield. The stream only appears after **PISS!**.
- Show the live KaTeX preview of the typed formula; show parse errors inline.
