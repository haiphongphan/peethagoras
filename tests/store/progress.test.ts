import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { LEVELS } from '../../src/levels/index.ts'
import type { StarRecord } from '../../src/store/progress.ts'
import { isUnlocked, nextLevel, totalStars, worldStatus } from '../../src/store/progress.ts'

const KEY = 'peethagoras.progress'
const WORLD_1: StarRecord = { '1-1': 3, '1-2': 3, '1-3': 2, '1-4': 3, '1-5': 2 }
const ALL: StarRecord = Object.fromEntries(LEVELS.map(({ id }) => [id, 1 as const]))

describe('unlock rules', () => {
  it('starts with only the first level open', () => {
    expect(LEVELS.filter(({ id }) => isUnlocked({}, id)).map(({ id }) => id)).toEqual(['1-1'])
    expect(nextLevel({})?.id).toBe('1-1')
    expect([1, 2, 3, 4].map((world) => worldStatus({}, world))).toEqual(['current', 'locked', 'locked', 'locked'])
  })

  it('opens a level when the one before it has a star', () => {
    expect(isUnlocked({ '1-1': 1 }, '1-2')).toBe(true)
    expect(isUnlocked({ '1-1': 1 }, '1-3')).toBe(false)
  })

  it('opens the next world when the boss is cleared', () => {
    const beforeBoss: StarRecord = { '1-1': 3, '1-2': 3, '1-3': 2, '1-4': 3 }
    expect(worldStatus(beforeBoss, 2)).toBe('locked')
    expect([1, 2, 3].map((world) => worldStatus(WORLD_1, world))).toEqual(['cleared', 'current', 'locked'])
    expect(nextLevel(WORLD_1)?.id).toBe('2-1')
    expect(totalStars(WORLD_1)).toBe(13)
  })

  it('has no next level once everything is cleared', () => {
    expect(nextLevel(ALL)).toBeNull()
    expect(worldStatus(ALL, 4)).toBe('cleared')
  })

  it('does not unlock unknown levels', () => expect(isUnlocked(ALL, '9-9')).toBe(false))
})

describe('saved progress', () => {
  beforeEach(() => vi.resetModules())
  afterEach(() => vi.unstubAllGlobals())

  /** The store reads localStorage when it is imported, so every test imports a fresh copy. */
  async function load(storage: Partial<Storage> | undefined) {
    vi.resetModules()
    vi.stubGlobal('localStorage', storage)
    return (await import('../../src/store/progress.ts')).useProgress
  }

  function memoryStorage(saved?: string): Partial<Storage> {
    const data = new Map(saved === undefined ? [] : [[KEY, saved]])
    return { getItem: (key) => data.get(key) ?? null, setItem: (key, value) => void data.set(key, value) }
  }

  it('keeps the best result and restores it on the next visit', async () => {
    const storage = memoryStorage()
    const { recordStars } = (await load(storage)).getState()
    recordStars('1-1', 2)
    recordStars('1-1', 1)
    recordStars('1-2', 0)
    expect((await load(storage)).getState().stars).toEqual({ '1-1': 2 })
  })

  it('remembers each level that was won with the grid off once', async () => {
    const storage = memoryStorage()
    const { recordEyeballed } = (await load(storage)).getState()
    recordEyeballed('1-2')
    recordEyeballed('1-2')
    recordEyeballed('1-1')
    expect([...(await load(storage)).getState().eyeballed].sort()).toEqual(['1-1', '1-2'])
  })

  it('keeps the shortest winning formula', async () => {
    const storage = memoryStorage()
    const { recordLength } = (await load(storage)).getState()
    for (const length of [9, 4, 12]) recordLength('1-1', length)
    expect((await load(storage)).getState().lengths).toEqual({ '1-1': 4 })
  })

  it.each(['not json', 'null', '[3]', '{"1-1":0,"1-2":"3","1-3":2.5,"9-9":3}'])('ignores saved length garbage: %s', async (saved) => {
    expect((await load({ getItem: () => saved })).getState().lengths).toEqual({})
  })

  it.each(['not json', '{}', '[3, "9-9", null]'])('ignores saved badge garbage: %s', async (saved) => {
    expect((await load({ getItem: () => saved })).getState().eyeballed).toEqual([])
  })

  it.each(['not json', 'null', '[3]', '{"1-1":4,"1-2":"3","9-9":3}'])('ignores saved garbage: %s', async (saved) => {
    expect((await load(memoryStorage(saved))).getState().stars).toEqual({})
  })

  const blocked = (): never => {
    throw new Error('SecurityError')
  }

  it.each([
    ['missing', undefined],
    ['blocked', { getItem: blocked, setItem: blocked }],
  ])('still counts when storage is %s', async (_, storage) => {
    const progress = await load(storage)
    progress.getState().recordStars('1-1', 3)
    progress.getState().recordEyeballed('1-1')
    expect(progress.getState().eyeballed).toEqual(['1-1'])
    expect(progress.getState().stars).toEqual({ '1-1': 3 })
  })
})
