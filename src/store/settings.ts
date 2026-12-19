import { create } from 'zustand'

/** Player preferences. The engine never reads them. */
interface Settings {
  /** Shows the coordinate system: grid lines, axes and numbers. Purely visual. */
  gridOn: boolean
}

interface SettingsStore extends Settings {
  toggleGrid: () => void
}

export const SETTINGS_KEY = 'peethagoras.settings'

const DEFAULTS: Settings = { gridOn: true }

/** Storage can be missing, blocked, full or hold garbage. The game then just uses the defaults. */
export function readSettings(): Settings {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(SETTINGS_KEY) ?? 'null')
    if (typeof saved === 'object' && saved !== null && 'gridOn' in saved && typeof saved.gridOn === 'boolean') {
      return { gridOn: saved.gridOn }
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

export const useSettings = create<SettingsStore>()((set, get) => ({
  ...readSettings(),
  toggleGrid: () => {
    const gridOn = !get().gridOn
    set({ gridOn })
    writeSettings({ gridOn })
  },
}))
