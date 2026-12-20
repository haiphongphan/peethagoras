import { describe, expect, it } from 'vitest'
import { DESIGN_VIEW, fitCamera, rectToPx, toPx, visibleView } from '../../src/render/camera.ts'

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
  it('shows the map frame without its header band', () => {
    expect(fitCamera(1280, 810)).toEqual({ scale: 1, offsetX: 0, offsetY: -90 })
  })

  it('uses one uniform scale, centered sideways and aligned to the top', () => {
    expect(fitCamera(3000, 1620)).toEqual({ scale: 2, offsetX: 220, offsetY: -180 })
    expect(fitCamera(640, 1000)).toEqual({ scale: 0.5, offsetX: 0, offsetY: -45 })
  })
})

describe('visibleView', () => {
  const view = (width: number, height: number) => visibleView(fitCamera(width, height), width, height)

  it('is the map frame at the design size', () => {
    expect(view(1280, 810)).toEqual(DESIGN_VIEW)
  })

  it('grows with the space around the map', () => {
    expect(view(3000, 1620)).toEqual({ left: -110, right: 1390, bottom: 900 })
    expect(view(640, 1000)).toEqual({ left: 0, right: 1280, bottom: 2090 })
  })
})
