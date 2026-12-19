import { WORLD } from '../engine/constants.ts'
import type { CircleObstacle, Obstacle, RectObstacle } from '../engine/types.ts'
import { rectToPx, toPx, UNIT } from './camera.ts'
import { drawCircle, drawEllipse, drawLine, drawRect } from './canvas.ts'
import type { Ctx } from './canvas.ts'
import { COLORS } from './themes.ts'

const { navy, cream, teal, coral, pee } = COLORS
const CEILING_Y = toPx({ x: 0, y: WORLD.yMax }).y

/** Draws a w × h sprite whose top left corner is at (0, 0). */
type RectSprite = (ctx: Ctx, w: number, h: number) => void
/** Draws a sprite of radius r centered on (0, 0). */
type CircleSprite = (ctx: Ctx, r: number) => void

const panel =
  (fill: string): RectSprite =>
  (ctx, w, h) =>
    drawRect(ctx, { x: 0, y: 0, w, h }, { fill, stroke: navy }, 4)

const outline = (ctx: Ctx, w: number, h: number): void => drawRect(ctx, { x: 0, y: 0, w, h }, { stroke: navy }, 4)

/** Equal vertical stripes of alternating colors. */
function stripes(ctx: Ctx, w: number, h: number, count: number, colors: readonly [string, string]): void {
  const stripe = w / count
  for (let i = 0; i < count; i++) {
    drawRect(ctx, { x: i * stripe, y: 0, w: stripe, h }, { fill: colors[i % 2 === 0 ? 0 : 1] })
  }
  outline(ctx, w, h)
}

const crates: RectSprite = (ctx, w, h) => {
  drawRect(ctx, { x: 0, y: 0, w, h }, { fill: '#E5484D', stroke: navy }, 6)
  const rows = Math.max(1, Math.round(h / UNIT))
  const columns = Math.max(1, Math.round(w / (1.4 * UNIT)))
  const cw = w / columns
  const ch = h / rows
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      const x = column * cw
      const y = row * ch
      drawRect(ctx, { x: x + 3, y: y + 3, w: cw - 6, h: ch - 6 }, { fill: coral, stroke: navy }, 5)
      drawRect(ctx, { x: x + cw * 0.28, y: y + ch * 0.35, w: cw * 0.44, h: ch * 0.2 }, { fill: '#8E2C3A' }, 4)
    }
  }
}

const wood: RectSprite = (ctx, w, h) => {
  panel('#B07A4A')(ctx, w, h)
  drawRect(ctx, { x: 0, y: 0, w, h: Math.min(h, 10) }, { fill: '#8A5A33' }, 4)
}

const bush: RectSprite = (ctx, w, h) => {
  drawRect(ctx, { x: 0, y: h * 0.15, w, h: h * 0.85 }, { fill: '#5DBB63', stroke: navy }, 18)
  const lumps = Math.max(2, Math.floor(w / 32))
  for (let i = 0; i <= lumps; i++) {
    drawCircle(ctx, (i * w) / lumps, h * 0.18, (w / lumps) * 0.7, { fill: '#6FCF6F', stroke: navy })
  }
}

const branch: RectSprite = (ctx, w, h) => {
  drawRect(ctx, { x: w * 0.35, y: 0, w: w * 0.3, h }, { fill: '#8A5A33', stroke: navy }, 4)
  for (let i = 0; i < 3; i++) {
    drawCircle(ctx, w * (0.2 + 0.3 * i), h - 18, w * 0.28, { fill: '#5DBB63', stroke: navy })
  }
}

const pole: RectSprite = (ctx, w, h) => {
  panel(cream)(ctx, w, h)
  const band = UNIT / 2
  for (let y = 0; y < h; y += 2 * band) {
    drawRect(ctx, { x: 1.5, y, w: w - 3, h: Math.min(band, h - y) }, { fill: coral })
  }
  outline(ctx, w, h)
}

const wall: RectSprite = (ctx, w, h) => {
  panel('#C8553D')(ctx, w, h)
  const course = 22
  const brick = 65
  const mortar = '#8E3A2A'
  for (let y = course, row = 0; y < h; y += course, row++) {
    drawLine(ctx, [[0, y], [w, y]], mortar, 2)
    for (let x = brick + (row % 2 === 0 ? 0 : 32); x < w; x += brick) {
      drawLine(ctx, [[x, y - course], [x, y]], mortar, 2)
    }
  }
  outline(ctx, w, h)
}

