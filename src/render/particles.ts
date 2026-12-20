import type { Point } from '../engine/types.ts'
import { toPx } from './camera.ts'
import { drawDrop, drawEllipse, drawLine, drawPolygon } from './canvas.ts'
import type { Ctx } from './canvas.ts'
import { easeOut, fallTime, GRAVITY, noise } from './fluid.ts'
import type { Playback, Stop } from './playback.ts'
import { COLORS } from './themes.ts'

// Everything here is a pure function of time, so a replay always looks the same. Units: design pixels, seconds.

/** A drop in the air. */
export interface Drop extends Point {
  size: number
}

/** The small ring that a drop leaves for a moment where it lands. */
export interface Landing extends Point {
  /** 0 to 1 */
  progress: number
}

const LANDING_LIFE = 0.28

const SPLASH_DROPS = 16
/** Seconds */
export const SPLASH_LIFE = 0.9
const SPLASH_SPEED = 330
/** Half of the angle into which the drops fly, in radians. */
const SPLASH_SPREAD = 1.15
const SPLAT_SPIKES = 11
const SPLAT_RADIUS = 26
const SPLAT_GROWTH = 0.12

const POUR_DROPS = 9
const POUR_INTERVAL = 0.06

/** Pee that runs down on an obstacle: offset from the splat and full length. */
const DRIBBLES = [
  { dx: -13, length: 46 },
  { dx: 1, length: 78 },
  { dx: 14, length: 34 },
]
const DRIBBLE_TIME = 0.8
/** Shorter ones hide behind the splat. */
const MIN_DRIBBLE = 16

/** Drops that fall off the stream at the given time. */
export function dripPositions({ drips }: Pick<Playback, 'drips'>, elapsed: number): Drop[] {
  return drips.flatMap(({ time, point, size, period, floorY }) => {
    if (elapsed < time) return []
    const age = (elapsed - time) % period
    const { x, y } = toPx(point)
    const drop = { x, y: y + size + (GRAVITY * age * age) / 2, size }
    return drop.y < floorY ? [drop] : []
  })
}

export function dripLandings({ drips }: Pick<Playback, 'drips'>, elapsed: number): Landing[] {
  return drips.flatMap(({ time, point, size, period, floorY }) => {
    const { x, y } = toPx(point)
    const landed = elapsed - time - fallTime(floorY - y - size)
    const progress = (landed % period) / LANDING_LIFE
    return landed >= 0 && progress < 1 ? [{ x, y: floorY, progress }] : []
  })
}

/** Small drops that the tip has thrown off. */
export function sprayPositions({ spray }: Pick<Playback, 'spray'>, elapsed: number): Drop[] {
  return spray.flatMap(({ time, point, velocity, size, floorY }) => {
    const age = elapsed - time
    if (age < 0) return []
    const { x, y } = toPx(point)
    const drop = { x: x + velocity.x * age, y: y + velocity.y * age + (GRAVITY * age * age) / 2, size }
    return drop.y < floorY ? [drop] : []
  })
}

function drawLanding(ctx: Ctx, { x, y, progress }: Landing): void {
  ctx.save()
  ctx.globalAlpha = 1 - progress
  drawEllipse(ctx, x, y, 5 + 13 * progress, 2 + 3 * progress, { fill: COLORS.pee, stroke: COLORS.peeEdge, lineWidth: 2 })
  ctx.restore()
}

export function drawDrips(ctx: Ctx, playback: Playback, elapsed: number): void {
  for (const landing of dripLandings(playback, elapsed)) drawLanding(ctx, landing)
  for (const drop of sprayPositions(playback, elapsed)) drawDrop(ctx, drop, drop.size)
  for (const drop of dripPositions(playback, elapsed)) drawDrop(ctx, drop, drop.size)
}

/** Drops that bounce back from where the stream came, and a bit up. `age` is the time since it has stopped. */
export function splashPositions({ point, direction, floorY }: Stop, age: number): Drop[] {
  if (age > SPLASH_LIFE) return []
  const center = toPx(point)
  // The upward part is bigger, so the sum is never zero.
  const back = Math.atan2(direction.y * 0.6 - 0.9, -direction.x * 0.6)
  return Array.from({ length: SPLASH_DROPS }, (_, i) => {
    const angle = back + SPLASH_SPREAD * ((2 * i) / (SPLASH_DROPS - 1) - 1)
    const speed = SPLASH_SPEED * (0.45 + 0.55 * noise(i))
    return {
      x: center.x + speed * Math.cos(angle) * age,
      y: center.y + speed * Math.sin(angle) * age + (GRAVITY * age * age) / 2,
      size: 3 + 4.5 * noise(i + 50),
    }
  }).filter(({ y }) => y < Math.max(floorY, center.y))
}

function drawSplat(ctx: Ctx, { x, y }: Point, age: number): void {
  const grown = SPLAT_RADIUS * Math.min(1, age / SPLAT_GROWTH)
  const spikes = Array.from({ length: 2 * SPLAT_SPIKES }, (_, i) => {
    const angle = (i * Math.PI) / SPLAT_SPIKES
    const radius = grown * (i % 2 === 1 ? 0.5 : i % 4 === 0 ? 1 : 0.75)
    return [x + radius * Math.cos(angle), y + radius * Math.sin(angle)] as const
  })
  ctx.lineJoin = 'round'
  drawPolygon(ctx, spikes, { fill: COLORS.pee, stroke: COLORS.peeEdge })
  ctx.lineJoin = 'miter'
}

function drawDribbles(ctx: Ctx, { point, floorY }: Stop, age: number): void {
  const { x, y } = toPx(point)
  const grown = easeOut(age / DRIBBLE_TIME)
  ctx.lineCap = 'round'
  for (const { dx, length } of DRIBBLES) {
    const end = Math.min(length * grown, floorY - y)
    if (end < MIN_DRIBBLE) continue
    const line = [[x + dx, y], [x + dx, y + end]] as const
    drawLine(ctx, line, COLORS.peeEdge, 11)
    drawLine(ctx, line, COLORS.pee, 6)
  }
  ctx.lineCap = 'butt'
}

/** What falls from the end of a missed stream and fills the puddle. */
export function pourPositions({ point, floorY }: Stop, age: number): Drop[] {
  const { x, y } = toPx(point)
  return Array.from({ length: POUR_DROPS }, (_, i) => ({ i, fallen: age - i * POUR_INTERVAL })).flatMap(
    ({ i, fallen }) => {
      const drop = { x: x + 22 * (noise(i + 300) - 0.5), y: y + (GRAVITY * fallen * fallen) / 2, size: 4 + 4 * noise(i + 400) }
      return fallen >= 0 && drop.y < floorY ? [drop] : []
    },
  )
}

/** Everything at the point where the stream stops. `age` is the time since it got there. */
export function drawSplash(ctx: Ctx, { stop, puddle }: Playback, age: number): void {
  if (stop.solid) drawDribbles(ctx, stop, age)
  if (puddle) for (const drop of pourPositions(stop, age)) drawDrop(ctx, drop, drop.size)
  drawSplat(ctx, toPx(stop.point), age)
  for (const drop of splashPositions(stop, age)) drawDrop(ctx, drop, drop.size)
}
