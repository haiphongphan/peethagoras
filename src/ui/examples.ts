import { compileFunction } from '../engine/parse.ts'
import { COPY } from './copy.ts'

/** Formulas on the How to play screen. A test makes sure that none of them clears a level. */
export const EXAMPLES = [
  { expr: 'x/6', label: COPY.howLine },
  { expr: '2x - 0.25x^2', label: COPY.howArc },
  { expr: 'sin(2x)', label: COPY.howWave },
] as const

/** The part of the world that an example shows, in world units. */
export const EXAMPLE_VIEW = { width: 8, top: 4.5, bottom: -1.5 }

const STEPS_PER_UNIT = 8

/** Points for an SVG polyline in world units, with y pointing down as in SVG. */
export function examplePoints(expr: string): string {
  const { evaluate } = compileFunction(expr)
  if (!evaluate) return ''
  return Array.from({ length: EXAMPLE_VIEW.width * STEPS_PER_UNIT + 1 }, (_, i) => {
    const x = i / STEPS_PER_UNIT
    return `${x},${(-evaluate(x)).toFixed(3)}`
  }).join(' ')
}
