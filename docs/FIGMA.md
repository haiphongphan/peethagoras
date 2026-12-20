# Figma

Game name: **Peethagoras**. The logo and headers on Page 1 already use the new name.

File: https://www.figma.com/design/9jROIdG2uN2M10oDOCwJRH/Untitled
File key: `9jROIdG2uN2M10oDOCwJRH`

Build a node link like this: `https://www.figma.com/design/9jROIdG2uN2M10oDOCwJRH/Untitled?node-id=<id with - instead of :>`

## Page "Page 1": UI screens (1920 × 1080)

| Screen | Node id |
|---|---|
| 01 / Main menu | `2:2` |
| 02 / World map | `2:7` |
| City Park / Stadium islands, unlocked colors (below the World map frame, the grey ones inside it are the locked look) | `28:186` / `28:242` |
| 03 / Gameplay (HUD, formula input, PISS! button) | `2:15` |
| 04 / Win modal | `2:20` |
| 05 / Lose modal | `2:22` |
| UI kit (Button Primary / Secondary / Accent, stars, energy bar, **Toggle / Grid** On/Off `15:196`) | `2:57472` |
| Grid toggle instance in the gameplay HUD (next to Pause) | `15:197` |

The pause button in `03 / Gameplay` is not in the game: its place shows the tier chip from the map headers (`#7 EASY`, coral for bosses). The yellow `#FFD93D` on Page 1 is `--pee` (`#FFD52E`) in the game.

The game header also has a `‹ Map` button on the left that is not in the frame. Both result modals also have a `‹ Map` button, and the win modal has an `EYEBALLED IT` badge next to the `LEVEL … / SUCCESS` label after a win with the grid off. Such a level gets a yellow eye badge on its node in the world map. The lose modal's badge and reason heading change with the lose reason (the frame only shows the crates), and Hint swaps the comment line for the level's hint.

The world map nodes also show the level's tier and, on bosses, a skull, so the nodes are 20 px taller than in the frame. A box under every cleared node shows the length of the shortest winning formula; the world cards are 52 px taller to fit both. The menu has no Level Editor and Leaderboard buttons. The Settings screen has no frame: it reuses the bars, the paper and `Toggle / Grid`.

Also not in Figma: the sound button in the gameplay header, the "BOSS: hold it in" intro over the playfield, the math keyboard on touch screens, and all portrait and phone layouts (`src/ui/mobile.css`).

Layers named `OLD … (hidden)` are the old water-gun mascots. Ignore them.

Note: the playfield drawn inside `03 / Gameplay` uses a compressed x axis (it was a mockup). **The real playfield layout comes from the Maps page below.** Use the Gameplay screen only for the HUD, header, footer, input, and buttons.

## Page "Maps (20 levels)": one frame per level (1280 × 900)

| Level | Node id | Level | Node id |
|---|---|---|---|
| 1-1 First Shot | `10:181` | 3-1 Bush | `12:1636` |
| 1-2 High Urinal | `10:385` | 3-2 Slalom | `12:1848` |
| 1-3 Floor Toilet | `10:589` | 3-3 Amplitude & Period | `12:2077` |
| 1-4 Aligned Paper | `10:1007` | 3-4 Lanterns | `12:2306` |
| 1-5 Stall Divider | `10:798` | 3-5 M Gates | `12:2531` |
| 2-1 Awning | `12:838` | 4-1 Headwind | `12:2746` |
| 2-2 Beer Crate Jump | `12:638` | 4-2 Tunnel | `12:2935` |
| 2-3 Ceiling Bell | `12:1053` | 4-3 Mirror | `12:3434` |
| 2-4 Crowded Table | `12:1252` | 4-4 Spinning Fan | `12:3237` |
| 2-5 Bar Owner | `12:1450` | 4-5 The Final Toilet | `12:3626` |

Frames are in play order (difficulty rank 1 → 20). Each header shows a rank/tier chip (teal, or coral for bosses), energy, and star thresholds.
World sections: W1 `10:179`, W2 `12:636`, W3 `12:1634`, W4 `12:2744`.
The same ids are in `src/levels/figma-nodes.json`.

### Map frame anatomy (layer names)

- `Background · grid · ground`: world theme, 1-unit grid, axes, ground strip. Locked. In the game the grid lines, axes and labels are separate layers that the player can toggle together (see `docs/GAME_RULES.md > Grid toggle`).
- `Axis labels`
- `Obstacles`: one vector per obstacle, named `Obstacle / <sprite>`, at exact level coordinates.
- `Modifiers`: wind arrows + chip, mirror, spinning fan column, moving-target ghosts.
- `Target · <type>`: an instance of a `Target/*` component.
- `Collectibles`: `Collectible/Toilet paper` instances.
- `Plastic stool`, `Pee puddle`, `Mascot · peeing (censored)`: the censor box center sits exactly on the origin (0, 0).
- `DEV overlays (hide for game art)`: the solution stream, the target hitbox (red dashed) and the solution chip. **Never render these in the game.** They exist so you can check the level visually.
- The header band (y 0–90) and the hint text are documentation for the developer. In the game, the HUD from `03 / Gameplay` replaces them.

### Pixel mapping (authoritative)

```
frame: 1280 × 900   (playfield area y ∈ [90, 900])
U  = 54 px per world unit (same on both axes, so circles stay round)
px = 150 + 54·x
py = 660 − 54·y          → y = 10 at py 120, y = 0 at py 660, y = −3 (ground) at py 822
```

The renderer must use this mapping at a 1280×900 design resolution, then scale uniformly to fit the canvas (letterbox). If the code and the Figma frame disagree, the level data in `levels.json` wins. Then redraw the map (see `scripts/figma_draw_world.js`).

## Page "Maps (20 levels)": section "Map kit / components" (`7:295`)

| Component | Node id | Used for |
|---|---|---|
| Mascot/Peeing (censored) | `7:351` | player character; censor box center = stream origin at (183, 185) in a 260×300 box |
| Target/Urinal | `7:352` | target type `urinal` |
| Target/Toilet | `7:353` | target type `toilet` |
| Target/Bucket | `7:362` | target type `bucket` |
| Target/Bell | `7:363` | target type `bell` |
| Target/Golden toilet | `7:364` | target type `golden-toilet` (final boss, moves up/down) |
| Collectible/Toilet paper | `7:370` | collectibles |
| Deco/Fly | `7:377` | flies around targets |
| Deco/Plastic stool | `7:385` | the mascot stands on it (visual only) |
| Deco/Pee puddle | `7:389` | puddle under the stool, splashes |

Export every component above as SVG into `src/assets/sprites/` (file name = component name in kebab-case, e.g. `target-urinal.svg`). Obstacles are simple shapes. Draw them in code following `docs/ART_DIRECTION.md`, don't export them.

## How Claude Code should read Figma

1. `get_screenshot` on the frame for a visual reference.
2. `get_design_context` / `get_metadata` for structure and exact positions.
3. `get_variable_defs` for colors/fonts (if variables exist). Otherwise use `docs/ART_DIRECTION.md`.
4. `download_assets` to export component SVGs.
