import { useGame } from '../store/game.ts'
import { COPY, tierText } from './copy.ts'

/** Figma: the rank/tier chip in the header of every map frame, e.g. Chip / #7 EASY (14:2092). */
export default function TierChip() {
  const difficulty = useGame((state) => state.level.difficulty)

  return (
    <span className={`tier-chip ${difficulty.boss ? 'boss' : ''}`} title={difficulty.boss ? COPY.bossInfo : undefined}>
      {tierText(difficulty)}
    </span>
  )
}
