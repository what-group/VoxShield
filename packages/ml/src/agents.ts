import type { Speaker } from "@workspace/drill/types"
import voices from "../agents/voices.json" with { type: "json" }

export type Role = "caller" | "coach"

export const ROLES: readonly Role[] = ["caller", "coach"]
export const AGENT_LANGS: readonly string[] = voices.languages
export const TTS_MODEL = voices.model
export const CALLER_VOICES = { man: voices.caller, woman: voices.callerWoman }
export const SPEAKERS: Record<
  Speaker,
  { id: string; stability: number; similarityBoost: number }
> = {
  app: voices.coach,
  caller: voices.caller,
}
