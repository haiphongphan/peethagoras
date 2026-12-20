import type { RefObject } from 'react'
import { useLayoutEffect, useRef } from 'react'
import { useGame } from '../store/game.ts'
import { COPY } from './copy.ts'
import { deleteKey, insertKey } from './formulaKeys.ts'
import type { Edit } from './formulaKeys.ts'

/** Drawn, because the ⌫ character is tiny in most phone fonts. */
function DeleteIcon() {
  return (
    <svg viewBox="0 0 32 24" fill="none" stroke="var(--navy)" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M11 3H27C28.7 3 30 4.3 30 6V18C30 19.7 28.7 21 27 21H11L2 12Z" />
      <path d="M15.5 8.5L22.5 15.5M22.5 8.5L15.5 15.5" />
    </svg>
  )
}

type Action = 'delete' | 'left' | 'right'
/** Label and typed text */
type Key = readonly [label: string, text: string] | { action: Action; label: string; name: string }

const same = (...texts: string[]): Key[] => texts.map((text) => [text, text] as const)
const call = (...names: string[]): Key[] => names.map((name) => [name, `${name}(`] as const)

const KEYS: readonly Key[] = [
  ...same('x', '^', '(', ')'),
  ...call('sin', 'cos', 'tan'),
  { action: 'delete', label: '⌫', name: COPY.keyDelete },
  ...same('7', '8', '9'),
  ['÷', '/'],
  ...call('abs'),
  ['√', 'sqrt('],
  ...call('exp', 'log'),
  ...same('4', '5', '6'),
  ['×', '*'],
  ['π', 'pi'],
  ...same('e'),
  ...call('min', 'max'),
  ...same('1', '2', '3'),
  ['−', '-'],
  ...same('?', ':', '<', '>'),
  ...same('0', '.', ','),
  ...same('+', '='),
  ['⌊x⌋', 'floor('],
  { action: 'left', label: '←', name: COPY.keyLeft },
  { action: 'right', label: '→', name: COPY.keyRight },
]

/** Not in Figma. For touch screens, where it takes the place of the system keyboard. */
export default function MathKeyboard({ inputRef }: { inputRef: RefObject<HTMLInputElement> }) {
  const expr = useGame((state) => state.expr)
  const setExpr = useGame((state) => state.setExpr)
  const cursor = useRef<number | null>(null)

  // React moves the cursor to the end when it changes the value.
  useLayoutEffect(() => {
    if (cursor.current === null) return
    inputRef.current?.setSelectionRange(cursor.current, cursor.current)
    cursor.current = null
  }, [expr, inputRef])

  const press = (key: Key) => {
    const input = inputRef.current!
    input.focus()
    const start = input.selectionStart ?? expr.length
    const end = input.selectionEnd ?? start
    const apply = (edit: Edit) => {
      if (edit.expr === expr) return
      cursor.current = edit.cursor
      setExpr(edit.expr)
    }
    if (!('action' in key)) return apply(insertKey(expr, start, end, key[1]))
    if (key.action === 'delete') return apply(deleteKey(expr, start, end))
    const target = key.action === 'left' ? Math.max(0, start - 1) : Math.min(expr.length, end + 1)
    input.setSelectionRange(target, target)
  }

  return (
    <div className="math-keyboard" role="group" aria-label={COPY.keyboard}>
      {KEYS.map((key) => {
        const [label, name] = 'action' in key ? [key.label, key.name] : [key[0], key[1]]
        return (
          <button
            key={name}
            type="button"
            aria-label={name}
            className={/^[\dx]$/.test(label) ? 'main-key' : /^[a-z⌊]{2,}/.test(label) ? 'word-key' : undefined}
            // Keeps the focus and the cursor in the input.
            onPointerDown={(event) => event.preventDefault()}
            onClick={() => press(key)}
          >
            {name === COPY.keyDelete ? <DeleteIcon /> : label}
          </button>
        )
      })}
    </div>
  )
}
