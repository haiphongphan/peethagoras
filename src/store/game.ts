import { create } from 'zustand'
import { compileFunction } from '../engine/parse.ts'
import { countStars, formulaLength } from '../engine/scoring.ts'
import type { Stars } from '../engine/scoring.ts'
import { simulate } from '../engine/simulate.ts'
import type { Level, Simulation } from '../engine/types.ts'
import { getLevel, LEVELS } from '../levels/index.ts'
import { useProgress } from './progress.ts'
import { useSettings } from './settings.ts'

export interface Shot {
  simulation: Simulation
  stars: Stars
  /** Won with the grid off at the moment of firing. Cosmetic: earns the EYEBALLED IT badge. */
  eyeballed: boolean
}

export interface GameStore {
  level: Level
  expr: string
  /** The result is known as soon as the player fires; `shotDone` turns true when its animation ends. */
  shot: Shot | null
  shotDone: boolean
  /** Seconds that the running or finished shot has been animated, at most its full time. Set by the playfield. */
  shotTime: number
  /** Stays on the playfield while aiming, so that the player can correct it. Gone with the next shot. */
  lastMiss: Simulation | null
  /** The boss intro is on screen. Nothing can be fired until it ends. */
  intro: boolean
  selectLevel: (id: string) => void
  endIntro: () => void
  setExpr: (expr: string) => void
  /** Back to aiming with the same formula. */
  retry: () => void
  fire: () => void
  advanceShot: (time: number) => void
  finishShot: () => void
}

const NO_SHOT = { shot: null, shotDone: false, shotTime: 0 }

export const useGame = create<GameStore>()((set, get) => ({
  level: LEVELS[0]!,
  expr: '',
  ...NO_SHOT,
  lastMiss: null,
  intro: false,
  selectLevel: (id) => {
    const level = getLevel(id)
    set({ level, expr: '', ...NO_SHOT, lastMiss: null, intro: level.difficulty.boss })
  },
  endIntro: () => set({ intro: false }),
  setExpr: (expr) => set({ expr, ...NO_SHOT }),
  retry: () => set(NO_SHOT),
  fire: () => {
    const { level, expr, shot, shotDone, intro } = get()
    if (intro || (shot && !shotDone)) return
    const { evaluate } = compileFunction(expr)
    if (!evaluate) return
    const simulation = simulate(level, evaluate)
    const eyeballed = simulation.result === 'win' && !useSettings.getState().gridOn
    set({
      ...NO_SHOT,
      shot: { simulation, stars: countStars(level, simulation, expr), eyeballed },
      lastMiss: null,
    })
  },
  advanceShot: (shotTime) => set({ shotTime }),
  finishShot: () => {
    const { level, expr, shot } = get()
    const { recordStars, recordEyeballed, recordLength } = useProgress.getState()
    if (shot) recordStars(level.id, shot.stars)
    if (shot?.eyeballed) recordEyeballed(level.id)
    if (shot?.simulation.result === 'win') recordLength(level.id, formulaLength(expr))
    set({
      shotDone: true,
      shotTime: shot?.simulation.timeline.at(-1) ?? 0,
      lastMiss: shot?.simulation.result === 'lose' ? shot.simulation : null,
    })
  },
}))
