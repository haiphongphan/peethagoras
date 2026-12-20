import { describe, expect, it } from 'vitest'
import { LEVELS, getLevel } from '../../src/levels/index.ts'
import type { Ctx } from '../../src/render/canvas.ts'
import { drawFrame } from '../../src/render/drawFrame.ts'
import type { Scene } from '../../src/render/drawFrame.ts'
import { drawAxes, drawAxisLabels, drawGrid } from '../../src/render/drawGrid.ts'
import { CIRCLE_SPRITES, RECT_SPRITES } from '../../src/render/drawObstacles.ts'
import { createPlayback } from '../../src/render/playback.ts'
import { getTheme } from '../../src/render/themes.ts'
import { shoot } from '../helpers.ts'
import { fakeSprites, recordingContext } from './fakeCanvas.ts'
import type { Call } from './fakeCanvas.ts'

function frame(scene: Partial<Scene> & Pick<Scene, 'level'>): Call[] {
  const { ctx, calls } = recordingContext()
  drawFrame(ctx, fakeSprites, { gridOn: true, shot: null, lastMiss: null, clock: 0, ...scene })
  return calls
}

const images = (calls: Call[]): unknown[] => calls.filter(({ name }) => name === 'drawImage').map(({ args }) => args[0])
const texts = (calls: Call[]): unknown[] => calls.filter(({ name }) => name === 'fillText').map(({ args }) => args[0])

describe('every level', () => {
  it.each(LEVELS.map((level) => [level.id, level] as const))('%s has a drawing for all its obstacles', (_, level) => {
    for (const { type, sprite } of level.obstacles) {
      expect(type === 'rect' ? RECT_SPRITES : CIRCLE_SPRITES).toHaveProperty(sprite)
    }
  })

  it.each(LEVELS.map((level) => [level.id, level] as const))('%s never shows its solution', (_, level) => {
    const shown = texts(frame({ level })).join('\n')
    expect(shown).not.toContain('SOLUTION')
    expect(shown).not.toContain('f(x)')
  })
})

describe('GRID toggle', () => {
  /** `calls` without the given run of calls, which must be in there. */
  function without(calls: Call[], draw: (ctx: Ctx) => void): Call[] {
    const { ctx, calls: layer } = recordingContext()
    draw(ctx)
    const start = calls.findIndex((_, i) => JSON.stringify(calls.slice(i, i + layer.length)) === JSON.stringify(layer))
    expect(start).toBeGreaterThan(0)
    return [...calls.slice(0, start), ...calls.slice(start + layer.length)]
  }

  it.each(['1-5', '2-4', '3-1', '4-5'])('off in %s hides grid, axes and numbers, and nothing else', (id) => {
    const level = getLevel(id)
    let calls = frame({ level, gridOn: true })
    calls = without(calls, (ctx) => drawGrid(ctx, getTheme(level.world)))
    calls = without(calls, drawAxes)
    calls = without(calls, drawAxisLabels)
    expect(calls).toEqual(frame({ level, gridOn: false }))
  })

  it('off leaves no numbers on the playfield', () => {
    expect(texts(frame({ level: getLevel('1-1'), gridOn: false }))).toEqual([])
  })
})

describe('wide view', () => {
  it.each(['1-1', '2-1', '3-1', '4-1'])('%s fills the space beside the map with background and ground', (id) => {
    const { ctx, calls } = recordingContext()
    drawFrame(ctx, fakeSprites, { level: getLevel(id), gridOn: true, shot: null, lastMiss: null, clock: 0 }, { left: -450, right: 1730, bottom: 900 })
    const full = calls.filter(({ name, args }) => name === 'roundRect' && args[0] === -450 && args[2] === 2180)
    expect(full).toHaveLength(2)
    expect(calls).not.toContainEqual({ name: 'set fillStyle', args: [undefined] })
  })
})

describe('shot', () => {
  const level = getLevel('2-4')
  const playback = createPlayback(level, shoot(level, level.solution))

  it('hides a roll once the stream has picked it up', () => {
    const [pickup] = playback.pickups
    expect(images(frame({ level, shot: { playback, elapsed: pickup! - 0.01 } }))).toContain('paper')
    expect(images(frame({ level, shot: { playback, elapsed: pickup! + 0.01 } }))).not.toContain('paper')
  })

  it('keeps the moving target where it was when the stream stopped', () => {
    const boss = getLevel('4-5')
    const shot = createPlayback(boss, shoot(boss, boss.solution))
    const targetAt = (elapsed: number) =>
      frame({ level: boss, shot: { playback: shot, elapsed } })
        .filter(({ name, args }) => name === 'drawImage' && args[0] === 'golden-toilet')
        .at(-1)
    expect(targetAt(shot.duration + 5)).toEqual(targetAt(shot.duration))
    expect(targetAt(0)).not.toEqual(targetAt(1))
  })
})

describe('last miss', () => {
  const level = getLevel('2-2')
  const lastMiss = createPlayback(level, shoot(level, '0'))
  const dashes = (calls: Call[]) => calls.filter(({ name }) => name === 'setLineDash')

  it('is a dashed line while aiming', () => {
    const extra = dashes(frame({ level, lastMiss })).length - dashes(frame({ level })).length
    expect(extra).toBe(1)
  })

  it('makes room for a running shot', () => {
    const shot = { playback: createPlayback(level, shoot(level, '0')), elapsed: 0.1 }
    expect(frame({ level, shot, lastMiss })).toEqual(frame({ level, shot }))
  })
})

describe('puddle', () => {
  const puddles = (calls: Call[]) => images(calls).filter((name) => name === 'puddle').length
  const level = getLevel('2-2')
  const end = (expr: string) => {
    const playback = createPlayback(level, shoot(level, expr))
    return { level, shot: { playback, elapsed: playback.duration + 2 } }
  }

  it('joins the one under the stool after a miss, and stays while aiming again', () => {
    expect(puddles(frame(end('0')))).toBe(2)
    expect(puddles(frame({ level, lastMiss: end('0').shot.playback }))).toBe(2)
  })

  it('does not appear after a win: not a single drop on the floor', () => {
    expect(puddles(frame(end(level.solution)))).toBe(1)
  })
})

describe('flies', () => {
  const flies = (calls: Call[]) => images(calls).filter((name) => name === 'fly').length

  it.each(LEVELS.map((level) => [level.id, level] as const))('%s has flies unless the target is a bell', (_, level) => {
    expect(flies(frame({ level })) > 0).toBe(level.target.type !== 'bell')
  })

  it('move while the player is aiming', () => {
    const level = getLevel('1-1')
    expect(frame({ level, clock: 1 })).not.toEqual(frame({ level, clock: 2 }))
  })
})

describe('wind', () => {
  it('is shown as a formula, as on the Figma map', () => {
    expect(texts(frame({ level: getLevel('4-1') }))).toContain('WIND  y += -0.05x^2')
  })
})
