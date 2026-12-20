import { expect, it } from 'vitest'
import { screenFromHash } from '../../src/ui/screen.ts'

it.each([
  ['#play', 'play'],
  ['#map', 'map'],
  ['#settings', 'settings'],
  ['#how-to', 'how-to'],
  ['', 'menu'],
  ['#nonsense', 'menu'],
])('hash %o shows %s', (hash, screen) => expect(screenFromHash(hash)).toBe(screen))
