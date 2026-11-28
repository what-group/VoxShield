import { DICTIONARY } from "@workspace/drill/constants"

const ENDPOINT = "https://platform-api.wisprflow.ai/api/v1/dash/api"

export function wisprBody(audio: string, lang: string) {
  return { audio, language: [lang], context: { dictionary_context: DICTIONARY } }
}

function textOf(data: unknown): string {
  if (typeof data === "object" && data !== null && "text" in data && typeof data.text === "string") return data.text
  throw new Error("Unexpected transcription response")
}

export async function transcribe(audio: string, lang: string, signal?: AbortSignal): Promise<string> {
  const key = process.env.WISPR_API_KEY
  if (!key) throw new Error("Transcription is not configured")
  const response = await fetch(ENDPOINT, {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify(wisprBody(audio, lang)),
    cache: "no-store",
    signal,
  })
  if (!response.ok) throw new Error(`Transcription failed with ${response.status}`)
  return textOf(await response.json())
}
