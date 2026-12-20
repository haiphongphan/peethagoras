import type { Ctx } from './canvas.ts'
import { drawCircle, drawDrop, drawEllipse } from './canvas.ts'
import { MASCOT } from './drawLevel.ts'
import { SPRITES } from './sprites.ts'
import { COLORS } from './themes.ts'

const SKIN = '#F8DFC5'
const PUFF_PERIOD = 1.1
const SWEAT_PERIOD = 0.55

/** Draws in the 260 x 300 box of the mascot sprite. Only the face and the air around it, never the body. */
function onMascot(ctx: Ctx, draw: () => void): void {
  ctx.save()
  ctx.translate(MASCOT.x, MASCOT.y)
  ctx.scale(MASCOT.w / SPRITES.mascot.w, MASCOT.h / SPRITES.mascot.h)
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  draw()
  ctx.restore()
}

/** The normal face is already a happy one: add a warm cheek and deep sighs. */
export function drawRelieved(ctx: Ctx, age: number): void {
  onMascot(ctx, () => {
    drawEllipse(ctx, 131, 76, 6, 4, { fill: COLORS.coral, alpha: 0.55 })
    for (let i = 0; i < 2; i++) {
      const progress = (age / PUFF_PERIOD + i / 2) % 1
      ctx.save()
      ctx.globalAlpha = 1 - progress
      ctx.translate(184 + 34 * progress, 90 - 16 * progress)
      ctx.scale(0.6 + 0.8 * progress, 0.6 + 0.8 * progress)
      for (const [x, y, r] of [[0, 0, 8], [10, -4, 9], [19, 1, 7]] as const) {
        drawCircle(ctx, x, y, r, { fill: '#FFFFFF', stroke: COLORS.navy, lineWidth: 2.5 })
      }
      for (const [x, y, r] of [[0, 0, 7], [10, -4, 8], [19, 1, 6]] as const) drawCircle(ctx, x, y, r, { fill: '#FFFFFF' })
      ctx.restore()
    }
  })
}

/** Wide eye, crooked mouth, red cheek and more sweat. */
export function drawEmbarrassed(ctx: Ctx, age: number): void {
  onMascot(ctx, () => {
    // Skin over the smile and the closed eye
    ctx.beginPath()
    ctx.moveTo(135, 75)
    ctx.bezierCurveTo(145.7, 79.7, 155, 80, 163, 77)
    ctx.bezierCurveTo(164, 86.7, 162.3, 92.7, 155, 94)
    ctx.bezierCurveTo(147.7, 94, 141, 87.7, 135, 75)
    ctx.fillStyle = SKIN
    ctx.fill()
    ctx.strokeStyle = SKIN
    ctx.lineWidth = 4
    ctx.stroke()
    drawEllipse(ctx, 150, 64, 8.5, 4.5, { fill: SKIN })

    drawEllipse(ctx, 135, 77, 8, 5, { fill: COLORS.coral, alpha: 0.75 })
    drawCircle(ctx, 151, 65, 6.5, { fill: '#FFFFFF', stroke: COLORS.navy, lineWidth: 2.5 })
    drawCircle(ctx, 153.5, 66, 2, { fill: COLORS.navy })
    ctx.beginPath()
    ctx.moveTo(144, 88)
    ctx.quadraticCurveTo(147.5, 82, 151, 86)
    ctx.quadraticCurveTo(154.5, 90, 160, 84)
    ctx.strokeStyle = COLORS.navy
    ctx.lineWidth = 3.5
    ctx.stroke()

    for (let i = 0; i < 2; i++) {
      const progress = (age / SWEAT_PERIOD + i / 2) % 1
      ctx.save()
      ctx.globalAlpha = 1 - progress
      drawDrop(ctx, { x: 100 - 22 * progress, y: 34 - 26 * progress + 44 * progress * progress + 10 * i }, 6, {
        fill: COLORS.teal,
        stroke: COLORS.navy,
      })
      ctx.restore()
    }
  })
}
