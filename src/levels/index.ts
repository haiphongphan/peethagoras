import type { Level, LevelsFile } from '../engine/types.ts'
import data from './levels.json' with { type: 'json' }

// JSON imports widen literals ("rect" becomes string); tests/levels.test.ts checks the actual values.
export const LEVELS: Level[] = (data as LevelsFile).levels

export function getLevel(id: string): Level {
  const level = LEVELS.find((candidate) => candidate.id === id)
  if (!level) throw new Error(`Unknown level "${id}"`)
  return level
}
