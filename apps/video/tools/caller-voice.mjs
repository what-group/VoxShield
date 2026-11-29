import { execFileSync } from "node:child_process"
import { createHash } from "node:crypto"
import { existsSync, readFileSync, writeFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

import { speak, VOICES } from "./lib/eleven.mjs"

const root = join(dirname(fileURLToPath(import.meta.url)), "..")
const PHONE_LINE = "highpass=f=320,lowpass=f=3300,acompressor=threshold=-22dB:ratio=3:attack=5:release=80,loudnorm=I=-18:TP=-2"
const TRIM = "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse"
const raw = join(root, "recordings/.tts")
const lockFile = join(root, "recordings/voices.lock.json")
const lock = existsSync(lockFile) ? JSON.parse(readFileSync(lockFile, "utf8")) : {}
const liveFile = join(root, "src/score/live.json")
const live = JSON.parse(readFileSync(liveFile, "utf8"))

const hash = (...parts) => createHash("sha1").update(parts.join("\u0000")).digest("hex").slice(0, 12)
const seconds = (file) =>
  Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file]).toString().trim())

const lines = readFileSync(join(root, "recordings/caller-lines.txt"), "utf8")
  .split("\n")
  .filter((line) => line.trim() && !line.startsWith("#"))
  .map((line) => {
    const [id, role, lang, ...text] = line.split("\t")
    return { id, role, lang, text: text.join("\t").trim() }
  })

for (const { id, role, lang, text } of lines) {
  const voice = VOICES[role]
  if (!voice) throw new Error(`no ${role} voice in recordings/voices.json`)
  const key = hash(VOICES.model, voice.id, JSON.stringify(voice.settings), lang, text)
  const mp3 = join(raw, `${id}.mp3`)
  if (lock[`voice-${id}`] !== key || !existsSync(mp3)) {
    await speak({ role, text, lang, file: mp3 })
    lock[`voice-${id}`] = key
    writeFileSync(lockFile, JSON.stringify(lock, null, 2) + "\n")
  }
  const file = join(root, "film/assets/call", `${id}.wav`)
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", mp3, "-af", `${TRIM},${PHONE_LINE}`, "-ar", "48000", "-ac", "1", file])
  const turn = live[id.replace(/-\d+$/, "")]?.find((item) => item.id === id)
  if (!turn) throw new Error(`no ${id} in src/score/live.json`)
  turn.text = text
  turn.duration = seconds(file)
  console.log(`${id} ${role} ${turn.duration.toFixed(1)}s`)
}

writeFileSync(liveFile, JSON.stringify(live, null, 2) + "\n")
