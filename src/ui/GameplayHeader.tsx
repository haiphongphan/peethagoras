import { useGame } from '../store/game.ts'
import { COPY, WORLD_NAMES } from './copy.ts'
import EnergyBar from './EnergyBar.tsx'
import GridToggle from './GridToggle.tsx'
import LevelSwitcher from './LevelSwitcher.tsx'
import StarSlots from './StarSlots.tsx'
import TierChip from './TierChip.tsx'

/** Figma: Header (2:16) of 03 / Gameplay, with the level's tier instead of the pause button. */
export default function GameplayHeader() {
  const { id, name, world } = useGame((state) => state.level)

  return (
    <header className="gameplay-header">
      <div className="level-identity">
        <LevelSwitcher />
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
        <TierChip />
      </div>
    </header>
  )
}
