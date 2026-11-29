import { execFileSync } from "node:child_process"
import { createHash } from "node:crypto"
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

import { speak, VOICES } from "./lib/eleven.mjs"

const root = join(dirname(fileURLToPath(import.meta.url)), "..")
const script = JSON.parse(readFileSync(join(root, "recordings/narration.json"), "utf8"))
const out = join(root, "film/assets/voice")
const raw = join(root, "recordings/.tts")
mkdirSync(out, { recursive: true })
mkdirSync(raw, { recursive: true })
const lockFile = join(root, "recordings/voices.lock.json")
const lock = existsSync(lockFile) ? JSON.parse(readFileSync(lockFile, "utf8")) : {}

const hash = (...parts) => createHash("sha1").update(parts.join("\u0000")).digest("hex").slice(0, 12)
const seconds = (file) =>
  Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file]).toString().trim())

const timeline = {}
for (const { id, lines } of script) {
  const text = lines.map((line) => line.hi).join(" ")
  const voice = VOICES.narrator
  const key = hash(VOICES.model, voice.id, JSON.stringify(voice.settings), text)
  const mp3 = join(raw, `${id}.mp3`)
  const timing = join(raw, `${id}.words.json`)
  if (lock[id] !== key || !existsSync(mp3) || !existsSync(timing)) {
    await speak({ role: "narrator", text, lang: "hi", file: mp3, timing })
    lock[id] = key
    writeFileSync(lockFile, JSON.stringify(lock, null, 2) + "\n")
  }
  const file = join(out, `${id}.wav`)
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", mp3, "-af", "highpass=f=70,loudnorm=I=-16:TP=-1.5", "-ar", "48000", "-ac", "1", file])
  const words = JSON.parse(readFileSync(timing, "utf8"))
  let index = 0
  const captions = lines.map((line) => {
    const start = words[index]?.start ?? 0
    index += line.hi.split(/\s+/).filter(Boolean).length
    return { start: Math.round(start * 100) / 100, en: line.en }
  })
  timeline[id] = { duration: seconds(file), captions }
  console.log(`${id} ${timeline[id].duration.toFixed(1)}s`)
}

writeFileSync(join(root, "src/score/narration.json"), JSON.stringify(timeline, null, 2) + "\n")
