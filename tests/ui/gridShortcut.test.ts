import { describe, expect, it } from 'vitest'
import { isGridShortcut } from '../../src/ui/gridShortcut.ts'

const press = (overrides: object = {}) =>
  isGridShortcut({
    key: 'g',
    ctrlKey: false,
    metaKey: false,
    altKey: false,
    repeat: false,
    target: { tagName: 'BODY' } as unknown as EventTarget,
    ...overrides,
  })

describe('isGridShortcut', () => {
  it('accepts g and G', () => {
    expect(press()).toBe(true)
    expect(press({ key: 'G' })).toBe(true)
  })

  it('ignores other keys, browser shortcuts and a key that is held down', () => {
    for (const overrides of [{ key: 'h' }, { ctrlKey: true }, { metaKey: true }, { altKey: true }, { repeat: true }]) {
      expect(press(overrides)).toBe(false)
    }
  })

  it.each(['INPUT', 'SELECT', 'TEXTAREA'])('ignores typing in %s, e.g. log(x + 1)', (tagName) => {
    expect(press({ target: { tagName } })).toBe(false)
  })
})
