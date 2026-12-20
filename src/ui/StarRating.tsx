import earnedUrl from '../assets/ui/star-earned.svg'
import emptyUrl from '../assets/ui/star-empty.svg'
import type { Stars } from '../engine/scoring.ts'
import { starsText } from './copy.ts'

const SLOTS = [1, 2, 3] as const

interface StarRatingProps {
  stars: Stars
  className: string
}

/** Figma: Star / Earned (2:57479) and Star / Empty (2:57483), three in a row. */
export default function StarRating({ stars, className }: StarRatingProps) {
  return (
    <div className={className} role="img" aria-label={starsText(stars)}>
      {SLOTS.map((slot) => (
        <img key={slot} src={slot <= stars ? earnedUrl : emptyUrl} alt="" />
      ))}
    </div>
  )
}
