import { existsSync, readFileSync, writeFileSync } from "node:fs"
import { registerHooks } from "node:module"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"
import { ElevenLabsClient } from "@elevenlabs/elevenlabs-js"

const root = join(dirname(fileURLToPath(import.meta.url)), "..")
const WEB_ENV = join(root, "../../apps/web/.env.local")

registerHooks({
  resolve(specifier, context, next) {
    try {
      return next(specifier, context)
    } catch (error) {
      if (!specifier.startsWith(".")) throw error
      return next(`${specifier}.ts`, context)
    }
  },
})

if (existsSync(WEB_ENV)) process.loadEnvFile(WEB_ENV)

export const AGENT_IDS = {
  caller: "ELEVENLABS_CALLER_AGENT_ID",
  coach: "ELEVENLABS_COACH_AGENT_ID",
}

export const read = (path) => readFileSync(join(root, path), "utf8")
export const json = (path) => JSON.parse(read(path))

export function writeJson(path, value) {
  writeFileSync(join(root, path), JSON.stringify(value, null, 2) + "\n")
}

export function writeEnv(values) {
  const lines = existsSync(WEB_ENV)
    ? readFileSync(WEB_ENV, "utf8").split("\n").filter(Boolean)
    : []
  const kept = lines.filter((line) => !(line.split("=")[0] in values))
  const added = Object.entries(values)
    .filter(([, value]) => value)
    .map(([key, value]) => `${key}=${value}`)
  writeFileSync(WEB_ENV, [...kept, ...added].join("\n") + "\n", { mode: 0o600 })
}

export async function api(path) {
  const response = await fetch(`https://api.elevenlabs.io/v1${path}`, {
    headers: { "xi-api-key": process.env.ELEVENLABS_API_KEY },
  })
  if (!response.ok) throw new Error(`ElevenLabs ${response.status} on ${path}`)
  return response.json()
}

export function client() {
  const apiKey = process.env.ELEVENLABS_API_KEY
  if (!apiKey)
    throw new Error(
      "ELEVENLABS_API_KEY is not set. Add it to apps/web/.env.local"
    )
  return new ElevenLabsClient({ apiKey })
}
