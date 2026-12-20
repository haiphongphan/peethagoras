import type { Level } from '../engine/types.ts'
import { useGame } from '../store/game.ts'
import { isUnlocked, nextLevel, starsOf, useProgress } from '../store/progress.ts'
import BossBadge from './BossBadge.tsx'
import { charsText, COPY, starsText } from './copy.ts'
import EyeballedBadge from './EyeballedBadge.tsx'
import { showScreen } from './screen.ts'
import StarRating from './StarRating.tsx'

/** Figma: Level 1-1 (2:57734) and its siblings. Teal marks the next level to clear. The box below is not in Figma. */
export default function LevelNode({ level: { id, name, difficulty } }: { level: Level }) {
  const record = useProgress((state) => state.stars)
  const eyeballed = useProgress((state) => state.eyeballed.includes(id))
  const length = useProgress((state) => state.lengths[id])
  const selectLevel = useGame((state) => state.selectLevel)
  const stars = starsOf(record, id)
  const unlocked = isUnlocked(record, id)
  const next = nextLevel(record)?.id === id
  const boss = difficulty.boss && COPY.bossInfo
  const badge = eyeballed && COPY.eyeballed
  const shortest = length !== undefined && `${COPY.shortestFormula}: ${charsText(length)}`
  const join = (separator: string, ...parts: (string | false)[]) => parts.filter(Boolean).join(separator)

  return (
    <div>
      <button
        type="button"
        className={`level-node ${next ? 'next' : ''}`}
        aria-label={join(', ', `${id} ${name}`, difficulty.tier, boss, unlocked ? starsText(stars) : COPY.locked, badge, shortest)}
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
      {stars > 0 && (
        <span className="level-length" title={COPY.shortestFormula} aria-hidden="true">
          {length === undefined ? '–' : charsText(length)}
        </span>
      )}
    </div>
  )
}
