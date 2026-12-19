import { describe, expect, it } from 'vitest'
import { SPRITES } from '../../src/render/sprites.ts'

const files = import.meta.glob<string>('../../src/assets/sprites/*.svg', {
  query: '?raw',
  import: 'default',
  eager: true,
})

const nameOf = (path: string): string => path.split('/').at(-1)!

describe('exported sprites', () => {
  it('are the 10 components of the Figma map kit', () => {
    expect(Object.keys(files).map(nameOf).sort()).toEqual([
      'collectible-toilet-paper.svg',
      'deco-fly.svg',
      'deco-pee-puddle.svg',
      'deco-plastic-stool.svg',
      'mascot-peeing-censored.svg',
      'target-bell.svg',
      'target-bucket.svg',
      'target-golden-toilet.svg',
      'target-toilet.svg',
      'target-urinal.svg',
    ])
  })

  // Figma exports a component together with the fill and border of the section it sits in.
  it.each(Object.entries(files))('%s has no leftover section background', (_, svg) => {
    expect(svg).not.toMatch(/#1E1E1E|#F5F0E0|Map kit/)
  })

  it('have the sizes that the renderer expects', () => {
    const sizes = Object.values(files).map((svg) => svg.match(/viewBox="0 0 (\d+ \d+)"/)?.[1])
    for (const { w, h } of Object.values(SPRITES)) expect(sizes).toContain(`${w} ${h}`)
  })
})
