import trailUrl from '../assets/map/world-trail.svg'
import earnedUrl from '../assets/ui/star-earned.svg'
import { LEVELS } from '../levels/index.ts'
import { nextLevel, STARS_PER_LEVEL, totalStars, useProgress } from '../store/progress.ts'
import Button from './Button.tsx'
import { contentText, COPY } from './copy.ts'
import { showScreen } from './screen.ts'
import WorldCard from './WorldCard.tsx'
import WorldIsland from './WorldIsland.tsx'

const WORLDS = [...new Set(LEVELS.map(({ world }) => world))]

/** Figma: 02 / World map (2:7). */
export default function WorldMapScreen() {
  const record = useProgress((state) => state.stars)
  const next = nextLevel(record)

  return (
    <main className="screen world-map">
      <header className="screen-bar">
        <div className="map-header">
          <Button variant="secondary" className="back-button" onClick={() => showScreen('menu')}>
            {COPY.backToMenu}
          </Button>
          <div className="map-title">
            <p>{COPY.mapLabel}</p>
            <h1>{COPY.mapTitle}</h1>
          </div>
        </div>
        <div className="campaign-stars">
          <img src={earnedUrl} alt="" />
          <span>
            {totalStars(record)} / {LEVELS.length * STARS_PER_LEVEL} {COPY.stars}
          </span>
        </div>
      </header>
      <div className="paper-stage">
        <div className="stage-art">
          <img className="world-trail" src={trailUrl} alt="" />
          {WORLDS.map((world) => (
            <WorldIsland key={world} world={world} />
          ))}
          <div className="world-cards">
            {WORLDS.map((world) => (
              <WorldCard key={world} world={world} />
            ))}
          </div>
          <p className="route-label">{COPY.routeLabel}</p>
        </div>
      </div>
      <footer className="screen-bar">
        <span className="mint">{contentText(LEVELS, 'LEVELS')}</span>
        <span className="map-motto">{COPY.mapMotto}</span>
        <span className="next-up">{next && `${COPY.nextUp}   /   ${next.id} ${next.name}`}</span>
      </footer>
    </main>
  )
}
