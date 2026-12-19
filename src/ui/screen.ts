import { useSyncExternalStore } from 'react'

export type Screen = 'menu' | 'play'

/** The screen lives in the URL hash, so the browser's Back button and reload work. */
export function screenFromHash(hash: string): Screen {
  return hash === '#play' ? 'play' : 'menu'
}

export function showScreen(screen: Screen): void {
  location.hash = screen === 'menu' ? '' : screen
}

function subscribe(onChange: () => void): () => void {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}

export function useScreen(): Screen {
  return useSyncExternalStore(subscribe, () => screenFromHash(location.hash))
}
