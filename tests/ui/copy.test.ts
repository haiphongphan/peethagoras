import { describe, expect, it } from 'vitest'
import { getLevel, LEVELS } from '../../src/levels/index.ts'
import { contentText, lengthText, loseBadge, loseHeading, loseText, tierText } from '../../src/ui/copy.ts'
import { hintText } from '../../src/ui/hints.ts'
import { makeLevel, shoot } from '../helpers.ts'

it('contentText counts worlds and levels', () => expect(contentText(LEVELS, 'PUZZLES')).toBe('4 WORLDS   /   20 PUZZLES'))

it.each([
  ['0', '1 char'],
  ['-0.2x^2 + 1.7x', '12 chars'],
])('lengthText(%o) is %s', (expr, text) => expect(lengthText(expr)).toBe(text))

it.each([
  ['hit crates', '!  WET CRATES', 'PEE COLLISION'],
  ['ground', '!  WET FLOOR', 'PEE COLLISION'],
  ['fan', '!  WET FAN', 'PEE COLLISION'],
  ['energy', '!  DRY BLADDER', 'PEE FAILURE'],
  ['undefined', '!  BROKEN STREAM', 'PEE FAILURE'],
] as const)('lose modal for %s: %s, %s', (reason, badge, heading) => {
  expect(loseBadge(reason)).toBe(badge)
  expect(loseHeading(reason)).toBe(heading)
})

it.each(LEVELS)('$id has an English hint', (level) => {
  expect(hintText(level)).not.toBe(level.hint)
})

describe('tierText', () => {
  it.each([
    ['1-1', '#1 TUTORIAL'],
    ['2-2', '#7 EASY'],
    ['2-5', '#10 MEDIUM BOSS'],
    ['4-5', '#20 FINAL BOSS'],
  ])('%s: %s', (id, text) => expect(tierText(getLevel(id).difficulty)).toBe(text))
})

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
