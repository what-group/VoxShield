import { execFileSync } from "node:child_process"
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { createRequire } from "node:module"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"
import { createServer } from "vite"

const root = join(dirname(fileURLToPath(import.meta.url)), "..")
const webEnv = join(root, "../web/.env.local")
if (existsSync(webEnv)) process.loadEnvFile(webEnv)
if (!process.env.GEMINI_API_KEY) throw new Error("GEMINI_API_KEY is not set in apps/web/.env.local")

const { GoogleGenAI, Modality } = createRequire(join(root, "../web/package.json"))("@google/genai")
const server = await createServer({ root, configFile: join(root, "vite.config.ts"), server: { middlewareMode: true }, appType: "custom", logLevel: "error" })
const { liveCaller } = await server.ssrLoadModule("/../../packages/ml/src/live.ts")
const { OPENING } = await server.ssrLoadModule("/../../packages/ml/src/cues.ts")
const { PACKS } = await server.ssrLoadModule("/../../packages/drill/src/packs.ts")
await server.close()

const CALLS = JSON.parse(readFileSync(join(root, "recordings/live-calls.json"), "utf8"))
const PHONE_LINE = "highpass=f=320,lowpass=f=3300,acompressor=threshold=-22dB:ratio=3:attack=5:release=80,loudnorm=I=-18:TP=-2"
const TURN_TIMEOUT_MS = 30_000
const out = join(root, "film/assets/call")
const raw = join(root, "recordings/.live")
mkdirSync(out, { recursive: true })
mkdirSync(raw, { recursive: true })

const seconds = (file) =>
  Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file]).toString().trim())

function wav(chunks, file) {
  const pcm = Buffer.concat(chunks.map((chunk) => Buffer.from(chunk, "base64")))
  const header = Buffer.alloc(44)
  header.write("RIFF", 0)
  header.writeUInt32LE(36 + pcm.length, 4)
  header.write("WAVEfmt ", 8)
  header.writeUInt32LE(16, 16)
  header.writeUInt16LE(1, 20)
  header.writeUInt16LE(1, 22)
  header.writeUInt32LE(24000, 24)
  header.writeUInt32LE(48000, 28)
  header.writeUInt16LE(2, 32)
  header.writeUInt16LE(16, 34)
  header.write("data", 36)
  header.writeUInt32LE(pcm.length, 40)
  writeFileSync(file, Buffer.concat([header, pcm]))
}

async function record({ id, lang, script, seed, replies }) {
  const pack = PACKS.find((item) => item.lang === lang)
  const { model, apiVersion, config } = liveCaller({ script, slow: false }, pack, seed)
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY, httpOptions: { apiVersion } })
  let turn = { audio: [], text: "" }
  let done = () => {}
  const turns = []
  const session = await ai.live.connect({
    model,
    config: { ...config, responseModalities: [Modality.AUDIO] },
    callbacks: {
      onmessage: ({ serverContent, toolCall }) => {
        for (const part of serverContent?.modelTurn?.parts ?? []) if (part.inlineData?.data) turn.audio.push(part.inlineData.data)
        if (serverContent?.outputTranscription?.text) turn.text += serverContent.outputTranscription.text
        for (const call of toolCall?.functionCalls ?? []) {
          session.sendToolResponse({ functionResponses: [{ id: call.id, name: call.name, response: { result: "noted" } }] })
          turn.verdict = call.args?.kind
        }
        if (serverContent?.turnComplete) done()
      },
      onerror: (error) => console.error(id, "error", error.message),
      onclose: () => {},
    },
  })
  const listen = () =>
    new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error(`${id}: no reply in ${TURN_TIMEOUT_MS} ms`)), TURN_TIMEOUT_MS)
      done = () => {
        clearTimeout(timer)
        if (turn.audio.length === 0) return
        turns.push(turn)
        turn = { audio: [], text: "" }
        resolve()
      }
    })
  const waiting = listen()
  session.sendRealtimeInput({ text: OPENING })
  await waiting
  for (const reply of replies) {
    const next = listen()
    session.sendClientContent({ turns: [{ role: "user", parts: [{ text: reply }] }], turnComplete: true })
    await next
  }
  session.close()
  return turns.map((item, index) => {
    const name = `${id}-${index}`
    const source = join(raw, `${name}.wav`)
    const file = join(out, `${name}.wav`)
    wav(item.audio, source)
    execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", source, "-af", PHONE_LINE, "-ar", "48000", "-ac", "1", file])
    return { id: name, text: item.text.trim().replace(/\s+/g, " "), duration: seconds(file), verdict: item.verdict ?? null }
  })
}

const only = process.argv[2]
const transcriptFile = join(root, "src/score/live.json")
const transcript = existsSync(transcriptFile) ? JSON.parse(readFileSync(transcriptFile, "utf8")) : {}
for (const call of CALLS.filter((item) => !only || item.id === only)) {
  transcript[call.id] = await record(call)
  writeFileSync(transcriptFile, JSON.stringify(transcript, null, 2) + "\n")
  for (const line of transcript[call.id]) console.log(`${line.id} ${line.duration.toFixed(1)}s ${line.verdict ?? ""} ${line.text}`)
}
