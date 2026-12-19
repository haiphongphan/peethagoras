import { describe, expect, it } from 'vitest'
import { simulate } from '../../src/engine/simulate.ts'
import type { Level } from '../../src/engine/types.ts'
import { makeLevel, shoot } from '../helpers.ts'

describe('simulate', () => {
  it('returns a path and a timeline measured along the curve', () => {
    const shot = shoot(makeLevel(), '0')
    expect(shot).toMatchObject({ result: 'win', reason: null, collected: [] })
    expect(shot.path[0]).toEqual({ x: 0, y: 0 })
    expect(shot.path.at(-1)?.x).toBeCloseTo(9.5)
    expect(shot.energyUsed).toBeCloseTo(9.5)
    expect(shot.timeline).toHaveLength(shot.path.length)
    expect(shot.timeline[0]).toBe(0)
    expect(shot.timeline.at(-1)).toBeCloseTo(9.5 / 6)
  })

  const wall = { type: 'rect', x1: 4, y1: -3, x2: 5, y2: 10, sprite: 'wall' } as const
  const fan = { x1: 4, x2: 5, period: 4, openFrom: 2, openTo: 3 }
  it.each<[string, string, Partial<Level>]>([
    ['undefined', 'x < 5 ? 0 : sqrt(-x)', {}],
    ['undefined', 'x < 5 ? 0 : 1/0', {}],
    ['discontinuity', 'x < 5 ? 0 : 3', {}],
    ['energy', '0', { energy: 5 }],
    ['ground', '-x', {}],
    ['out', 'x', {}],
    ['out', 'min(x, 2)', {}],
    ['out', '0.15x', { modifiers: { mirrorX: 10 } }],
    ['hit wall', '0', { obstacles: [wall] }],
    ['fan', '0', { modifiers: { fan } }],
  ])('loses with "%s" for %s', (reason, expr, overrides) => {
    const level = makeLevel({ target: { type: 'urinal', x: 15, y: -2, w: 1, h: 1 }, ...overrides })
    expect(shoot(level, expr)).toMatchObject({ result: 'lose', reason })
  })

  it.each([NaN, 0.2, Infinity])('refuses to fire when f(0) is %d', (start) => {
    expect(simulate(makeLevel(), () => start)).toMatchObject({ result: 'lose', reason: 'start', path: [] })
  })

  it('lets the stream through an open fan', () => {
    const open = { ...fan, openFrom: 0, openTo: 1 }
    expect(shoot(makeLevel({ modifiers: { fan: open } }), '0').result).toBe('win')
  })

  it('collects what it touches and reports indices in level order', () => {
    const collectibles = [
      { x: 6, y: 0.3 },
      { x: 4, y: 3 },
      { x: 2, y: -0.4 },
    ]
    expect(shoot(makeLevel({ collectibles }), '0').collected).toEqual([0, 2])
  })
})

describe('check order within one segment', () => {
  // The segment that reaches the target runs from x = 9.495 to x = 9.5.
  it('target beats energy', () => {
    expect(shoot(makeLevel({ energy: 9.498 }), '0').result).toBe('win')
    expect(shoot(makeLevel({ energy: 9.493 }), '0')).toMatchObject({ result: 'lose', reason: 'energy' })
  })

  it('collectible counts on the winning segment', () => {
    // Its circle starts at x = 9.498, inside that last segment.
    const collectibles = [{ x: 9.898, y: 0 }]
    expect(shoot(makeLevel({ collectibles }), '0')).toMatchObject({ result: 'win', collected: [0] })
  })

  it('target beats obstacle', () => {
    const obstacles: Level['obstacles'] = [{ type: 'rect', x1: 9.5, y1: -1, x2: 11, y2: 1, sprite: 'wall' }]
    expect(shoot(makeLevel({ obstacles }), '0').result).toBe('win')
  })

  it('energy beats obstacle', () => {
    const obstacles: Level['obstacles'] = [{ type: 'rect', x1: 5, y1: -1, x2: 6, y2: 1, sprite: 'wall' }]
    expect(shoot(makeLevel({ obstacles, energy: 4.998 }), '0').reason).toBe('energy')
  })
})
