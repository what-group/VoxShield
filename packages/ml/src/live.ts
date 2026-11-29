import type { Config } from "@workspace/drill/machine"
import type { LanguagePack } from "@workspace/drill/types"
import gemini from "../agents/gemini.json" with { type: "json" }
import { CALLER_PROMPT } from "./prompts"
import { callerSession } from "./session"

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

export function fill(
  template: string,
  variables: Record<string, string>
): string {
  return template.replace(
    /\{\{(\w+)\}\}/g,
    (_, name: string) => variables[name] ?? ""
  )
}

export function liveCaller(
  config: Pick<Config, "script" | "slow">,
  pack: LanguagePack,
  seed: number
) {
  const { dynamicVariables } = callerSession(config, pack, seed)
  return {
    apiVersion: gemini.apiVersion,
    model: gemini.model,
    config: {
      responseModalities: ["AUDIO"],
      systemInstruction: fill(CALLER_PROMPT, dynamicVariables),
      speechConfig: {
        voiceConfig: { prebuiltVoiceConfig: { voiceName: gemini.voice } },
      },
      realtimeInputConfig: {
        automaticActivityDetection: { silenceDurationMs: gemini.silenceMs },
      },
      inputAudioTranscription: {},
      outputAudioTranscription: {},
      tools: [{ functionDeclarations: [VERDICT_TOOL] }],
    },
  }
}
