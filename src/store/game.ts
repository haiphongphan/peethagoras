import { create } from 'zustand'
import { compileFunction } from '../engine/parse.ts'
import { countStars } from '../engine/scoring.ts'
import type { Stars } from '../engine/scoring.ts'
import { simulate } from '../engine/simulate.ts'
import type { Level, Simulation } from '../engine/types.ts'
import { getLevel, LEVELS } from '../levels/index.ts'
import { useProgress } from './progress.ts'

export interface Shot {
  simulation: Simulation
  stars: Stars
}

interface GameStore {
  level: Level
  expr: string
  /** The result is known as soon as the player fires; `shotDone` turns true when its animation ends. */
  shot: Shot | null
  shotDone: boolean
  selectLevel: (id: string) => void
  setExpr: (expr: string) => void
  fire: () => void
  finishShot: () => void
}

const NO_SHOT = { shot: null, shotDone: false }

export const useGame = create<GameStore>()((set, get) => ({
  level: LEVELS[0]!,
  expr: '',
  ...NO_SHOT,
  selectLevel: (id) => set({ level: getLevel(id), expr: '', ...NO_SHOT }),
  setExpr: (expr) => set({ expr, ...NO_SHOT }),
  fire: () => {
    const { level, expr, shot, shotDone } = get()
    if (shot && !shotDone) return
    const { evaluate } = compileFunction(expr)
    if (!evaluate) return
    const simulation = simulate(level, evaluate)
    set({ shot: { simulation, stars: countStars(level, simulation, expr) }, shotDone: false })
  },
  finishShot: () => {
    const { level, shot } = get()
    if (shot) useProgress.getState().recordStars(level.id, shot.stars)
    set({ shotDone: true })
  },
}))
