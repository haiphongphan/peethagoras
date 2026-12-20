import { describe, expect, it } from 'vitest'
import { compileFunction } from '../../src/engine/parse.ts'
import { LEVELS } from '../../src/levels/index.ts'
import { EXAMPLE_VIEW, examplePoints, EXAMPLES } from '../../src/ui/examples.ts'
import { shoot } from '../helpers.ts'

describe.each(EXAMPLES)('How to play example $expr', ({ expr }) => {
  it('can be fired', () => expect(compileFunction(expr).error).toBeNull())

  it('does not give away a level', () => {
    expect(LEVELS.filter((level) => shoot(level, expr).result === 'win').map(({ id }) => id)).toEqual([])
  })

  it('stays inside its picture', () => {
    const points = examplePoints(expr).split(' ').map((point) => point.split(',').map(Number))
    expect(points[0]?.[0]).toBe(0)
    expect(points.at(-1)?.[0]).toBe(EXAMPLE_VIEW.width)
    for (const [, y = NaN] of points) {
      expect(-y).toBeLessThan(EXAMPLE_VIEW.top)
      expect(-y).toBeGreaterThan(EXAMPLE_VIEW.bottom)
    }
  })
})
