import type { Level, Point } from '../engine/types.ts'
import { DESIGN_VIEW } from './camera.ts'
import type { View } from './camera.ts'
import type { Ctx } from './canvas.ts'
import { drawBackdrop, drawGround } from './drawBackground.ts'
import { drawAxes, drawAxisLabels, drawGrid } from './drawGrid.ts'
import { drawCollectibles, drawMascot, drawModifiers, drawTarget } from './drawLevel.ts'
import { drawObstacle } from './drawObstacles.ts'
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
  /** Path of the last miss, shown while aiming the next shot. */
  lastMiss: readonly Point[] | null
}

/** Draws one frame in design pixels. Layer order follows the Figma map frames. */
export function drawFrame(
  ctx: Ctx,
  sprites: Sprites,
  { level, gridOn, shot, lastMiss }: Scene,
  view: View = DESIGN_VIEW,
): void {
  const theme = getTheme(level.world)
  // Level time stands still before the shot and after the stream stops.
  const t = shot ? Math.min(shot.elapsed, shot.playback.duration) : 0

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
    drawDrips(ctx, shot.playback, shot.elapsed)
    drawStream(ctx, visiblePath(shot.playback, t))
  } else if (lastMiss) {
    drawLastMiss(ctx, lastMiss)
  }

  drawTarget(ctx, sprites, level, t)
  drawCollectibles(
    ctx,
    sprites,
    level.collectibles.filter((_, i) => !shot || t < shot.playback.pickups[i]!),
  )
  if (shot && shot.elapsed >= shot.playback.duration) {
    const { path, duration } = shot.playback
    drawSplash(ctx, path[path.length - 1]!, shot.elapsed - duration)
  }
  drawMascot(ctx, sprites)
}
