import { useGame } from '../store/game.ts'
import { COPY, loseText } from './copy.ts'

/** Plain win/lose text. The modals replace it in M3. */
export default function ShotResult() {
  const shot = useGame((state) => (state.shotDone ? state.shot : null))
  if (!shot) return null
  const won = shot.simulation.result === 'win'

  return (
    <div className={`shot-result ${won ? 'won' : 'lost'}`} role="status">
      <strong>{won ? COPY.winTitle : COPY.loseTitle}</strong>
      <span>{won ? COPY.winSub : loseText(shot.simulation)}</span>
      {won && (
        <span className="stars" aria-label={`${shot.stars} of 3 stars`}>
          {'★'.repeat(shot.stars)}
          {'☆'.repeat(3 - shot.stars)}
        </span>
      )}
    </div>
  )
}
