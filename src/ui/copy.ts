import { formulaLength } from '../engine/scoring.ts'
import type { Difficulty, Level, LoseReason, Simulation } from '../engine/types.ts'
import { STARS_PER_LEVEL } from '../store/progress.ts'
import type { WorldStatus } from '../store/progress.ts'

/** Player-facing English copy. Source: docs/ART_DIRECTION.md > Copy glossary. A test compares the two. */
export const COPY = {
  gameName: 'Peethagoras',
  tagline: 'Math, but make it piss.',
  // The wide gaps here and below are part of the Figma layout.
  menuHeader: 'A PISSING CONTEST     /     BUT WITH MATH',
  menuBadge: '01   /   BLADDER ARCADE',
  play: 'Play',
  settings: 'Settings',
  howToPlay: 'How to play?',
  howWriteTitle: 'Write a function',
  howWrite: 'Type f(x) and press PISS! The pee follows the graph: x is how far, y is how high.',
  howStartTitle: 'Start at zero',
  howStart: 'The pee starts at the dude, where x and y are 0. So f(0) must be 0.',
  howAimTitle: 'Hit the bowl',
  howAim: 'Keep the pee off the obstacles and the floor, and inside the map.',
  howBladderTitle: 'Mind your bladder',
  howBladder: 'Longer curves use more pee. Once BLADDER PRESSURE is empty, you run dry.',
  howStarsTitle: 'Earn stars',
  howStars: '1 star: hit the bowl. 2 stars: also use little pee. 3 stars: also grab all the toilet paper, or keep the formula short if there is none.',
  howExamples: 'Shapes to try',
  howLine: 'Line',
  howArc: 'Arc',
  howWave: 'Wave',
  howSyntax: 'What you can type',
  howOperators: 'Math',
  howFunctions: 'Functions',
  howConstants: 'Constants',
  howDecimals: 'Decimals',
  howPieces: 'If ? then : else',
  speechBubble: 'GOTTA PEE!!!',
  mascotCallout: 'THE GOLDEN THRONE',
  menuFooter: '✦   AIM WITH ALGEBRA, NOT WITH HOPE',
  footer: "DON'T PISS ON THE CRATES.",
  backToMenu: '‹  Menu',
  backToMap: '‹  Map',
  mapLabel: 'CAMPAIGN  /  FIELD GUIDE',
  mapTitle: 'World Map',
  stars: 'STARS',
  routeLabel: '✦  THE PEE TRAIL',
  mapMotto: 'Earn stars. Hold it in. Unlock the next toilet.',
  nextUp: 'NEXT UP',
  locked: 'locked',
  shortestFormula: 'Shortest formula',
  lockedLevel: 'Hold it. Clear the previous level first.',
  gridOn: 'GRID ON',
  gridOff: 'GRID OFF',
  gridTooltip: 'Real ones eyeball it.',
  grid: 'Grid',
  gridInfo: 'Lines, axes and numbers on the playfield. Shortcut: G',
  gridBrag: 'Win with it off to earn the EYEBALLED IT badge.',
  soundOn: 'SOUND ON',
  soundOff: 'SOUND OFF',
  sound: 'Sound',
  soundInfo: 'Splashing, jingles and shame.',
  playfield: 'Playfield',
  keyboard: 'Math keyboard',
  keyLeft: 'Cursor left',
  keyRight: 'Cursor right',
  keyDelete: 'Delete',
  energy: 'BLADDER PRESSURE',
  world: 'WORLD',
  level: 'LEVEL',
  boss: 'BOSS',
  bossInfo: 'BOSS: hold it in',
  inputLabel: '01   /   WRITE YOUR PEE FUNCTION',
  preview: 'PREVIEW',
  clear: 'Clear',
  fire: 'PISS!',
  winTitle: 'BULLSEYE PISS!',
  winSub: 'Not a single drop on the floor.',
  loseSub: 'Somebody has to mop that up. Not you, though.',
  loseHeader: 'FLOOR IS WET',
  tryAgain: 'TRY AGAIN',
  hint: 'Hint',
  winHeader: 'BLADDER EMPTIED',
  winBadge: '✦  BOWL HIT',
  success: 'SUCCESS',
  eyeballed: 'EYEBALLED IT',
  peeUsed: 'Pee used',
  formulaLength: 'Formula length',
  next: 'Next',
  retry: 'Retry',
  share: 'Share',
  loseTitle: 'Missed. Gross!',
} as const

