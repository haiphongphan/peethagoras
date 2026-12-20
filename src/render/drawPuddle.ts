import type { Level, Simulation } from '../engine/types.ts'
import { toPx, UNIT } from './camera.ts'
import type { PixelRect } from './camera.ts'
import type { Ctx } from './canvas.ts'
import { clamp, easeOut, fallTime, surfaceBelow } from './fluid.ts'
import { SPLASH_LIFE } from './particles.ts'
import { SPRITES } from './sprites.ts'
import type { Sprites } from './sprites.ts'

/** A puddle under the place of a miss. Design pixels and seconds. */
export interface Puddle {
  /** Center of the full-grown puddle */
  x: number
  /** The surface it lies on */
  y: number
  /** Full-grown width */
  width: number
  /** Seconds after the stream has stopped when the first drop lands and the puddle starts to spread. */
  delay: number
}

const MAX_WIDTH = 190
/** The drawing has some empty space at both ends. */
const DRAWN_SHARE = 0.82
const SPREAD_TIME = 0.7
const START_SHARE = 0.2
/** Upper limit for the wait before the result modal opens, in seconds. */
const MAX_SETTLE_TIME = 1.6

export function createPuddle(level: Level, { path, result, reason }: Simulation): Puddle | null {
  if (result === 'win' || reason === 'out') return null
  // The last point is already inside what was hit. The one before it is still in the open.
  const from = path[path.length - 2] ?? path[0]!
  const surface = surfaceBelow(level, from)
  const start = toPx(from)
  const left = toPx({ x: surface.x1, y: 0 }).x
  const right = toPx({ x: surface.x2, y: 0 }).x
  // Does not hang over the edge of a crate
  const width = Math.min(MAX_WIDTH, ((surface.x2 - surface.x1) * UNIT) / DRAWN_SHARE)
  const reach = (width * DRAWN_SHARE) / 2
  const { y } = toPx({ x: 0, y: surface.y })
  return { x: clamp(start.x, left + reach, right - reach), y, width, delay: fallTime(y - start.y) }
}

/** `age` is the time since the stream has stopped. */
export function puddleRect({ x, y, width, delay }: Puddle, age: number): PixelRect | null {
  if (age < delay) return null
  const w = width * (START_SHARE + (1 - START_SHARE) * easeOut((age - delay) / SPREAD_TIME))
  const h = (w * SPRITES.puddle.h) / SPRITES.puddle.w
  return { x: x - w / 2, y: y - h / 2, w, h }
}

export function drawPuddle(ctx: Ctx, sprites: Sprites, puddle: Puddle, age: number): void {
  const rect = puddleRect(puddle, age)
  if (rect) ctx.drawImage(sprites.puddle, rect.x, rect.y, rect.w, rect.h)
}

/** Seconds between the end of the stream and the result modal: the splash finishes and the puddle spreads. */
export function settleTime(puddle: Puddle | null): number {
  return puddle ? clamp(puddle.delay + SPREAD_TIME, SPLASH_LIFE, MAX_SETTLE_TIME) : SPLASH_LIFE
}
