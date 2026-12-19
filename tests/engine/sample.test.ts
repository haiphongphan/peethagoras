import { describe, expect, it } from 'vitest'
import { compileWind, createSampler, effectiveX, graphBreak } from '../../src/engine/sample.ts'
import { makeLevel } from '../helpers.ts'

describe('compileWind', () => {
  it('defaults to 0', () => expect(compileWind({})(7)).toBe(0))
  it('evaluates the expression', () => expect(compileWind({ wind: '-0.05x^2' })(10)).toBeCloseTo(-5))
  it('throws on bad level data', () => expect(() => compileWind({ wind: 'gust' })).toThrow('gust'))
})

it('effectiveX bounces back at the mirror', () => {
  expect(effectiveX(12)).toBe(12)
  expect(effectiveX(10, 10)).toBe(10)
  expect(effectiveX(12, 10)).toBe(8)
})

it('createSampler steps by dx, adds wind and evaluates f at s, not at the mirrored x', () => {
  const sampleAt = createSampler(makeLevel({ modifiers: { wind: '-x', mirrorX: 10 } }), (s) => 3 * s)
  expect(sampleAt(1).x).toBeCloseTo(0.005)
  const { x, y } = sampleAt(2400) // s = 12
  expect(x).toBeCloseTo(8)
  expect(y).toBeCloseTo(24)
})

describe('graphBreak', () => {
  const from = { x: 0, y: 0 }
  it.each([
    [NaN, 'undefined'],
    [Infinity, 'undefined'],
    [-Infinity, 'undefined'],
    [0.76, 'discontinuity'],
    [-0.76, 'discontinuity'],
    [0.75, null],
    [0, null],
  ])('to y = %d is %s', (y, expected) => {
    expect(graphBreak(from, { x: 0.005, y })).toBe(expected)
  })
})
