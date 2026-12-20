import { useState } from 'react'
import type { Simulation } from '../engine/types.ts'
import { createPuddle, settleTime } from '../render/drawPuddle.ts'
import { useGame } from '../store/game.ts'
import Button from './Button.tsx'
import { COPY, loseBadge, loseHeading, loseText, resultLabel } from './copy.ts'
import { hintText } from './hints.ts'
import ResultModal from './ResultModal.tsx'
import { showScreen } from './screen.ts'
import { useResultDialog } from './useResultDialog.ts'

export default function LoseModal() {
  const simulation = useGame((state) => (state.shotDone ? state.shot?.simulation : null))
  return simulation?.result === 'lose' ? <LoseDialog simulation={simulation} /> : null
}

/** Figma: 05 / Lose modal (2:22), plus the map button. Hint swaps the comment for the hint of the level. */
function LoseDialog({ simulation }: { simulation: Simulation }) {
  const { level, retry } = useGame()
  const { dialogRef, leave } = useResultDialog(settleTime(createPuddle(level, simulation)))
  const [hintShown, setHintShown] = useState(false)
  const reason = simulation.reason!

  return (
    <ResultModal
      result="lost"
      level={level}
      badge={loseBadge(reason)}
      dialogRef={dialogRef}
      onCancel={() => leave(retry)}
    >
      <p className="result-label">{resultLabel(level, COPY.tryAgain)}</p>
      <h1 id="result-title" className="loss-headline">
        {COPY.loseTitle}
      </h1>
      <p className="collision-reason">
        <span>{loseHeading(reason)}</span>
        <strong>{loseText(simulation)}</strong>
      </p>
      <p className={`lose-comment ${hintShown ? 'hint' : ''}`} aria-live="polite">
        {hintShown ? hintText(level) : COPY.loseSub}
      </p>
      <div className="result-actions">
        <Button variant="primary" onClick={() => leave(retry)}>
          {COPY.retry}
        </Button>
        <Button variant="secondary" aria-pressed={hintShown} onClick={() => setHintShown(!hintShown)}>
          {COPY.hint}
        </Button>
        <Button variant="secondary" onClick={() => leave(() => showScreen('map'))}>
          {COPY.backToMap}
        </Button>
      </div>
    </ResultModal>
  )
}
