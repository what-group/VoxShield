import type { Session } from "@google/genai"

import { OPENING } from "@workspace/ml/cues"
import { parseVoice, type CallerVoice, type Grant } from "@/lib/grant"
import type { CallHandlers } from "@/lib/voice/agent"
import { captureMic } from "@/lib/voice/capture"
import { liveTurns } from "@/lib/voice/live-turns"
import { pcmPlayer } from "@/lib/voice/playback"
import { elevenVoice } from "@/lib/voice/tts"

const MAX_CALL_MS = 180_000

export type LiveCall = { close: () => void; cue: (text: string) => void }

function voiceOptions(first: CallerVoice, onLost: () => void) {
  const renew = async () => {
    const response = await fetch("/api/agent/voice", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lang: first.lang, voiceId: first.voiceId }),
    })
    if (!response.ok) return null
    const { voice } = (await response.json()) as { voice?: unknown }
    return parseVoice(voice)
  }
  return { renew, onLost, log: (text: string) => console.info(text) }
}

export async function dialGemini(
  grant: Extract<Grant, { provider: "gemini" }>,
  speakers: AudioContext,
  output: AudioNode,
  mic: MediaStream,
  handlers: CallHandlers,
): Promise<LiveCall> {
  const { GoogleGenAI } = await import("@google/genai")
  const ai = new GoogleGenAI({ apiKey: grant.token, httpOptions: { apiVersion: grant.apiVersion } })
  let session: Session | null = null
  const player = pcmPlayer(speakers, output, (talking) => {
    handlers.talking(talking)
    if (talking) return
    turns.drained()
    handlers.quiet()
  })
  const voice = grant.voice ? elevenVoice(grant.voice, player, voiceOptions(grant.voice, () => handlers.failed())) : null
  if (!voice) console.info("The caller speaks in Gemini's voice for this whole call")
  const turns = liveTurns(
    handlers,
    {
      cue: (text) => session?.sendRealtimeInput({ text }),
      answer: (id, name, result) => session?.sendToolResponse({ functionResponses: [{ id, name, response: { result } }] }),
    },
    player,
    voice,
  )
  session = await ai.live.connect({
    model: grant.model,
    callbacks: { onmessage: turns.message, onerror: () => handlers.failed(), onclose: () => handlers.ended() },
  })
  let release = () => {}
  const limit = setTimeout(handlers.ended, MAX_CALL_MS)
  const close = () => {
    clearTimeout(limit)
    turns.stop()
    release()
    player.flush()
    session?.close()
  }
  try {
    release = await captureMic(mic, (data, mimeType) => session?.sendRealtimeInput({ audio: { data, mimeType } }))
  } catch (error) {
    close()
    throw error
  }
  session.sendRealtimeInput({ text: OPENING })
  return { close, cue: (text) => session?.sendRealtimeInput({ text }) }
}
