# Art direction: crude, silly, never explicit

The tone is Piss Legends: toilet humor, cheeky copy, cartoon gross-out. The limits:
- The mascot's crotch is **always** covered by the pink/grey pixel censor box. No anatomy, ever.
- The stream is a cartoon yellow ribbon, not a realistic liquid.
- Gross = puddles, drips, flies, stink lines, wet pants. Never sexual.

## Palette

| Token | Hex | Use |
|---|---|---|
| `--navy` | `#1D3557` | outlines (3 px), header bars, text |
| `--cream` | `#FFFBEE` | panels, light text on navy |
| `--teal` | `#2EC4B6` | accents, mascot hoodie |
| `--coral` | `#FF6B6B` | danger, crates, stool |
| `--pee` | `#FFD52E` | stream fill, puddles, primary button |
| `--pee-edge` | `#C8921A` | stream outline |
| `--pee-shine` | `#FFF6B3` | 2.5 px highlight on top of the stream |
| `--stink` | `#8DB33A` | stink lines |
| `--censor-a/b` | `#F48FB1` / `#9E9E9E` | censor mosaic |

**Stream:** three strokes on the same path, round caps and joins: edge 15 px, pee 9 px, shine 2.5 px offset 2 px up. Add drips (teardrops) falling from the stream every ~3 world units, plus a splash at the stop point. On a miss, show a yellow splash on the obstacle. While aiming again, the missed path stays as a faded dashed edge-colored line until the next shot.

## Fonts
- Titles / buttons: **Fredoka SemiBold**
- Labels, numbers, formula input: **JetBrains Mono Medium**

## World themes (map backgrounds)

| World | bg | grid | ground | Decoration |
|---|---|---|---|---|
| 1 Dorm Restroom | `#F2F8FC` | `#C9DDEA` | `#D6E8F2` tiles, grout `#AFCBDC` | tiled floor |
| 2 Street Beer Bar | `#FFF3DE` | `#EBD5AE` | `#B9B2A6` concrete | string lights along the top |
| 3 City Park | `#EAF6F0` | `#CFE5D6` | `#7CC46A` grass, tufts `#5DA651` | sun, clouds |
| 4 Stadium | `#E9EEF9` | `#CBD5EA` | `#3FA34D` turf, white line | floodlight beams |

## Obstacle sprites (draw in code, 3 px navy outline, radius 4–6)

| sprite | Look |
|---|---|
| `crates` | red `#E5484D` stack, one cell per ~1×1.4 units, inner `#FF6B6B`, dark handle slot `#8E2C3A` |
| `awning` | red/cream vertical stripes, ~0.5 unit wide |
| `stall` | light blue panel `#BFD7EA` |
| `glass` | `#BDEBF5` at 75% opacity, white highlight line |
| `shelf`, `counter` | wood `#B07A4A` with a darker top lip `#8A5A33` |
| `pipe` | grey `#9AA7B5` pill |
| `bush` | green `#5DBB63` block with a lumpy top of circles `#6FCF6F` |
| `branch` | brown trunk + green leaf circles at the bottom end |
| `pole` | cream pole with red bands every 0.5 unit |
| `gate` | teal `#2EC4B6` bar |
| `wall` | brick `#C8553D`, mortar lines `#8E3A2A` |
| `barrier` | yellow/navy vertical hazard stripes |
| `fan` (2-4) | ceiling fan: grey rod + disc at the bottom |
| `lamp` (circle) | yellow bulb with a soft glow, hangs on a cord from the top |
| `uncle` (circle) | sleepy drunk face, blush cheeks |
| `lantern` (circle) | red paper lantern with gold caps, on a cord |

The Figma maps page shows every sprite in context. Match it.

## Copy glossary (English, crude)

| Where | Text |
|---|---|
| Game name | **Peethagoras** |
| Tagline | Math, but make it piss. (alt: Write a function. Piss with precision.) |
| Fire button | PISS! |
| Grid toggle | GRID ON / GRID OFF (tooltip: "Real ones eyeball it.") |
| No-grid win badge | EYEBALLED IT |
| Tiers | Tutorial · Easy · Medium · Hard · Final (boss levels: "BOSS: hold it in") |
| Locked level | Hold it. Clear the previous level first. |
| Energy label | BLADDER PRESSURE |
| Input label | 01 / WRITE YOUR PEE FUNCTION |
| Win title / sub | BULLSEYE PISS! / Not a single drop on the floor. |
| Lose title / sub | Missed. Gross! / Somebody has to mop that up. Not you, though. |
| Lose reasons | `Splashed a crate at x = 5.2` · `Pee broke mid-air (graph undefined)` · `Ran dry (out of bladder)` · `Watered the floor` · `Peed off the map` · `The fan said no` |
| Footer | DON'T PISS ON THE CRATES. |
| Speech bubble (menu) | GOTTA PEE!!! |

Vietnamese translations can come later through `vi` strings. Keep the same tone.
