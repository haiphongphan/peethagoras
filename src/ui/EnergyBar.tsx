import type { CSSProperties } from 'react'
import liquidUrl from '../assets/ui/energy-liquid.svg'
import outlineUrl from '../assets/ui/energy-outline.svg'
import trackUrl from '../assets/ui/energy-track.svg'
import { energyLeftAt } from '../engine/scoring.ts'
import { useGame } from '../store/game.ts'
import { COPY } from './copy.ts'

/** Where the bubbles rise while the bladder drains, in % of the liquid. */
const BUBBLES = [8, 23, 41, 58, 74, 90]

/** Figma: HUD / Bladder energy (2:57486) with its label. Full while aiming, drains with the arc length of the stream. */
export default function EnergyBar() {
  const left = useGame(({ level, shot, shotTime }) => (shot ? energyLeftAt(level, shot.simulation, shotTime) : 1))
  const draining = useGame(({ shot, shotDone }) => shot !== null && !shotDone)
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
          {draining && (
            <div className="energy-bubbles">
              {BUBBLES.map((x, i) => (
                <i key={x} style={{ left: `${x}%`, animationDelay: `${-0.17 * i}s` }} />
              ))}
            </div>
          )}
        </div>
        <img className="energy-outline" src={outlineUrl} alt="" />
      </div>
    </div>
  )
}
