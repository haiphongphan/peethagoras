import GameplayScreen from './ui/GameplayScreen.tsx'
import MainMenuScreen from './ui/MainMenuScreen.tsx'
import { useScreen } from './ui/screen.ts'

export default function App() {
  return useScreen() === 'play' ? <GameplayScreen /> : <MainMenuScreen />
}
