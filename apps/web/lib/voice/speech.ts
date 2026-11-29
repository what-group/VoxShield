import type { Speaker } from "@workspace/drill/types"

export type Remote = { player: HTMLAudioElement; lang: string; voice: Speaker }

const CLIP_TIMEOUT_MS = 6000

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

async function fetchClip(text: string, { lang, voice }: Remote, signal: AbortSignal): Promise<Blob> {
  const controller = new AbortController()
  const abort = () => controller.abort()
  const timer = setTimeout(abort, CLIP_TIMEOUT_MS)
  signal.addEventListener("abort", abort, { once: true })
  try {
    const query = new URLSearchParams({ lang, voice, text })
    const response = await fetch(`/api/speak?${query}`, { signal: controller.signal })
    if (!response.ok) throw new Error(String(response.status))
    return await response.blob()
  } finally {
    clearTimeout(timer)
    signal.removeEventListener("abort", abort)
  }
}

function play(player: HTMLAudioElement, clip: Blob, rate: number, signal: AbortSignal): Promise<boolean> {
  if (signal.aborted) return Promise.resolve(true)
  return new Promise((resolve) => {
    const source = URL.createObjectURL(clip)
    const done = (played: boolean) => {
      player.onended = null
      player.onerror = null
      signal.removeEventListener("abort", stop)
      URL.revokeObjectURL(source)
      resolve(played)
    }
    const stop = () => {
      player.pause()
      done(true)
    }
    signal.addEventListener("abort", stop, { once: true })
    player.onended = () => done(true)
    player.onerror = () => done(false)
    player.src = source
    player.defaultPlaybackRate = rate
    player.playbackRate = rate
    player.preservesPitch = true
    player.play().catch(() => done(signal.aborted))
  })
}

async function stream(text: string, rate: number, remote: Remote, signal: AbortSignal): Promise<boolean> {
  try {
    return await play(remote.player, await fetchClip(text, remote, signal), rate, signal)
  } catch {
    return signal.aborted
  }
}

export async function say(
  texts: string[],
  voice: SpeechSynthesisVoice | undefined,
  rate: number,
  signal: AbortSignal,
  remote?: Remote,
) {
  for (const text of texts) {
    if (signal.aborted) return
    if (remote && (await stream(text, rate, remote, signal))) continue
    if (signal.aborted) return
    if (voice) await utter(text, voice, rate, signal)
    else await wait(captionMs(text, rate), signal)
  }
}
