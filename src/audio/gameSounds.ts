import { pickupTimes } from '../render/playback.ts'
import { useGame } from '../store/game.ts'
import type { GameStore } from '../store/game.ts'
import { useSettings } from '../store/settings.ts'
import { playSound, setMuted, unlockAudio } from './synth.ts'
import type { SoundName } from './synth.ts'

type State = Pick<GameStore, 'level' | 'shot' | 'shotDone' | 'shotTime' | 'intro'>

/** The sounds that belong to a change of the game state. */
export function soundsFor(before: State, after: State): SoundName[] {
  const { level, shot, shotDone, shotTime, intro } = after
  const sounds: SoundName[] = []
  const wasRunning = before.shot !== null && !before.shotDone
  const stopped = wasRunning && (before.shot !== shot || shotDone)

  if (shot && shot === before.shot && wasRunning) {
    const picked = pickupTimes(level, shot.simulation).filter((time) => before.shotTime < time && time <= shotTime)
    sounds.push(...picked.map(() => 'pickup' as const))
  }
  if (stopped) sounds.push('stream-stop')
  if (stopped && shot === before.shot) sounds.push('splash', shot?.simulation.result === 'win' ? 'win' : 'lose')
  if (shot && shot !== before.shot) sounds.push('stream-start')
  if (intro && (!before.intro || before.level !== level)) sounds.push('boss')
  return sounds
}

/** Call once. The stores then play their own sounds, whatever screen is open. */
export function connectSounds(): void {
  setMuted(useSettings.getState().muted)
  for (const type of ['pointerup', 'click', 'keydown']) window.addEventListener(type, unlockAudio, { capture: true })
  useSettings.subscribe(({ muted }) => setMuted(muted))
  useGame.subscribe((after, before) => soundsFor(before, after).forEach(playSound))
}
