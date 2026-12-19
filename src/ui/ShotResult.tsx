import { useGame } from '../store/game.ts'
import { COPY, loseText } from './copy.ts'

/** Plain lose text. The lose modal replaces it in M3. */
export default function ShotResult() {
  const simulation = useGame((state) => (state.shotDone ? state.shot?.simulation : null))
  if (simulation?.result !== 'lose') return null

  return (
    <div className="shot-result lost" role="status">
      <strong>{COPY.loseTitle}</strong>
      <span>{loseText(simulation)}</span>
    </div>
  )
}
