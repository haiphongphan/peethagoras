import { describe, expect, it } from 'vitest'
import { compileExpression, compileFunction } from '../../src/engine/parse.ts'

function valueAt(expr: string, x: number): number {
  const { evaluate, error } = compileExpression(expr)
  if (error) throw new Error(`"${expr}" was rejected: ${error.message.en}`)
  return evaluate(x)
}

describe('compileExpression', () => {
  it.each<[string, number, number]>([
    ['2x', 3, 6],
    ['2sin(x)', 1, 2 * Math.sin(1)],
    ['x sin(x)', 1, Math.sin(1)],
    ['-x^2', 3, -9],
    ['-3x/8', 8, -3],
    ['(x+1)(x-1)', 3, 8],
    ['pi x', 2, 2 * Math.PI],
    ['e^x', 1, Math.E],
    ['log(x)', Math.E, 1],
    ['log(x, 2)', 8, 3],
    ['min(x, 2, 5)', 3, 2],
    ['max(x, 2)', 3, 3],
    ['floor(x) + ceil(x)', 2.5, 5],
    ['sqrt(abs(x))', -4, 2],
    ['asin(x) + acos(x) + atan(0)', 0.5, Math.PI / 2],
    ['exp(x) - tan(0)', 0, 1],
    ['x < 2 ? x : 7', 1, 1],
    ['x < 2 ? x : 7', 2, 7],
    ['1 < x < 3 ? 5 : 0', 2, 5],
    ['(x >= 2) * 3', 2, 3],
    ['x > 2', 3, 1],
    ['(-x)^(1/3)', 8, -2],
  ])('%s at x = %d', (expr, x, expected) => {
    expect(valueAt(expr, x)).toBeCloseTo(expected, 10)
  })

  it.each<[string, number, number]>([
    ['x(x+1)', 3, 12],
    ['2x(x-1)', 3, 12],
    ['x (x+1)^2', 3, 48],
    ['1/2x(x+1)', 3, 6],
    ['pi(x+1)', 1, 2 * Math.PI],
    ['2e(x)', 1, 2 * Math.E],
    ['max(x, 1) + exp(x)', 0, 2],
  ])('treats a name before parentheses as a product: %s', (expr, x, expected) => {
    expect(valueAt(expr, x)).toBeCloseTo(expected, 10)
  })

  it.each(['sqrt(x)', 'log(x)', 'acos(x - 1)'])('%s is NaN outside its domain, never complex', (expr) => {
    expect(valueAt(expr, -2)).toBeNaN()
  })

  it.each<[string, string]>([
    ['', 'empty'],
    ['   ', 'empty'],
    ['2x +', 'syntax'],
    ['(x', 'syntax'],
    ['y', 'name'],
    ['i', 'name'],
    ['3 cm', 'name'],
    ['foo(x)', 'name'],
    ['import(x)', 'name'],
    ['evaluate(x)', 'name'],
    ['constructor', 'name'],
    ['toString(x)', 'name'],
    ['sin', 'call'],
    ['sin x', 'call'],
    ['sin()', 'arguments'],
    ['sin(x, 2)', 'arguments'],
    ['x < 2 ? x : abs(x, 2)', 'arguments'],
    ['x = 3', 'unsupported'],
    ['f(x) = x', 'unsupported'],
    ['x; x', 'unsupported'],
    ['[1, 2]', 'unsupported'],
    ['{a: 1}', 'unsupported'],
    ['"x"', 'unsupported'],
    ['x!', 'unsupported'],
    ['x % 2', 'unsupported'],
    ['1:3', 'unsupported'],
    ['x.constructor', 'unsupported'],
    ['x.constructor(x)', 'unsupported'],
    ['true', 'unsupported'],
    ['1e999', 'unsupported'],
    ['x # comment', 'unsupported'],
  ])('rejects %j as %s', (expr, code) => {
    const { evaluate, error } = compileExpression(expr)
    expect(evaluate).toBeNull()
    expect(error?.code).toBe(code)
    expect(error?.message.en).toBeTruthy()
    expect(error?.message.vi).toBeTruthy()
  })
})

describe('compileFunction: f(0) rule', () => {
  it.each(['x', '0.1', '-0.1', 'sin(x)'])('accepts %s', (expr) => {
    expect(compileFunction(expr).error).toBeNull()
  })

  it.each(['1', '0.11', '-0.11', 'cos(x)', '1/x', 'log(x)', 'sin(x)/x', 'sqrt(x-1)'])('rejects %s', (expr) => {
    expect(compileFunction(expr).error?.code).toBe('start')
  })
})
