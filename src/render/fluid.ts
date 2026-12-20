import { WORLD } from '../engine/constants.ts'
import type { Level, Point } from '../engine/types.ts'

/** Design pixels per second squared, for everything that falls on the playfield. Decoration only. */
export const GRAVITY = 900

/** Seconds that a drop needs to fall the given number of design pixels from rest. */
export const fallTime = (distance: number): number => Math.sqrt((2 * Math.max(0, distance)) / GRAVITY)

/** A fixed "random" number from 0 to 1 for drop number i, so that a replay always looks the same. */
export function noise(i: number): number {
  const value = Math.sin(i * 127.1 + 11.7) * 43758.5453
  return value - Math.floor(value)
}

export const clamp = (value: number, low: number, high: number): number => Math.max(low, Math.min(high, value))

/** Fast start, soft landing. Takes and returns 0 to 1. */
export const easeOut = (k: number): number => 1 - (1 - clamp(k, 0, 1)) ** 3

/** Flat top, in world units. The ground has no ends. */
export interface Surface {
  y: number
  x1: number
  x2: number
}

/** What a drop that falls from the given point lands on: the highest box below it, or the ground. */
export function surfaceBelow(level: Level, { x, y }: Point): Surface {
  let surface: Surface = { y: WORLD.yMin, x1: -Infinity, x2: Infinity }
  for (const obstacle of level.obstacles) {
    if (obstacle.type !== 'rect') continue
    const { x1, x2, y2 } = obstacle
    if (x1 <= x && x <= x2 && y2 <= y && y2 > surface.y) surface = { y: y2, x1, x2 }
  }
  return surface
}
