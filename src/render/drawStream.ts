import { WORLD } from '../engine/constants.ts'
import type { Point } from '../engine/types.ts'
import { toPx, UNIT } from './camera.ts'
import { drawCircle } from './canvas.ts'
import type { Ctx } from './canvas.ts'
import { COLORS } from './themes.ts'

/** Strokes of the ribbon, bottom to top. See docs/ART_DIRECTION.md > Stream. */
const RIBBON = [
  { color: COLORS.peeEdge, width: 15 },
  { color: COLORS.pee, width: 9 },
]
/** The highlight on top. Its gaps travel along the stream, which makes the ribbon flow without leaving the graph. */
const SHINE = { color: COLORS.peeShine, width: 2.5, dy: -2, dash: [70, 16, 26, 16] }
const FLOW_SPEED = WORLD.streamSpeed * UNIT

/** Fat drop at the tip of a running stream */
const TIP = { radius: 10, wobble: 1.5, speed: 30 }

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

/** `elapsed` is the time since the shot. The stream keeps flowing after it has landed. */
export function drawStream(ctx: Ctx, path: readonly Point[], elapsed: number, running: boolean): void {
  ctx.save()
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  trace(ctx, path, 0)
  for (const { color, width } of RIBBON) {
    ctx.strokeStyle = color
    ctx.lineWidth = width
    ctx.stroke()
  }
  if (running) {
    const { x, y } = toPx(path[path.length - 1]!)
    const radius = TIP.radius + TIP.wobble * Math.sin(elapsed * TIP.speed)
    drawCircle(ctx, x, y, radius, { fill: COLORS.pee, stroke: COLORS.peeEdge })
  }
  ctx.setLineDash(SHINE.dash)
  ctx.lineDashOffset = -elapsed * FLOW_SPEED
  trace(ctx, path, SHINE.dy)
  ctx.strokeStyle = SHINE.color
  ctx.lineWidth = SHINE.width
  ctx.stroke()
  ctx.restore()
}
