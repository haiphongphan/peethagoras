import { useGame } from './store/game.ts'
import { COPY } from './ui/copy.ts'
import FormulaInput from './ui/FormulaInput.tsx'
import GridToggle from './ui/GridToggle.tsx'
import LevelSwitcher from './ui/LevelSwitcher.tsx'
import Playfield from './ui/Playfield.tsx'
import ShotResult from './ui/ShotResult.tsx'

export default function App() {
  const energy = useGame((state) => state.level.energy)

  return (
    <main className="game">
      <div className="stage-area">
        <div className="stage">
          <Playfield />
          <header className="hud">
            <h1>Peethagoras</h1>
            <LevelSwitcher />
            <span className="hud-energy">
              {COPY.energy} <b>{energy.toFixed(1)}</b>
            </span>
            <GridToggle />
          </header>
          <ShotResult />
        </div>
      </div>
      <footer className="controls">
        <FormulaInput />
      </footer>
    </main>
  )
}
