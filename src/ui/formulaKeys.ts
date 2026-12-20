export interface Edit {
  expr: string
  /** Where the text cursor goes. */
  cursor: number
}

const isLetter = (character: string | undefined): boolean => character !== undefined && /[a-z]/i.test(character)
const isNameOrDigit = (character: string | undefined): boolean => character !== undefined && /[a-z\d]/i.test(character)

/**
 * Puts a key of the math keyboard in place of the selection.
 * Adds a * where two names would melt into one: x and sin( give x*sin(, not xsin(.
 */
export function insertKey(expr: string, start: number, end: number, key: string): Edit {
  const before = expr.slice(0, start)
  const after = expr.slice(end)
  const timesBefore = isLetter(before.at(-1)) && isNameOrDigit(key[0]) ? '*' : ''
  const timesAfter = isLetter(key.at(-1)) && isNameOrDigit(after[0]) ? '*' : ''
  const typed = before + timesBefore + key
  return { expr: typed + timesAfter + after, cursor: typed.length }
}

/** What one press of a key has typed, deleted in one go. */
const WHOLE_KEY = /(?:[a-z]{2,}\(|pi)$/

/** Backspace: deletes the selection or the key before the cursor. */
export function deleteKey(expr: string, start: number, end: number): Edit {
  const length = WHOLE_KEY.exec(expr.slice(0, start))?.[0].length ?? 1
  const from = start === end ? Math.max(0, start - length) : start
  return { expr: expr.slice(0, from) + expr.slice(end), cursor: from }
}
