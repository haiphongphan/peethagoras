import { describe, expect, it } from 'vitest'
import { fitCamera, rectToPx, toPx } from '../../src/render/camera.ts'

describe('toPx', () => {
  // Reference values from docs/FIGMA.md > Pixel mapping.
  it.each([
    [{ x: 0, y: 0 }, { x: 150, y: 660 }],
    [{ x: 0, y: 10 }, { x: 150, y: 120 }],
    [{ x: 20, y: -3 }, { x: 1230, y: 822 }],
  ])('maps %o to %o', (world, px) => {
    expect(toPx(world)).toEqual(px)
  })
})

describe('rectToPx', () => {
  it('flips y, so the top left corner comes from y2', () => {
    expect(rectToPx({ x1: 4, y1: -3, x2: 6, y2: 2 })).toEqual({ x: 366, y: 552, w: 108, h: 270 })
  })
})

describe('fitCamera', () => {
  it('is the identity at the design size', () => {
    expect(fitCamera(1280, 900)).toEqual({ scale: 1, offsetX: 0, offsetY: 0 })
  })

  it('letterboxes with one uniform scale', () => {
    expect(fitCamera(3000, 1800)).toEqual({ scale: 2, offsetX: 220, offsetY: 0 })
    expect(fitCamera(640, 1000)).toEqual({ scale: 0.5, offsetX: 0, offsetY: 275 })
  })
})
