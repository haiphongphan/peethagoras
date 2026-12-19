import GameplayScreen from './ui/GameplayScreen.tsx'
import MainMenuScreen from './ui/MainMenuScreen.tsx'
import { useScreen } from './ui/screen.ts'
import WorldMapScreen from './ui/WorldMapScreen.tsx'

const SCREENS = { menu: MainMenuScreen, map: WorldMapScreen, play: GameplayScreen }

export default function App() {
  const CurrentScreen = SCREENS[useScreen()]
  return <CurrentScreen />
}
