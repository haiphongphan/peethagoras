import { WORLD } from '../engine/constants.ts'
import { DESIGN_HEIGHT, DESIGN_WIDTH, toPx, UNIT } from './camera.ts'
import { drawCircle, drawEllipse, drawLine, drawPolygon, drawRect } from './canvas.ts'
import type { Ctx } from './canvas.ts'
import { COLORS } from './themes.ts'
import type { Theme } from './themes.ts'

/** Height of the band at the top that the HUD covers. */
export const HEADER_HEIGHT = 90

const GROUND_Y = toPx({ x: 0, y: WORLD.yMin }).y

const BULB_COLORS = [COLORS.coral, COLORS.pee, COLORS.teal, '#FF9F43'] as const
const BULB_SPACING = 80

function drawStringLights(ctx: Ctx): void {
  ctx.beginPath()
  ctx.moveTo(0, 112)
  for (let x = 0; x <= DESIGN_WIDTH; x += BULB_SPACING) {
    ctx.quadraticCurveTo(x + BULB_SPACING / 2, 140, x + BULB_SPACING, 112)
  }
  ctx.strokeStyle = '#5B4636'
  ctx.lineWidth = 2
  ctx.stroke()
  for (let i = 0; i * BULB_SPACING < DESIGN_WIDTH; i++) {
    const fill = BULB_COLORS[i % BULB_COLORS.length]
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
export function drawBackdrop(ctx: Ctx, world: number, theme: Theme): void {
  drawRect(ctx, { x: 0, y: 0, w: DESIGN_WIDTH, h: DESIGN_HEIGHT }, { fill: theme.background })
  if (world === 2) drawStringLights(ctx)
  if (world === 3) drawSunAndClouds(ctx)
  if (world === 4) drawFloodlights(ctx)
}

function drawTiles(ctx: Ctx, color: string): void {
  for (let x = 0; x < DESIGN_WIDTH; x += UNIT) drawLine(ctx, [[x, GROUND_Y], [x, DESIGN_HEIGHT]], color, 2)
  drawLine(ctx, [[0, GROUND_Y + 39], [DESIGN_WIDTH, GROUND_Y + 39]], color, 2)
}

function drawCracks(ctx: Ctx, color: string): void {
  drawLine(ctx, [[200, GROUND_Y + 20], [230, GROUND_Y + 35], [220, GROUND_Y + 55]], color, 2)
  drawLine(ctx, [[700, GROUND_Y + 30], [740, GROUND_Y + 40], [760, GROUND_Y + 25]], color, 2)
}

function drawGrassTufts(ctx: Ctx, color: string): void {
  for (let x = 20; x < DESIGN_WIDTH; x += 70) {
    const tuft = [[0, 0], [6, -14], [12, 0], [18, -10], [22, 0]] as const
    drawLine(ctx, tuft.map(([dx, dy]) => [x + dx, GROUND_Y + dy] as const), color, 3)
  }
}

export function drawGround(ctx: Ctx, world: number, theme: Theme): void {
  drawRect(ctx, { x: 0, y: GROUND_Y, w: DESIGN_WIDTH, h: DESIGN_HEIGHT - GROUND_Y }, { fill: theme.ground })
  drawLine(ctx, [[0, GROUND_Y], [DESIGN_WIDTH, GROUND_Y]], COLORS.navy, 4)
  if (world === 1) drawTiles(ctx, theme.groundDetail)
  if (world === 2) drawCracks(ctx, theme.groundDetail)
  if (world === 3) drawGrassTufts(ctx, theme.groundDetail)
  if (world === 4) drawLine(ctx, [[0, GROUND_Y + 40], [DESIGN_WIDTH, GROUND_Y + 40]], theme.groundDetail, 4)
}
