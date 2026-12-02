// Tiny synth: every sound is one or two pitch sweeps. Cats respond to short, high sounds.

let audio: AudioContext | undefined
// Read on first use, because this module also loads on the server where there is no saved choice.
let enabled: boolean | undefined

function readPreference() {
  try {
    return localStorage.getItem('sound') !== 'off'
  } catch {
    return true
  }
}

/** Browsers only allow audio after a click, so this is called when a game starts. */
export function unlockSound() {
  audio ??= new AudioContext()
  void audio.resume()
}

export const soundOn = () => (enabled ??= readPreference())

export function setSound(on: boolean) {
  enabled = on
  try {
    localStorage.setItem('sound', on ? 'on' : 'off')
  } catch {
    // Private windows can refuse storage. The toggle still works for this visit.
  }
}

function sweep(from: number, to: number, duration: number, type: OscillatorType, volume: number, delay = 0) {
  if (!audio || !soundOn()) return
  const start = audio.currentTime + delay
  const osc = audio.createOscillator()
  const gain = audio.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(from, start)
  osc.frequency.exponentialRampToValueAtTime(to, start + duration)
  gain.gain.setValueAtTime(volume, start)
  gain.gain.exponentialRampToValueAtTime(0.001, start + duration)
  osc.connect(gain).connect(audio.destination)
  osc.start(start)
  osc.stop(start + duration)
}

export const sound = {
  squeak() {
    sweep(1800, 2700, 0.07, 'triangle', 0.14)
    sweep(2500, 1900, 0.09, 'triangle', 0.1, 0.08)
  },
  chirp() {
    sweep(3000, 4300, 0.06, 'sine', 0.1)
    sweep(3400, 4700, 0.06, 'sine', 0.1, 0.11)
  },
  pop: () => sweep(900, 220, 0.08, 'sine', 0.2),
  boing: () => sweep(180, 540, 0.18, 'sine', 0.2),
  plop: () => sweep(520, 130, 0.15, 'sine', 0.2),
  tick: () => sweep(1500, 900, 0.03, 'square', 0.05),
  flutter() {
    for (let i = 0; i < 3; i++) sweep(700, 1100, 0.04, 'triangle', 0.07, i * 0.06)
  },
  twinkle: () => sweep(1900, 2600, 0.25, 'sine', 0.06),
}
