import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { soundsFor } from '../../src/audio/gameSounds.ts'
import type { SoundName } from '../../src/audio/synth.ts'
import { useGame } from '../../src/store/game.ts'

const game = () => useGame.getState()

describe('soundsFor', () => {
  const heard: SoundName[] = []
  const take = () => heard.splice(0)
  let disconnect = () => {}

  beforeEach(() => {
    game().selectLevel('2-4')
    take()
    disconnect = useGame.subscribe((after, before) => heard.push(...soundsFor(before, after)))
  })
  afterEach(() => disconnect())

  const fire = (expr: string) => {
    game().setExpr(expr)
    game().fire()
  }

  it('plays a win with its pickup', () => {
    fire(game().level.solution)
    expect(take()).toEqual(['stream-start'])
    game().advanceShot(0.1)
    expect(take()).toEqual([])
    game().finishShot()
    expect(take()).toEqual(['pickup', 'stream-stop', 'splash', 'win'])
    game().retry()
    expect(take()).toEqual([])
  })

  it('picks a roll up only once', () => {
    fire(game().level.solution)
    for (let t = 0; t < 3; t += 0.02) game().advanceShot(t)
    game().finishShot()
    expect(take().filter((name) => name === 'pickup')).toHaveLength(1)
  })

  it('plays a miss', () => {
    fire('0')
    game().finishShot()
    expect(take()).toEqual(['stream-start', 'stream-stop', 'splash', 'lose'])
  })

  it('stops the stream without a splash when the shot is cancelled', () => {
    fire('0')
    game().setExpr('x')
    expect(take()).toEqual(['stream-start', 'stream-stop'])
  })

  it('announces every boss, also one after another', () => {
    game().selectLevel('1-5')
    game().selectLevel('2-5')
    game().endIntro()
    game().selectLevel('2-4')
    expect(take()).toEqual(['boss', 'boss'])
  })
})
