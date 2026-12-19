import FormulaInput from './FormulaInput.tsx'
import GameplayHeader from './GameplayHeader.tsx'
import Playfield from './Playfield.tsx'
import ShotResult from './ShotResult.tsx'
import WinModal from './WinModal.tsx'

/** Figma: 03 / Gameplay (2:15). The canvas replaces the mock playfield of the frame. */
export default function GameplayScreen() {
  return (
    <main className="screen gameplay">
      <GameplayHeader />
      <div className="stage">
        <div className="notebook">
          <Playfield />
          <ShotResult />
        </div>
      </div>
      <footer className="gameplay-footer">
        <FormulaInput />
      </footer>
      <WinModal />
    </main>
  )
}
