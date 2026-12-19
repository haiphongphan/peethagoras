import { segmentHitsCircle } from '../engine/collision.ts'
import { COLLECTIBLE_RADIUS, WORLD } from '../engine/constants.ts'
import type { Level, Point, Simulation } from '../engine/types.ts'

/** A finished simulation, prepared for replaying. All times are engine seconds since the shot. */
export interface Playback {
  path: Point[]
  timeline: number[]
  duration: number
  /** When each collectible is picked up, or Infinity. Same order as level.collectibles. */
  pickups: number[]
  /** Where and when drops start to fall off the stream. */
  drips: { time: number; point: Point }[]
}

/** World units of stream between two drips. */
const DRIP_SPACING = 3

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

export function createPlayback(level: Level, { path, timeline }: Simulation): Playback {
  const duration = timeline[timeline.length - 1] ?? 0
  const pickups = level.collectibles.map(({ x, y }) => {
    const circle = { cx: x, cy: y, r: COLLECTIBLE_RADIUS }
    const i = path.findIndex((point, index) => index > 0 && segmentHitsCircle(path[index - 1]!, point, circle))
    return timeline[i] ?? Infinity
  })
  const drips: Playback['drips'] = []
  const interval = DRIP_SPACING / WORLD.streamSpeed
  for (let k = 1; k * interval < duration; k++) {
    drips.push({ time: k * interval, point: tipAt({ path, timeline }, k * interval) })
  }
  return { path, timeline, duration, pickups, drips }
}
