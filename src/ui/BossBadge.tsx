/** Marks the boss level of a world. Not in Figma. */
export default function BossBadge() {
  return (
    <svg className="boss-badge" viewBox="0 0 28 28" stroke="var(--navy)" strokeWidth="2.5" aria-hidden="true">
      <circle cx="14" cy="14" r="12.5" fill="var(--coral)" />
      <path
        d="M14 5.5C9.3 5.5 6.5 8.6 6.5 12.5C6.5 15 7.7 16.6 9.5 17.5V21.5H18.5V17.5C20.3 16.6 21.5 15 21.5 12.5C21.5 8.6 18.7 5.5 14 5.5Z"
        fill="var(--cream)"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M12.5 21V18.8M15.5 21V18.8" strokeWidth="1.5" />
      <g fill="var(--navy)" stroke="none">
        <circle cx="10.9" cy="13" r="2.1" />
        <circle cx="17.1" cy="13" r="2.1" />
      </g>
    </svg>
  )
}
