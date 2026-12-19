import type { Level, Simulation } from './types.ts'

export type Stars = 0 | 1 | 2 | 3

/** Number of characters after removing spaces. */
export function formulaLength(expr: string): number {
  return expr.replace(/\s/g, '').length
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
