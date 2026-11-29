import type { Session } from "@google/genai"

import { OPENING } from "@workspace/ml/cues"
import type { Grant } from "@/lib/grant"
import type { CallHandlers } from "@/lib/voice/agent"
import { captureMic } from "@/lib/voice/capture"
import { liveTurns } from "@/lib/voice/live-turns"
import { pcmPlayer } from "@/lib/voice/playback"

const MAX_CALL_MS = 180_000

export async function dialGemini(
  grant: Extract<Grant, { provider: "gemini" }>,
  speakers: AudioContext,
  output: AudioNode,
  mic: MediaStream,
  handlers: CallHandlers,
): Promise<() => void> {
  const { GoogleGenAI } = await import("@google/genai")
  const ai = new GoogleGenAI({ apiKey: grant.token, httpOptions: { apiVersion: grant.apiVersion } })
  let session: Session | null = null
  const player = pcmPlayer(speakers, output, (talking) => {
    handlers.talking(talking)
    if (!talking) turns.drained()
  })
  const turns = liveTurns(
    handlers,
    {
      cue: (text) => session?.sendRealtimeInput({ text }),
      answer: (id, name) => session?.sendToolResponse({ functionResponses: [{ id, name, response: { result: "noted" } }] }),
    },
    player,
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
  return close
}
