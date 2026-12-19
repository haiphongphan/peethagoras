import type { Point, Rect } from '../engine/types.ts'

/** Design canvas of the Figma "Maps (20 levels)" frames. See docs/FIGMA.md > Pixel mapping. */
export const DESIGN_WIDTH = 1280
export const DESIGN_HEIGHT = 900
/** Band at the top of a map frame that only holds documentation. The game does not show it. */
export const HEADER_HEIGHT = 90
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

/** The part of the design plane that is on screen. Wider than the map frame when the canvas has another shape. */
export interface View {
  left: number
  right: number
  bottom: number
}

export const DESIGN_VIEW: View = { left: 0, right: DESIGN_WIDTH, bottom: DESIGN_HEIGHT }

/**
 * Uniform scale that fits the map frame without its header band into the given size.
 * Centered horizontally; at the top vertically, because lamps and lanterns hang from there.
 */
export function fitCamera(width: number, height: number): Camera {
  const scale = Math.min(width / DESIGN_WIDTH, height / (DESIGN_HEIGHT - HEADER_HEIGHT))
  return {
    scale,
    offsetX: (width - DESIGN_WIDTH * scale) / 2,
    offsetY: -HEADER_HEIGHT * scale,
  }
}

export function visibleView({ scale, offsetX, offsetY }: Camera, width: number, height: number): View {
  return { left: (0 - offsetX) / scale, right: (width - offsetX) / scale, bottom: (height - offsetY) / scale }
}
