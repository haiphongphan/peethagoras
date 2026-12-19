import { isFanOpen, targetRectAt } from '../engine/collision.ts'
import { WORLD } from '../engine/constants.ts'
import type { Fan, Level, Point, TargetType } from '../engine/types.ts'
import { rectToPx, toPx, UNIT } from './camera.ts'
import type { PixelRect } from './camera.ts'
import { drawChip, drawCircle, drawLine, drawRect, OUTLINE } from './canvas.ts'
import type { Ctx } from './canvas.ts'
import { SPRITES } from './sprites.ts'
import type { SpriteName, Sprites } from './sprites.ts'
import { COLORS } from './themes.ts'

const TOP = toPx({ x: 0, y: WORLD.yMax }).y
const COLUMN_HEIGHT = (WORLD.yMax - WORLD.yMin) * UNIT

/** The center of the censor box sits exactly on the origin (0, 0). */
export const MASCOT: PixelRect = { x: 3.6, y: 512, w: 208, h: 240 }
/** Taller than in Figma, so that the mascot really stands on it: the seat touches the soles at y = 744. */
export const STOOL: PixelRect = { x: 50, y: 736.5, w: 105, h: 86 }
const PUDDLE: PixelRect = { x: 10, y: 808, w: 180, h: 27 }

const PAPER_WIDTH = 48
const GHOST_ALPHA = 0.22

function drawSprite(ctx: Ctx, sprites: Sprites, name: SpriteName, { x, y, w, h }: PixelRect): void {
  ctx.drawImage(sprites[name], x, y, w, h)
}

/** Art size relative to the hitbox, as on the Figma maps. */
function targetScale(type: TargetType, hitbox: PixelRect): number {
  const { w, h } = SPRITES[type]
  switch (type) {
    case 'urinal':
      return (hitbox.h * 1.9) / h
    case 'toilet':
      return (hitbox.w * 1.9) / w
    case 'bucket':
      return (hitbox.w * 1.5) / w
    case 'bell':
      return (hitbox.h * 2.4) / h
    case 'golden-toilet':
      return (hitbox.w * 2.2) / w
  }
}

/** Where the target sprite goes at time t. Toilets and buckets stand on the bottom of the hitbox. */
export function targetArtRect(level: Level, t: number): PixelRect {
  const { type } = level.target
  const hitbox = rectToPx(targetRectAt(level, t))
  const scale = targetScale(type, hitbox)
  const w = SPRITES[type].w * scale
  const h = SPRITES[type].h * scale
  const onFloor = type === 'toilet' || type === 'bucket'
  return {
    x: hitbox.x + (hitbox.w - w) / 2,
    y: onFloor ? hitbox.y + hitbox.h - h : hitbox.y + (hitbox.h - h) / 2,
    w,
    h,
  }
}

export function drawTarget(ctx: Ctx, sprites: Sprites, level: Level, t: number): void {
  drawSprite(ctx, sprites, level.target.type, targetArtRect(level, t))
}

function drawWind(ctx: Ctx, wind: string): void {
  ctx.lineCap = 'round'
  for (const x of [760, 850, 940]) {
    drawLine(ctx, [[x + 70, 160], [x + 10, 160]], '#4B6FA8', 4)
    drawLine(ctx, [[x + 24, 148], [x + 10, 160], [x + 24, 172]], '#4B6FA8', 4)
  }
  ctx.lineCap = 'butt'
  drawChip(ctx, `WIND  y += ${wind}`, 1030, 144, '#DCE6F7')
}

function drawMirror(ctx: Ctx, mirrorX: number): void {
  const { x } = toPx({ x: mirrorX, y: 0 })
  drawRect(ctx, { x, y: TOP, w: 20, h: COLUMN_HEIGHT }, { fill: '#BDEBF5', stroke: COLORS.navy })
  drawLine(ctx, [[x + 6, TOP + 20], [x + 6, TOP + COLUMN_HEIGHT - 20]], '#FFFFFF', 3)
  drawChip(ctx, 'MIRROR · stream bounces back', x + 30, TOP + 10, '#BDEBF5')
}

/** Outline of the three blades, relative to the hub: start, control point, end. */
const BLADES: readonly (readonly [Point, Point, Point])[] = [
  [{ x: -18, y: -36 }, { x: 0, y: -44 }, { x: 6, y: -30 }],
  [{ x: 36, y: -10 }, { x: 40, y: 8 }, { x: 26, y: 10 }],
  [{ x: -16, y: 34 }, { x: -30, y: 22 }, { x: -24, y: 14 }],
]
const FAN_HUBS = [140, 330, 520]
/** Radians per second. Decoration only: the hitbox is the whole column. */
const FAN_SPIN = 14

