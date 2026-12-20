import { useEffect, useRef } from 'react'
import { fitCamera, visibleView } from '../render/camera.ts'
import { drawFrame } from '../render/drawFrame.ts'
import type { Scene } from '../render/drawFrame.ts'
import { createPlayback } from '../render/playback.ts'
import type { Playback } from '../render/playback.ts'
import { loadSprites } from '../render/sprites.ts'
import type { Sprites } from '../render/sprites.ts'
import { useGame } from '../store/game.ts'
import type { Shot } from '../store/game.ts'
import { useSettings } from '../store/settings.ts'
import { COPY } from './copy.ts'

/** Turns the stores into what `drawFrame` needs. Wall-clock time is used for the replay only, never for game logic. */
function createSceneReader(): (now: number) => Scene {
  let replay: { shot: Shot; playback: Playback; start: number } | null = null

  return (now) => {
    const { level, shot, shotDone, lastMiss, finishShot } = useGame.getState()
    const { gridOn } = useSettings.getState()
    if (!shot) return { level, gridOn, shot: null, lastMiss: lastMiss?.path ?? null }
    if (replay?.shot !== shot) replay = { shot, playback: createPlayback(level, shot.simulation), start: now }
    const { playback, start } = replay
    const elapsed = (now - start) / 1000
    if (!shotDone && elapsed >= playback.duration) finishShot()
    return { level, gridOn, shot: { playback, elapsed }, lastMiss: null }
  }
}

/** Checked every frame: a ResizeObserver misses a move to a screen with another pixel ratio. */
function fitToDisplay(canvas: HTMLCanvasElement): void {
  const width = Math.round(canvas.clientWidth * devicePixelRatio)
  const height = Math.round(canvas.clientHeight * devicePixelRatio)
  // Assigning a size clears the canvas, even when it is the same size.
  if (canvas.width !== width) canvas.width = width
  if (canvas.height !== height) canvas.height = height
}

function render(canvas: HTMLCanvasElement, sprites: Sprites, scene: Scene): void {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const { width, height } = canvas
  // Not laid out yet
  if (width === 0 || height === 0) return
  const camera = fitCamera(width, height)
  const { scale, offsetX, offsetY } = camera
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.clearRect(0, 0, width, height)
  ctx.setTransform(scale, 0, 0, scale, offsetX, offsetY)
  drawFrame(ctx, sprites, scene, visibleView(camera, width, height))
}

export default function Playfield() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current!
    const readScene = createSceneReader()
    let sprites: Sprites | null = null
    let frame = 0

    const loop = (now: number) => {
      const scene = readScene(now)
      fitToDisplay(canvas)
      if (sprites) render(canvas, sprites, scene)
      frame = requestAnimationFrame(loop)
    }
    frame = requestAnimationFrame(loop)

    loadSprites().then(
      (loaded) => {
        sprites = loaded
      },
      (error: unknown) => console.error('Could not load the sprites', error),
    )

    return () => cancelAnimationFrame(frame)
  }, [])

  return <canvas ref={canvasRef} className="playfield" role="img" aria-label={COPY.playfield} />
}
