import { describe, expect, it } from 'vitest'
import { getLevel } from '../../src/levels/index.ts'
import { MASCOT, STOOL, targetArtRect } from '../../src/render/drawLevel.ts'

describe('targetArtRect', () => {
  // Positions of the "Target · …" layers on the Figma maps.
  it.each([
    ['1-5', { x: 910.6, y: 382.75, w: 98.8, h: 123.5 }],
    ['2-4', { x: 803.75, y: 767.76, w: 97.5, h: 54.24 }],
  ])('matches Figma in %s', (id, figma) => {
    const art = targetArtRect(getLevel(id), 0)
    // Figma rounds the hitbox to whole pixels first, hence the 1 px tolerance.
    for (const key of ['x', 'y', 'w', 'h'] as const) expect(Math.abs(art[key] - figma[key])).toBeLessThan(1)
  })
})

describe('mascot', () => {
  it('has the censor box centered on the origin', () => {
    const scale = MASCOT.w / 260
    // Center of the mosaic in the SVG: (184, 186), see mascot-peeing-censored.svg.
    expect(Math.abs(MASCOT.x + 184 * scale - 150)).toBeLessThan(1)
    expect(Math.abs(MASCOT.y + 186 * scale - 660)).toBeLessThan(1)
  })

  it('stands on the stool', () => {
    const soles = MASCOT.y + 290 * (MASCOT.h / 300)
    const seat = STOOL.y + 6 * (STOOL.h / 80)
    expect(soles - seat).toBeGreaterThanOrEqual(0)
    expect(soles - seat).toBeLessThan(2)
  })
})
