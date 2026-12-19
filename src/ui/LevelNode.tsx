import type { Level } from '../engine/types.ts'
import { useGame } from '../store/game.ts'
import { isUnlocked, nextLevel, starsOf, useProgress } from '../store/progress.ts'
import { COPY } from './copy.ts'
import EyeballedBadge from './EyeballedBadge.tsx'
import { showScreen } from './screen.ts'
import StarRating from './StarRating.tsx'

/** Figma: Level 1-1 (2:57734) and its siblings. Teal marks the next level to clear. */
export default function LevelNode({ level: { id, name } }: { level: Level }) {
  const record = useProgress((state) => state.stars)
  const eyeballed = useProgress((state) => state.eyeballed.includes(id))
  const selectLevel = useGame((state) => state.selectLevel)
  const stars = starsOf(record, id)
  const unlocked = isUnlocked(record, id)
  const next = nextLevel(record)?.id === id
  const bragging = eyeballed ? `, ${COPY.eyeballed}` : ''

  return (
    <button
      type="button"
      className={`level-node ${next ? 'next' : ''}`}
      aria-label={`${id} ${name}, ${unlocked ? `${stars} of 3 stars${bragging}` : 'locked'}`}
      title={unlocked ? name + bragging : COPY.lockedLevel}
      disabled={!unlocked}
      onClick={() => {
        selectLevel(id)
        showScreen('play')
      }}
    >
      <span>{id}</span>
      <StarRating className="star-rating" stars={stars} />
      {eyeballed && <EyeballedBadge />}
    </button>
  )
}
