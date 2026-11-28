import { createHash } from "node:crypto"
import { execFileSync } from "node:child_process"
import { existsSync, readFileSync, writeFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

import { speak, VOICES } from "./lib/eleven.mjs"

const root = join(dirname(fileURLToPath(import.meta.url)), "..")
const lines = JSON.parse(readFileSync(join(root, "recordings/narration.json"), "utf8"))
const folder = join(root, "film/assets/voice")
const lockFile = join(root, "recordings/voices.lock.json")
const lock = existsSync(lockFile) ? JSON.parse(readFileSync(lockFile, "utf8")) : {}
const hash = (...parts) => createHash("sha1").update(parts.join("\u0000")).digest("hex").slice(0, 12)

const durations = {}
const words = {}
for (const { id, text } of lines) {
  const mp3 = join(folder, `${id}.mp3`)
  const wav = join(folder, `${id}.wav`)
  const timing = join(folder, `${id}.words.json`)
  const key = hash(VOICES.model, VOICES.narrator.id, JSON.stringify(VOICES.narrator.settings), text)
  if (lock[id] !== key || !existsSync(wav)) {
    await speak({ role: "narrator", text, file: mp3, timing })
    execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", mp3, "-af", "loudnorm=I=-16:TP=-1.5", "-ar", "48000", "-ac", "1", wav])
    execFileSync("rm", [mp3])
    lock[id] = key
    writeFileSync(lockFile, JSON.stringify(lock, null, 2) + "\n")
  }
  durations[id] = Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", wav]).toString().trim())
  words[id] = JSON.parse(readFileSync(timing, "utf8")).map(({ text, start, end }) => ({ text, start, end }))
}

writeFileSync(join(root, "src/score/narration.json"), JSON.stringify(durations, null, 2) + "\n")
writeFileSync(join(root, "src/score/words.json"), JSON.stringify(words) + "\n")
for (const [id, list] of Object.entries(words)) console.log(id, list.map((word, index) => `${index}:${word.text}`).join(" "))
