import type { Config } from "@workspace/drill/machine"
import type { LanguagePack } from "@workspace/drill/types"
import gemini from "../agents/gemini.json" with { type: "json" }
import { CALLER_PROMPT } from "./prompts"
import { callerVariables } from "./session"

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

export function liveCaller(
  config: Pick<Config, "script" | "slow">,
  pack: LanguagePack,
  seed: number
) {
  const variables = callerVariables(config, pack, seed)
  return {
    apiVersion: gemini.apiVersion,
    model: gemini.model,
    config: {
      responseModalities: ["AUDIO"],
      systemInstruction: fill(CALLER_PROMPT, variables),
      speechConfig: {
        voiceConfig: { prebuiltVoiceConfig: { voiceName: gemini.voice } },
      },
      realtimeInputConfig: {
        automaticActivityDetection: { silenceDurationMs: gemini.silenceMs },
      },
      inputAudioTranscription: {},
      outputAudioTranscription: {},
      tools: [{ functionDeclarations: [VERDICT_TOOL, SEND_TOOL] }],
    },
  }
}
