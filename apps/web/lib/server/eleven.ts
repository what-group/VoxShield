import type { Speaker } from "@workspace/drill/types"
import { SPEAKERS, TTS_MODEL } from "@workspace/ml/agents"

const API = "https://api.elevenlabs.io/v1"
const TIMEOUT_MS = 8000

export function totalCharacterLimit(): number {
  return Number(process.env.ELEVENLABS_TOTAL_CREDIT_LIMIT) || 35_000
}

export function elevenKey(): string {
  return process.env.ELEVENLABS_API_KEY ?? ""
}

export function coachAgentId(): string {
  return process.env.ELEVENLABS_COACH_AGENT_ID ?? ""
}

export function isProduction(): boolean {
  const configured = process.env.IS_PRODUCTION?.trim().toLowerCase()
  if (configured !== undefined) return configured === "true"
  return process.env.NODE_ENV === "production"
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

export async function elevenSubscriptionUsage(): Promise<{ characterCount: number; resetAtUnix: number | null }> {
  const response = await call("/user/subscription")
  const data: unknown = await response.json()
  if (
    typeof data !== "object" ||
    data === null ||
    !("character_count" in data) ||
    typeof data.character_count !== "number"
  ) {
    throw new Error("Unexpected ElevenLabs subscription response")
  }
  return {
    characterCount: data.character_count,
    resetAtUnix:
      "next_character_count_reset_unix" in data && typeof data.next_character_count_reset_unix === "number"
        ? data.next_character_count_reset_unix
        : null,
  }
}

export async function elevenCharacterCount(): Promise<number> {
  return (await elevenSubscriptionUsage()).characterCount
}

export async function hasCharacterBudget(characters: number): Promise<boolean> {
  return (await elevenCharacterCount()) + characters <= totalCharacterLimit()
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

export async function voiceToken(): Promise<string> {
  const response = await call("/single-use-token/ttd_websocket", { method: "POST" })
  const data: unknown = await response.json()
  if (typeof data === "object" && data !== null && "token" in data && typeof data.token === "string") return data.token
  throw new Error("Unexpected token response")
}

export async function coachToken(): Promise<string> {
  const response = await call(`/convai/conversation/token?agent_id=${encodeURIComponent(coachAgentId())}`)
  const data: unknown = await response.json()
  if (typeof data === "object" && data !== null && "token" in data && typeof data.token === "string") return data.token
  throw new Error("Unexpected token response")
}
