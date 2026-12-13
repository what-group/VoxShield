import { execFileSync } from "node:child_process"
import { createHash } from "node:crypto"
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

import { speak as tts, VOICES } from "./lib/eleven.mjs"

const root = join(dirname(fileURLToPath(import.meta.url)), "..")
const en = JSON.parse(readFileSync(join(root, "../../packages/drill/scripts/en.json"), "utf8"))
const calls = JSON.parse(readFileSync(join(root, "recordings/live-calls.json"), "utf8"))

const PHONE_LINE = "highpass=f=320,lowpass=f=3300,acompressor=threshold=-22dB:ratio=3:attack=5:release=80"
const NEAR = "highpass=f=90,loudnorm=I=-18:TP=-2"
const TRIM = "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse"

const call = join(root, "film/assets/call")
const sfx = join(root, "film/assets/sfx")
const raw = join(root, "recordings/.tts")
for (const folder of [call, sfx, raw]) mkdirSync(folder, { recursive: true })
const lockFile = join(root, "recordings/voices.lock.json")
const lock = existsSync(lockFile) ? JSON.parse(readFileSync(lockFile, "utf8")) : {}

const hash = (...parts) => createHash("sha1").update(parts.join("\u0000")).digest("hex").slice(0, 12)
const ffmpeg = (input, filter, file) =>
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", input, "-af", filter, "-ar", "48000", "-ac", "1", file])
const seconds = (file) =>
  Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file]).toString().trim())

async function speak(id, role, text) {
  const voice = VOICES[role]
  const key = hash(VOICES.model, voice.id, JSON.stringify(voice.settings), text)
  const file = join(raw, `${id}.mp3`)
  if (lock[id] === key && existsSync(file)) return file
  await tts({ role, text, lang: "en", file })
  lock[id] = key
  writeFileSync(lockFile, JSON.stringify(lock, null, 2) + "\n")
  return file
}

const durations = {}
for (const { id: callId, lang, replies } of calls.filter((item) => item.lang === "en")) {
  for (const [index, text] of replies.entries()) {
    const id = `${callId}-parent-${index}`
    ffmpeg(await speak(id, "parent", text), `${TRIM},${NEAR}`, join(call, `${id}.wav`))
    durations[id] = seconds(join(call, `${id}.wav`))
  }
}
for (const [id, text] of [
  ["app-pass", en.lines.pass.refused],
  ["app-stop", `${en.lines.stop} ${en.lines.tips.family}`],
]) {
  ffmpeg(await speak(id, "app", text), `${TRIM},${NEAR}`, join(call, `${id}.wav`))
  durations[id] = seconds(join(call, `${id}.wav`))
}

execFileSync("ffmpeg", [
  "-y", "-loglevel", "error", "-f", "lavfi",
  "-i", "aevalsrc=0.15*(sin(2*PI*400*t)+sin(2*PI*450*t))*(lt(t\\,0.4)+between(t\\,0.6\\,1.0)):s=48000:d=2",
  "-ar", "48000", "-ac", "1", join(call, "ring.wav"),
])
for (const scene of ["kyc", "power", "arrest", "family"]) {
  const source = join(root, `../web/public/ambience/${scene}.mp3`)
  ffmpeg(source, `${PHONE_LINE},volume=-6dB`, join(sfx, `bed-${scene}.wav`))
}
ffmpeg(join(root, "recordings/home.mp3"), "highpass=f=60,volume=-4dB", join(sfx, "bed-home.wav"))
execFileSync("ffmpeg", [
  "-y", "-loglevel", "error", "-f", "lavfi", "-i", "anoisesrc=color=pink:amplitude=0.5:seed=7:d=30",
  "-af", "highpass=f=320,lowpass=f=3300,volume=-34dB,afade=t=in:d=0.2", "-ar", "48000", "-ac", "1", join(sfx, "line.wav"),
])

for (const [id, file] of [
  ["ring", "film/assets/call/ring.wav"],
  ["bed-kyc", "film/assets/sfx/bed-kyc.wav"],
  ["bed-power", "film/assets/sfx/bed-power.wav"],
  ["bed-arrest", "film/assets/sfx/bed-arrest.wav"],
  ["bed-family", "film/assets/sfx/bed-family.wav"],
  ["bed-home", "film/assets/sfx/bed-home.wav"],
  ["line", "film/assets/sfx/line.wav"],
  ["tap", "film/assets/sfx/tap.mp3"],
  ["whoosh", "film/assets/sfx/whoosh.mp3"],
  ["impact", "film/assets/sfx/impact.mp3"],
  ["intro", "film/assets/music/intro.mp3"],
  ["score", "film/assets/music/score.mp3"],
]) {
  durations[id] = seconds(join(root, file))
}

const live = JSON.parse(readFileSync(join(root, "src/score/live.json"), "utf8"))
for (const turns of Object.values(live)) for (const turn of turns) durations[turn.id] = turn.duration

const voice = join(root, "film/assets/voice")
const narration = JSON.parse(readFileSync(join(root, "src/score/narration.json"), "utf8"))
for (const [id, { duration, english }] of Object.entries(narration)) {
  durations[id] = duration
  for (const line of english) durations[line.id] = line.duration
}
const keep = new Set(Object.keys(durations))
for (const folder of [call, sfx, join(root, "film/assets/music"), voice]) {
  for (const file of execFileSync("ls", [folder]).toString().split("\n").filter(Boolean)) {
    const id = file.replace(/\.(wav|mp3)$/, "")
    if (!keep.has(id)) rmSync(join(folder, file))
  }
}

writeFileSync(join(root, "src/score/durations.json"), JSON.stringify(durations, null, 2) + "\n")
console.log(`${Object.keys(durations).length} clips`)
