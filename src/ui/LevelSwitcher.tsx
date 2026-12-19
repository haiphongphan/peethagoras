import { LEVELS } from '../levels/index.ts'
import { useGame } from '../store/game.ts'

const WORLDS = [...new Set(LEVELS.map(({ world }) => world))]

/**
 * Figma: Stage number (2:57540). An invisible select on top of the chip makes it a level picker.
 * That part is temporary: the world map replaces it in M3.
 */
export default function LevelSwitcher() {
  const id = useGame((state) => state.level.id)
  const selectLevel = useGame((state) => state.selectLevel)

  return (
    <div className="stage-number">
      <span aria-hidden="true">{id}</span>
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
    </div>
  )
}
