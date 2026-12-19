import { expect, it } from 'vitest'
import { screenFromHash } from '../../src/ui/screen.ts'

it.each([
  ['#play', 'play'],
  ['', 'menu'],
  ['#nonsense', 'menu'],
])('hash %o shows %s', (hash, screen) => expect(screenFromHash(hash)).toBe(screen))
