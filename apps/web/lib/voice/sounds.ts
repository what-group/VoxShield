import type { Sound } from "@workspace/ml/live"

type Synth = (context: AudioContext, to: AudioNode, start: number) => number

function noise(context: AudioContext, seconds: number): AudioBuffer {
  const buffer = context.createBuffer(1, Math.ceil(context.sampleRate * seconds), context.sampleRate)
  const data = buffer.getChannelData(0)
  for (let index = 0; index < data.length; index++) data[index] = Math.random() * 2 - 1
  return buffer
}

function brown(context: AudioContext, seconds: number): AudioBuffer {
  const buffer = noise(context, seconds)
  const data = buffer.getChannelData(0)
  let last = 0
  for (let index = 0; index < data.length; index++) {
    last = (last + 0.02 * (data[index] ?? 0)) / 1.02
    data[index] = last * 3.5
  }
  return buffer
}

function envelope(context: AudioContext, to: AudioNode, start: number, peak: number, attack: number, hold: number, release: number) {
  const level = context.createGain()
  level.gain.setValueAtTime(0, start)
  level.gain.linearRampToValueAtTime(peak, start + attack)
  level.gain.setValueAtTime(peak, start + attack + hold)
  level.gain.linearRampToValueAtTime(0, start + attack + hold + release)
  level.connect(to)
  return level
}

function burst(context: AudioContext, to: AudioNode, start: number, seconds: number, hz: number, peak: number) {
  const source = context.createBufferSource()
  source.buffer = noise(context, seconds)
  const band = context.createBiquadFilter()
  band.type = "bandpass"
  band.frequency.value = hz
  band.Q.value = 1.2
  source.connect(band).connect(envelope(context, to, start, peak, 0.002, seconds * 0.3, seconds * 0.7))
  source.start(start)
  source.stop(start + seconds)
}

function tone(context: AudioContext, to: AudioNode, start: number, seconds: number, hz: number[], peak: number, type: OscillatorType = "sine") {
  const level = envelope(context, to, start, peak, 0.01, seconds - 0.03, 0.02)
  for (const frequency of hz) {
    const oscillator = context.createOscillator()
    oscillator.type = type
    oscillator.frequency.value = frequency
    oscillator.connect(level)
    oscillator.start(start)
    oscillator.stop(start + seconds)
  }
}

function bed(context: AudioContext, to: AudioNode, start: number, seconds: number, buffer: AudioBuffer, filter: BiquadFilterType, hz: number, peak: number) {
  const source = context.createBufferSource()
  source.buffer = buffer
  const shape = context.createBiquadFilter()
  shape.type = filter
  shape.frequency.value = hz
  source.connect(shape).connect(envelope(context, to, start, peak, 0.6, seconds - 1.4, 0.8))
  source.start(start)
  source.stop(start + seconds)
}

const typing: Synth = (context, to, start) => {
  let at = start
  const end = start + 2.4
  while (at < end) {
    burst(context, to, at, 0.012 + Math.random() * 0.012, 2500 + Math.random() * 1800, 0.18 + Math.random() * 0.1)
    at += Math.random() < 0.12 ? 0.3 + Math.random() * 0.3 : 0.07 + Math.random() * 0.12
  }
  return end - start
}

const hold: Synth = (context, to, start) => {
  for (let beep = 0; beep < 4; beep++) tone(context, to, start + beep * 0.9, 0.22, [850], 0.07)
  return 3.6
}

const office: Synth = (context, to, start) => {
  const seconds = 4
  bed(context, to, start, seconds, brown(context, seconds), "bandpass", 450, 0.5)
  for (let voice = 0; voice < 3; voice++) {
    const at = start + 0.5 + Math.random() * 2.5
    bed(context, to, at, 1.6, noise(context, 1.6), "bandpass", 700 + Math.random() * 500, 0.03)
  }
  burst(context, to, start + 1 + Math.random() * 2, 0.04, 1800, 0.1)
  return seconds
}

const phone: Synth = (context, to, start) => {
  for (let ring = 0; ring < 2; ring++) {
    const at = start + ring * 3
    tone(context, to, at, 0.4, [400, 450], 0.035)
    tone(context, to, at + 0.6, 0.4, [400, 450], 0.035)
  }
  return 5
}

const street: Synth = (context, to, start) => {
  const seconds = 4.5
  bed(context, to, start, seconds, brown(context, seconds), "lowpass", 260, 0.25)
  const horn = (at: number, hz: number, length: number) => {
    const shape = context.createBiquadFilter()
    shape.type = "lowpass"
    shape.frequency.value = 1400
    shape.connect(to)
    tone(context, shape, at, length, [hz, hz * 1.26], 0.05, "sawtooth")
  }
  horn(start + 0.8 + Math.random(), 420, 0.35)
  if (Math.random() < 0.7) horn(start + 2.4 + Math.random(), 380, 0.2)
  return seconds
}

export const SYNTHS: Record<Sound, Synth> = { typing, hold, office, phone, street }
