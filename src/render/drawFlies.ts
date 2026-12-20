import type { TargetType } from '../engine/types.ts'
import type { PixelRect } from './camera.ts'
import type { Ctx } from './canvas.ts'
import { easeOut } from './fluid.ts'
import { SPRITES } from './sprites.ts'
import type { Sprites } from './sprites.ts'

/** Nobody pees into a bell often enough. */
const FLY_COUNT: Record<TargetType, number> = { urinal: 2, toilet: 3, bucket: 2, bell: 0, 'golden-toilet': 3 }

const FLY_WIDTH = 24
/** Radians per second */
const FLIGHT_SPEED = 1.5
const BUZZ_SPEED = 38
const BUZZ_SIZE = 1.5
/** How much wider they fly right after the splash. */
const SCARE = 1.6
const SCARE_TIME = 0.5

export interface Fly {
  x: number
  y: number
  facingLeft: boolean
}

/**
 * Flies around the target art. `clock` never stops, so they are busy while the player thinks.
 * `scare` is the time since pee has landed in the bowl, or 0.
 */
export function flyPositions(type: TargetType, art: PixelRect, clock: number, scare = 0): Fly[] {
  const reach = 1 + SCARE * easeOut(scare / SCARE_TIME)
  return Array.from({ length: FLY_COUNT[type] }, (_, i) => {
    const angle = clock * FLIGHT_SPEED * (1 + 0.23 * i) + i * 2.4
    return {
      x: art.x + art.w / 2 + (art.w / 2 + 8) * reach * Math.sin(angle),
      y:
        art.y +
        art.h * 0.12 +
        22 * reach * Math.sin(2 * angle + i) +
        BUZZ_SIZE * Math.sin(clock * BUZZ_SPEED + i),
      facingLeft: Math.cos(angle) < 0,
    }
  })
}

export function drawFlies(ctx: Ctx, sprites: Sprites, flies: readonly Fly[]): void {
  const h = (FLY_WIDTH * SPRITES.fly.h) / SPRITES.fly.w
  for (const { x, y, facingLeft } of flies) {
    ctx.save()
    ctx.translate(x, y)
    // The head is on the right in the drawing.
    if (facingLeft) ctx.scale(-1, 1)
    ctx.drawImage(sprites.fly, -FLY_WIDTH / 2, -h / 2, FLY_WIDTH, h)
    ctx.restore()
  }
}
