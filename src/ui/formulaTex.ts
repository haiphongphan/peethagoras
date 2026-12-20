import { create, parseDependencies } from 'mathjs'
import type { FactoryFunctionMap, FunctionNode, MathNode, SymbolNode } from 'mathjs'
import { normalizeFormula } from '../engine/parse.ts'

// Parser only: this instance can turn text into LaTeX but cannot evaluate anything.
const { parse } = create({ parseDependencies } as FactoryFunctionMap)

const CONSTANTS: Record<string, string> = { x: 'x', e: 'e', pi: '\\pi' }

type Options = { handler: typeof handler }

function handler(node: MathNode, options: Options): string | undefined {
  if (node.type !== 'FunctionNode') return undefined
  const { fn, args } = node as FunctionNode
  const name = (fn as unknown as SymbolNode).name
  const inner = args.map((arg) => arg.toTex(options)).join(', ')
  // mathjs reads x(x+1) as a call, the engine as a product.
  if (CONSTANTS[name]) return `${CONSTANTS[name]}\\left(${inner}\\right)`
  if (name === 'abs') return `\\left|${inner}\\right|`
  if (name === 'sqrt') return `\\sqrt{${inner}}`
  return `\\operatorname{${name}}\\left(${inner}\\right)`
}

/** LaTeX for a formula that `compileFunction` already accepted. */
export function formulaToTex(expr: string): string {
  return parse(normalizeFormula(expr)).toTex({ handler }).replaceAll('~', '')
}
