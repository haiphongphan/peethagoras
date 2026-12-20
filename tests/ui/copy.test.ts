import { describe, expect, it } from 'vitest'
import glossary from '../../docs/ART_DIRECTION.md?raw'
import type { LoseReason } from '../../src/engine/types.ts'
import { getLevel, LEVELS } from '../../src/levels/index.ts'
import {
  contentText,
  COPY,
  lengthText,
  loseBadge,
  loseHeading,
  loseText,
  resultLabel,
  starsText,
  tierText,
  WORLD_NAMES,
  WORLD_STATUS,
  WORLD_TAGLINES,
} from '../../src/ui/copy.ts'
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

it('resultLabel names the level', () => {
  expect(resultLabel(getLevel('2-2'), COPY.success)).toBe('LEVEL 2-2   /   SUCCESS')
})

it('starsText is for screen readers', () => expect(starsText(2)).toBe('2 of 3 stars'))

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

describe('docs/ART_DIRECTION.md > Copy glossary', () => {
  const squeeze = (text: string) => text.replace(/\s+/g, ' ').trim()
  const section = glossary.split('## Copy glossary')[1] ?? ''
  const texts = new Set(
    section
      .split('\n')
      .filter((line) => line.startsWith('|'))
      .flatMap((line) => (line.split('|')[2] ?? '').split(' · '))
      .map((text) => squeeze(text.replace(/[`*]/g, ''))),
  )
  const REASONS: LoseReason[] = ['start', 'undefined', 'discontinuity', 'energy', 'ground', 'out', 'fan', 'hit crates']
  const sprites = new Set(LEVELS.flatMap(({ obstacles }) => obstacles.map(({ sprite }) => sprite)))

  it.each([
    ...Object.values(COPY),
    ...Object.values(WORLD_TAGLINES),
    ...Object.values(WORLD_STATUS),
    ...LEVELS.map(({ difficulty }) => difficulty.tier),
    ...REASONS.flatMap((reason) => [loseBadge(reason), loseHeading(reason)]),
    ...REASONS.filter((reason) => reason !== 'hit crates').map((reason) => loseText({ ...shoot(makeLevel(), '0'), reason })),
    ...[...sprites].map((sprite) =>
      loseText({ ...shoot(makeLevel(), '0'), reason: `hit ${sprite}` }).replace(/^Splashed (.*) at x = .*$/, '$1'),
    ),
  ])('has %j', (text) => expect([...texts]).toContain(squeeze(text)))

  it.each(Object.values(WORLD_NAMES))('the world themes have %s', (name) => expect(glossary).toContain(name))
})
