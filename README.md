# Peethagoras

*Math, but make it piss.*

A 2D puzzle game for the browser. You type a function `f(x)`, and a cartoon character's pee stream follows its graph. Hit the toilet, miss everything else.

![Level 2-2: a parabola jumps over a stack of beer crates](docs/screenshot.png)

- 20 levels in 4 worlds, from a constant to wind, mirrors and a moving golden toilet
- Every world ends with a boss that leaves you little pee to waste
- Works on desktop and on phones, with its own math keyboard on touch screens
- No account and no server: progress is saved in your browser

## How to play

1. Type a function, e.g. `-0.3x^2 + 2.2x`. The stream starts at the character, so `f(0)` must be 0.
2. Press **PISS!** (or Enter).
3. Reach the target before the bladder is empty. Longer curves use more pee.

| Stars | For |
|---|---|
| ⭐ | Hitting the target |
| ⭐⭐ | Also using little pee |
| ⭐⭐⭐ | Also collecting all toilet paper or, in levels without any, using a short formula |

One star unlocks the next level. Switch the grid off with `G` and win to earn the **EYEBALLED IT** badge.

### What you can type

| | |
|---|---|
| Operators | `+ - * / ^`, parentheses, `2x`, `2sin(x)` |
| Functions | `sin cos tan asin acos atan abs sqrt log exp floor ceil min max` |
| Constants | `pi`, `e` |
| Pieces | `x < 3 ? x : 3` |
| Decimals | `0.25` or `0,25`. Inside `min`, `max` and `log` use a point, because a comma separates the values there. |

The exact rules are in [docs/GAME_RULES.md](docs/GAME_RULES.md).

## Development

You need Node.js 22.18 or newer.

```bash
npm install
npm run dev
```

| Command | Does |
|---|---|
| `npm run dev` | Starts the dev server. Add `-- --host` to open the game on a phone in the same Wi-Fi. |
| `npm run build` | Type-checks and builds into `dist/` |
| `npm run preview` | Serves the build locally |
| `npm run test` | Runs the tests |
| `npm run lint` | Runs ESLint |
| `npm run verify:levels` | Plays the sample solution of every level. Must print `ALL OK`. |

Built with Vite, TypeScript, React, Canvas 2D, mathjs, KaTeX and zustand.

### Where things are

| Folder | Holds |
|---|---|
| `src/engine/` | The rules: parsing, simulation, collisions, stars. Pure TypeScript, no DOM. |
| `src/render/` | Draws the playfield on a canvas. Only replays what the engine has computed. |
| `src/ui/` | React screens, styles and all player-facing text |
| `src/audio/` | Sounds, made with Web Audio |
| `src/store/` | Game state, progress and settings |
| `src/levels/` | The 20 levels |
| `scripts/` | Level generator and verifier |

Level data comes from `scripts/build_levels.py`. Do not tune energy, stars or difficulty by hand in `levels.json`.

More: [art direction and copy](docs/ART_DIRECTION.md) · [Figma map](docs/FIGMA.md) · [roadmap](docs/ROADMAP.md)

## Deployment

The build is a static site, so any static host works. On [Vercel](https://vercel.com), import the repository and keep the detected settings (framework Vite, build command `npm run build`, output `dist`). It needs no environment variables and no rewrites, because the screens live in the URL hash.

After that, every push to `main` goes live, and every pull request gets a preview link.

## Fonts

[Fredoka](src/assets/fonts/fredoka-OFL.txt) and [JetBrains Mono](src/assets/fonts/jetbrains-mono-OFL.txt), both under the SIL Open Font License.
