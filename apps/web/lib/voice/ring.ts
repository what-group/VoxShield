const PATTERN = [
  [0, 0.4],
  [0.6, 1.0],
] as const

export function ring(context: AudioContext, ms: number, signal: AbortSignal): Promise<void> {
  const gain = context.createGain()
  gain.gain.value = 0
  gain.connect(context.destination)
  const tones = [400, 450].map((frequency) => {
    const oscillator = context.createOscillator()
    oscillator.frequency.value = frequency
    oscillator.connect(gain)
    oscillator.start()
    return oscillator
  })
  const now = context.currentTime
  for (const [on, off] of PATTERN) {
    gain.gain.setValueAtTime(0.15, now + on)
    gain.gain.setValueAtTime(0, now + off)
  }
  return new Promise((resolve) => {
    let stopped = false
    const stop = () => {
      if (stopped) return
      stopped = true
      clearTimeout(timer)
      if (context.state !== "closed") tones.forEach((tone) => tone.stop())
      gain.disconnect()
      resolve()
    }
    const timer = setTimeout(stop, ms)
    signal.addEventListener("abort", stop, { once: true })
  })
}
