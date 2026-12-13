import type { ScriptId } from "@workspace/drill/types"
import type { Sound } from "@workspace/ml/live"
import { SYNTHS } from "@/lib/voice/sounds"

export type PhoneLine = { input: AudioNode; sound: (kind: Sound) => void; stop: () => void }

const AMBIENCE_GAIN: Record<ScriptId, number> = { kyc: 1.4, power: 2.2, arrest: 1, family: 1.4 }
const LOW_HZ = 300
const HIGH_HZ = 3400
const HISS = 0.004
const FADE_S = 1.5
const GLITCH_MIN_MS = 9000
const GLITCH_SPAN_MS = 16000
const SOUND_GAP_S = 8

function noise(context: AudioContext, seconds: number): AudioBuffer {
  const buffer = context.createBuffer(1, Math.ceil(context.sampleRate * seconds), context.sampleRate)
  const data = buffer.getChannelData(0)
  for (let index = 0; index < data.length; index++) data[index] = Math.random() * 2 - 1
  return buffer
}

function looped(context: AudioContext, buffer: AudioBuffer, gain: number, to: AudioNode): AudioBufferSourceNode {
  const source = context.createBufferSource()
  source.buffer = buffer
  source.loop = true
  const level = context.createGain()
  level.gain.value = gain
  source.connect(level).connect(to)
  source.start()
  return source
}

async function ambience(context: AudioContext, script: ScriptId, to: AudioNode, signal: AbortSignal) {
  const response = await fetch(`/ambience/${script}.mp3`, { signal })
  const buffer = await context.decodeAudioData(await response.arrayBuffer())
  if (signal.aborted) return null
  const fade = context.createGain()
  fade.gain.setValueAtTime(0, context.currentTime)
  fade.gain.linearRampToValueAtTime(1, context.currentTime + FADE_S)
  fade.connect(to)
  return looped(context, buffer, AMBIENCE_GAIN[script], fade)
}

function crackle(context: AudioContext, to: AudioNode) {
  const seconds = 0.15 + Math.random() * 0.35
  const source = context.createBufferSource()
  source.buffer = noise(context, seconds)
  const band = context.createBiquadFilter()
  band.type = "bandpass"
  band.frequency.value = 1200 + Math.random() * 1800
  band.Q.value = 0.8
  const level = context.createGain()
  const now = context.currentTime
  level.gain.setValueAtTime(0, now)
  for (let step = 0; step < 6; step++) level.gain.setValueAtTime(Math.random() * 0.12, now + (seconds * step) / 6)
  level.gain.setValueAtTime(0, now + seconds)
  source.connect(band).connect(level).connect(to)
  source.start()
}

function dropout(context: AudioContext, line: GainNode) {
  const now = context.currentTime
  const seconds = 0.15 + Math.random() * 0.3
  line.gain.setTargetAtTime(0.08, now, 0.02)
  line.gain.setTargetAtTime(1, now + seconds, 0.03)
}

export function phoneLine(context: AudioContext, script: ScriptId): PhoneLine {
  const controller = new AbortController()
  const input = context.createGain()
  const high = context.createBiquadFilter()
  high.type = "highpass"
  high.frequency.value = LOW_HZ
  const low = context.createBiquadFilter()
  low.type = "lowpass"
  low.frequency.value = HIGH_HZ
  const squash = context.createDynamicsCompressor()
  squash.threshold.value = -24
  squash.ratio.value = 4
  const line = context.createGain()
  input.connect(high).connect(low).connect(squash).connect(line).connect(context.destination)

  const sources: AudioScheduledSourceNode[] = [looped(context, noise(context, 2), HISS, input)]
  ambience(context, script, input, controller.signal).then(
    (source) => source && sources.push(source),
    () => {},
  )

  let timer: ReturnType<typeof setTimeout> | undefined
  const glitch = () => {
    timer = setTimeout(() => {
      if (Math.random() < 0.6) crackle(context, input)
      else dropout(context, line)
      glitch()
    }, GLITCH_MIN_MS + Math.random() * GLITCH_SPAN_MS)
  }
  glitch()

  let quietFrom = 0
  return {
    input,
    sound(kind) {
      const now = context.currentTime
      if (now < quietFrom) return
      quietFrom = now + SYNTHS[kind](context, input, now) + SOUND_GAP_S
    },
    stop() {
      controller.abort()
      clearTimeout(timer)
      sources.forEach((source) => source.stop())
      line.disconnect()
    },
  }
}
