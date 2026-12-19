export interface Point {
  x: number
  y: number
}

export interface Rect {
  x1: number
  y1: number
  x2: number
  y2: number
}

export interface Circle {
  cx: number
  cy: number
  r: number
}

export type RectObstacle = Rect & { type: 'rect'; sprite: string }
export type CircleObstacle = Circle & { type: 'circle'; sprite: string }
export type Obstacle = RectObstacle | CircleObstacle

export type TargetType = 'urinal' | 'toilet' | 'bucket' | 'bell' | 'golden-toilet'

export interface Target {
  type: TargetType
  x: number
  y: number
  w: number
  h: number
}

export interface Fan {
  x1: number
  x2: number
  period: number
  openFrom: number
  openTo: number
}

export interface MovingTarget {
  axis: 'y'
  amplitude: number
  omega: number
}

export interface Modifiers {
  /** Expression in x added to f(x). */
  wind?: string
  mirrorX?: number
  fan?: Fan
  movingTarget?: MovingTarget
}

export type Tier = 'Tutorial' | 'Easy' | 'Medium' | 'Hard' | 'Final'

export interface Difficulty {
  rank: number
  tier: Tier
  boss: boolean
  /** Not used by the game: there is no typing preview. Kept because scripts/build_levels.py writes it. */
  previewUnits: number
  energyFactor: number
}

export interface Level {
  id: string
  world: number
  name: string
  nameVi: string
  skill: string
  target: Target
  obstacles: Obstacle[]
  collectibles: Point[]
  modifiers: Modifiers
  energy: number
  stars: { energy2: number; formulaMaxLen: number }
  difficulty: Difficulty
  hint: string
  solution: string
  /** Other known sample solutions. */
  alt?: string[]
}

export interface World {
  xMin: number
  xMax: number
  yMin: number
  yMax: number
  streamSpeed: number
}

export interface LevelsFile {
  version: number
  world: World
  levels: Level[]
}

export type RealFunction = (x: number) => number

export type LoseReason =
  | 'start' // f(0) is not 0; the UI rejects this before firing
  | 'undefined'
  | 'discontinuity'
  | 'energy'
  | 'ground'
  | 'out'
  | 'fan'
  | `hit ${string}`

export interface Simulation {
  result: 'win' | 'lose'
  /** null on a win. */
  reason: LoseReason | null
  /** Stream points, starting at the nozzle. The last one is where the stream stops. */
  path: Point[]
  /** Time in seconds at which the stream reaches the path point with the same index. */
  timeline: number[]
  /** Arc length travelled. */
  energyUsed: number
  /** Indices into level.collectibles, ascending. */
  collected: number[]
}
