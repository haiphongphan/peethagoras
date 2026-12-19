import { LEVELS } from '../levels/index.ts'
import { useGame } from '../store/game.ts'

const WORLDS = [...new Set(LEVELS.map(({ world }) => world))]

/** Temporary level picker. The world map replaces it in M3. */
export default function LevelSwitcher() {
  const id = useGame((state) => state.level.id)
  const selectLevel = useGame((state) => state.selectLevel)

  return (
    <select
      className="level-switcher"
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
  )
}
