import type { CSSProperties } from 'react'
import beerBarUrl from '../assets/map/island-beer-bar.svg'
import cityParkLockedUrl from '../assets/map/island-city-park-locked.svg'
import cityParkUrl from '../assets/map/island-city-park.svg'
import restroomUrl from '../assets/map/island-restroom.svg'
import stadiumLockedUrl from '../assets/map/island-stadium-locked.svg'
import stadiumUrl from '../assets/map/island-stadium.svg'
import padlockUrl from '../assets/map/padlock.svg'
import { useProgress, worldStatus } from '../store/progress.ts'

/**
 * Art and position on the 1920 px wide stage. Figma has grey art for the last two islands while
 * they are locked. Islands without it are greyed out with CSS.
 */
const ISLANDS: Record<number, { url: string; lockedUrl?: string; x: number; y: number }> = {
  1: { url: restroomUrl, x: 94, y: 148 },
  2: { url: beerBarUrl, x: 543, y: 79 },
  3: { url: cityParkUrl, lockedUrl: cityParkLockedUrl, x: 992, y: 158 },
  4: { url: stadiumUrl, lockedUrl: stadiumLockedUrl, x: 1441, y: 89 },
}

/** Figma: Restroom island (2:11), Beer bar (2:12), City park (2:13), Stadium (2:14) and the Locked island badge. */
export default function WorldIsland({ world }: { world: number }) {
  const locked = useProgress((state) => worldStatus(state.stars, world) === 'locked')
  const island = ISLANDS[world]
  if (!island) return null

  return (
    <div
      className={`world-island ${locked ? 'locked' : ''} ${locked && !island.lockedUrl ? 'greyed' : ''}`}
      style={{ '--x': island.x, '--y': island.y } as CSSProperties}
    >
      <img className="island-art" src={(locked && island.lockedUrl) || island.url} alt="" />
      {locked && (
        <span className="island-lock">
          <img src={padlockUrl} alt="" />
        </span>
      )}
    </div>
  )
}
