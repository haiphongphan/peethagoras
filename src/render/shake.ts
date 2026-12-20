import type { Point } from '../engine/types.ts'

const SHAKE_TIME = 0.4
/** Design pixels */
const SHAKE_SIZE = 9

/** How far the picture is off at the given time after a miss. Dies out. */
export function shakeOffset(age: number): Point {
  if (age < 0 || age >= SHAKE_TIME) return { x: 0, y: 0 }
  const size = SHAKE_SIZE * (1 - age / SHAKE_TIME) ** 2
  return { x: size * Math.sin(age * 95), y: size * Math.cos(age * 73) }
}
