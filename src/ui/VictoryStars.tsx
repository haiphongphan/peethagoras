import earnedUrl from '../assets/ui/star-earned.svg'
import emptyUrl from '../assets/ui/star-empty.svg'
import type { Stars } from '../engine/scoring.ts'
import { starsText } from './copy.ts'

const SLOTS = [1, 2, 3] as const

/** Figma: Victory stars (2:58054). Earned stars jump. */
export default function VictoryStars({ stars }: { stars: Stars }) {
  return (
    <div className="victory-stars" role="img" aria-label={starsText(stars)}>
      {SLOTS.map((slot) => (
        <span key={slot} className={`victory-star ${slot <= stars ? 'earned' : ''}`}>
          <img src={slot <= stars ? earnedUrl : emptyUrl} alt="" />
        </span>
      ))}
    </div>
  )
}
