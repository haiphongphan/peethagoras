import { WORLD } from './constants.ts'
import type { Circle, Fan, Level, Obstacle, Point, Rect } from './types.ts'

/** Liang-Barsky segment vs axis-aligned rect. Touching counts as a hit. */
export function segmentHitsRect(p: Point, q: Point, rect: Rect): boolean {
  const dx = q.x - p.x
  const dy = q.y - p.y
  const edges: [number, number][] = [
    [-dx, p.x - rect.x1],
    [dx, rect.x2 - p.x],
    [-dy, p.y - rect.y1],
    [dy, rect.y2 - p.y],
  ]
  let enter = 0
  let exit = 1
  for (const [direction, distance] of edges) {
    if (direction === 0) {
      if (distance < 0) return false
      continue
    }
    const t = distance / direction
    if (direction < 0) enter = Math.max(enter, t)
    else exit = Math.min(exit, t)
    if (enter > exit) return false
  }
  return true
}

/** Touching counts as a hit. */
export function segmentHitsCircle(p: Point, q: Point, circle: Circle): boolean {
  const dx = q.x - p.x
  const dy = q.y - p.y
  const lengthSquared = dx * dx + dy * dy
  const projection = (circle.cx - p.x) * dx + (circle.cy - p.y) * dy
  const t = lengthSquared === 0 ? 0 : Math.max(0, Math.min(1, projection / lengthSquared))
  const offX = p.x + t * dx - circle.cx
  const offY = p.y + t * dy - circle.cy
  return offX * offX + offY * offY <= circle.r * circle.r
}

export function segmentHitsObstacle(p: Point, q: Point, obstacle: Obstacle): boolean {
  return obstacle.type === 'rect' ? segmentHitsRect(p, q, obstacle) : segmentHitsCircle(p, q, obstacle)
}

/** Target hitbox at time t, including the moving-target modifier. */
export function targetRectAt({ target, modifiers }: Level, t: number): Rect {
  const moving = modifiers.movingTarget
  const y = target.y + (moving ? moving.amplitude * Math.sin(moving.omega * t) : 0)
  return {
    x1: target.x - target.w / 2,
    x2: target.x + target.w / 2,
    y1: y - target.h / 2,
    y2: y + target.h / 2,
  }
}

export function isFanOpen(fan: Fan, t: number): boolean {
  const phase = t % fan.period
  return fan.openFrom <= phase && phase < fan.openTo
}

/** The fan column covers the full height of the world. */
export function fanRect(fan: Fan): Rect {
  return { x1: fan.x1, x2: fan.x2, y1: WORLD.yMin, y2: WORLD.yMax }
}
