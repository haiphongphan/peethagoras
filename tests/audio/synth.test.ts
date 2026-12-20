import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

/** Accepts every call and property of a Web Audio node. */
const node = (): unknown => new Proxy(() => {}, { get: () => node(), set: () => true, apply: () => node() })

describe('audio on phones', () => {
  const resume = vi.fn(() => Promise.resolve())
  let state = 'suspended'
  const audioSession = { type: 'auto' }

  class FakeContext {
    currentTime = 0
    sampleRate = 8
    destination = node()
    resume = resume
    get state() {
      return state
    }
    createGain = node
    createDynamicsCompressor = node
    createBuffer = () => ({ getChannelData: () => new Float32Array(16) })
  }

  beforeEach(() => {
    vi.resetModules()
    resume.mockClear()
    state = 'suspended'
    audioSession.type = 'auto'
    vi.stubGlobal('AudioContext', FakeContext)
    vi.stubGlobal('navigator', { audioSession })
  })
  afterEach(() => vi.unstubAllGlobals())

  const load = () => import('../../src/audio/synth.ts')

  it('starts with the first tap and wakes up again after a suspension', async () => {
    const { unlockAudio } = await load()
    unlockAudio()
    expect(resume).toHaveBeenCalledTimes(1)
    state = 'running'
    unlockAudio()
    expect(resume).toHaveBeenCalledTimes(1)
    state = 'interrupted'
    unlockAudio()
    expect(resume).toHaveBeenCalledTimes(2)
  })

  it('plays despite the silent switch of an iPhone, but leaves other apps alone while muted', async () => {
    const { setMuted, unlockAudio } = await load()
    setMuted(true)
    unlockAudio()
    expect(audioSession.type).toBe('auto')
    setMuted(false)
    unlockAudio()
    expect(audioSession.type).toBe('playback')
    setMuted(true)
    expect(audioSession.type).toBe('ambient')
  })
})
