/** All sounds are made with Web Audio, so there are no files to load. */
export type SoundName = 'stream-start' | 'stream-stop' | 'splash' | 'pickup' | 'win' | 'lose' | 'boss'

interface Audio {
  context: AudioContext
  master: GainNode
  noise: AudioBuffer
}

const VOLUME = 0.9
const NOISE_SECONDS = 2
/** Below this, a volume counts as silent. Exponential ramps cannot reach 0. */
const SILENCE = 0.001

let audio: Audio | null = null
let muted = false
let stream: { source: AudioBufferSourceNode; gain: GainNode } | null = null

/** Safari only. Not in the TypeScript DOM types yet. */
type AudioSessionNavigator = Navigator & { audioSession?: { type: string } }

/**
 * iPhones silence Web Audio while the ring switch is off, unless the page says that it plays media.
 * That also pauses music from other apps, so a muted game does not ask for it.
 */
function claimSpeaker(): void {
  const { audioSession } = navigator as AudioSessionNavigator
  if (audioSession) audioSession.type = muted ? 'ambient' : 'playback'
}

function getAudio(): Audio | null {
  if (audio || typeof AudioContext === 'undefined') return audio
  claimSpeaker()
  const context = new AudioContext()
  const master = context.createGain()
  master.gain.value = muted ? 0 : VOLUME
  // Keeps sounds that overlap from crackling.
  const limiter = context.createDynamicsCompressor()
  limiter.threshold.value = -8
  limiter.ratio.value = 20
  master.connect(limiter).connect(context.destination)
  const noise = context.createBuffer(1, NOISE_SECONDS * context.sampleRate, context.sampleRate)
  const samples = noise.getChannelData(0)
  for (let i = 0; i < samples.length; i++) samples[i] = 2 * Math.random() - 1
  audio = { context, master, noise }
  return audio
}

/**
 * Call on every click, tap and key press: browsers only allow audio from there.
 * Phones also suspend it again when the player has been in another app.
 */
export function unlockAudio(): void {
  if (muted) return
  const ready = getAudio()
  if (ready && ready.context.state !== 'running') void ready.context.resume()
}

export function setMuted(value: boolean): void {
  muted = value
  if (audio) claimSpeaker()
  audio?.master.gain.setTargetAtTime(muted ? 0 : VOLUME, audio.context.currentTime, 0.02)
}

function noiseSource({ context, noise }: Audio): AudioBufferSourceNode {
  const source = context.createBufferSource()
  source.buffer = noise
  source.loop = true
  return source
}

function tone(
  { context, master }: Audio,
  type: OscillatorType,
  { from, to = from, start, length, volume }: { from: number; to?: number; start: number; length: number; volume: number },
): void {
  const begin = context.currentTime + start
  const oscillator = context.createOscillator()
  const gain = context.createGain()
  oscillator.type = type
  oscillator.frequency.setValueAtTime(from, begin)
  oscillator.frequency.exponentialRampToValueAtTime(to, begin + length)
  gain.gain.setValueAtTime(SILENCE, begin)
  gain.gain.exponentialRampToValueAtTime(volume, begin + 0.015)
  gain.gain.exponentialRampToValueAtTime(SILENCE, begin + length)
  oscillator.connect(gain).connect(master)
  oscillator.start(begin)
  oscillator.stop(begin + length)
}

function startStream(audio: Audio): void {
  stopStream(audio)
  const { context, master } = audio
  const source = noiseSource(audio)
  const filter = context.createBiquadFilter()
  filter.type = 'bandpass'
  filter.frequency.value = 2200
  filter.Q.value = 0.8
  // A slow wobble makes it trickle instead of hiss.
  const wobble = context.createOscillator()
  const depth = context.createGain()
  wobble.frequency.value = 11
  depth.gain.value = 700
  wobble.connect(depth).connect(filter.frequency)
  const gain = context.createGain()
  gain.gain.setValueAtTime(0, context.currentTime)
  gain.gain.linearRampToValueAtTime(0.55, context.currentTime + 0.08)
  source.connect(filter).connect(gain).connect(master)
  source.onended = () => wobble.stop()
  source.start()
  wobble.start()
  stream = { source, gain }
}

function stopStream({ context }: Audio): void {
  if (!stream) return
  stream.gain.gain.setTargetAtTime(0, context.currentTime, 0.03)
  stream.source.stop(context.currentTime + 0.2)
  stream = null
}

function splash(audio: Audio): void {
  const { context, master } = audio
  const now = context.currentTime
  const source = noiseSource(audio)
  const filter = context.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.setValueAtTime(4500, now)
  filter.frequency.exponentialRampToValueAtTime(350, now + 0.4)
  const gain = context.createGain()
  gain.gain.setValueAtTime(0.7, now)
  gain.gain.exponentialRampToValueAtTime(SILENCE, now + 0.45)
  source.connect(filter).connect(gain).connect(master)
  source.start()
  source.stop(now + 0.45)
}

const SOUNDS: Record<SoundName, (audio: Audio) => void> = {
  'stream-start': startStream,
  'stream-stop': stopStream,
  splash,
  pickup: (audio) => tone(audio, 'sine', { from: 880, to: 1500, start: 0, length: 0.16, volume: 0.4 }),
  win: (audio) =>
    [523, 659, 784, 1047].forEach((from, i) =>
      tone(audio, 'triangle', { from, start: 0.15 + 0.11 * i, length: i === 3 ? 0.5 : 0.16, volume: 0.45 }),
    ),
  // Sad trombone
  lose: (audio) =>
    [311, 294, 277, 262].forEach((from, i) =>
      tone(audio, 'sawtooth', { from, to: from * 0.97, start: 0.2 + 0.24 * i, length: i === 3 ? 0.7 : 0.22, volume: 0.28 }),
    ),
  // Not lower: phone speakers cannot play it.
  boss: (audio) =>
    [196, 196, 147].forEach((from, i) =>
      tone(audio, 'square', { from, start: 0.28 * i, length: i === 2 ? 0.9 : 0.24, volume: 0.3 }),
    ),
}

export function playSound(name: SoundName): void {
  // Stopping a stream that never made a sound must not start the audio system.
  const ready = name === 'stream-stop' ? audio : getAudio()
  if (!ready) return
  void ready.context.resume()
  SOUNDS[name](ready)
}
