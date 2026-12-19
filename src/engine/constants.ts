import levelsFile from '../levels/levels.json' with { type: 'json' }
import type { World } from './types.ts'

export const WORLD: World = levelsFile.world

/** Step of the path parameter s. */
export const DX = 0.005

/** A jump in y bigger than this between two samples means the graph is broken. */
export const MAX_Y_JUMP = 50 * DX + 0.5

/** |f(0)| may be at most this, so the stream starts at the nozzle. */
export const START_TOLERANCE = 0.1

export const COLLECTIBLE_RADIUS = 0.4

/** Upper bound for s. The stream always leaves the world earlier; this only guarantees termination. */
export const MAX_S = 60
