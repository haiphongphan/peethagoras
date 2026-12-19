import { LEVELS } from '../levels/index.ts'
import { useGame } from '../store/game.ts'

const WORLDS = [...new Set(LEVELS.map(({ world }) => world))]

/**
 * Figma: Stage number (2:57540). In the dev build an invisible select on top of the chip
 * opens any level, locked or not. Players pick levels on the world map.
 */
export default function LevelSwitcher() {
  const id = useGame((state) => state.level.id)
  const selectLevel = useGame((state) => state.selectLevel)

  return (
    <div className="stage-number">
      <span aria-hidden="true">{id}</span>
      {import.meta.env.DEV && (
        <select
          aria-label="Level"
          value={id}
          onChange={(event) => {
            selectLevel(event.target.value)
            // Gives the keyboard back to the game, so that G works right away.
            event.target.blur()
          }}
        >
          {WORLDS.map((world) => (
            <optgroup key={world} label={`World ${world}`}>
              {LEVELS.filter((level) => level.world === world).map((level) => (
                <option key={level.id} value={level.id}>
                  {level.id} · {level.name}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
      )}
    </div>
  )
}
