import { EXAMPLE_VIEW, examplePoints } from './examples.ts'

const { width, top, bottom } = EXAMPLE_VIEW
/** Room for the round ends of the stream */
const MARGIN = 0.4

/** A small graph of a formula, drawn like the stream. */
export default function ExampleGraph({ expr }: { expr: string }) {
  const points = examplePoints(expr)
  const stream = { points, fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' } as const

  return (
    <svg
      className="example-graph"
      viewBox={`${-MARGIN} ${-top} ${width + 2 * MARGIN} ${top - bottom}`}
      aria-hidden="true"
    >
      <path d={`M0 ${-top}V${-bottom}M${-MARGIN} 0H${width + MARGIN}`} stroke="var(--navy)" strokeWidth="0.06" />
      <polyline {...stream} stroke="var(--pee-edge)" strokeWidth="0.42" />
      <polyline {...stream} stroke="var(--pee)" strokeWidth="0.26" />
    </svg>
  )
}
