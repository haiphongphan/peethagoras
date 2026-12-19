import graphMarkUrl from '../assets/menu/graph-mark.svg'
import illustrationUrl from '../assets/menu/mascot-and-golden-toilet.svg'
import sineWaveUrl from '../assets/menu/sine-wave.svg'
import speechBubbleUrl from '../assets/menu/speech-bubble-gotta-pee.svg'
import stitchingUrl from '../assets/menu/sticker-panel-stitching.svg'
import wordmarkUrl from '../assets/menu/wordmark.svg'
import { LEVELS } from '../levels/index.ts'
import Button from './Button.tsx'
import { contentText, COPY } from './copy.ts'
import { showScreen } from './screen.ts'

/**
 * Figma: 01 / Main menu (2:2).
 * Play opens the current level until the world map exists. The disabled buttons have no screen yet.
 */
export default function MainMenuScreen() {
  return (
    <main className="screen main-menu">
      <header className="screen-bar">
        <div className="brand-lockup">
          <img src={graphMarkUrl} alt="" />
          <span>{COPY.gameName}</span>
        </div>
        <span className="mint">{COPY.menuHeader}</span>
      </header>
      <div className="paper-stage">
        <div className="stage-art">
          <div className="sticker-field">
            <img src={stitchingUrl} alt="" />
          </div>
          <img className="menu-illustration" src={illustrationUrl} alt="" />
          <p className="menu-badge">{COPY.menuBadge}</p>
          <h1 className="wordmark">
            <img src={wordmarkUrl} alt={COPY.gameName} />
          </h1>
          <img className="sine-wave" src={sineWaveUrl} alt="" />
          <p className="tagline">{COPY.tagline}</p>
          <nav className="menu-actions">
            <Button variant="primary" className="play-button" onClick={() => showScreen('play')}>
              <svg viewBox="0 0 24 26" fill="var(--navy)" stroke="var(--navy)" aria-hidden="true">
                <path d="M3 3L21 13L3 23Z" strokeWidth="4" strokeLinejoin="round" />
              </svg>
              {COPY.play}
            </Button>
            <Button variant="secondary" disabled>
              {COPY.levelEditor}
            </Button>
            <Button variant="secondary" disabled>
              {COPY.leaderboard}
            </Button>
            <Button variant="secondary" className="settings-button" disabled>
              {COPY.settings}
            </Button>
          </nav>
          <p className="mascot-callout">{COPY.mascotCallout}</p>
          <img className="speech-bubble" src={speechBubbleUrl} alt={COPY.speechBubble} />
        </div>
      </div>
      <footer className="screen-bar">
        <span className="menu-motto">{COPY.menuFooter}</span>
        <span>{contentText(LEVELS)}</span>
        <span className="mint">{COPY.footer}</span>
      </footer>
    </main>
  )
}
