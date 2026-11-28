export function voicesFor(lang: string): SpeechSynthesisVoice[] {
  if (typeof speechSynthesis === "undefined") return []
  const matching = speechSynthesis.getVoices().filter((voice) => voice.lang.toLowerCase().split(/[-_]/)[0] === lang)
  return [...new Map(matching.map((voice) => [voice.voiceURI, voice])).values()]
}

export function onVoicesChanged(listener: () => void): () => void {
  if (typeof speechSynthesis === "undefined") return () => {}
  speechSynthesis.addEventListener("voiceschanged", listener)
  return () => speechSynthesis.removeEventListener("voiceschanged", listener)
}

export function captionMs(text: string, rate: number): number {
  return Math.max(1500, (text.length * 70) / rate)
}

function wait(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve) => {
    const timer = setTimeout(resolve, ms)
    signal.addEventListener("abort", () => clearTimeout(timer), { once: true })
  })
}

function utter(text: string, voice: SpeechSynthesisVoice, rate: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve) => {
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.voice = voice
    utterance.lang = voice.lang
    utterance.rate = rate
    utterance.onend = () => resolve()
    utterance.onerror = () => resolve()
    signal.addEventListener("abort", () => speechSynthesis.cancel(), { once: true })
    speechSynthesis.speak(utterance)
  })
}

export async function say(texts: string[], voice: SpeechSynthesisVoice | undefined, rate: number, signal: AbortSignal) {
  for (const text of texts) {
    if (signal.aborted) return
    if (voice) await utter(text, voice, rate, signal)
    else await wait(captionMs(text, rate), signal)
  }
}
