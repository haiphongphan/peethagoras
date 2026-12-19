/** Canvas copy of the palette in docs/ART_DIRECTION.md. src/ui/theme.css holds the same tokens for the DOM. */
export const COLORS = {
  navy: '#1D3557',
  cream: '#FFFBEE',
  teal: '#2EC4B6',
  coral: '#FF6B6B',
  pee: '#FFD52E',
  peeEdge: '#C8921A',
  peeShine: '#FFF6B3',
  axisLabel: '#596781',
} as const

export const FONT_MONO = '"JetBrains Mono", monospace'

export interface Theme {
  background: string
  grid: string
  ground: string
  /** Grout, cracks, grass tufts or turf line, depending on the world. */
  groundDetail: string
}

const THEMES: Record<number, Theme> = {
  1: { background: '#F2F8FC', grid: '#C9DDEA', ground: '#D6E8F2', groundDetail: '#AFCBDC' },
  2: { background: '#FFF3DE', grid: '#EBD5AE', ground: '#B9B2A6', groundDetail: '#958D80' },
  3: { background: '#EAF6F0', grid: '#CFE5D6', ground: '#7CC46A', groundDetail: '#5DA651' },
  4: { background: '#E9EEF9', grid: '#CBD5EA', ground: '#3FA34D', groundDetail: '#FFFFFF' },
}

export function getTheme(world: number): Theme {
  const theme = THEMES[world]
  if (!theme) throw new Error(`No theme for world ${world}`)
  return theme
}
