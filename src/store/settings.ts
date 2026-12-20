import { create } from 'zustand'

/** Player preferences. The engine never reads them. */
interface Settings {
  /** Shows the coordinate system: grid lines, axes and numbers. Purely visual. */
  gridOn: boolean
  muted: boolean
}

interface SettingsStore extends Settings {
  toggleGrid: () => void
  toggleMuted: () => void
}

export const SETTINGS_KEY = 'peethagoras.settings'

const DEFAULTS: Settings = { gridOn: true, muted: false }

/** Storage can be missing, blocked, full or hold garbage. The game then just uses the defaults. */
export function readSettings(): Settings {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(SETTINGS_KEY) ?? 'null')
    if (typeof saved !== 'object' || saved === null) return DEFAULTS
    const { gridOn, muted } = saved as Record<string, unknown>
    return {
      gridOn: typeof gridOn === 'boolean' ? gridOn : DEFAULTS.gridOn,
      muted: typeof muted === 'boolean' ? muted : DEFAULTS.muted,
    }
  } catch {
    // fall through to the defaults
  }
  return DEFAULTS
}

function writeSettings(settings: Settings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings))
  } catch {
    // the choice still applies until the page is closed
  }
}

export const useSettings = create<SettingsStore>()((set, get) => {
  const change = (settings: Partial<Settings>): void => {
    set(settings)
    const { gridOn, muted } = get()
    writeSettings({ gridOn, muted })
  }
  return {
    ...readSettings(),
    toggleGrid: () => change({ gridOn: !get().gridOn }),
    toggleMuted: () => change({ muted: !get().muted }),
  }
})
