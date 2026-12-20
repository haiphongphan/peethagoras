import { useGame } from '../store/game.ts'
import StarRating from './StarRating.tsx'

/** Figma: Three star slots (2:57565). Filled when a shot has won. */
export default function StarSlots() {
  const stars = useGame(({ shot, shotDone }) => (shot && shotDone ? shot.stars : 0))
  return <StarRating className="star-slots" stars={stars} />
}
