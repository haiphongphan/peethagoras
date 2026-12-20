import { useGame } from '../store/game.ts'
import Button from './Button.tsx'
import { COPY, WORLD_NAMES } from './copy.ts'
import EnergyBar from './EnergyBar.tsx'
import GridToggle from './GridToggle.tsx'
import { showScreen } from './screen.ts'
import SoundToggle from './SoundToggle.tsx'
import StarSlots from './StarSlots.tsx'
import TierChip from './TierChip.tsx'

/**
 * Figma: Header (2:16) of 03 / Gameplay, with the level's tier instead of the pause button
 * and an extra button back to the world map.
 */
export default function GameplayHeader() {
  const { id, name, world } = useGame((state) => state.level)

  return (
    <header className="gameplay-header">
      <div className="level-identity">
        <Button variant="secondary" className="back-button" onClick={() => showScreen('map')}>
          {COPY.backToMap}
        </Button>
        {/* Figma: Stage number (2:57540). The title next to it says the same. */}
        <span className="stage-number" aria-hidden="true">
          {id}
        </span>
        <div className="level-title">
          <p>{`${WORLD_NAMES[world]}  /  ${COPY.world} ${String(world).padStart(2, '0')}`}</p>
          <h1>
            {id} {name}
          </h1>
        </div>
      </div>
      <div className="level-status">
        <EnergyBar />
        <StarSlots />
        <GridToggle />
        <SoundToggle />
        <TierChip />
      </div>
    </header>
  )
}