const ceilingFan: RectSprite = (ctx, w, h) => {
  drawRect(ctx, { x: w / 2 - 4, y: 0, w: 8, h: h - 26 }, { fill: '#9AA7B5', stroke: navy }, 2)
  drawEllipse(ctx, w / 2, h - 16, w / 2, 12, { fill: '#CBD5E1', stroke: navy })
  drawCircle(ctx, w / 2, h - 16, 7, { fill: navy })
}

export const RECT_SPRITES: Record<string, RectSprite> = {
  crates,
  awning: (ctx, w, h) => stripes(ctx, w, h, Math.max(2, Math.floor(w / 27)), [coral, cream]),
  stall: panel('#BFD7EA'),
  glass: (ctx, w, h) => {
    drawRect(ctx, { x: 0, y: 0, w, h }, { fill: '#BDEBF5', stroke: navy, alpha: 0.75 }, 3)
    drawLine(ctx, [[w * 0.35, 10], [w * 0.35, h - 10]], '#FFFFFF', 3)
  },
  shelf: wood,
  counter: wood,
  pipe: (ctx, w, h) => drawRect(ctx, { x: 0, y: 0, w, h }, { fill: '#9AA7B5', stroke: navy }, h / 2),
  bush,
  branch,
  pole,
  gate: panel(teal),
  wall,
  barrier: (ctx, w, h) => stripes(ctx, w, h, Math.max(2, Math.floor(w / 13)), [pee, navy]),
  fan: ceilingFan,
}

const lamp: CircleSprite = (ctx, r) => {
  drawCircle(ctx, 0, 0, r + 3, { fill: '#FFE98A', alpha: 0.5 })
  drawCircle(ctx, 0, 0, r, { fill: pee, stroke: navy })
}

const uncle: CircleSprite = (ctx, r) => {
  drawCircle(ctx, 0, 0, r, { fill: '#F7C9A3', stroke: navy })
  ctx.beginPath()
  for (const left of [-0.5, 0.2]) {
    ctx.moveTo(left * r, 0)
    ctx.quadraticCurveTo((left + 0.15) * r, 0.15 * r, (left + 0.3) * r, 0)
  }
  ctx.strokeStyle = navy
  ctx.lineWidth = 3
  ctx.stroke()
  drawEllipse(ctx, 0, 0.45 * r, 0.22 * r, 0.12 * r, { fill: '#8E2C3A' })
  for (const side of [-0.6, 0.6]) drawCircle(ctx, side * r, 0.25 * r, 0.15 * r, { fill: '#FF9AA2' })
}

const lantern: CircleSprite = (ctx, r) => {
  drawEllipse(ctx, 0, 0, r, 0.85 * r, { fill: '#E5484D', stroke: navy })
  drawLine(ctx, [[0, -0.85 * r], [0, 0.85 * r]], '#8E2C3A', 2)
  for (const y of [-r - 1, 0.8 * r]) {
    drawRect(ctx, { x: -0.5 * r, y, w: r, h: 5 }, { fill: '#F2B632', stroke: navy, lineWidth: 2 })
  }
}

export const CIRCLE_SPRITES: Record<string, CircleSprite> = { lamp, uncle, lantern }

/** Circle sprites that hang on a cord from the top of the world. */
const HANGING = new Set(['lamp', 'lantern'])

function drawRectObstacle(ctx: Ctx, obstacle: RectObstacle): void {
  const sprite = RECT_SPRITES[obstacle.sprite]
  if (!sprite) throw new Error(`No drawing for rect sprite "${obstacle.sprite}"`)
  const { x, y, w, h } = rectToPx(obstacle)
  ctx.save()
  ctx.translate(x, y)
  // Clipped like the Figma frames, so what the player sees is exactly the hitbox.
  ctx.beginPath()
  ctx.rect(0, 0, w, h)
  ctx.clip()
  sprite(ctx, w, h)
  ctx.restore()
}

function drawCircleObstacle(ctx: Ctx, obstacle: CircleObstacle): void {
  const sprite = CIRCLE_SPRITES[obstacle.sprite]
  if (!sprite) throw new Error(`No drawing for circle sprite "${obstacle.sprite}"`)
  const { x, y } = toPx({ x: obstacle.cx, y: obstacle.cy })
  const r = obstacle.r * UNIT
  ctx.save()
  ctx.translate(x, y)
  sprite(ctx, r)
  ctx.restore()
  if (HANGING.has(obstacle.sprite)) drawLine(ctx, [[x, CEILING_Y], [x, y - r]], navy, 2)
}

export function drawObstacle(ctx: Ctx, obstacle: Obstacle): void {
  if (obstacle.type === 'rect') drawRectObstacle(ctx, obstacle)
  else drawCircleObstacle(ctx, obstacle)
}
