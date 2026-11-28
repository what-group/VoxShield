import { execFileSync } from "node:child_process"
import { createHash } from "node:crypto"
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

import { speak as tts, VOICES } from "./lib/eleven.mjs"

const root = join(dirname(fileURLToPath(import.meta.url)), "..")
const pack = (lang) => JSON.parse(readFileSync(join(root, "../../packages/drill/scripts", `${lang}.json`), "utf8"))
const en = pack("en")
const hi = pack("hi")
const kn = pack("kn")

const PHONE_LINE = "highpass=f=320,lowpass=f=3300,acompressor=threshold=-22dB:ratio=3:attack=5:release=80,loudnorm=I=-18:TP=-2"
const NEAR = "highpass=f=90,loudnorm=I=-18:TP=-2"

const caller = [
  ["en-consent", "en", en.lines.consent],
  ...en.lines.scripts.kyc.map((text, index) => [`en-kyc-${index}`, "en", text]),
  ["en-stop", "en", en.lines.stop],
  ["en-tip-kyc", "en", en.lines.tips.kyc],
  ["en-pass", "en", en.lines.pass],
  ["hi-power-0", "hi", hi.lines.scripts.power[0]],
  ["hi-pass", "hi", hi.lines.pass],
  ["kn-pass", "kn", kn.lines.pass],
]
const replies = JSON.parse(readFileSync(join(root, "recordings/replies.json"), "utf8"))

const out = join(root, "film/assets/call")
const raw = join(root, "recordings/.tts")
mkdirSync(out, { recursive: true })
mkdirSync(raw, { recursive: true })
const lockFile = join(root, "recordings/voices.lock.json")
const lock = existsSync(lockFile) ? JSON.parse(readFileSync(lockFile, "utf8")) : {}

const hash = (...parts) => createHash("sha1").update(parts.join("\u0000")).digest("hex").slice(0, 12)
const ffmpeg = (input, filter, file) =>
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", input, "-af", filter, "-ar", "48000", "-ac", "1", file])
const seconds = (file) =>
  Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file]).toString().trim())

async function speak(id, role, lang, text) {
  const voice = VOICES[role]
  const key = hash(VOICES.model, voice.id, JSON.stringify(voice.settings), lang, text)
  const file = join(raw, `${id}.mp3`)
  if (lock[id] === key && existsSync(file)) return file
  await tts({ role, text, lang, file })
  lock[id] = key
  writeFileSync(lockFile, JSON.stringify(lock, null, 2) + "\n")
  return file
}

function recording(id) {
  for (const ext of ["wav", "m4a", "mp3", "aiff"]) {
    const source = join(root, "recordings", `${id}.${ext}`)
    if (existsSync(source)) return source
  }
  return null
}

const TRIM = "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse"
const durations = {}
const sources = {}

for (const [id, lang, text] of caller) {
  const file = join(out, `${id}.wav`)
  ffmpeg(await speak(id, "caller", lang, text), `${TRIM},${PHONE_LINE}`, file)
  durations[id] = seconds(file)
}

for (const { id, text } of replies) {
  const file = join(out, `${id}.wav`)
  const real = recording(id)
  ffmpeg(real ?? (await speak(id, "parent", "en", text)), `${TRIM},${NEAR}`, file)
  sources[id] = real ? "recording" : `stand-in (${VOICES.parent.name})`
  durations[id] = seconds(file)
}

const lavfi = (source, file, filter = "anull") =>
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-f", "lavfi", "-i", source, "-af", filter, "-ar", "48000", "-ac", "1", file])
lavfi("aevalsrc=0.15*(sin(2*PI*400*t)+sin(2*PI*450*t))*(lt(t\\,0.4)+between(t\\,0.6\\,1.0)):s=48000:d=2", join(out, "ring.wav"))
lavfi("anoisesrc=color=pink:amplitude=0.5:seed=7:d=40", join(root, "film/assets/sfx/line.wav"), "highpass=f=320,lowpass=f=3300,volume=-38dB")
execFileSync("ffmpeg", [
  "-y", "-loglevel", "error",
  "-f", "lavfi", "-i", "anoisesrc=color=brown:amplitude=0.9:seed=11:d=60",
  "-f", "lavfi", "-i", "anoisesrc=color=pink:amplitude=0.4:seed=13:d=60",
  "-filter_complex", "[0]lowpass=f=700,tremolo=f=2.6:d=0.18,volume=-24dB[fan];[1]highpass=f=1800,lowpass=f=6000,volume=-40dB[air];[fan][air]amix=inputs=2:normalize=0,afade=t=in:d=1",
  "-ar", "48000", "-ac", "1", join(root, "film/assets/sfx/room.wav"),
])

for (const [id, file] of [
  ["ring", "film/assets/call/ring.wav"],
  ["room", "film/assets/sfx/room.wav"],
  ["line", "film/assets/sfx/line.wav"],
  ["tap", "film/assets/sfx/tap.mp3"],
  ["whoosh", "film/assets/sfx/whoosh.mp3"],
  ["impact", "film/assets/sfx/impact.mp3"],
  ["bed", "film/assets/music/bed.mp3"],
]) {
  durations[id] = seconds(join(root, file))
}

for (const stale of ["hi-power-1", "reply-hello-1", "reply-1-0", "reply-1-1"]) rmSync(join(out, `${stale}.wav`), { force: true })

writeFileSync(join(root, "src/score/durations.json"), JSON.stringify(durations, null, 2) + "\n")
console.log(sources)
