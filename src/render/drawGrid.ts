import { WORLD } from '../engine/constants.ts'
import { toPx } from './camera.ts'
import { drawLabel, drawLine } from './canvas.ts'
import type { Ctx } from './canvas.ts'
import { COLORS } from './themes.ts'
import type { Theme } from './themes.ts'

const MAJOR_EVERY = 5
const TICK = 4
const AXIS_WIDTH = 3

const ORIGIN_PX = toPx({ x: 0, y: 0 })
const LEFT = toPx({ x: WORLD.xMin, y: 0 }).x
const RIGHT = toPx({ x: WORLD.xMax, y: 0 }).x
const TOP = toPx({ x: 0, y: WORLD.yMax }).y
const BOTTOM = toPx({ x: 0, y: WORLD.yMin }).y

/** Integers from min to max, both included. */
function range(min: number, max: number): number[] {
  return Array.from({ length: max - min + 1 }, (_, i) => min + i)
}

const lineWidth = (value: number): number => (value % MAJOR_EVERY === 0 ? 2 : 1)

/** The 1-unit grid lines. The GRID toggle hides everything in this file. */
export function drawGrid(ctx: Ctx, theme: Theme): void {
  for (const x of range(WORLD.xMin, WORLD.xMax)) {
    const px = toPx({ x, y: 0 }).x
    drawLine(ctx, [[px, TOP], [px, BOTTOM]], theme.grid, lineWidth(x))
  }
  for (const y of range(WORLD.yMin, WORLD.yMax)) {
    const py = toPx({ x: 0, y }).y
    drawLine(ctx, [[LEFT, py], [RIGHT, py]], theme.grid, lineWidth(y))
  }
}

/** Axes and tick marks. */
export function drawAxes(ctx: Ctx): void {
  const { x, y } = ORIGIN_PX
  const { navy } = COLORS
  drawLine(ctx, [[x, BOTTOM], [x, TOP - 14]], navy, AXIS_WIDTH)
  drawLine(ctx, [[x - 6, TOP - 4], [x, TOP - 16], [x + 6, TOP - 4]], navy, AXIS_WIDTH)
  drawLine(ctx, [[x, y], [RIGHT + 18, y]], navy, AXIS_WIDTH)
  drawLine(ctx, [[RIGHT + 8, y - 6], [RIGHT + 20, y], [RIGHT + 8, y + 6]], navy, AXIS_WIDTH)
  for (const value of range(WORLD.xMin + 1, WORLD.xMax)) {
    const px = toPx({ x: value, y: 0 }).x
    drawLine(ctx, [[px, y - TICK], [px, y + TICK]], navy, 2)
  }
  for (const value of range(WORLD.yMin, WORLD.yMax)) {
    const py = toPx({ x: 0, y: value }).y
    drawLine(ctx, [[x - TICK, py], [x + TICK, py]], navy, 2)
  }
}

/** Axis numbers. */
export function drawAxisLabels(ctx: Ctx): void {
  for (const x of range(WORLD.xMin, WORLD.xMax)) {
    if (x % 2 === 0) drawLabel(ctx, String(x), toPx({ x, y: 0 }).x - 4, ORIGIN_PX.y + 8, COLORS.axisLabel)
  }
  for (const y of range(WORLD.yMin, WORLD.yMax)) {
    if (y !== 0) drawLabel(ctx, String(y), ORIGIN_PX.x - 30, toPx({ x: 0, y }).y - 9, COLORS.axisLabel)
  }
}
