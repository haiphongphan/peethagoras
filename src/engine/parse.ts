import {
  absDependencies,
  acosDependencies,
  addDependencies,
  asinDependencies,
  atanDependencies,
  ceilDependencies,
  cosDependencies,
  create,
  divideDependencies,
  eDependencies,
  equalDependencies,
  expDependencies,
  floorDependencies,
  largerDependencies,
  largerEqDependencies,
  logDependencies,
  maxDependencies,
  minDependencies,
  multiplyDependencies,
  parseDependencies,
  piDependencies,
  powDependencies,
  sinDependencies,
  smallerDependencies,
  smallerEqDependencies,
  sqrtDependencies,
  subtractDependencies,
  tanDependencies,
  unaryMinusDependencies,
  unaryPlusDependencies,
  unequalDependencies,
} from 'mathjs'
import type {
  ConditionalNode,
  ConstantNode,
  FactoryFunctionMap,
  FunctionNode,
  MathNode,
  OperatorNode,
  ParenthesisNode,
  RelationalNode,
  SymbolNode,
} from 'mathjs'
import { START_TOLERANCE } from './constants.ts'
import type { RealFunction } from './types.ts'

export type ParseErrorCode = 'empty' | 'syntax' | 'name' | 'call' | 'arguments' | 'unsupported' | 'start'

export interface ParseError {
  code: ParseErrorCode
  message: { en: string; vi: string }
}

export type CompileResult = { evaluate: RealFunction; error: null } | { evaluate: null; error: ParseError }

// Only what the rules allow is loaded.
const factories = {
  parseDependencies,
  addDependencies,
  subtractDependencies,
  multiplyDependencies,
  divideDependencies,
  powDependencies,
  unaryMinusDependencies,
  unaryPlusDependencies,
  smallerDependencies,
  smallerEqDependencies,
  largerDependencies,
  largerEqDependencies,
  equalDependencies,
  unequalDependencies,
  sinDependencies,
  cosDependencies,
  tanDependencies,
  asinDependencies,
  acosDependencies,
  atanDependencies,
  absDependencies,
  sqrtDependencies,
  logDependencies,
  expDependencies,
  floorDependencies,
  ceilDependencies,
  minDependencies,
  maxDependencies,
  piDependencies,
  eDependencies,
}

// `predictable` makes sqrt(-1) NaN instead of a complex number.
// The cast is needed because the mathjs typings mark every entry as possibly undefined.
const math = create(factories as FactoryFunctionMap, { predictable: true })

const VARIABLES = new Set(['x', 'pi', 'e'])

const OPERATORS = new Set([
  'add',
  'subtract',
  'multiply',
  'divide',
  'pow',
  'unaryMinus',
  'unaryPlus',
  'smaller',
  'smallerEq',
  'larger',
  'largerEq',
  'equal',
  'unequal',
])

/** Allowed functions with their [min, max] number of arguments. */
const FUNCTIONS = new Map<string, [number, number]>([
  ['sin', [1, 1]],
  ['cos', [1, 1]],
  ['tan', [1, 1]],
  ['asin', [1, 1]],
  ['acos', [1, 1]],
  ['atan', [1, 1]],
  ['abs', [1, 1]],
  ['sqrt', [1, 1]],
  ['log', [1, 2]],
  ['exp', [1, 1]],
  ['floor', [1, 1]],
  ['ceil', [1, 1]],
  ['min', [1, Infinity]],
  ['max', [1, Infinity]],
])

const ALLOWED_CHARACTERS = /^[\w\s.,+\-*/^()<>=!?:]*$/

