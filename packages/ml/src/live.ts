import type { Config } from "@workspace/drill/machine"
import type { LanguagePack } from "@workspace/drill/types"
import gemini from "../agents/gemini.json" with { type: "json" }
import { CALLER_PROMPT } from "./prompts"
import { callerGender } from "./cast"
import { scenarioFor } from "./scenarios"
import { callerVariables, type CallContext } from "./session"

const SLOW_SILENCE = 1.6

export const LIVE_LANGS: readonly string[] = gemini.languages

export const VERDICT_TOOL = {
  name: "verdict",
  description: "Report what the person has clearly decided during the call",
  parametersJsonSchema: {
    type: "object",
    properties: { kind: { type: "string", enum: ["refused", "complied"] } },
    required: ["kind"],
  },
}

export const SOUNDS = ["typing", "hold", "office", "phone", "street"] as const
export type Sound = (typeof SOUNDS)[number]

export function isSound(value: unknown): value is Sound {
  return typeof value === "string" && (SOUNDS as readonly string[]).includes(value)
}

export const SOUND_TOOL = {
  name: "sound",
  description:
    "Play a short background sound on your side of the line, at the moment it fits what you are saying",
  parametersJsonSchema: {
    type: "object",
    properties: { kind: { type: "string", enum: [...SOUNDS] } },
    required: ["kind"],
  },
}

export const SEND_TOOL = {
  name: "send_message",
  description:
    "Put the code, link or payment request you just promised onto the person's phone, at the moment you say you are sending it",
}

export function fill(
  template: string,
  variables: Record<string, string>
): string {
  return template.replace(
    /\{\{(\w+)\}\}/g,
    (_, name: string) => variables[name] ?? ""
  )
}

export function geminiVoice(seed: number): string {
  const list = gemini.voices[callerGender(seed)]
  return list[(seed >>> 9) % list.length] ?? list[0] ?? "Charon"
}

export function liveCaller(
  config: Pick<Config, "script" | "slow">,
  pack: LanguagePack,
  seed: number,
  context: CallContext = {}
) {
  const variables = callerVariables(config, pack, seed, context)
  return {
    apiVersion: gemini.apiVersion,
    model: gemini.model,
    scenario: scenarioFor(config.script, seed, context.avoid).id,
    gender: callerGender(seed),
    config: {
      responseModalities: ["AUDIO"],
      temperature: gemini.temperature,
      systemInstruction: fill(CALLER_PROMPT, variables),
      speechConfig: {
        voiceConfig: { prebuiltVoiceConfig: { voiceName: geminiVoice(seed) } },
      },
      realtimeInputConfig: {
        automaticActivityDetection: { silenceDurationMs: config.slow ? Math.round(gemini.silenceMs * SLOW_SILENCE) : gemini.silenceMs },
      },
      inputAudioTranscription: {},
      outputAudioTranscription: {},
      tools: [{ functionDeclarations: [VERDICT_TOOL, SEND_TOOL, SOUND_TOOL] }],
    },
  }
}
