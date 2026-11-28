import { RECORD_MAX_MS } from "@workspace/drill/constants"

type Alternative = { transcript: string }
type ResultEvent = { results: ArrayLike<ArrayLike<Alternative> & { isFinal: boolean }> }
type ErrorEvent = { error: string }

type Recognition = {
  lang: string
  continuous: boolean
  interimResults: boolean
  maxAlternatives: number
  onresult: ((event: ResultEvent) => void) | null
  onerror: ((event: ErrorEvent) => void) | null
  onspeechstart: (() => void) | null
  onend: (() => void) | null
  start: () => void
  stop: () => void
  abort: () => void
}

type RecognitionClass = new () => Recognition

export type Engine = "wispr" | "browser"
export type Recognized = { heard: (text: string) => void; silence: () => void; lost: () => void }
export type Listening = { cancel: () => void }

const INDIAN = new Set(["as", "bn", "en", "gu", "hi", "kn", "ml", "mr", "ne", "or", "pa", "sa", "sd", "ta", "te", "ur"])
const LOST = new Set(["not-allowed", "service-not-allowed", "audio-capture", "network", "language-not-supported"])

function recognitionClass(): RecognitionClass | null {
  if (typeof window === "undefined") return null
  const scope = window as unknown as { SpeechRecognition?: RecognitionClass; webkitSpeechRecognition?: RecognitionClass }
  return scope.SpeechRecognition ?? scope.webkitSpeechRecognition ?? null
}

export function canRecognize(): boolean {
  return recognitionClass() !== null
}

export function speechTag(lang: string): string {
  return INDIAN.has(lang) ? `${lang}-IN` : lang
}

export function recognize(lang: string, noSpeechMs: number, on: Recognized): Listening {
  const Class = recognitionClass()
  if (!Class) {
    on.lost()
    return { cancel: () => {} }
  }
  const recognition = new Class()
  recognition.lang = speechTag(lang)
  recognition.continuous = false
  recognition.interimResults = false
  recognition.maxAlternatives = 1

  let open = true
  let text = ""
  let timer = setTimeout(() => recognition.abort(), noSpeechMs)

  const finish = (outcome: () => void) => {
    if (!open) return
    open = false
    clearTimeout(timer)
    outcome()
  }

  recognition.onspeechstart = () => {
    clearTimeout(timer)
    timer = setTimeout(() => recognition.stop(), RECORD_MAX_MS)
  }
  recognition.onresult = (event) => {
    text = Array.from(event.results)
      .map((result) => result[0]?.transcript ?? "")
      .join(" ")
      .trim()
  }
  recognition.onerror = (event) => {
    if (LOST.has(event.error)) finish(on.lost)
  }
  recognition.onend = () => finish(() => (text ? on.heard(text) : on.silence()))

  try {
    recognition.start()
  } catch {
    finish(on.lost)
  }

  return {
    cancel: () => {
      open = false
      clearTimeout(timer)
      recognition.abort()
    },
  }
}
