import type { Ctx } from '../../src/render/canvas.ts'
import { SPRITES } from '../../src/render/sprites.ts'
import type { SpriteName, Sprites } from '../../src/render/sprites.ts'

export interface Call {
  name: string
  args: unknown[]
}

/** A 2D context that only records method calls and style changes, in order. */
export function recordingContext(): { ctx: Ctx; calls: Call[] } {
  const calls: Call[] = []
  const state: Record<string, unknown> = { globalAlpha: 1 }
  const ctx = new Proxy(state, {
    get: (target, name: string) => {
      if (name in target) return target[name]
      return (...args: unknown[]) => {
        calls.push({ name, args })
        return name === 'measureText' ? { width: 100 } : undefined
      }
    },
    set: (target, name: string, value) => {
      target[name] = value
      calls.push({ name: `set ${name}`, args: [value] })
      return true
    },
  })
  return { ctx: ctx as unknown as Ctx, calls }
}

/** Sprites that are just their own names, so drawImage calls are easy to read. */
export const fakeSprites = Object.fromEntries(
  (Object.keys(SPRITES) as SpriteName[]).map((name) => [name, name]),
) as unknown as Sprites
