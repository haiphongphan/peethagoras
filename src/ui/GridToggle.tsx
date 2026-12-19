import { useEffect } from 'react'
import { useSettings } from '../store/settings.ts'
import { COPY } from './copy.ts'
import { isGridShortcut } from './gridShortcut.ts'

/** Figma: Toggle / Grid (15:196). */
export default function GridToggle() {
  const gridOn = useSettings((state) => state.gridOn)
  const toggleGrid = useSettings((state) => state.toggleGrid)

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (isGridShortcut(event)) toggleGrid()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [toggleGrid])

  return (
    <button
      type="button"
      className="grid-toggle"
      aria-pressed={gridOn}
      aria-keyshortcuts="G"
      title={COPY.gridTooltip}
      onClick={toggleGrid}
    >
      <svg className="grid-toggle-icon" viewBox="0 0 26 26" fill="none" stroke="var(--navy)" aria-hidden="true">
        <rect x="2" y="2" width="22" height="22" rx="4" strokeWidth="2.5" />
        <path
          d="M9.3 2V24M16.7 2V24M2 9.3H24M2 16.7H24"
          strokeWidth="2"
          strokeOpacity={gridOn ? 1 : 0.25}
        />
        {!gridOn && <path d="M4 22L22 4" stroke="var(--crate)" strokeWidth="3" strokeLinecap="round" />}
      </svg>
      <span>{gridOn ? COPY.gridOn : COPY.gridOff}</span>
      <svg className="grid-toggle-switch" viewBox="0 0 44 26" stroke="var(--navy)" strokeWidth="2.5" aria-hidden="true">
        <rect x="1.5" y="1.5" width="41" height="23" rx="11.5" fill={gridOn ? 'var(--teal)' : 'var(--switch-off)'} />
        <circle cx={gridOn ? 31 : 13} cy="13" r="8" fill="var(--cream)" />
      </svg>
    </button>
  )
}
