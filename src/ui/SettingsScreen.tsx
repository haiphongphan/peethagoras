import { LEVELS } from '../levels/index.ts'
import Button from './Button.tsx'
import { contentText, COPY } from './copy.ts'
import GridToggle from './GridToggle.tsx'
import { showScreen } from './screen.ts'
import SoundToggle from './SoundToggle.tsx'

/** Not in Figma. Built from the bars and the paper of the other screens. */
export default function SettingsScreen() {
  return (
    <main className="screen settings">
      <header className="screen-bar">
        <div className="map-header">
          <Button variant="secondary" className="back-button" onClick={() => showScreen('menu')}>
            {COPY.backToMenu}
          </Button>
          <div className="map-title">
            <p>{COPY.gameName.toUpperCase()}</p>
            <h1>{COPY.settings}</h1>
          </div>
        </div>
        <span className="mint">{COPY.menuHeader}</span>
      </header>
      <div className="paper-stage">
        <section className="settings-panel">
          <div>
            <h2>{COPY.grid}</h2>
            <p>{COPY.gridInfo}</p>
            <p>{COPY.gridBrag}</p>
          </div>
          <GridToggle />
        </section>
        <section className="settings-panel">
          <div>
            <h2>{COPY.sound}</h2>
            <p>{COPY.soundInfo}</p>
          </div>
          <SoundToggle />
        </section>
      </div>
      <footer className="screen-bar">
        <span className="menu-motto">{COPY.menuFooter}</span>
        <span>{contentText(LEVELS, 'PUZZLES')}</span>
        <span className="mint">{COPY.footer}</span>
      </footer>
    </main>
  )
}
