import { GoogleGenAI, type LiveConnectConfig } from "@google/genai"

import type { Config } from "@workspace/drill/machine"
import type { LanguagePack } from "@workspace/drill/types"
import { AGENT_LANGS } from "@workspace/ml/agents"
import { LIVE_LANGS, liveCaller } from "@workspace/ml/live"
import type { Grant } from "@/lib/grant"
import { agentId, elevenKey } from "@/lib/server/eleven"

const TOKEN_MS = 10 * 60_000
const OPEN_MS = 2 * 60_000
const TIMEOUT_MS = 8000

export function geminiKey(): string {
  return process.env.GEMINI_API_KEY ?? ""
}

export function callerProvider(): Grant["provider"] | null {
  if (geminiKey()) return "gemini"
  return elevenKey() && agentId("caller") ? "elevenlabs" : null
}

export function callerLangs(): string[] {
  const provider = callerProvider()
  if (!provider) return []
  return [...(provider === "gemini" ? LIVE_LANGS : AGENT_LANGS)]
}

export function coachLangs(): string[] {
  return elevenKey() && agentId("coach") ? [...AGENT_LANGS] : []
}

export async function geminiGrant(config: Pick<Config, "script" | "slow">, pack: LanguagePack): Promise<Grant> {
  const { apiVersion, model, config: setup } = liveCaller(config, pack, Math.floor(Math.random() * 2 ** 32))
  const ai = new GoogleGenAI({ apiKey: geminiKey(), httpOptions: { apiVersion, timeout: TIMEOUT_MS } })
  const now = Date.now()
  const { name } = await ai.authTokens.create({
    config: {
      uses: 1,
      expireTime: new Date(now + TOKEN_MS).toISOString(),
      newSessionExpireTime: new Date(now + OPEN_MS).toISOString(),
      liveConnectConstraints: { model, config: setup as LiveConnectConfig },
    },
  })
  if (!name) throw new Error("Gemini returned no token")
  return { provider: "gemini", token: name, model, apiVersion }
}
