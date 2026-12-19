import type { Point, Rect } from '../engine/types.ts'

/** Design canvas of the Figma "Maps (20 levels)" frames. See docs/FIGMA.md > Pixel mapping. */
export const DESIGN_WIDTH = 1280
export const DESIGN_HEIGHT = 900
/** Pixels per world unit, the same on both axes so that circles stay round. */
export const UNIT = 54
export const ORIGIN: Point = { x: 150, y: 660 }

export interface PixelRect {
  x: number
  y: number
  w: number
  h: number
}

export interface Camera {
  scale: number
  offsetX: number
  offsetY: number
}

/** World point to design pixels. */
export function toPx({ x, y }: Point): Point {
  return { x: ORIGIN.x + UNIT * x, y: ORIGIN.y - UNIT * y }
}

export function rectToPx({ x1, y1, x2, y2 }: Rect): PixelRect {
  const topLeft = toPx({ x: x1, y: y2 })
  return { ...topLeft, w: (x2 - x1) * UNIT, h: (y2 - y1) * UNIT }
}

/** Uniform scale that fits the design canvas into the given size, centered (letterbox). */
export function fitCamera(width: number, height: number): Camera {
  const scale = Math.min(width / DESIGN_WIDTH, height / DESIGN_HEIGHT)
  return {
    scale,
    offsetX: (width - DESIGN_WIDTH * scale) / 2,
    offsetY: (height - DESIGN_HEIGHT * scale) / 2,
  }
}
