import { beforeEach, describe, expect, it } from 'vitest'
import { LEVELS } from '../../src/levels/index.ts'
import { useGame } from '../../src/store/game.ts'
import { useProgress } from '../../src/store/progress.ts'
import { useSettings } from '../../src/store/settings.ts'

const game = () => useGame.getState()

describe('game', () => {
  beforeEach(() => {
    game().selectLevel('1-5')
    game().endIntro()
  })

  it('fires the typed formula', () => {
    game().setExpr('4x/15')
    game().fire()
    expect(game().shot).toMatchObject({ simulation: { result: 'win' }, stars: 3 })
    expect(game().shotDone).toBe(false)
  })

  it.each(['', 'x +', 'x + 1'])('does not fire %o', (expr) => {
    game().setExpr(expr)
    game().fire()
    expect(game().shot).toBeNull()
  })

  it('ignores a second shot while the stream is still running', () => {
    game().setExpr('0')
    game().fire()
    const first = game().shot
    game().fire()
    expect(game().shot).toBe(first)
    game().finishShot()
    game().fire()
    expect(game().shot).not.toBe(first)
  })

  it('saves the stars when the stream has landed, and nothing for a miss', () => {
    const saved = () => useProgress.getState().stars['1-5']
    game().setExpr('0')
    game().fire()
    game().finishShot()
    expect(saved()).toBeUndefined()
    game().setExpr('4x/15')
    game().fire()
    expect(saved()).toBeUndefined()
    game().finishShot()
    expect(saved()).toBe(3)
    expect(useProgress.getState().lengths['1-5']).toBe(5)
  })

  it('keeps the formula on a retry', () => {
    game().setExpr('4x/15')
    game().fire()
    game().finishShot()
    game().retry()
    expect(game()).toMatchObject({ expr: '4x/15', shot: null, shotDone: false })
  })

  it('remembers a miss until the next shot or level', () => {
    const miss = () => {
      game().setExpr('0')
      game().fire()
      expect(game().lastMiss).toBeNull()
      game().finishShot()
      game().retry()
    }
    miss()
    expect(game().lastMiss).toMatchObject({ result: 'lose' })
    game().setExpr('4x/15')
    expect(game().lastMiss).not.toBeNull()
    game().fire()
    expect(game().lastMiss).toBeNull()
    game().finishShot()
    game().retry()
    expect(game().lastMiss).toBeNull()

    miss()
    game().selectLevel('2-4')
    expect(game().lastMiss).toBeNull()
  })

  it('goes back to aiming when the formula or the level changes', () => {
    for (const change of [() => game().setExpr('x'), () => game().selectLevel('2-4')]) {
      game().setExpr('0')
      game().fire()
      change()
      expect(game()).toMatchObject({ shot: null, shotDone: false })
    }
  })

  it.each(LEVELS.map(({ id, difficulty }) => [id, difficulty.boss] as const))('%s opens with an intro: %s', (id, boss) => {
    game().selectLevel(id)
    expect(game().intro).toBe(boss)
  })

  it('cannot fire during the boss intro, which does not come back on a retry', () => {
    game().selectLevel('2-5')
    game().setExpr('0')
    game().fire()
    expect(game().shot).toBeNull()
    game().endIntro()
    game().fire()
    expect(game().shot).not.toBeNull()
    game().finishShot()
    game().retry()
    expect(game().intro).toBe(false)
  })

  it('ends the shot time at the full length of the stream', () => {
    game().setExpr('0')
    game().fire()
    expect(game().shotTime).toBe(0)
    game().advanceShot(0.5)
    expect(game().shotTime).toBe(0.5)
    game().finishShot()
    expect(game().shotTime).toBe(game().shot!.simulation.timeline.at(-1))
  })

  it('gives the same result with the grid on and off', () => {
    const play = () =>
      LEVELS.map(({ id, solution }) => {
        game().selectLevel(id)
        game().endIntro()
        game().setExpr(solution)
        game().fire()
        const { simulation, stars } = game().shot!
        return { simulation, stars }
      })
    const before = play()
    useSettings.getState().toggleGrid()
    expect(play()).toEqual(before)
    useSettings.getState().toggleGrid()
  })

  it('gives the EYEBALLED IT badge to a win that was fired with the grid off', () => {
    const saved = () => useProgress.getState().eyeballed
    const shoot = (expr: string) => {
      game().setExpr(expr)
      game().fire()
    }
    shoot('4x/15')
    // Too late: the shot was aimed with the grid on.
    useSettings.getState().toggleGrid()
    game().finishShot()
    expect(saved()).toEqual([])

    shoot('0')
    game().finishShot()
    expect(saved()).toEqual([])

    shoot('4x/15')
    useSettings.getState().toggleGrid()
    game().finishShot()
    expect(game().shot!.eyeballed).toBe(true)
    expect(saved()).toEqual(['1-5'])
  })
})
