import { GoogleGenAI, type LiveConnectConfig } from "@google/genai"

import type { Config } from "@workspace/drill/machine"
import type { LanguagePack } from "@workspace/drill/types"
import { AGENT_LANGS, CALLER_VOICES, TTS_MODEL } from "@workspace/ml/agents"
import type { Gender } from "@workspace/drill/profile"
import { LIVE_LANGS, liveCaller } from "@workspace/ml/live"
import type { CallContext } from "@workspace/ml/session"
import type { CallerVoice, Grant } from "@/lib/grant"
import { releaseProductionCharacters, reserveProductionCharacters } from "@/lib/server/credit-usage"
import { coachAgentId, elevenKey, elevenSubscriptionUsage, isProduction, totalCharacterLimit, voiceToken } from "@/lib/server/eleven"

const TOKEN_MS = 10 * 60_000
const OPEN_MS = 2 * 60_000
const TIMEOUT_MS = 8000
const MONTH_S = 30 * 86_400
export const CALL_CHARS = 2500

export function geminiKey(): string {
  return process.env.GEMINI_API_KEY ?? ""
}

export function callerLangs(): string[] {
  return geminiKey() ? [...LIVE_LANGS] : []
}

export function coachLangs(): string[] {
  return elevenKey() && coachAgentId() ? [...AGENT_LANGS] : []
}

export function voiceWanted(lang: string): boolean {
  return Boolean(elevenKey()) && AGENT_LANGS.includes(lang) && process.env.CALLER_VOICE !== "gemini"
}

export function genderOfVoice(voiceId: string): Gender | null {
  if (voiceId === CALLER_VOICES.man.id) return "man"
  if (voiceId === CALLER_VOICES.woman.id) return "woman"
  return null
}

export async function callerVoice(lang: string, gender: Gender = "man"): Promise<CallerVoice | null> {
  if (!voiceWanted(lang)) return null
  try {
    const usage = await elevenSubscriptionUsage()
    if (usage.characterCount + CALL_CHARS > totalCharacterLimit()) {
      console.warn("The caller speaks in Gemini's voice: the ElevenLabs total credit limit is reached")
      return null
    }
    const reset = usage.resetAtUnix ?? Math.floor(Date.now() / 1000) + MONTH_S
    if (isProduction() && !(await reserveProductionCharacters(CALL_CHARS, reset))) {
      console.warn("The caller speaks in Gemini's voice: the ElevenLabs production credit limit is reached")
      return null
    }
    const { id: voiceId, stability, similarityBoost } = CALLER_VOICES[gender]
    return { token: await voiceToken(), voiceId, model: TTS_MODEL, lang, stability, similarityBoost, chars: CALL_CHARS }
  } catch (error) {
    console.error(error)
    return null
  }
}

export async function geminiGrant(
  config: Pick<Config, "script" | "slow">,
  pack: LanguagePack,
  context: CallContext = {},
): Promise<Grant> {
  const { apiVersion, model, scenario, gender, config: setup } = liveCaller(config, pack, Math.floor(Math.random() * 2 ** 32), context)
  const voice = callerVoice(pack.lang, gender)
  const ai = new GoogleGenAI({ apiKey: geminiKey(), httpOptions: { apiVersion, timeout: TIMEOUT_MS } })
  const now = Date.now()
  try {
    const { name } = await ai.authTokens.create({
      config: {
        uses: 1,
        expireTime: new Date(now + TOKEN_MS).toISOString(),
        newSessionExpireTime: new Date(now + OPEN_MS).toISOString(),
        liveConnectConstraints: { model, config: setup as LiveConnectConfig },
      },
    })
    if (!name) throw new Error("Gemini returned no token")
    return { provider: "gemini", token: name, model, apiVersion, scenario, voice: await voice }
  } catch (error) {
    const unused = await voice
    if (unused && isProduction()) await releaseProductionCharacters(unused.chars).catch(() => {})
    throw error
  }
}
