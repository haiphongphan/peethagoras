import {
  fanRect,
  isFanOpen,
  segmentHitsCircle,
  segmentHitsObstacle,
  segmentHitsRect,
  targetRectAt,
} from './collision.ts'
import { COLLECTIBLE_RADIUS, DX, MAX_S, START_TOLERANCE, WORLD } from './constants.ts'
import { createSampler, graphBreak } from './sample.ts'
import type { Level, LoseReason, Point, RealFunction, Simulation } from './types.ts'

/** Runs the whole shot instantly. The check order follows docs/GAME_RULES.md > Collision order. */
export function simulate(level: Level, f: RealFunction): Simulation {
  const sampleAt = createSampler(level, f)
  const { fan } = level.modifiers
  const collected = new Set<number>()
  const path: Point[] = []
  const timeline: number[] = []
  let energyUsed = 0

  const finish = (reason: LoseReason | null): Simulation => ({
    result: reason === null ? 'win' : 'lose',
    reason,
    path,
    timeline,
    energyUsed,
    collected: [...collected].sort((a, b) => a - b),
  })

  let p = sampleAt(0)
  // Written as a negation so that NaN is rejected too.
  if (!(Math.abs(p.y) <= START_TOLERANCE)) return finish('start')
  path.push(p)
  timeline.push(0)

  const steps = Math.round(MAX_S / DX)
  for (let i = 1; i < steps; i++) {
    const q = sampleAt(i)
    const broken = graphBreak(p, q)
    if (broken) return finish(broken)

    energyUsed += Math.hypot(q.x - p.x, q.y - p.y)
    const t = energyUsed / WORLD.streamSpeed
    path.push(q)
    timeline.push(t)

    for (const [index, { x, y }] of level.collectibles.entries()) {
      if (segmentHitsCircle(p, q, { cx: x, cy: y, r: COLLECTIBLE_RADIUS })) collected.add(index)
    }
    // Target before energy: running dry on the segment that reaches the target still wins.
    if (segmentHitsRect(p, q, targetRectAt(level, t))) return finish(null)
    if (energyUsed > level.energy) return finish('energy')
    for (const obstacle of level.obstacles) {
      if (segmentHitsObstacle(p, q, obstacle)) return finish(`hit ${obstacle.sprite}`)
    }
    if (fan && !isFanOpen(fan, t) && segmentHitsRect(p, q, fanRect(fan))) return finish('fan')
    if (q.y < WORLD.yMin) return finish('ground')
    if (q.y > WORLD.yMax || q.x > WORLD.xMax || q.x < WORLD.xMin) return finish('out')
    p = q
  }
  return finish('out')
}
