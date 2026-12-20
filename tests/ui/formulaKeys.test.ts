import { describe, expect, it } from 'vitest'
import { deleteKey, insertKey } from '../../src/ui/formulaKeys.ts'

/** "|" marks the cursor, or the two ends of a selection. */
function parse(text: string): [string, number, number] {
  const parts = text.split('|')
  const start = parts[0]!.length
  return [parts.join(''), start, start + (parts.length === 3 ? parts[1]!.length : 0)]
}
const show = ({ expr, cursor }: { expr: string; cursor: number }) => `${expr.slice(0, cursor)}|${expr.slice(cursor)}`

describe('insertKey', () => {
  it.each([
    ['|', 'x', 'x|'],
    ['2|', 'x', '2x|'],
    ['2|', 'sin(', '2sin(|'],
    ['x|', 'sin(', 'x*sin(|'],
    ['x|', 'pi', 'x*pi|'],
    ['x|', '2', 'x*2|'],
    ['x|', '^', 'x^|'],
    ['2|x', 'pi', '2pi|*x'],
    ['|x|+1', '3', '3|+1'],
  ])('%s and %s give %s', (before, key, after) => expect(show(insertKey(...parse(before), key))).toBe(after))
})

describe('deleteKey', () => {
  it.each([
    ['|x', '|x'],
    ['2x|', '2|'],
    ['2sin(|x', '2|x'],
    ['2pi|', '2|'],
    ['2x(|', '2x|'],
    ['x*sqrt(|', 'x*|'],
    ['1+|2x|', '1+|'],
  ])('%s gives %s', (before, after) => expect(show(deleteKey(...parse(before)))).toBe(after))
})
