import { describe, expect, it } from 'vitest'
import { getLevel, LEVELS } from '../../src/levels/index.ts'
import { loseText } from '../../src/ui/copy.ts'
import { makeLevel, shoot } from '../helpers.ts'

describe('loseText', () => {
  it('says what was hit and where', () => {
    expect(loseText(shoot(getLevel('2-2'), '0'))).toBe('Splashed a crate at x = 4.0')
  })

  it.each([
    ['sqrt(4 - x) - 2', 'Pee broke mid-air (graph undefined)'],
    ['x < 2 ? 0 : 5', 'Pee broke mid-air (graph jumps)'],
    ['-x', 'Watered the floor'],
    ['3x', 'Peed off the map'],
  ])('%s: %s', (expr, text) => {
    expect(loseText(shoot(makeLevel(), expr))).toBe(text)
  })

  it('covers energy and the spinning fan', () => {
    expect(loseText(shoot(makeLevel({ energy: 2 }), '0'))).toBe('Ran dry (out of bladder)')
    expect(loseText(shoot(getLevel('4-4'), '0'))).toBe('The fan said no')
  })

  it('has a name for every obstacle sprite', () => {
    const sprites = new Set(LEVELS.flatMap(({ obstacles }) => obstacles.map(({ sprite }) => sprite)))
    for (const sprite of sprites) {
      const simulation = { ...shoot(makeLevel(), '0'), reason: `hit ${sprite}` as const }
      expect(loseText(simulation)).toMatch(/^Splashed (a|the) /)
    }
  })
})
