import { describe, expect, it } from 'vitest'
import { getLevel, LEVELS } from '../../src/levels/index.ts'
import { dripPositions } from '../../src/render/particles.ts'
import { createPlayback, tipAt, visiblePath } from '../../src/render/playback.ts'
import { makeLevel, shoot } from '../helpers.ts'

describe('tipAt', () => {
  const track = { path: [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 2 }], timeline: [0, 1, 3] }

  it.each([
    [0, { x: 0, y: 0 }],
    [0.5, { x: 0.5, y: 0 }],
    [2, { x: 1, y: 1 }],
    [3, { x: 1, y: 2 }],
    [99, { x: 1, y: 2 }],
  ])('at t = %d', (t, point) => {
    expect(tipAt(track, t)).toEqual(point)
  })

  it('is the end of the visible path', () => {
    expect(visiblePath(track, 2)).toEqual([{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 1 }])
  })
})

describe('createPlayback', () => {
  it('moves the tip at the stream speed', () => {
    const level = makeLevel()
    const playback = createPlayback(level, shoot(level, '0'))
    expect(tipAt(playback, 1).x).toBeCloseTo(6)
  })

  it.each(LEVELS.map((level) => [level.id, level] as const))('%s: pickups match the engine', (_, level) => {
    const simulation = shoot(level, level.solution)
    const { pickups, duration } = createPlayback(level, simulation)
    expect(pickups.flatMap((time, i) => (time <= duration ? [i] : []))).toEqual(simulation.collected)
  })

  it('never picks up a roll that the stream misses', () => {
    const level = getLevel('2-4')
    expect(createPlayback(level, shoot(level, '0')).pickups).toEqual([Infinity])
  })

  it('drips every 3 units, only after the stream has passed', () => {
    const level = makeLevel()
    const playback = createPlayback(level, shoot(level, '0'))
    expect(playback.drips.map(({ point }) => Math.round(point.x))).toEqual([3, 6, 9])
    expect(dripPositions(playback, 0.4)).toHaveLength(0)
    expect(dripPositions(playback, 0.6)).toHaveLength(1)
  })
})
