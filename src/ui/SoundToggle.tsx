import { useSettings } from '../store/settings.ts'
import { COPY } from './copy.ts'

/** Not in Figma. Looks like Toggle / Grid (15:196); the gameplay header only shows its icon. */
export default function SoundToggle() {
  const muted = useSettings((state) => state.muted)
  const toggleMuted = useSettings((state) => state.toggleMuted)
  const label = muted ? COPY.soundOff : COPY.soundOn

  return (
    <button
      type="button"
      className="grid-toggle sound-toggle"
      aria-label={COPY.sound}
      aria-pressed={!muted}
      title={label}
      onClick={toggleMuted}
    >
      <svg className="grid-toggle-icon" viewBox="0 0 26 26" fill="none" stroke="var(--navy)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 10V16H7.5L13 21V5L7.5 10Z" fill="var(--navy)" />
        {muted ? (
          <path d="M17.5 10L23 16M23 10L17.5 16" stroke="var(--crate)" strokeWidth="3" />
        ) : (
          <path d="M17 10C18.5 11.7 18.5 14.3 17 16M20.5 7C23.5 10.3 23.5 15.7 20.5 19" />
        )}
      </svg>
      <span>{label}</span>
      <svg className="grid-toggle-switch" viewBox="0 0 44 26" stroke="var(--navy)" strokeWidth="2.5" aria-hidden="true">
        <rect x="1.5" y="1.5" width="41" height="23" rx="11.5" fill={muted ? 'var(--switch-off)' : 'var(--teal)'} />
        <circle cx={muted ? 13 : 31} cy="13" r="8" fill="var(--cream)" />
      </svg>
    </button>
  )
}
