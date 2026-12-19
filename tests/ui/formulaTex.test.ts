import katex from 'katex'
import { describe, expect, it } from 'vitest'
import { LEVELS } from '../../src/levels/index.ts'
import { formulaToTex } from '../../src/ui/formulaTex.ts'

describe('formulaToTex', () => {
  it.each([
    ['x(x+1)', 'x\\left( x+1\\right)'],
    ['abs(x)', '\\left| x\\right|'],
    ['sqrt(x)', '\\sqrt{ x}'],
    ['pi', '\\pi'],
  ])('%s', (expr, tex) => {
    expect(formulaToTex(expr).replace(/\s/g, '')).toBe(tex.replace(/\s/g, ''))
  })

  it.each([...LEVELS.map(({ solution }) => solution), 'min(x, 2)', '0 < x < 3 ? x : 3', 'log(x+1, 2)', 'e^x - 1'])(
    'KaTeX can render %s',
    (expr) => {
      expect(() => katex.renderToString(formulaToTex(expr), { throwOnError: true })).not.toThrow()
    },
  )
})
