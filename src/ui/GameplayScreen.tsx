import BossIntro from './BossIntro.tsx'
import FormulaInput from './FormulaInput.tsx'
import GameplayHeader from './GameplayHeader.tsx'
import LoseModal from './LoseModal.tsx'
import Playfield from './Playfield.tsx'
import { TOUCH, useMediaQuery } from './useMediaQuery.ts'
import WinModal from './WinModal.tsx'

/** Figma: 03 / Gameplay (2:15). The canvas replaces the mock playfield of the frame. */
export default function GameplayScreen() {
  const touch = useMediaQuery(TOUCH)

  return (
    <main className={`screen gameplay ${touch ? 'touch' : ''}`}>
      <GameplayHeader />
      <div className="stage">
        <div className="notebook">
          <Playfield />
          <BossIntro />
        </div>
      </div>
      <footer className="gameplay-footer">
        <FormulaInput touch={touch} />
      </footer>
      <WinModal />
      <LoseModal />
    </main>
  )
}
