import type { Point } from '../engine/types.ts'
import { toPx } from './camera.ts'
import type { Ctx } from './canvas.ts'
import { COLORS } from './themes.ts'

/** Strokes of the ribbon, bottom to top. See docs/ART_DIRECTION.md > Stream. */
const RIBBON = [
  { color: COLORS.peeEdge, width: 15, dy: 0 },
  { color: COLORS.pee, width: 9, dy: 0 },
  { color: COLORS.peeShine, width: 2.5, dy: -2 },
]

function trace(ctx: Ctx, path: readonly Point[], dy: number): void {
  ctx.beginPath()
  path.forEach((point, index) => {
    const { x, y } = toPx(point)
    if (index === 0) ctx.moveTo(x, y + dy)
    else ctx.lineTo(x, y + dy)
  })
}

/** The path of the last miss: a faded dashed line that cannot be mistaken for a running stream. */
const MISS = { color: COLORS.peeEdge, width: 5, dash: [16, 14], alpha: 0.6 }

export function drawLastMiss(ctx: Ctx, path: readonly Point[]): void {
  ctx.save()
  ctx.globalAlpha = MISS.alpha
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.setLineDash(MISS.dash)
  trace(ctx, path, 0)
  ctx.strokeStyle = MISS.color
  ctx.lineWidth = MISS.width
  ctx.stroke()
  ctx.restore()
}

export function drawStream(ctx: Ctx, path: readonly Point[]): void {
  ctx.save()
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  for (const { color, width, dy } of RIBBON) {
    trace(ctx, path, dy)
    ctx.strokeStyle = color
    ctx.lineWidth = width
    ctx.stroke()
  }
  ctx.restore()
}
