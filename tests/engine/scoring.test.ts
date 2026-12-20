import { describe, expect, it } from 'vitest'
import { countStars, energyLeft, energyLeftAt, formulaLength } from '../../src/engine/scoring.ts'
import type { Simulation } from '../../src/engine/types.ts'
import { LEVELS } from '../../src/levels/index.ts'
import { makeLevel, shoot } from '../helpers.ts'

const shot = (overrides: Partial<Simulation> = {}): Simulation => ({
  result: 'win',
  reason: null,
  path: [],
  timeline: [],
  energyUsed: 10,
  collected: [],
  ...overrides,
})

it('formulaLength ignores spaces', () => expect(formulaLength(' 2x  + 1 ')).toBe(4))

describe('energyLeft', () => {
  const level = makeLevel({ energy: 20 })

  it('is the unused share of the budget', () => expect(energyLeft(level, shot({ energyUsed: 5 }))).toBe(0.75))
  it('never goes below 0', () => expect(energyLeft(level, shot({ energyUsed: 20.01 }))).toBe(0))
})

describe('countStars (2 stars up to energy 11, short formula up to 3 characters)', () => {
  const plain = makeLevel()
  const withPaper = makeLevel({ collectibles: [{ x: 1, y: 0 }, { x: 2, y: 0 }] })

  it('gives 0 for a loss', () => expect(countStars(plain, shot({ result: 'lose', reason: 'out' }), '0')).toBe(0))
  it('gives 1 above the energy mark, however short the formula', () =>
    expect(countStars(plain, shot({ energyUsed: 11.01 }), '0')).toBe(1))
  it('gives 2 for a long formula', () => expect(countStars(plain, shot({ energyUsed: 11 }), '0*x*1')).toBe(2))
  it('gives 3 for a short formula', () => expect(countStars(plain, shot({ energyUsed: 11 }), '0 * x')).toBe(3))
  it('asks for every collectible instead of a short formula when there are any', () => {
    expect(countStars(withPaper, shot({ collected: [0] }), '0')).toBe(2)
    expect(countStars(withPaper, shot({ collected: [0, 1] }), '0*x*1*1')).toBe(3)
  })
})

describe('energyLeftAt', () => {
  it.each(LEVELS.map((level) => [level.id, level] as const))('%s: drains with the arc length of the path', (_, level) => {
    const simulation = shoot(level, level.solution)
    const { path, timeline } = simulation
    let length = 0
    for (let i = 1; i < path.length; i++) {
      length += Math.hypot(path[i]!.x - path[i - 1]!.x, path[i]!.y - path[i - 1]!.y)
      if (i % 50 === 0) expect(energyLeftAt(level, simulation, timeline[i]!)).toBeCloseTo(1 - length / level.energy, 9)
    }
    expect(energyLeftAt(level, simulation, 0)).toBe(1)
    expect(energyLeftAt(level, simulation, Infinity)).toBe(energyLeft(level, simulation))
  })

  it('is empty when the stream runs dry', () => {
    const level = makeLevel({ energy: 2 })
    expect(energyLeftAt(level, shoot(level, '0'), 99)).toBe(0)
  })
})
