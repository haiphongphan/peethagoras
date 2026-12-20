import { useEffect } from 'react'
import { useGame } from '../store/game.ts'
import BossBadge from './BossBadge.tsx'
import { COPY, tierText } from './copy.ts'

/** Milliseconds */
const INTRO_TIME = 2200

export default function BossIntro() {
  const intro = useGame((state) => state.intro)
  const id = useGame((state) => state.level.id)
  // The key restarts the intro when one boss follows another.
  return intro ? <Intro key={id} /> : null
}

/** Not in Figma. Covers the playfield before a boss level; any click or key skips it. */
function Intro() {
  const { id, name, difficulty } = useGame((state) => state.level)
  const endIntro = useGame((state) => state.endIntro)

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      // A key that is still held from the screen before does not count.
      if (!event.repeat) endIntro()
    }
    const timer = setTimeout(endIntro, INTRO_TIME)
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('pointerdown', endIntro)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('pointerdown', endIntro)
    }
  }, [endIntro])

  return (
    <div className="boss-intro" role="status">
      <div className="boss-intro-card">
        <BossBadge />
        <p className="boss-intro-level">{tierText(difficulty)}</p>
        <p className="boss-intro-title">{COPY.bossInfo}</p>
        <p className="boss-intro-level">
          {id} {name}
        </p>
      </div>
    </div>
  )
}
