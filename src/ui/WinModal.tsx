import { energyLeft } from '../engine/scoring.ts'
import { levelAfter } from '../levels/index.ts'
import { settleTime } from '../render/drawPuddle.ts'
import { useGame } from '../store/game.ts'
import type { Shot } from '../store/game.ts'
import Button from './Button.tsx'
import { COPY, lengthText, resultLabel } from './copy.ts'
import ResultModal from './ResultModal.tsx'
import { showScreen } from './screen.ts'
import { useResultDialog } from './useResultDialog.ts'
import VictoryStars from './VictoryStars.tsx'

export default function WinModal() {
  const shot = useGame((state) => (state.shotDone ? state.shot : null))
  return shot?.simulation.result === 'win' ? <WinDialog shot={shot} /> : null
}

/**
 * Figma: 04 / Win modal (2:20), plus the EYEBALLED IT badge and the map button.
 * Share has no feature behind it yet.
 */
function WinDialog({ shot }: { shot: Shot }) {
  const { level, expr, selectLevel, retry } = useGame()
  const { dialogRef, leave } = useResultDialog(settleTime(null))
  const next = levelAfter(level.id)

  return (
    <ResultModal result="won" level={level} badge={COPY.winBadge} dialogRef={dialogRef} onCancel={() => leave(retry)}>
      <div className="result-labels">
        <p className="result-label">{resultLabel(level, COPY.success)}</p>
        {shot.eyeballed && <p className="result-label eyeballed">{COPY.eyeballed}</p>}
      </div>
      <div className="win-headline">
        <h1 id="result-title">{COPY.winTitle}</h1>
        <p>{COPY.winSub}</p>
      </div>
      <VictoryStars stars={shot.stars} />
      <dl className="score-stats">
        <div>
          <dt>{COPY.peeUsed}</dt>
          {/* Adds up to 100% with the energy bar */}
          <dd>{100 - Math.round(energyLeft(level, shot.simulation) * 100)}%</dd>
        </div>
        <div>
          <dt>{COPY.formulaLength}</dt>
          <dd>{lengthText(expr)}</dd>
        </div>
      </dl>
      <div className="result-actions">
        <Button variant="primary" onClick={() => leave(() => (next ? selectLevel(next.id) : showScreen('map')))}>
          {next ? COPY.next : COPY.mapTitle}
        </Button>
        <Button variant="secondary" onClick={() => leave(retry)}>
          {COPY.retry}
        </Button>
        {next && (
          <Button variant="secondary" onClick={() => leave(() => showScreen('map'))}>
            {COPY.backToMap}
          </Button>
        )}
        <Button variant="secondary" disabled>
          {COPY.share}
        </Button>
      </div>
    </ResultModal>
  )
}
