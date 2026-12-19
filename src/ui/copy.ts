import type { Difficulty, LoseReason, Simulation } from '../engine/types.ts'

/** Player-facing English copy. Source: docs/ART_DIRECTION.md > Copy glossary. */
export const COPY = {
  gridOn: 'GRID ON',
  gridOff: 'GRID OFF',
  gridTooltip: 'Real ones eyeball it.',
  energy: 'BLADDER PRESSURE',
  world: 'WORLD',
  boss: 'BOSS',
  // The wide gaps are part of the Figma layout.
  inputLabel: '01   /   WRITE YOUR PEE FUNCTION',
  preview: 'PREVIEW',
  clear: 'Clear',
  fire: 'PISS!',
  winTitle: 'BULLSEYE PISS!',
  winSub: 'Not a single drop on the floor.',
  loseTitle: 'Missed. Gross!',
} as const

/** Source: docs/ART_DIRECTION.md > World themes. */
export const WORLD_NAMES: Record<number, string> = {
  1: 'Dorm Restroom',
  2: 'Street Beer Bar',
  3: 'City Park',
  4: 'Stadium',
}

/** Rank and tier as on the Figma maps: "#7 EASY", "#10 MEDIUM BOSS". */
export function tierText({ rank, tier, boss }: Difficulty): string {
  return `#${rank} ${tier.toUpperCase()}${boss ? ` ${COPY.boss}` : ''}`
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

const HIT = 'hit '

const isHit = (reason: LoseReason): reason is `hit ${string}` => reason.startsWith(HIT)

export function loseText({ reason, path }: Simulation): string {
  if (reason === null) return ''
  if (!isHit(reason)) return REASONS[reason]
  const sprite = reason.slice(HIT.length)
  const x = path[path.length - 1]?.x ?? 0
  return `Splashed ${SPRITE_NAMES[sprite] ?? sprite} at x = ${x.toFixed(1)}`
}
