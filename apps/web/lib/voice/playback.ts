const RATE = 24000
const LEAD_S = 0.05

export type Player = { play: (data: string) => void; flush: () => void }

export function decodePcm(data: string): Float32Array<ArrayBuffer> {
  const bytes = Uint8Array.from(atob(data), (char) => char.charCodeAt(0))
  return Float32Array.from(new Int16Array(bytes.buffer, 0, bytes.length >> 1), (sample) => sample / 0x8000)
}

export function pcmPlayer(context: AudioContext, output: AudioNode, talking: (talking: boolean) => void): Player {
  const live = new Set<AudioBufferSourceNode>()
  let next = 0
  return {
    play(data) {
      const samples = decodePcm(data)
      if (samples.length === 0) return
      const buffer = context.createBuffer(1, samples.length, RATE)
      buffer.copyToChannel(samples, 0)
      const source = context.createBufferSource()
      source.buffer = buffer
      source.connect(output)
      next = Math.max(next, context.currentTime + LEAD_S)
      source.start(next)
      next += buffer.duration
      if (live.size === 0) talking(true)
      live.add(source)
      source.onended = () => {
        if (live.delete(source) && live.size === 0) talking(false)
      }
    },
    flush() {
      const playing = [...live]
      live.clear()
      playing.forEach((source) => source.stop())
      next = 0
      if (playing.length > 0) talking(false)
    },
  }
}
