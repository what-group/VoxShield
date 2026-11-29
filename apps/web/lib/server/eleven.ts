import type { Speaker } from "@workspace/drill/types"
import { SPEAKERS, TTS_MODEL } from "@workspace/ml/agents"

const API = "https://api.elevenlabs.io/v1"
const TIMEOUT_MS = 8000

export function elevenKey(): string {
  return process.env.ELEVENLABS_API_KEY ?? ""
}

export function coachAgentId(): string {
  return process.env.ELEVENLABS_COACH_AGENT_ID ?? ""
}

async function call(path: string, init: RequestInit = {}): Promise<Response> {
  const response = await fetch(`${API}${path}`, {
    ...init,
    headers: { "xi-api-key": elevenKey(), "Content-Type": "application/json" },
    cache: "no-store",
    signal: AbortSignal.timeout(TIMEOUT_MS),
  })
  if (!response.ok) throw new Error(`ElevenLabs failed with ${response.status}`)
  return response
}

export async function synthesise(text: string, lang: string, speaker: Speaker): Promise<ArrayBuffer> {
  const { id, stability, similarityBoost } = SPEAKERS[speaker]
  const response = await call(`/text-to-speech/${id}?output_format=mp3_44100_64`, {
    method: "POST",
    body: JSON.stringify({
      text,
      model_id: TTS_MODEL,
      voice_settings: { stability, similarity_boost: similarityBoost },
      ...(lang === "en" ? {} : { language_code: lang }),
    }),
  })
  return response.arrayBuffer()
}

export async function coachToken(): Promise<string> {
  const response = await call(`/convai/conversation/token?agent_id=${encodeURIComponent(coachAgentId())}`)
  const data: unknown = await response.json()
  if (typeof data === "object" && data !== null && "token" in data && typeof data.token === "string") return data.token
  throw new Error("Unexpected token response")
}
