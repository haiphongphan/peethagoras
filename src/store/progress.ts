import { create } from 'zustand'
import type { Stars } from '../engine/scoring.ts'
import type { Level } from '../engine/types.ts'
import { LEVELS } from '../levels/index.ts'

/** Best star count per level id. Levels without a win are missing. */
export type StarRecord = Readonly<Record<string, Stars>>

export type WorldStatus = 'cleared' | 'current' | 'locked'

export const PROGRESS_KEY = 'peethagoras.progress'
export const EYEBALLED_KEY = 'peethagoras.eyeballed'

export const STARS_PER_LEVEL = 3

export const starsOf = (record: StarRecord, id: string): Stars => record[id] ?? 0

/** A level unlocks when the one before it has a star. That also unlocks a world when the last boss is cleared. */
export function isUnlocked(record: StarRecord, id: string): boolean {
  const index = LEVELS.findIndex((level) => level.id === id)
  return index === 0 || (index > 0 && starsOf(record, LEVELS[index - 1]!.id) > 0)
}

/** The first level that can be played but has no star yet, or null when everything is cleared. */
export function nextLevel(record: StarRecord): Level | null {
  return LEVELS.find(({ id }) => starsOf(record, id) === 0 && isUnlocked(record, id)) ?? null
}

export function worldStatus(record: StarRecord, world: number): WorldStatus {
  const levels = LEVELS.filter((level) => level.world === world)
  if (levels.every(({ id }) => starsOf(record, id) > 0)) return 'cleared'
  return levels.some(({ id }) => isUnlocked(record, id)) ? 'current' : 'locked'
}

export function totalStars(record: StarRecord): number {
  return LEVELS.reduce((sum, { id }) => sum + starsOf(record, id), 0)
}

const isEarned = (value: unknown): value is Stars => value === 1 || value === 2 || value === 3

/** Storage can be missing, blocked, full or hold garbage. */
function readSaved(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null')
  } catch {
    return null
  }
}

/** Only valid entries of existing levels count. */
function readProgress(): StarRecord {
  const saved = readSaved(PROGRESS_KEY)
  if (typeof saved !== 'object' || saved === null) return {}
  const entries = Object.entries(saved).filter(([id, stars]) => LEVELS.some((level) => level.id === id) && isEarned(stars))
  return Object.fromEntries(entries) as StarRecord
}

function readEyeballed(): string[] {
  const saved = readSaved(EYEBALLED_KEY)
  return Array.isArray(saved) ? LEVELS.map(({ id }) => id).filter((id) => saved.includes(id)) : []
}

function write(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // the progress still counts until the page is closed
  }
}

interface ProgressStore {
  stars: StarRecord
  /** Ids of the levels won with the grid off. Cosmetic only. */
  eyeballed: readonly string[]
  /** Keeps the best result. */
  recordStars: (id: string, stars: Stars) => void
  recordEyeballed: (id: string) => void
}

export const useProgress = create<ProgressStore>()((set, get) => ({
  stars: readProgress(),
  eyeballed: readEyeballed(),
  recordStars: (id, earned) => {
    const { stars } = get()
    if (earned <= starsOf(stars, id)) return
    const updated = { ...stars, [id]: earned }
    set({ stars: updated })
    write(PROGRESS_KEY, updated)
  },
  recordEyeballed: (id) => {
    const { eyeballed } = get()
    if (eyeballed.includes(id)) return
    const updated = [...eyeballed, id]
    set({ eyeballed: updated })
    write(EYEBALLED_KEY, updated)
  },
}))