/** Source: docs/ART_DIRECTION.md > World themes. */
export const WORLD_NAMES: Record<number, string> = {
  1: 'Dorm Restroom',
  2: 'Street Beer Bar',
  3: 'City Park',
  4: 'Stadium',
}

export const WORLD_TAGLINES: Record<number, string> = {
  1: 'THE URINAL TRIALS',
  2: 'THE CRATE SOAKER',
  3: 'THE BUSH WATERER',
  4: 'THE FINAL FLUSH',
}

export const WORLD_STATUS: Record<WorldStatus, string> = {
  cleared: 'CLEARED',
  current: 'CURRENT WORLD',
  locked: 'LOCKED',
}

/** Footers: "4 WORLDS   /   20 PUZZLES". */
export function contentText(levels: readonly Level[], noun: 'PUZZLES' | 'LEVELS'): string {
  return `${new Set(levels.map(({ world }) => world)).size} WORLDS   /   ${levels.length} ${noun}`
}

/** Rank and tier as on the Figma maps: "#7 EASY", "#10 MEDIUM BOSS". */
export function tierText({ rank, tier, boss }: Difficulty): string {
  return `#${rank} ${tier.toUpperCase()}${boss ? ` ${COPY.boss}` : ''}`
}

/** Label on the result modals: "LEVEL 2-2   /   SUCCESS". */
export function resultLabel({ id }: Level, outcome: string): string {
  return `${COPY.level} ${id}   /   ${outcome}`
}

/** For screen readers: "2 of 3 stars". */
export function starsText(stars: number): string {
  return `${stars} of ${STARS_PER_LEVEL} stars`
}

/** "13 chars", counted the same way as for the third star. */
export function lengthText(expr: string): string {
  return charsText(formulaLength(expr))
}

export function charsText(length: number): string {
  return `${length} ${length === 1 ? 'char' : 'chars'}`
}

const SPRITE_NAMES: Record<string, string> = {
  crates: 'a crate',
  awning: 'the awning',
  stall: 'the stall divider',
  glass: 'the glass',
  shelf: 'the shelf',
  counter: 'the counter',
  pipe: 'a pipe',
  bush: 'the bush',
  branch: 'a branch',
  pole: 'a pole',
  gate: 'a gate',
  wall: 'the wall',
  barrier: 'the barrier',
  fan: 'the ceiling fan',
  lamp: 'the lamp',
  uncle: 'a drunk uncle',
  lantern: 'a lantern',
}

const REASONS: Record<Exclude<LoseReason, `hit ${string}`>, string> = {
  start: 'The stream must start at the character (f(0) = 0).',
  undefined: 'Pee broke mid-air (graph undefined)',
  discontinuity: 'Pee broke mid-air (graph jumps)',
  energy: 'Ran dry (out of bladder)',
  ground: 'Watered the floor',
  out: 'Peed off the map',
  fan: 'The fan said no',
}

const LOSE_BADGES: Record<Exclude<LoseReason, `hit ${string}`>, string> = {
  start: 'BAD AIM',
  undefined: 'BROKEN STREAM',
  discontinuity: 'BROKEN STREAM',
  energy: 'DRY BLADDER',
  ground: 'WET FLOOR',
  out: 'LOST STREAM',
  fan: 'WET FAN',
}

const HIT = 'hit '

/** Badge on the lose modal. Figma only has the crates: "!  WET CRATES". */
export function loseBadge(reason: LoseReason): string {
  return `!  ${isHit(reason) ? `WET ${reason.slice(HIT.length).toUpperCase()}` : LOSE_BADGES[reason]}`
}

/** Heading of the reason. A stream that hit nothing is no collision. */
export function loseHeading(reason: LoseReason): string {
  return isHit(reason) || reason === 'fan' || reason === 'ground' ? 'PEE COLLISION' : 'PEE FAILURE'
}

const isHit = (reason: LoseReason): reason is `hit ${string}` => reason.startsWith(HIT)

export function loseText({ reason, path }: Simulation): string {
  if (reason === null) return ''
  if (!isHit(reason)) return REASONS[reason]
  const sprite = reason.slice(HIT.length)
  const x = path[path.length - 1]?.x ?? 0
  return `Splashed ${SPRITE_NAMES[sprite] ?? sprite} at x = ${x.toFixed(1)}`
}
