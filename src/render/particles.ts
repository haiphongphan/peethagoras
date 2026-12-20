import { WORLD } from '../engine/constants.ts'
import type { Point } from '../engine/types.ts'
import { toPx } from './camera.ts'
import { drawDrop, drawPolygon } from './canvas.ts'
import type { Ctx } from './canvas.ts'
import type { Playback } from './playback.ts'
import { COLORS } from './themes.ts'

// Everything here is a pure function of time, so a replay always looks the same. Units: design pixels, seconds.
const GRAVITY = 900
const DRIP_PERIOD = 1.6
const DRIP_SIZE = 7
const GROUND_Y = toPx({ x: 0, y: WORLD.yMin }).y

const SPLASH_DROPS = 11
/** Seconds */
export const SPLASH_LIFE = 0.9
const SPLASH_SPEED = 260
const SPLAT_SPIKES = 11
const SPLAT_RADIUS = 24
const SPLAT_GROWTH = 0.12

/** Drops that are in the air at the given time. */
export function dripPositions({ drips }: Playback, elapsed: number): Point[] {
  return drips.flatMap(({ time, point }) => {
    if (elapsed < time) return []
    const age = (elapsed - time) % DRIP_PERIOD
    const { x, y } = toPx(point)
    const drop = { x, y: y + DRIP_SIZE + (GRAVITY * age * age) / 2 }
    return drop.y < GROUND_Y ? [drop] : []
  })
}

export function drawDrips(ctx: Ctx, playback: Playback, elapsed: number): void {
  for (const drop of dripPositions(playback, elapsed)) drawDrop(ctx, drop, DRIP_SIZE)
}

/** Splat and flying drops at the point where the stream stops. `age` is the time since it got there. */
export function drawSplash(ctx: Ctx, stop: Point, age: number): void {
  const center = toPx(stop)
  const grown = SPLAT_RADIUS * Math.min(1, age / SPLAT_GROWTH)
  const spikes = Array.from({ length: 2 * SPLAT_SPIKES }, (_, i) => {
    const angle = (i * Math.PI) / SPLAT_SPIKES
    const radius = grown * (i % 2 === 1 ? 0.5 : i % 4 === 0 ? 1 : 0.75)
    return [center.x + radius * Math.cos(angle), center.y + radius * Math.sin(angle)] as const
  })
  ctx.lineJoin = 'round'
  drawPolygon(ctx, spikes, { fill: COLORS.pee, stroke: COLORS.peeEdge })
  ctx.lineJoin = 'miter'

  if (age > SPLASH_LIFE) return
  for (let i = 0; i < SPLASH_DROPS; i++) {
    const angle = Math.PI * (1.1 + (0.8 * i) / (SPLASH_DROPS - 1))
    const speed = SPLASH_SPEED * (0.7 + 0.3 * (i % 3) * 0.5)
    const x = center.x + speed * Math.cos(angle) * age
    const y = center.y + speed * Math.sin(angle) * age + (GRAVITY * age * age) / 2
    if (y < GROUND_Y) drawDrop(ctx, { x, y }, 4 + (i % 3))
  }
}
