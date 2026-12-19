import type { CSSProperties } from 'react'
import liquidUrl from '../assets/ui/energy-liquid.svg'
import outlineUrl from '../assets/ui/energy-outline.svg'
import trackUrl from '../assets/ui/energy-track.svg'
import { energyLeft } from '../engine/scoring.ts'
import { useGame } from '../store/game.ts'
import { COPY } from './copy.ts'

/** Figma: HUD / Bladder energy (2:57486) with its label. Full while aiming, then what the shot left over. */
export default function EnergyBar() {
  const left = useGame(({ level, shot, shotDone }) => (shot && shotDone ? energyLeft(level, shot.simulation) : 1))
  const percent = Math.round(left * 100)

  return (
    <div className="energy">
      <div className="energy-label" aria-hidden="true">
        <span>{COPY.energy}</span>
        <span className="energy-percent">{percent}%</span>
      </div>
      <div
        className="energy-bar"
        role="meter"
        aria-label={COPY.energy}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        style={{ '--energy-left': left } as CSSProperties}
      >
        <img className="energy-track" src={trackUrl} alt="" />
        <div className="energy-clip">
          <img className="energy-liquid" src={liquidUrl} alt="" />
        </div>
        <img className="energy-outline" src={outlineUrl} alt="" />
      </div>
    </div>
  )
}
