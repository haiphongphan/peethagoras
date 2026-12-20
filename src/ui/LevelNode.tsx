import type { Level } from '../engine/types.ts'
import { useGame } from '../store/game.ts'
import { isUnlocked, nextLevel, starsOf, useProgress } from '../store/progress.ts'
import BossBadge from './BossBadge.tsx'
import { COPY, starsText } from './copy.ts'
import EyeballedBadge from './EyeballedBadge.tsx'
import { showScreen } from './screen.ts'
import StarRating from './StarRating.tsx'

/** Figma: Level 1-1 (2:57734) and its siblings. Teal marks the next level to clear. */
export default function LevelNode({ level: { id, name, difficulty } }: { level: Level }) {
  const record = useProgress((state) => state.stars)
  const eyeballed = useProgress((state) => state.eyeballed.includes(id))
  const selectLevel = useGame((state) => state.selectLevel)
  const stars = starsOf(record, id)
  const unlocked = isUnlocked(record, id)
  const next = nextLevel(record)?.id === id
  const boss = difficulty.boss && COPY.bossInfo
  const badge = eyeballed && COPY.eyeballed
  const join = (separator: string, ...parts: (string | false)[]) => parts.filter(Boolean).join(separator)

  return (
    <button
      type="button"
      className={`level-node ${next ? 'next' : ''}`}
      aria-label={join(', ', `${id} ${name}`, difficulty.tier, boss, unlocked ? starsText(stars) : COPY.locked, badge)}
      title={join('\n', name, boss, badge, !unlocked && COPY.lockedLevel)}
      disabled={!unlocked}
      onClick={() => {
        selectLevel(id)
        showScreen('play')
      }}
    >
      <span>{id}</span>
      <span className="level-tier">{difficulty.tier}</span>
      <StarRating className="star-rating" stars={stars} />
      {difficulty.boss && <BossBadge />}
      {eyeballed && <EyeballedBadge />}
    </button>
  )
}
