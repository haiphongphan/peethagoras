import { LEVELS } from '../levels/index.ts'
import Button from './Button.tsx'
import { contentText, COPY } from './copy.ts'
import ExampleGraph from './ExampleGraph.tsx'
import { EXAMPLES } from './examples.ts'
import { showScreen } from './screen.ts'

const STEPS = [
  [COPY.howWriteTitle, COPY.howWrite],
  [COPY.howStartTitle, COPY.howStart],
  [COPY.howAimTitle, COPY.howAim],
  [COPY.howBladderTitle, COPY.howBladder],
  [COPY.howStarsTitle, COPY.howStars],
] as const

const SYNTAX = [
  [COPY.howOperators, '+ - * / ^ ( ) 2x'],
  [COPY.howFunctions, 'sin cos tan asin acos atan abs sqrt log exp floor ceil min max'],
  [COPY.howConstants, 'pi e'],
  [COPY.howDecimals, '0.5 0,5'],
  [COPY.howPieces, 'x < 3 ? x : 3'],
] as const

/** Not in Figma. Built like the Settings screen. */
export default function HowToPlayScreen() {
  return (
    <main className="screen settings how-to">
      <header className="screen-bar">
        <div className="map-header">
          <Button variant="secondary" className="back-button" onClick={() => showScreen('menu')}>
            {COPY.backToMenu}
          </Button>
          <div className="map-title">
            <p>{COPY.gameName.toUpperCase()}</p>
            <h1>{COPY.howToPlay}</h1>
          </div>
        </div>
        <Button variant="primary" className="how-to-play-button" onClick={() => showScreen('map')}>
          {COPY.play}
        </Button>
      </header>
      <div className="paper-stage">
        <div className="how-to-content">
          <ol className="how-to-panel how-to-steps">
            {STEPS.map(([title, text]) => (
              <li key={title}>
                <h2>{title}</h2>
                <p>{text}</p>
              </li>
            ))}
          </ol>
          <div className="how-to-side">
            <section className="how-to-panel">
              <h2>{COPY.howExamples}</h2>
              <div className="how-to-examples">
                {EXAMPLES.map(({ expr, label }) => (
                  <figure key={expr}>
                    <ExampleGraph expr={expr} />
                    <figcaption>
                      <code>{expr}</code>
                      <span>{label}</span>
                    </figcaption>
                  </figure>
                ))}
              </div>
            </section>
            <section className="how-to-panel">
              <h2>{COPY.howSyntax}</h2>
              <dl className="how-to-syntax">
                {SYNTAX.map(([label, code]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{code}</dd>
                  </div>
                ))}
              </dl>
            </section>
          </div>
        </div>
      </div>
      <footer className="screen-bar">
        <span className="menu-motto">{COPY.menuFooter}</span>
        <span>{contentText(LEVELS, 'PUZZLES')}</span>
        <span className="mint">{COPY.footer}</span>
      </footer>
    </main>
  )
}
