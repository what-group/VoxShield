export type CallerVoice = {
  token: string
  voiceId: string
  model: string
  lang: string
  stability: number
  similarityBoost: number
  chars: number
}

export type Grant =
  | { provider: "gemini"; token: string; model: string; apiVersion: string; scenario: string; voice: CallerVoice | null }
  | { provider: "elevenlabs"; token: string }

export function parseVoice(value: unknown): CallerVoice | null {
  if (typeof value !== "object" || value === null) return null
  const voice = value as Record<string, unknown>
  const texts = ["token", "voiceId", "model", "lang"].every((key) => typeof voice[key] === "string")
  const numbers = ["stability", "similarityBoost", "chars"].every((key) => typeof voice[key] === "number")
  return texts && numbers ? (value as CallerVoice) : null
}

export function parseGrant(data: unknown): Grant {
  if (typeof data === "object" && data !== null && "provider" in data && "token" in data) {
    const { provider, token } = data
    if (typeof token === "string" && provider === "elevenlabs") return { provider, token }
    if (typeof token === "string" && provider === "gemini" && "model" in data && "apiVersion" in data) {
      const { model, apiVersion } = data
      const scenario = "scenario" in data && typeof data.scenario === "string" ? data.scenario : "live"
      const voice = "voice" in data ? parseVoice(data.voice) : null
      if (typeof model === "string" && typeof apiVersion === "string")
        return { provider, token, model, apiVersion, scenario, voice }
    }
  }
  throw new Error("Unexpected call grant")
}
