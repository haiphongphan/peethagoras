import { segmentHitsCircle } from '../engine/collision.ts'
import { COLLECTIBLE_RADIUS, WORLD } from '../engine/constants.ts'
import type { Level, Point, Simulation } from '../engine/types.ts'
import { toPx } from './camera.ts'
import { fallTime, noise, surfaceBelow } from './fluid.ts'
import { createPuddle } from './drawPuddle.ts'
import type { Puddle } from './drawPuddle.ts'

/** A spot of the stream where drops fall off. Points are world units, everything else design pixels and seconds. */
export interface Drip {
  time: number
  point: Point
  size: number
  /** Seconds between two drops. Longer than the highest fall, so that every drop lands. */
  period: number
  /** Where the drops land, in design pixels. */
  floorY: number
}

/** A small drop that the tip of the stream throws off. It falls once. */
export interface SprayDrop {
  time: number
  point: Point
  velocity: Point
  size: number
  floorY: number
}

/** The place where the stream stops. */
export interface Stop {
  point: Point
  /** Unit vector in which the stream came in, in world axes (y up). */
  direction: Point
  /** Hit something solid, so that pee runs down on it. */
  solid: boolean
  floorY: number
}

/** A finished simulation, prepared for replaying. All times are engine seconds since the shot. */
export interface Playback {
  path: Point[]
  timeline: number[]
  duration: number
  won: boolean
  /** When each collectible is picked up, or Infinity. Same order as level.collectibles. */
  pickups: number[]
  /** Where and when drops start to fall off the stream. */
  drips: Drip[]
  spray: SprayDrop[]
  stop: Stop
  /** null after a win (the bowl takes it all) and after a stream that left the map. */
  puddle: Puddle | null
}

/** World units of stream between two drips. */
const DRIP_SPACING = 3
/** World units of stream between two spray drops. */
const SPRAY_SPACING = 0.5
/** Design pixels per second */
const SPRAY_SPEED = 90
/** Seconds of stream that are used to measure its direction. */
const DIRECTION_SPAN = 0.02

/** Index of the last path point reached at time t. */
function lastIndexAt(timeline: readonly number[], t: number): number {
  let low = 0
  let high = timeline.length - 1
  while (low < high) {
    const middle = Math.ceil((low + high) / 2)
    if (timeline[middle]! <= t) low = middle
    else high = middle - 1
  }
  return low
}

type Track = Pick<Playback, 'path' | 'timeline'>

/** Position of the tip of the stream at time t. */
export function tipAt({ path, timeline }: Track, t: number): Point {
  const i = lastIndexAt(timeline, t)
  const p = path[i]!
  const q = path[i + 1]
  if (!q || t <= timeline[i]!) return p
  const k = (t - timeline[i]!) / (timeline[i + 1]! - timeline[i]!)
  return { x: p.x + k * (q.x - p.x), y: p.y + k * (q.y - p.y) }
}

/** The part of the stream that is already out at time t. */
export function visiblePath(track: Track, t: number): Point[] {
  return [...track.path.slice(0, lastIndexAt(track.timeline, t) + 1), tipAt(track, t)]
}

/** Unit vector in which the stream flows just before time t. */
export function directionAt(track: Track, t: number): Point {
  const from = tipAt(track, t - DIRECTION_SPAN)
  const to = tipAt(track, t)
  const length = Math.hypot(to.x - from.x, to.y - from.y)
  return length > 0 ? { x: (to.x - from.x) / length, y: (to.y - from.y) / length } : { x: 1, y: 0 }
}

/** When each collectible of the level is picked up, or Infinity. */
export function pickupTimes(level: Level, { path, timeline }: Track): number[] {
  return level.collectibles.map(({ x, y }) => {
    const circle = { cx: x, cy: y, r: COLLECTIBLE_RADIUS }
    const i = path.findIndex((point, index) => index > 0 && segmentHitsCircle(path[index - 1]!, point, circle))
    return timeline[i] ?? Infinity
  })
}

/** Calls `create` for every `spacing` world units of stream. */
function every<T>(spacing: number, duration: number, create: (time: number, k: number) => T): T[] {
  const interval = spacing / WORLD.streamSpeed
  const items: T[] = []
  for (let k = 1; k * interval < duration; k++) items.push(create(k * interval, k))
  return items
}

export function createPlayback(level: Level, simulation: Simulation): Playback {
  const { path, timeline, result, reason } = simulation
  const track = { path, timeline }
  const duration = timeline[timeline.length - 1] ?? 0
  const floorBelow = (point: Point): number => toPx({ x: point.x, y: surfaceBelow(level, point).y }).y

  const drips = every(DRIP_SPACING, duration, (time, k): Drip => {
    const point = tipAt(track, time)
    const floorY = floorBelow(point)
    const period = Math.max(1.5 + 0.6 * noise(k), fallTime(floorY - toPx(point).y))
    return { time, point, size: 5.5 + 3 * noise(k + 0.5), period, floorY }
  })

  const spray = every(SPRAY_SPACING, duration, (time, k): SprayDrop => {
    const point = tipAt(track, time)
    const direction = directionAt(track, time)
    const sideways = (noise(k + 100) - 0.5) * SPRAY_SPEED
    return {
      time,
      point,
      velocity: {
        x: direction.x * SPRAY_SPEED - direction.y * sideways,
        y: -direction.y * SPRAY_SPEED - direction.x * sideways,
      },
      size: 2.5 + 2.5 * noise(k + 200),
      floorY: floorBelow(point),
    }
  })

  // The last point is already inside what was hit. The one before it is still in the open.
  const lastFree = path[path.length - 2] ?? path[0]!
  const stop: Stop = {
    point: path[path.length - 1]!,
    direction: directionAt(track, duration),
    solid: reason?.startsWith('hit ') ?? false,
    floorY: floorBelow(lastFree),
  }

  return {
    path,
    timeline,
    duration,
    won: result === 'win',
    pickups: pickupTimes(level, track),
    drips,
    spray,
    stop,
    puddle: createPuddle(level, simulation),
  }
}
