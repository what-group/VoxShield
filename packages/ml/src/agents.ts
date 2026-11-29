import voices from "../agents/voices.json" with { type: "json" }

export type Role = "caller" | "coach"
export type Voice = "app" | "caller"

export const ROLES: readonly Role[] = ["caller", "coach"]
export const AGENT_LANGS: readonly string[] = voices.languages
export const TTS_MODEL = voices.model
export const VOICE_IDS: Record<Voice, string> = {
  app: voices.coach.id,
  caller: voices.caller.id,
}
