import type { Speaker } from "@workspace/drill/types"
import { AGENT_LANGS, SPEAKERS, TTS_MODEL, type Role } from "@workspace/ml/agents"

const API = "https://api.elevenlabs.io/v1"
const TIMEOUT_MS = 8000

export function elevenKey(): string {
  return process.env.ELEVENLABS_API_KEY ?? ""
}

export function agentId(role: Role): string {
  const ids = { caller: process.env.ELEVENLABS_CALLER_AGENT_ID, coach: process.env.ELEVENLABS_COACH_AGENT_ID }
  return ids[role] ?? ""
}

export function agentLangs(): string[] {
  return elevenKey() && agentId("caller") && agentId("coach") ? [...AGENT_LANGS] : []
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

export async function conversationToken(role: Role): Promise<string> {
  const response = await call(`/convai/conversation/token?agent_id=${encodeURIComponent(agentId(role))}`)
  const data: unknown = await response.json()
  if (typeof data === "object" && data !== null && "token" in data && typeof data.token === "string") return data.token
  throw new Error("Unexpected token response")
}
