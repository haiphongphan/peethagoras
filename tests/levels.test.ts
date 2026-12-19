import { describe, expect, it } from 'vitest'
import { countStars } from '../src/engine/scoring.ts'
import { LEVELS, getLevel, levelAfter } from '../src/levels/index.ts'
import reference from './fixtures/python-reference.json' with { type: 'json' }
import { shoot } from './helpers.ts'

describe('level data', () => {
  it('has 20 levels in play order, 5 per world', () => {
    const ids = [1, 2, 3, 4].flatMap((world) => [1, 2, 3, 4, 5].map((n) => `${world}-${n}`))
    expect(LEVELS.map(({ id }) => id)).toEqual(ids)
  })

  it.each([
    ['1-1', '1-2'],
    ['1-5', '2-1'],
    ['4-5', undefined],
    ['9-9', undefined],
  ])('levelAfter(%s) is %s', (id, next) => expect(levelAfter(id)?.id).toBe(next))

  it('uses only known target, obstacle and modifier types', () => {
    for (const { target, obstacles, modifiers } of LEVELS) {
      expect(['urinal', 'toilet', 'bucket', 'bell', 'golden-toilet']).toContain(target.type)
      for (const { type } of obstacles) expect(['rect', 'circle']).toContain(type)
      for (const key of Object.keys(modifiers)) expect(['wind', 'mirrorX', 'fan', 'movingTarget']).toContain(key)
    }
  })
})

describe('sample solutions', () => {
  it.each(LEVELS)('$id $name: $solution wins with 3 stars', (level) => {
    const shot = shoot(level, level.solution)
    expect(shot).toMatchObject({ result: 'win', reason: null })
    expect(shot.energyUsed).toBeLessThanOrEqual(level.energy)
    expect(shot.collected).toEqual(level.collectibles.map((_, index) => index))
    expect(countStars(level, shot, level.solution)).toBe(3)
  })

  const alternatives = LEVELS.flatMap((level) => (level.alt ?? []).map((expr) => ({ level, expr })))
  it.each(alternatives)('$level.id alternative $expr wins', ({ level, expr }) => {
    expect(shoot(level, expr).result).toBe('win')
  })
})

describe('same outcome as scripts/build_levels.py', () => {
  it('covers every sample solution', () => {
    const covered = new Set(reference.map(({ level, expr }) => `${level} ${expr}`))
    expect(LEVELS.filter(({ id, solution }) => !covered.has(`${id} ${solution}`))).toEqual([])
  })

  it.each(reference)('$level: $expr with energy $energy -> $result', (expected) => {
    const shot = shoot({ ...getLevel(expected.level), energy: expected.energy }, expected.expr)
    expect(shot.result).toBe(expected.result)
    expect(shot.reason).toBe(expected.reason)
    expect(shot.energyUsed).toBeCloseTo(expected.length, 6)
    expect(shot.timeline.at(-1)).toBeCloseTo(expected.time, 6)
    expect(shot.collected).toEqual(expected.collected)
  })
})

describe('naive solutions lose', () => {
  it.each([
    ['1-5', '0', 'hit stall'],
    ['4-3', 'x', 'hit glass'],
    ['4-4', '0', 'fan'],
    ['2-5', '-0.1x^2 + 1.74x', 'energy'],
  ])('%s: %s -> %s', (id, expr, reason) => {
    expect(shoot(getLevel(id), expr)).toMatchObject({ result: 'lose', reason })
  })

  it('2-5: the lazy arc would win without the energy budget', () => {
    expect(shoot({ ...getLevel('2-5'), energy: Infinity }, '-0.1x^2 + 1.74x').result).toBe('win')
  })

  it.each(LEVELS.filter(({ id }) => id !== '1-1'))('$id: a flat line is not enough', (level) => {
    expect(shoot(level, '0').result).toBe('lose')
  })
})

describe('difficulty curve', () => {
  const curve = LEVELS.map(({ id, difficulty }) => ({ id, ...difficulty }))
  const pairs = <T>(items: T[]) => items.slice(1).map((item, i) => [items[i]!, item] as const)

  it('ranks levels 1..20 in play order', () => {
    expect(curve.map(({ rank }) => rank)).toEqual(Array.from({ length: 20 }, (_, i) => i + 1))
  })

  it('marks exactly the x-5 levels as bosses', () => {
    expect(curve.filter(({ boss }) => boss).map(({ id }) => id)).toEqual(['1-5', '2-5', '3-5', '4-5'])
  })

  it('never goes back to an easier tier', () => {
    const order = ['Tutorial', 'Easy', 'Medium', 'Hard', 'Final']
    const tiers = curve.map(({ tier }) => order.indexOf(tier))
    expect(tiers).not.toContain(-1)
    for (const [previous, next] of pairs(tiers)) expect(next).toBeGreaterThanOrEqual(previous)
  })

  it('strictly lowers energyFactor across non-boss levels', () => {
    for (const [previous, next] of pairs(curve.filter(({ boss }) => !boss))) {
      expect(next.energyFactor, next.id).toBeLessThan(previous.energyFactor)
    }
  })

  it('gives every boss a tighter energyFactor than the levels next to it', () => {
    curve.forEach((level, i) => {
      if (!level.boss) return
      // The final boss has no level after it.
      for (const neighbour of [curve[i - 1], curve[i + 1]]) {
        if (neighbour) expect(level.energyFactor, level.id).toBeLessThan(neighbour.energyFactor)
      }
    })
  })

  it('never raises previewUnits, down to 0 at the final boss', () => {
    for (const [previous, next] of pairs(curve)) {
      expect(next.previewUnits, next.id).toBeLessThanOrEqual(previous.previewUnits)
    }
    expect(curve.at(-1)?.previewUnits).toBe(0)
  })
})
