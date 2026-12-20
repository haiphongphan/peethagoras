import type { Level } from '../engine/types.ts'
import { DESIGN_VIEW } from './camera.ts'
import type { View } from './camera.ts'
import type { Ctx } from './canvas.ts'
import { drawBackdrop, drawGround } from './drawBackground.ts'
import { drawFlies, flyPositions } from './drawFlies.ts'
import { drawAxes, drawAxisLabels, drawGrid } from './drawGrid.ts'
import { drawCollectibles, drawMascot, drawModifiers, drawTarget, targetArtRect } from './drawLevel.ts'
import { drawEmbarrassed, drawRelieved } from './drawMood.ts'
import { drawObstacle } from './drawObstacles.ts'
import { drawPuddle } from './drawPuddle.ts'
import { drawLastMiss, drawStream } from './drawStream.ts'
import { drawDrips, drawSplash } from './particles.ts'
import { visiblePath } from './playback.ts'
import type { Playback } from './playback.ts'
import type { Sprites } from './sprites.ts'
import { getTheme } from './themes.ts'

export interface Scene {
  level: Level
  /** Shows the whole coordinate system: grid lines, axes, tick marks and numbers. */
  gridOn: boolean
  /** The running or finished shot, with the seconds since it was fired. */
  shot: { playback: Playback; elapsed: number } | null
  /** The last miss. Its path and puddle stay while aiming the next shot. */
  lastMiss: Playback | null
  /** Seconds on a clock that never stops. For decoration that also moves while aiming. */
  clock: number
}

/** Draws one frame in design pixels. Layer order follows the Figma map frames. */
export function drawFrame(
  ctx: Ctx,
  sprites: Sprites,
  { level, gridOn, shot, lastMiss, clock }: Scene,
  view: View = DESIGN_VIEW,
): void {
  const theme = getTheme(level.world)
  // Level time stands still before the shot and after the stream stops.
  const t = shot ? Math.min(shot.elapsed, shot.playback.duration) : 0
  /** Time since the stream has stopped. Negative while it runs. */
  const age = shot ? shot.elapsed - shot.playback.duration : -1
  const landed = age >= 0

  drawBackdrop(ctx, level.world, theme, view)
  if (gridOn) {
    drawGrid(ctx, theme)
    drawAxes(ctx)
  }
  drawGround(ctx, level.world, theme, view)
  if (gridOn) drawAxisLabels(ctx)
  for (const obstacle of level.obstacles) drawObstacle(ctx, obstacle)
  drawModifiers(ctx, sprites, level, t)

  if (shot) {
    const { playback, elapsed } = shot
    if (landed && playback.puddle) drawPuddle(ctx, sprites, playback.puddle, age)
    drawDrips(ctx, playback, elapsed)
    drawStream(ctx, visiblePath(playback, t), elapsed, !landed)
  } else if (lastMiss) {
    if (lastMiss.puddle) drawPuddle(ctx, sprites, lastMiss.puddle, Infinity)
    drawLastMiss(ctx, lastMiss.path)
  }

  drawTarget(ctx, sprites, level, t)
  drawCollectibles(
    ctx,
    sprites,
    level.collectibles.filter((_, i) => !shot || t < shot.playback.pickups[i]!),
  )
  const bowlHit = landed && shot?.playback.won
  drawFlies(ctx, sprites, flyPositions(level.target.type, targetArtRect(level, t), clock, bowlHit ? age : 0))
  if (shot && landed) drawSplash(ctx, shot.playback, age)
  drawMascot(ctx, sprites)
  if (shot && landed) (shot.playback.won ? drawRelieved : drawEmbarrassed)(ctx, age)
}
