import { create } from 'zustand'
import { compileFunction } from '../engine/parse.ts'
import { countStars } from '../engine/scoring.ts'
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

interface GameStore {
  level: Level
  expr: string
  /** The result is known as soon as the player fires; `shotDone` turns true when its animation ends. */
  shot: Shot | null
  shotDone: boolean
  /** Stays on the playfield while aiming, so that the player can correct it. Gone with the next shot. */
  lastMiss: Simulation | null
  selectLevel: (id: string) => void
  setExpr: (expr: string) => void
  /** Back to aiming with the same formula. */
  retry: () => void
  fire: () => void
  finishShot: () => void
}

const NO_SHOT = { shot: null, shotDone: false }

export const useGame = create<GameStore>()((set, get) => ({
  level: LEVELS[0]!,
  expr: '',
  ...NO_SHOT,
  lastMiss: null,
  selectLevel: (id) => set({ level: getLevel(id), expr: '', ...NO_SHOT, lastMiss: null }),
  setExpr: (expr) => set({ expr, ...NO_SHOT }),
  retry: () => set(NO_SHOT),
  fire: () => {
    const { level, expr, shot, shotDone } = get()
    if (shot && !shotDone) return
    const { evaluate } = compileFunction(expr)
    if (!evaluate) return
    const simulation = simulate(level, evaluate)
    const eyeballed = simulation.result === 'win' && !useSettings.getState().gridOn
    set({
      shot: { simulation, stars: countStars(level, simulation, expr), eyeballed },
      shotDone: false,
      lastMiss: null,
    })
  },
  finishShot: () => {
    const { level, shot } = get()
    const { recordStars, recordEyeballed } = useProgress.getState()
    if (shot) recordStars(level.id, shot.stars)
    if (shot?.eyeballed) recordEyeballed(level.id)
    set({ shotDone: true, lastMiss: shot?.simulation.result === 'lose' ? shot.simulation : null })
  },
}))
