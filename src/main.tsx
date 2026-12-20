import 'katex/dist/katex.min.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { loadAnalytics } from './analytics.ts'
import App from './App.tsx'
import { connectSounds } from './audio/gameSounds.ts'
import './ui/theme.css'
import './ui/mobile.css'

connectSounds()
if (import.meta.env.PROD) loadAnalytics()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
