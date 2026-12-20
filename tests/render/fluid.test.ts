import { describe, expect, it } from 'vitest'
import { getLevel } from '../../src/levels/index.ts'
import { toPx } from '../../src/render/camera.ts'
import { flyPositions } from '../../src/render/drawFlies.ts'
import { targetArtRect } from '../../src/render/drawLevel.ts'
import { createPuddle, puddleRect, settleTime } from '../../src/render/drawPuddle.ts'
import { surfaceBelow } from '../../src/render/fluid.ts'
import { SPLASH_LIFE, splashPositions } from '../../src/render/particles.ts'
import { createPlayback } from '../../src/render/playback.ts'
import { shakeOffset } from '../../src/render/shake.ts'
import { makeLevel, shoot } from '../helpers.ts'

const GROUND = toPx({ x: 0, y: -3 }).y
const crates = makeLevel({ obstacles: [{ type: 'rect', sprite: 'crates', x1: 4, y1: -3, x2: 6, y2: 2 }] })

describe('surfaceBelow', () => {
  it.each([
    ['on top of a box', { x: 5, y: 4 }, 2],
    ['beside it', { x: 3.9, y: 4 }, -3],
    ['under its top', { x: 4, y: 1 }, -3],
  ])('%s', (_, point, y) => expect(surfaceBelow(crates, point).y).toBe(y))

  it('takes the highest of two boxes', () => {
    const level = { ...crates, obstacles: [...crates.obstacles, { type: 'rect' as const, sprite: 'shelf', x1: 4, y1: 3, x2: 6, y2: 3.3 }] }
    expect(surfaceBelow(level, { x: 5, y: 4 }).y).toBe(3.3)
    expect(surfaceBelow(level, { x: 5, y: 2.5 }).y).toBe(2)
  })
})

describe('puddle', () => {
  it('lies on the ground below a stream that hits the side of a crate', () => {
    const puddle = createPuddle(crates, shoot(crates, '0'))!
    expect(puddle.y).toBe(GROUND)
    expect(puddle.x).toBeLessThanOrEqual(toPx({ x: 4, y: 0 }).x)
    expect(puddle.delay).toBeGreaterThan(0)
  })

  it('lies on top of a crate that was hit from above, and does not hang over the edge', () => {
    const puddle = createPuddle(crates, shoot(crates, '-0.5x^2 + 2.95x'))!
    expect(puddle.y).toBe(toPx({ x: 0, y: 2 }).y)
    const { x, w } = puddleRect(puddle, Infinity)!
    expect(x + 0.1 * w).toBeGreaterThanOrEqual(toPx({ x: 4, y: 0 }).x)
    expect(x + 0.9 * w).toBeLessThanOrEqual(toPx({ x: 6, y: 0 }).x)
  })

  it('spreads after the first drop has landed', () => {
    const puddle = createPuddle(crates, shoot(crates, '0'))!
    expect(puddleRect(puddle, puddle.delay - 0.01)).toBeNull()
    const widths = [0, 0.2, 0.5, 5].map((age) => puddleRect(puddle, puddle.delay + age)!.w)
    expect(widths).toEqual([...widths].sort((a, b) => a - b))
    expect(widths.at(-1)).toBeCloseTo(puddle.width)
  })

  it.each([
    ['a win', makeLevel(), '0'],
    ['a stream that left the map', makeLevel(), '3x'],
  ])('is missing after %s', (_, level, expr) => {
    expect(createPuddle(level, shoot(level, expr))).toBeNull()
  })

  it('holds the result modal back for a moment, but never long', () => {
    expect(settleTime(null)).toBe(SPLASH_LIFE)
    expect(settleTime({ x: 0, y: 0, width: 1, delay: 0.5 })).toBeCloseTo(1.2)
    expect(settleTime({ x: 0, y: 0, width: 1, delay: 1.3 })).toBe(1.6)
  })
})

describe('splash', () => {
  it('bounces back from a wall, not through it', () => {
    const { stop } = createPlayback(crates, shoot(crates, '0'))
    const center = toPx(stop.point).x
    const drops = splashPositions(stop, 0.1)
    expect(drops.filter(({ x }) => x < center).length).toBeGreaterThan(drops.length / 2)
  })

  it('never falls through the ground and ends', () => {
    const { stop } = createPlayback(crates, shoot(crates, '-x'))
    for (let age = 0; age < SPLASH_LIFE; age += 0.05) {
      for (const { y } of splashPositions(stop, age)) expect(y).toBeLessThanOrEqual(toPx(stop.point).y)
    }
    expect(splashPositions(stop, SPLASH_LIFE + 0.1)).toEqual([])
  })

  it.each(['0', 'x', '-0.3x^2 + 2x'])('%s: is the same on every replay', (expr) => {
    const splash = () => splashPositions(createPlayback(crates, shoot(crates, expr)).stop, 0.2)
    expect(splash()).toEqual(splash())
  })
})

describe('flies', () => {
  it('follow the moving target of the last boss', () => {
    const level = getLevel('4-5')
    const at = (t: number) => flyPositions('golden-toilet', targetArtRect(level, t), 7)[0]!
    const moved = targetArtRect(level, 1).y - targetArtRect(level, 0).y
    expect(moved).not.toBe(0)
    expect(at(1).y - at(0).y).toBeCloseTo(moved)
  })

  it('scatter when the bowl is hit', () => {
    const art = { x: 0, y: 0, w: 100, h: 100 }
    const reach = (scare: number) => Math.abs(flyPositions('toilet', art, 1, scare)[0]!.x - 50)
    expect(reach(0.5)).toBeGreaterThan(2 * reach(0))
  })
})

it('the shake dies out', () => {
  expect(shakeOffset(-1)).toEqual({ x: 0, y: 0 })
  expect(shakeOffset(0.5)).toEqual({ x: 0, y: 0 })
  expect(Math.hypot(...Object.values(shakeOffset(0.01)))).toBeGreaterThan(5)
})
