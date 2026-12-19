import { describe, expect, it } from 'vitest'
import {
  fanRect,
  isFanOpen,
  segmentHitsCircle,
  segmentHitsObstacle,
  segmentHitsRect,
  targetRectAt,
} from '../../src/engine/collision.ts'
import { makeLevel } from '../helpers.ts'

const at = (x: number, y: number) => ({ x, y })

describe('segmentHitsRect', () => {
  const rect = { x1: 1, y1: 1, x2: 3, y2: 2 }
  it.each([
    ['crosses', at(0, 0), at(4, 3), true],
    ['passes through without an endpoint inside', at(0, 1.5), at(4, 1.5), true],
    ['is fully inside', at(1.5, 1.5), at(2, 1.6), true],
    ['touches an edge', at(0, 1), at(4, 1), true],
    ['touches a corner', at(0, 2), at(2, 0), true],
    ['stops short', at(0, 1.5), at(0.9, 1.5), false],
    ['is parallel outside', at(0, 2.1), at(4, 2.1), false],
    ['misses diagonally', at(0, 1.5), at(1.5, 0), false],
    ['is a point inside', at(2, 1.5), at(2, 1.5), true],
    ['is a point outside', at(0, 0), at(0, 0), false],
  ])('%s', (_name, p, q, expected) => {
    expect(segmentHitsRect(p, q, rect)).toBe(expected)
    expect(segmentHitsRect(q, p, rect)).toBe(expected)
  })
})

describe('segmentHitsCircle', () => {
  const circle = { cx: 2, cy: 2, r: 1 }
  it.each([
    ['crosses', at(0, 2), at(4, 2), true],
    ['touches', at(0, 1), at(4, 1), true],
    ['ends before it', at(0, 2), at(0.9, 2), false],
    ['misses', at(0, 0.9), at(4, 0.9), false],
    ['is a point inside', at(2, 2.5), at(2, 2.5), true],
    ['is a point outside', at(4, 4), at(4, 4), false],
  ])('%s', (_name, p, q, expected) => {
    expect(segmentHitsCircle(p, q, circle)).toBe(expected)
  })
})

it('segmentHitsObstacle uses the shape of the obstacle', () => {
  const p = at(0, 0.1)
  const q = at(1, 0.1)
  // The corner of the square is hit, the circle inscribed in it is not.
  expect(segmentHitsObstacle(p, q, { type: 'rect', x1: 0.9, y1: 0, x2: 2.9, y2: 2, sprite: 'a' })).toBe(true)
  expect(segmentHitsObstacle(p, q, { type: 'circle', cx: 1.9, cy: 1, r: 1, sprite: 'a' })).toBe(false)
})

describe('targetRectAt', () => {
  it('is centered on the target', () => {
    expect(targetRectAt(makeLevel(), 5)).toEqual({ x1: 9.5, x2: 10.5, y1: -0.6, y2: 0.6 })
  })

  it('follows A*sin(omega*t)', () => {
    const level = makeLevel({ modifiers: { movingTarget: { axis: 'y', amplitude: 2, omega: 1 } } })
    const rect = targetRectAt(level, Math.PI / 2)
    expect(rect.y1).toBeCloseTo(1.4)
    expect(rect.y2).toBeCloseTo(2.6)
  })
})

describe('fan', () => {
  const fan = { x1: 7, x2: 8, period: 4, openFrom: 2.5, openTo: 3.5 }

  it.each([
    [0, false],
    [2.49, false],
    [2.5, true],
    [3.49, true],
    [3.5, false],
    [6.5, true],
    [7.5, false],
  ])('at t = %d open is %s', (t, open) => {
    expect(isFanOpen(fan, t)).toBe(open)
  })

  it('covers the full height', () => {
    expect(fanRect(fan)).toEqual({ x1: 7, x2: 8, y1: -3, y2: 10 })
  })
})
