import { existsSync, readFileSync, writeFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

const root = join(dirname(fileURLToPath(import.meta.url)), "../..")
const API = "https://api.elevenlabs.io/v1"

if (existsSync(join(root, ".env"))) process.loadEnvFile(join(root, ".env"))

export const VOICES = JSON.parse(readFileSync(join(root, "recordings/voices.json"), "utf8"))

function key() {
  const value = process.env.ELEVENLABS_API_KEY
  if (!value) throw new Error("ELEVENLABS_API_KEY is not set. Add it to apps/video/.env (see .env.example).")
  return value
}

async function call(path, init = {}) {
  const response = await fetch(`${API}${path}`, {
    ...init,
    headers: { "xi-api-key": key(), "content-type": "application/json", ...init.headers },
  })
  if (!response.ok) {
    const body = await response.text()
    throw new Error(`ElevenLabs ${response.status} on ${path.split("?")[0]}: ${body.slice(0, 300)}`)
  }
  return response.json()
}

export async function sharedVoices(query) {
  const params = new URLSearchParams({ page_size: "100", ...query })
  const { voices } = await call(`/shared-voices?${params}`)
  return voices
}

export async function ensureVoice(role) {
  const voice = VOICES[role]
  if (!voice) throw new Error(`no ${role} voice in recordings/voices.json`)
  if (!voice.owner) return voice.id
  const { voices } = await call("/voices?show_legacy=false")
  const name = `VoxShield ${role} ${voice.name}`
  const owned = voices.find((item) => item.voice_id === voice.id || item.name === name)
  if (owned) return owned.voice_id
  const added = await call(`/voices/add/${voice.owner}/${voice.id}`, {
    method: "POST",
    body: JSON.stringify({ new_name: name }),
  })
  return added.voice_id
}

function words(alignment) {
  const list = []
  let current = null
  alignment.characters.forEach((character, index) => {
    const start = alignment.character_start_times_seconds[index]
    const end = alignment.character_end_times_seconds[index]
    if (/\s/.test(character)) {
      if (current) list.push(current)
      current = null
      return
    }
    if (!current) current = { text: "", start, end }
    current.text += character
    current.end = end
  })
  if (current) list.push(current)
  return list
}

export async function speak({ role, text, lang = "en", file, timing, before, after }) {
  const voice = await ensureVoice(role)
  const settings = VOICES[role].settings ?? { stability: 0.45, similarity_boost: 0.8 }
  const body = {
    text,
    model_id: VOICES.model,
    voice_settings: settings,
    apply_text_normalization: "auto",
    ...(lang === "en" ? {} : { language_code: lang }),
    ...(before ? { previous_text: before } : {}),
    ...(after ? { next_text: after } : {}),
  }
  const result = await call(`/text-to-speech/${voice}/with-timestamps?output_format=mp3_44100_128`, {
    method: "POST",
    body: JSON.stringify(body),
  })
  writeFileSync(file, Buffer.from(result.audio_base64, "base64"))
  if (timing) writeFileSync(timing, JSON.stringify(words(result.alignment ?? result.normalized_alignment), null, 2) + "\n")
}
