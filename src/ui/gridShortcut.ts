type KeyPress = Pick<KeyboardEvent, 'key' | 'ctrlKey' | 'metaKey' | 'altKey' | 'repeat' | 'target'>

const TYPING_TAGS = new Set(['INPUT', 'TEXTAREA', 'SELECT'])

/** G toggles the grid, except while typing: formulas contain a g too, e.g. log(x + 1). */
export function isGridShortcut({ key, ctrlKey, metaKey, altKey, repeat, target }: KeyPress): boolean {
  if (key.toLowerCase() !== 'g' || ctrlKey || metaKey || altKey || repeat) return false
  const tag = (target as Partial<Element> | null)?.tagName
  return tag === undefined || !TYPING_TAGS.has(tag)
}
