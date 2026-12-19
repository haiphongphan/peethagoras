import { DX, MAX_Y_JUMP } from './constants.ts'
import { compileExpression } from './parse.ts'
import type { Level, Modifiers, Point, RealFunction } from './types.ts'

export function compileWind(modifiers: Modifiers): RealFunction {
  if (modifiers.wind === undefined) return () => 0
  const { evaluate, error } = compileExpression(modifiers.wind)
  if (error) throw new Error(`Invalid wind "${modifiers.wind}": ${error.message.en}`)
  return evaluate
}

/** Effective x for path parameter s: the stream bounces back off the mirror, if there is one. */
export function effectiveX(s: number, mirrorX?: number): number {
  return mirrorX === undefined || s <= mirrorX ? s : 2 * mirrorX - s
}

/** Returns a function giving the i-th stream point. y may be NaN or infinite. */
export function createSampler(level: Level, f: RealFunction): (i: number) => Point {
  const wind = compileWind(level.modifiers)
  return (i) => {
    const s = i * DX
    return { x: effectiveX(s, level.modifiers.mirrorX), y: f(s) + wind(s) }
  }
}

/** Why the graph cannot continue from p to q, or null if it can. */
export function graphBreak(p: Point, q: Point): 'undefined' | 'discontinuity' | null {
  if (!Number.isFinite(q.y)) return 'undefined'
  return Math.abs(q.y - p.y) > MAX_Y_JUMP ? 'discontinuity' : null
}
