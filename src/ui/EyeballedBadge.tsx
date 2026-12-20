/** Marks a level that was won with the grid off. Not in Figma. */
export default function EyeballedBadge() {
  return (
    <svg className="eyeballed-badge" viewBox="0 0 28 28" stroke="var(--navy)" strokeWidth="2.5" aria-hidden="true">
      <circle cx="14" cy="14" r="12.5" fill="var(--pee)" />
      <path d="M6 14Q14 5.5 22 14Q14 22.5 6 14Z" fill="var(--cream)" strokeWidth="2" strokeLinejoin="round" />
      <circle cx="14" cy="14" r="2.8" fill="var(--navy)" stroke="none" />
    </svg>
  )
}
