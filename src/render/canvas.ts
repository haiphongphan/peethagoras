import type { Point } from '../engine/types.ts'
import type { PixelRect } from './camera.ts'
import { COLORS, FONT_MONO } from './themes.ts'

export type Ctx = CanvasRenderingContext2D

/** Outline width of all sprites. */
export const OUTLINE = 3

const LABEL_SIZE = 13
const LABEL_HEIGHT = 17
/** Distance from the top of a JetBrains Mono line to its baseline, in em. */
const MONO_ASCENT = 1.02
const CHIP_PADDING_X = 12
const CHIP_PADDING_Y = 6
const CHIP_RADIUS = 8

interface ShapeStyle {
  fill?: string
  stroke?: string
  lineWidth?: number
  alpha?: number
}

/** Fills and strokes the current path. `alpha` applies to the fill only. */
function paint(ctx: Ctx, { fill, stroke, lineWidth = OUTLINE, alpha = 1 }: ShapeStyle): void {
  if (fill) {
    const previous = ctx.globalAlpha
    ctx.globalAlpha = previous * alpha
    ctx.fillStyle = fill
    ctx.fill()
    ctx.globalAlpha = previous
  }
  if (stroke) {
    ctx.strokeStyle = stroke
    ctx.lineWidth = lineWidth
    ctx.stroke()
  }
}

export function drawRect(ctx: Ctx, { x, y, w, h }: PixelRect, style: ShapeStyle, radius = 0): void {
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, radius)
  paint(ctx, style)
}

export function drawEllipse(ctx: Ctx, x: number, y: number, rx: number, ry: number, style: ShapeStyle): void {
  ctx.beginPath()
  ctx.ellipse(x, y, rx, ry, 0, 0, 2 * Math.PI)
  paint(ctx, style)
}

export function drawCircle(ctx: Ctx, x: number, y: number, r: number, style: ShapeStyle): void {
  drawEllipse(ctx, x, y, r, r, style)
}

/** Open polyline. */
export function drawLine(ctx: Ctx, points: readonly (readonly [number, number])[], stroke: string, lineWidth: number): void {
  ctx.beginPath()
  points.forEach(([x, y], index) => (index === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)))
  paint(ctx, { stroke, lineWidth })
}

export function drawPolygon(ctx: Ctx, points: readonly (readonly [number, number])[], style: ShapeStyle): void {
  ctx.beginPath()
  points.forEach(([x, y], index) => (index === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)))
  ctx.closePath()
  paint(ctx, style)
}

/** `x`, `top` is the top left corner of the text box, as in Figma. */
export function drawLabel(ctx: Ctx, text: string, x: number, top: number, color: string): void {
  ctx.font = `500 ${LABEL_SIZE}px ${FONT_MONO}`
  ctx.textAlign = 'left'
  ctx.textBaseline = 'alphabetic'
  ctx.fillStyle = color
  ctx.fillText(text, x, top + LABEL_SIZE * MONO_ASCENT)
}

export function drawChip(ctx: Ctx, text: string, x: number, y: number, background: string): void {
  ctx.font = `500 ${LABEL_SIZE}px ${FONT_MONO}`
  const w = ctx.measureText(text).width + 2 * CHIP_PADDING_X
  drawRect(ctx, { x, y, w, h: LABEL_HEIGHT + 2 * CHIP_PADDING_Y }, { fill: background }, CHIP_RADIUS)
  drawLabel(ctx, text, x + CHIP_PADDING_X, y + CHIP_PADDING_Y, COLORS.navy)
}

const PEE_DROP = { fill: COLORS.pee, stroke: COLORS.peeEdge }

/** Teardrop hanging from its tip. */
export function drawDrop(ctx: Ctx, { x, y }: Point, size: number, colors: ShapeStyle = PEE_DROP): void {
  ctx.beginPath()
  ctx.moveTo(x, y - size)
  ctx.quadraticCurveTo(x + size, y + size * 0.4, x, y + size)
  ctx.quadraticCurveTo(x - size, y + size * 0.4, x, y - size)
  // A thinner outline on small drops, or they would be all outline.
  paint(ctx, { ...colors, lineWidth: Math.min(2, size * 0.35) })
}
