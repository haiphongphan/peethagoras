import padlockUrl from '../assets/map/padlock-small.svg'
import { LEVELS } from '../levels/index.ts'
import { useProgress, worldStatus } from '../store/progress.ts'
import { COPY, WORLD_NAMES, WORLD_STATUS, WORLD_TAGLINES } from './copy.ts'
import LevelNode from './LevelNode.tsx'

/** Figma: one of the World level cards (2:57724). */
export default function WorldCard({ world }: { world: number }) {
  const status = useProgress((state) => worldStatus(state.stars, world))

  return (
    <section className={`world-card ${status}`} aria-label={WORLD_NAMES[world]}>
      <div className="world-card-top">
        <span>
          {COPY.world} {String(world).padStart(2, '0')}
        </span>
        <span className="world-status">
          {status === 'locked' && <img src={padlockUrl} alt="" />}
          {WORLD_STATUS[status]}
        </span>
      </div>
      <div className="world-name">
        <h2>{WORLD_NAMES[world]}</h2>
        <p>{WORLD_TAGLINES[world]}</p>
      </div>
      <div className="level-nodes">
        {LEVELS.filter((level) => level.world === world).map((level) => (
          <LevelNode key={level.id} level={level} />
        ))}
      </div>
    </section>
  )
}
