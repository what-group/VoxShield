import { execFileSync } from "node:child_process"
import { createHash } from "node:crypto"
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

import { speak, VOICES } from "./lib/eleven.mjs"

const root = join(dirname(fileURLToPath(import.meta.url)), "..")
const script = JSON.parse(readFileSync(join(root, "recordings/narration.json"), "utf8"))
const out = join(root, "film/assets/voice")
const voices = out
const LEAD = "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-55dB,areverse,apad=pad_dur=0.12"
const SPILL = 0.3
const BREATH = 0.15
const MAX_TEMPO = 1.3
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
  const duration = seconds(file)
  const english = []
  for (const [index, line] of lines.entries()) {
    const lineId = `${id}-en-${index}`
    const enVoice = VOICES.narratorEn
    const before = lines.slice(0, index).map((item) => item.en).join(" ")
    const after = lines.slice(index + 1).map((item) => item.en).join(" ")
    const enKey = hash(VOICES.model, enVoice.id, JSON.stringify(enVoice.settings), before, line.en, after)
    const enMp3 = join(raw, `${lineId}.mp3`)
    if (lock[lineId] !== enKey || !existsSync(enMp3)) {
      await speak({ role: "narratorEn", text: line.en, lang: "en", file: enMp3, before, after })
      lock[lineId] = enKey
      writeFileSync(lockFile, JSON.stringify(lock, null, 2) + "\n")
    }
    const slot = (captions[index + 1]?.start ?? duration + SPILL) - captions[index].start
    const trimmed = join(raw, `${lineId}.trim.wav`)
    execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", enMp3, "-af", LEAD, "-ar", "48000", "-ac", "1", trimmed])
    const natural = seconds(trimmed)
    const tempo = Math.min(MAX_TEMPO, Math.max(1, natural / (slot - BREATH)))
    const out = join(voices, `${lineId}.wav`)
    const fitted = natural / tempo
    execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", trimmed, "-af", `atempo=${tempo.toFixed(3)},highpass=f=70,loudnorm=I=-16:TP=-1.5,afade=t=in:d=0.03,afade=t=out:st=${Math.max(0, fitted - 0.18).toFixed(3)}:d=0.18`, "-ar", "48000", "-ac", "1", out])
    english.push({ start: captions[index].start, id: lineId, duration: seconds(out) })
    if (tempo > 1.01) console.log(`  ${lineId} sped up ${tempo.toFixed(2)}x to fit ${slot.toFixed(1)}s`)
  }
  timeline[id] = { duration, captions, english }
  console.log(`${id} ${duration.toFixed(1)}s`)
}

writeFileSync(join(root, "src/score/narration.json"), JSON.stringify(timeline, null, 2) + "\n")
