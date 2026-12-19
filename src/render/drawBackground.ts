import { WORLD } from '../engine/constants.ts'
import { DESIGN_WIDTH, HEADER_HEIGHT, toPx, UNIT } from './camera.ts'
import type { View } from './camera.ts'
import { drawCircle, drawEllipse, drawLine, drawPolygon, drawRect } from './canvas.ts'
import type { Ctx } from './canvas.ts'
import { COLORS } from './themes.ts'
import type { Theme } from './themes.ts'

const GROUND_Y = toPx({ x: 0, y: WORLD.yMin }).y

const BULB_COLORS = [COLORS.coral, COLORS.pee, COLORS.teal, '#FF9F43'] as const
const BULB_SPACING = 80

/** Start of the pattern tile that covers `left`, for a pattern that repeats every `step` from x = 0. */
const firstTile = (left: number, step: number): number => Math.floor(left / step) * step

function drawStringLights(ctx: Ctx, { left, right }: View): void {
  const start = firstTile(left, BULB_SPACING)
  ctx.beginPath()
  ctx.moveTo(start, 112)
  for (let x = start; x <= right; x += BULB_SPACING) {
    ctx.quadraticCurveTo(x + BULB_SPACING / 2, 140, x + BULB_SPACING, 112)
  }
  ctx.strokeStyle = '#5B4636'
  ctx.lineWidth = 2
  ctx.stroke()
  for (let i = start / BULB_SPACING; i * BULB_SPACING < right; i++) {
    // .at() also takes the negative remainders left of the map frame.
    const fill = BULB_COLORS.at(i % BULB_COLORS.length)
    drawCircle(ctx, (i + 0.5) * BULB_SPACING, 128, 7, { fill, stroke: COLORS.navy, lineWidth: 2 })
  }
}

function drawSunAndClouds(ctx: Ctx): void {
  drawCircle(ctx, 1180, 180, 40, { fill: '#FFE98A', alpha: 0.7 })
  drawEllipse(ctx, 980, 160, 60, 18, { fill: '#FFFFFF', alpha: 0.8 })
  drawEllipse(ctx, 420, 180, 70, 20, { fill: '#FFFFFF', alpha: 0.8 })
}

function drawFloodlights(ctx: Ctx): void {
  const beam = { fill: '#FFF6C9', alpha: 0.45 }
  drawPolygon(ctx, [[0, HEADER_HEIGHT], [360, GROUND_Y], [120, GROUND_Y]], beam)
  drawPolygon(ctx, [[DESIGN_WIDTH, HEADER_HEIGHT], [920, GROUND_Y], [1160, GROUND_Y]], beam)
}

/** Everything behind the grid. */
export function drawBackdrop(ctx: Ctx, world: number, theme: Theme, view: View): void {
  const { left, right, bottom } = view
  drawRect(ctx, { x: left, y: 0, w: right - left, h: bottom }, { fill: theme.background })
  if (world === 2) drawStringLights(ctx, view)
  if (world === 3) drawSunAndClouds(ctx)
  if (world === 4) drawFloodlights(ctx)
}

function drawTiles(ctx: Ctx, color: string, { left, right, bottom }: View): void {
  for (let x = firstTile(left, UNIT); x < right; x += UNIT) drawLine(ctx, [[x, GROUND_Y], [x, bottom]], color, 2)
  drawLine(ctx, [[left, GROUND_Y + 39], [right, GROUND_Y + 39]], color, 2)
}

function drawCracks(ctx: Ctx, color: string): void {
  drawLine(ctx, [[200, GROUND_Y + 20], [230, GROUND_Y + 35], [220, GROUND_Y + 55]], color, 2)
  drawLine(ctx, [[700, GROUND_Y + 30], [740, GROUND_Y + 40], [760, GROUND_Y + 25]], color, 2)
}

function drawGrassTufts(ctx: Ctx, color: string, { left, right }: View): void {
  for (let x = firstTile(left, 70) + 20; x < right; x += 70) {
    const tuft = [[0, 0], [6, -14], [12, 0], [18, -10], [22, 0]] as const
    drawLine(ctx, tuft.map(([dx, dy]) => [x + dx, GROUND_Y + dy] as const), color, 3)
  }
}

export function drawGround(ctx: Ctx, world: number, theme: Theme, view: View): void {
  const { left, right, bottom } = view
  drawRect(ctx, { x: left, y: GROUND_Y, w: right - left, h: bottom - GROUND_Y }, { fill: theme.ground })
  drawLine(ctx, [[left, GROUND_Y], [right, GROUND_Y]], COLORS.navy, 4)
  if (world === 1) drawTiles(ctx, theme.groundDetail, view)
  if (world === 2) drawCracks(ctx, theme.groundDetail)
  if (world === 3) drawGrassTufts(ctx, theme.groundDetail, view)
  if (world === 4) drawLine(ctx, [[left, GROUND_Y + 40], [right, GROUND_Y + 40]], theme.groundDetail, 4)
}
