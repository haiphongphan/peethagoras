import { WORLD } from './constants.ts'
import type { Level, Simulation } from './types.ts'

export type Stars = 0 | 1 | 2 | 3

/** Number of characters after removing spaces. */
export function formulaLength(expr: string): number {
  return expr.replace(/\s/g, '').length
}

/** Share of the bladder that is left after the shot, from 0 to 1. A win may overshoot the budget a little. */
export function energyLeft(level: Level, { energyUsed }: Simulation): number {
  return Math.max(0, 1 - energyUsed / level.energy)
}

/** The same at time t of the shot. Time is arc length / stream speed, so this is the arc length so far. */
export function energyLeftAt(level: Level, simulation: Simulation, t: number): number {
  return energyLeft(level, { ...simulation, energyUsed: Math.min(t * WORLD.streamSpeed, simulation.energyUsed) })
}

export function countStars(level: Level, simulation: Simulation, expr: string): Stars {
  if (simulation.result !== 'win') return 0
  if (simulation.energyUsed > level.stars.energy2) return 1
  const third =
    level.collectibles.length > 0
      ? simulation.collected.length === level.collectibles.length
      : formulaLength(expr) <= level.stars.formulaMaxLen
  return third ? 3 : 2
}
