import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const KEY = 'peethagoras.settings'

/** The store reads localStorage when it is imported, so every test imports a fresh copy. */
async function load(storage: Partial<Storage> | undefined) {
  vi.stubGlobal('localStorage', storage)
  return (await import('../../src/store/settings.ts')).useSettings
}

function memoryStorage(saved?: string): { storage: Partial<Storage>; data: Map<string, string> } {
  const data = new Map(saved === undefined ? [] : [[KEY, saved]])
  return {
    data,
    storage: { getItem: (key) => data.get(key) ?? null, setItem: (key, value) => void data.set(key, value) },
  }
}

const blocked = (): never => {
  throw new Error('SecurityError')
}

describe('settings', () => {
  beforeEach(() => vi.resetModules())
  afterEach(() => vi.unstubAllGlobals())

  it('shows the grid by default', async () => {
    expect((await load(memoryStorage().storage)).getState().gridOn).toBe(true)
  })

  it('saves the choice and restores it on the next visit', async () => {
    const { storage, data } = memoryStorage()
    ;(await load(storage)).getState().toggleGrid()
    expect(JSON.parse(data.get(KEY)!)).toEqual({ gridOn: false, muted: false })

    vi.resetModules()
    expect((await load(storage)).getState().gridOn).toBe(false)
  })

  it('saves the sound choice next to the grid', async () => {
    const { storage, data } = memoryStorage('{"gridOn":false}')
    const settings = await load(storage)
    expect(settings.getState()).toMatchObject({ gridOn: false, muted: false })
    settings.getState().toggleMuted()
    expect(JSON.parse(data.get(KEY)!)).toEqual({ gridOn: false, muted: true })
  })

  it.each(['not json', 'null', '[]', '{"gridOn":"no"}'])('ignores saved garbage: %s', async (saved) => {
    expect((await load(memoryStorage(saved).storage)).getState().gridOn).toBe(true)
  })

  it.each([
    ['missing', undefined],
    ['blocked', { getItem: blocked, setItem: blocked }],
  ])('still toggles when storage is %s', async (_, storage) => {
    const settings = await load(storage)
    settings.getState().toggleGrid()
    expect(settings.getState().gridOn).toBe(false)
  })
})