/** mathjs reads `x(x+1)` as a call of a function named x. Wrapping the name makes it a product. */
const VARIABLE_BEFORE_PARENTHESIS = /(?<![A-Za-z_])(x|pi|e)(?=\s*\()/g

/** mathjs reads 0x, 0b and 0o as the start of a hexadecimal, binary or octal number. */
const NUMBER_PREFIX = /(?<![\w.])0(?=[xbo])/g

/** Text up to a parenthesis that opens the values of a function, with the name of the function. */
const CALL = /(?<![a-z_])([a-z]+)\s*$/i

/** Text after which a number can start or go on, so that a comma here is a decimal comma. */
const BEFORE_DECIMALS = /(?:\d|(?:^|[-+*/^(<>=?:])\s*)$/

/**
 * Turns decimal commas into points: 0,25x is 0.25x.
 * Directly inside a function that takes several values, e.g. min(x,2), a comma separates them.
 */
function readDecimalCommas(expr: string): string {
  /** For every open parenthesis: does a comma separate values in it? */
  const separates: boolean[] = []
  let read = ''
  for (const [i, character] of [...expr].entries()) {
    if (character === '(') separates.push((FUNCTIONS.get(CALL.exec(read)?.[1] ?? '')?.[1] ?? 1) > 1)
    if (character === ')') separates.pop()
    const decimal =
      character === ',' && !separates.at(-1) && /\d/.test(expr[i + 1] ?? '') && BEFORE_DECIMALS.test(read)
    read += decimal ? '.' : character
  }
  return read
}

/** What the player typed, in the way mathjs writes it. Everything that gives a formula to mathjs has to call this first. */
export function normalizeFormula(expr: string): string {
  return readDecimalCommas(expr).replace(NUMBER_PREFIX, '0 ')
}

function parseError(code: ParseErrorCode, en: string, vi: string): ParseError {
  return { code, message: { en, vi } }
}

const UNSUPPORTED = parseError(
  'unsupported',
  'Only plain math in x is allowed here.',
  'Chỉ dùng được phép toán thông thường theo x.',
)

const START = parseError(
  'start',
  'The stream must start at the character (f(0) = 0).',
  'Tia nước phải bắt đầu từ vị trí nhân vật (f(0) = 0)',
)

function checkAll(nodes: MathNode[]): ParseError | null {
  for (const node of nodes) {
    const error = checkNode(node)
    if (error) return error
  }
  return null
}

function checkSymbol({ name }: SymbolNode): ParseError | null {
  if (VARIABLES.has(name)) return null
  if (FUNCTIONS.has(name)) {
    return parseError('call', `Write ${name} with parentheses: ${name}(x).`, `Viết ${name} kèm ngoặc: ${name}(x).`)
  }
  return parseError('name', `Unknown name "${name}".`, `Không hiểu "${name}".`)
}

function checkCall(node: FunctionNode): ParseError | null {
  // Calls through anything but a plain name, e.g. a.b(x), have no name here.
  const callee = node.fn as unknown as MathNode
  if (callee.type !== 'SymbolNode') return UNSUPPORTED
  const { name } = callee as SymbolNode
  const arity = FUNCTIONS.get(name)
  if (!arity) return parseError('name', `Unknown function "${name}".`, `Không có hàm "${name}".`)
  if (node.args.length < arity[0] || node.args.length > arity[1]) {
    return parseError('arguments', `Wrong number of values in ${name}(...).`, `Sai số lượng giá trị trong ${name}(...).`)
  }
  return checkAll(node.args)
}

/** Allow-list walk over the syntax tree. Anything not listed is rejected. */
function checkNode(node: MathNode): ParseError | null {
  switch (node.type) {
    case 'ConstantNode':
      return Number.isFinite((node as ConstantNode).value) ? null : UNSUPPORTED
    case 'SymbolNode':
      return checkSymbol(node as SymbolNode)
    case 'ParenthesisNode':
      return checkNode((node as ParenthesisNode).content)
    case 'OperatorNode': {
      const operator = node as OperatorNode
      return OPERATORS.has(operator.fn) ? checkAll(operator.args) : UNSUPPORTED
    }
    case 'FunctionNode':
      return checkCall(node as FunctionNode)
    case 'ConditionalNode': {
      const { condition, trueExpr, falseExpr } = node as ConditionalNode
      return checkAll([condition, trueExpr, falseExpr])
    }
    case 'RelationalNode':
      return checkAll((node as RelationalNode).params)
    default:
      return UNSUPPORTED
  }
}

const fail = (error: ParseError): CompileResult => ({ evaluate: null, error })

/** Compiles an expression in x, without the f(0) rule. */
export function compileExpression(expr: string): CompileResult {
  if (expr.trim() === '') return fail(parseError('empty', 'Type a function first.', 'Nhập hàm trước đã.'))
  if (!ALLOWED_CHARACTERS.test(expr)) return fail(UNSUPPORTED)

  let root: MathNode
  try {
    root = math.parse(normalizeFormula(expr).replace(VARIABLE_BEFORE_PARENTHESIS, '($1)'))
  } catch {
    return fail(parseError('syntax', 'This formula is incomplete or mistyped.', 'Công thức bị thiếu hoặc gõ sai.'))
  }
  const error = checkNode(root)
  if (error) return fail(error)

  const code = root.compile()
  return {
    error: null,
    evaluate: (x) => {
      const value: unknown = code.evaluate({ x })
      // A bare comparison gives a boolean; it counts as 0 or 1, as it does inside a product.
      if (typeof value === 'boolean') return Number(value)
      return typeof value === 'number' ? value : NaN
    },
  }
}

/** Compiles what the player typed and applies the f(0) rule. */
export function compileFunction(expr: string): CompileResult {
  const compiled = compileExpression(expr)
  if (compiled.error) return compiled
  // Written as a negation so that an undefined f(0) is rejected too.
  return Math.abs(compiled.evaluate(0)) <= START_TOLERANCE ? compiled : fail(START)
}
