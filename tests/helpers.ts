import { compileFunction } from '../src/engine/parse.ts'
import { simulate } from '../src/engine/simulate.ts'
import type { Level, RealFunction, Simulation } from '../src/engine/types.ts'

export function compile(expr: string): RealFunction {
  const { evaluate, error } = compileFunction(expr)
  if (error) throw new Error(`"${expr}" was rejected: ${error.message.en}`)
  return evaluate
}

export const shoot = (level: Level, expr: string): Simulation => simulate(level, compile(expr))

/** An empty level whose target is out of the way of most shots. */
export function makeLevel(overrides: Partial<Level> = {}): Level {
  return {
    id: 'test',
    world: 1,
    name: 'Test',
    nameVi: 'Test',
    skill: 'test',
    target: { type: 'urinal', x: 10, y: 0, w: 1, h: 1.2 },
    obstacles: [],
    collectibles: [],
    modifiers: {},
    energy: 1000,
    stars: { energy2: 11, formulaMaxLen: 3 },
    difficulty: { rank: 1, tier: 'Tutorial', boss: false, previewUnits: 4, energyFactor: 1.6 },
    hint: '',
    solution: '0',
    ...overrides,
  }
}