function drawBlades(ctx: Ctx, x: number, y: number, angle: number): void {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(angle)
  ctx.beginPath()
  for (const [start, control, end] of BLADES) {
    ctx.moveTo(0, 0)
    ctx.lineTo(start.x, start.y)
    ctx.quadraticCurveTo(control.x, control.y, end.x, end.y)
    ctx.closePath()
  }
  ctx.fillStyle = '#CBD5E1'
  ctx.fill()
  ctx.strokeStyle = COLORS.navy
  ctx.lineWidth = OUTLINE
  ctx.stroke()
  drawCircle(ctx, 0, 0, 6, { fill: COLORS.navy })
  ctx.restore()
}

function drawFan(ctx: Ctx, fan: Fan, t: number): void {
  const { x } = toPx({ x: fan.x1, y: 0 })
  const w = (fan.x2 - fan.x1) * UNIT
  const center = x + w / 2
  const open = isFanOpen(fan, t)
  ctx.save()
  // An open fan fades out, so the player can see when the stream may pass.
  if (open) ctx.globalAlpha = 0.3
  drawRect(ctx, { x, y: TOP, w, h: COLUMN_HEIGHT }, { fill: '#9AA7B5', alpha: 0.35 })
  ctx.setLineDash([6, 6])
  drawLine(ctx, [[center, TOP], [center, TOP + COLUMN_HEIGHT]], COLORS.navy, 2)
  ctx.setLineDash([])
  for (const hub of FAN_HUBS) drawBlades(ctx, center, TOP + hub, t * FAN_SPIN)
  ctx.restore()
  const seconds = (value: number): string => value.toFixed(1)
  const label = `FAN · OPEN ${seconds(fan.openFrom)}–${seconds(fan.openTo)}s every ${seconds(fan.period)}s`
  drawChip(ctx, label, x - 120, TOP + 8, COLORS.pee)
}

/** Faded targets at both ends of the movement, and an arrow. */
function drawMovingRange(ctx: Ctx, sprites: Sprites, level: Level, amplitude: number): void {
  const art = targetArtRect(level, 0)
  const reach = amplitude * UNIT
  ctx.save()
  ctx.globalAlpha = GHOST_ALPHA
  for (const dy of [-reach, reach]) drawSprite(ctx, sprites, level.target.type, { ...art, y: art.y + dy })
  ctx.restore()

  const hitbox = rectToPx(targetRectAt(level, 0))
  const x = hitbox.x + hitbox.w + 65
  const center = hitbox.y + hitbox.h / 2
  const top = center - reach + 4
  const bottom = center + reach - 4
  drawLine(ctx, [[x, top], [x, bottom]], COLORS.navy, OUTLINE)
  drawLine(ctx, [[x - 10, top + 12], [x, top], [x + 10, top + 12]], COLORS.navy, OUTLINE)
  drawLine(ctx, [[x - 10, bottom - 12], [x, bottom], [x + 10, bottom - 12]], COLORS.navy, OUTLINE)
}

export function drawModifiers(ctx: Ctx, sprites: Sprites, level: Level, t: number): void {
  const { fan, mirrorX, wind, movingTarget } = level.modifiers
  if (fan) drawFan(ctx, fan, t)
  if (mirrorX !== undefined) drawMirror(ctx, mirrorX)
  if (wind !== undefined) drawWind(ctx, wind)
  if (movingTarget) drawMovingRange(ctx, sprites, level, movingTarget.amplitude)
}

export function drawCollectibles(ctx: Ctx, sprites: Sprites, points: readonly Point[]): void {
  const h = (SPRITES.paper.h * PAPER_WIDTH) / SPRITES.paper.w
  for (const point of points) {
    const { x, y } = toPx(point)
    drawSprite(ctx, sprites, 'paper', { x: x - PAPER_WIDTH / 2, y: y - PAPER_WIDTH / 2, w: PAPER_WIDTH, h })
  }
}

export function drawMascot(ctx: Ctx, sprites: Sprites): void {
  drawSprite(ctx, sprites, 'stool', STOOL)
  drawSprite(ctx, sprites, 'puddle', PUDDLE)
  drawSprite(ctx, sprites, 'mascot', MASCOT)
}
