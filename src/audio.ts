import { useEffect, useRef, useState } from 'react'

function createAudio() {
  const ctx = new AudioContext()
  const master = ctx.createGain()
  master.connect(ctx.destination)
  function note(
    bus: GainNode,
    at: number,
    pitch: number,
    length: number,
    volume: number,
    wave: OscillatorType = 'sine',
    end = pitch,
  ) {
    const osc = ctx.createOscillator()
    const amp = ctx.createGain()
    osc.type = wave
    osc.frequency.setValueAtTime(pitch, at)
    osc.frequency.exponentialRampToValueAtTime(end, at + length)
    amp.gain.setValueAtTime(0, at)
    amp.gain.linearRampToValueAtTime(volume, at + 0.008)
    amp.gain.exponentialRampToValueAtTime(0.0001, at + length)
    osc.connect(amp).connect(bus)
    osc.start(at)
    osc.stop(at + length)
  }
  function rev(at: number, top: number) {
    for (const harmonic of [1, 2, 3]) {
      note(
        master,
        at,
        49 * harmonic,
        0.68,
        0.075 / harmonic,
        'triangle',
        top * harmonic,
      )
    }
  }
  function cue(
    event: 'countdown' | 'running' | 'finished' | 'shift' | 'error',
  ) {
    const now = ctx.currentTime
    switch (event) {
      case 'countdown':
        note(master, now, 440, 0.24, 0.09)
        rev(now, 92)
        break
      case 'running':
        note(master, now, 880, 0.48, 0.1)
        rev(now, 196)
        break
      case 'shift':
        note(master, now, 155, 0.15, 0.055, 'triangle', 75)
        rev(now + 0.09, 135)
        break
      case 'error':
        note(master, now, 196, 0.13, 0.05, 'triangle', 82)
        break
      case 'finished':
        ;[330, 415, 494, 659].forEach((hz, i) =>
          note(master, now + i * 0.105, hz, 0.55, 0.085, 'triangle'),
        )
        break
    }
  }
  // Schedule on the audio clock so typing and rendering don't change the tempo.
  function soundtrack() {
    const bus = ctx.createGain()
    bus.connect(master)
    const chords = [
      [40, 47, 52, 55],
      [36, 43, 48, 52],
      [43, 50, 55, 59],
      [38, 45, 50, 54],
    ]
    const pattern = [0, 1, 2, 1, 3, 2, 1, 2]
    const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12)
    const step = 60 / 116 / 2
    let index = 0
    let at = ctx.currentTime + 0.03
    function schedule() {
      if (ctx.state !== 'running') return
      if (at < ctx.currentTime) at = ctx.currentTime + 0.01
      while (at < ctx.currentTime + 0.35) {
        const chord = chords[Math.floor(index / 8) % chords.length]
        const beat = index % 8
        if (beat % 2 === 0) note(bus, at, 132, 0.2, 0.1, 'sine', 38)
        else note(bus, at, 6100, 0.052, 0.009, 'triangle', 3150)
        if (beat === 2 || beat === 6)
          note(bus, at, 235, 0.13, 0.03, 'triangle', 104)
        note(
          bus,
          at + 0.015,
          hz(chord[0] + (beat % 2 ? 12 : 0)),
          0.33,
          0.055,
          'triangle',
        )
        const pitch = hz(chord[pattern[beat]] + 12)
        note(bus, at, pitch, 0.48, 0.027, 'triangle')
        note(bus, at + step * 1.5, pitch, 0.38, 0.009)
        if (index % 64 >= 32 && [0, 3, 6].includes(beat)) {
          note(bus, at, hz(chord[beat === 3 ? 2 : 3] + 12), 0.72, 0.021)
        }
        at += step
        index++
      }
    }
    schedule()
    const timer = window.setInterval(schedule, 100)
    return () => {
      clearInterval(timer)
      bus.gain.setTargetAtTime(0, ctx.currentTime, 0.012)
    }
  }
  return { ctx, master, cue, soundtrack }
}

export function useRaceAudio(
  phase: 'ready' | 'countdown' | 'running' | 'finished',
  count: number,
  start: number | null,
) {
  const audio = useRef<ReturnType<typeof createAudio> | null>(null)
  const [sound, setSound] = useState(true)
  const [music, setMusic] = useState(true)
  function unlock() {
    if (!window.AudioContext) return
    audio.current ??= createAudio()
    void audio.current.ctx.resume()
  }
  function toggleSound() {
    if (!sound) unlock()
    const system = audio.current
    if (system)
      system.master.gain.setTargetAtTime(
        sound ? 0 : 1,
        system.ctx.currentTime,
        0.008,
      )
    setSound(!sound)
  }
  useEffect(
    () => () => {
      void audio.current?.ctx.close()
      audio.current = null
    },
    [],
  )
  useEffect(() => {
    if (phase !== 'ready') audio.current?.cue(phase)
  }, [phase, count, start])
  useEffect(() => {
    if (phase === 'running' && music && sound)
      return audio.current?.soundtrack()
  }, [phase, music, sound])
  return {
    sound,
    music,
    toggleSound,
    toggleMusic: () => setMusic(!music),
    prepare: () => {
      if (sound) unlock()
    },
    feedback: (event: 'shift' | 'error') => {
      if (sound) audio.current?.cue(event)
    },
  }
}
