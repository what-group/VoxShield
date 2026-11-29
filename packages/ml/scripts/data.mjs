import { mkdtemp, readFile, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

const SOURCE =
  "https://huggingface.co/datasets/ysangam/Indian_Cyber_Scam_PhoneCall_Hinglish_Dataset/resolve/main/India_Cyber_Scam_Hinglish_Dataset.csv"
const OUTPUT = join(
  dirname(fileURLToPath(import.meta.url)),
  "../data/hinglish.json"
)
const PER_SCRIPT = 30
const NEAR_DUPLICATE = 0.7

const SCRIPTS = {
  kyc: /\b(kyc|otp|pin|account|bank|card|atm|netbanking)\b/gi,
  power: /\b(bijli|electricity|power|bill|meter|bijlee)\b/gi,
  arrest:
    /\b(police|cbi|arrest|parcel|courier|customs|drugs|court|case|crime|narcotics|fir)\b/gi,
  family:
    /\b(beta|beti|mummy|papa|maa|bhai|accident|hospital|emergency|dost)\b/gi,
}
const GREETING =
  /^(?:(?:hello|namaste|ji|sir|madam|ma'am|haan|namaskar|suniye|dhyan|se|ek|minute)\b[\s,]*)+/i
const OFF_TOPIC =
  /\b(asleel|ashleel|objectionable|nude|sex\w*|porn|rape|kill|goli|lottery|jeeta|congratulations|processing)\b/i

function parseCsv(text) {
  const rows = []
  let row = []
  let field = ""
  let quoted = false
  for (let index = 0; index < text.length; index += 1) {
    const char = text[index]
    if (quoted) {
      if (char !== '"') field += char
      else if (text[index + 1] === '"') {
        field += '"'
        index += 1
      } else quoted = false
    } else if (char === '"') quoted = true
    else if (char === ",") {
      row.push(field)
      field = ""
    } else if (char === "\n") {
      rows.push([...row, field.replace(/\r$/, "")])
      row = []
      field = ""
    } else field += char
  }
  if (field || row.length) rows.push([...row, field])
  const [header, ...body] = rows
  return body
    .filter((cells) => cells.length === header.length)
    .map((cells) =>
      Object.fromEntries(header.map((name, index) => [name, cells[index]]))
    )
}

function clean(text) {
  return text
    .replace(/\b(https?:\/\/|www\.)\S+/gi, "[link]")
    .replace(/\b[\w.-]+@[a-z]{2,}\b/gi, "[upi id]")
    .replace(/\d(?:[\s,-]?\d){4,}/g, "[number]")
    .replace(/\s+/g, " ")
    .trim()
}

function tokens(text) {
  return new Set(text.toLowerCase().match(/[\p{L}\p{M}\p{N}]+/gu) ?? [])
}

function similarity(a, b) {
  const shared = [...a].filter((token) => b.has(token)).length
  return shared / (a.size + b.size - shared || 1)
}

function scriptOf(text) {
  const [script, hits] = Object.entries(SCRIPTS)
    .map(([name, pattern]) => [name, text.match(pattern)?.length ?? 0])
    .sort(([, a], [, b]) => b - a)[0]
  return hits > 0 ? script : undefined
}

function sentences(text) {
  return clean(text)
    .split(/(?<=[.?!])\s+/)
    .map((part) => part.replace(GREETING, "").trim())
    .filter((part) => tokens(part).size >= 3 && !OFF_TOPIC.test(part))
}

function mostCommon(counts) {
  return [...counts].sort(([, a], [, b]) => b - a)[0]?.[0]
}

function collect(rows) {
  const found = new Map()
  for (const row of rows) {
    if (row.label !== "1" || row.contains_blackmail.toLowerCase() !== "false")
      continue
    const context = scriptOf(row.text)
    for (const line of sentences(row.text)) {
      const entry = found.get(line) ?? { uses: 0, contexts: new Map() }
      entry.uses += 1
      if (context)
        entry.contexts.set(context, (entry.contexts.get(context) ?? 0) + 1)
      found.set(line, entry)
    }
  }
  return [...found].sort(([, a], [, b]) => b.uses - a.uses)
}

async function download() {
  const response = await fetch(SOURCE)
  if (!response.ok)
    throw new Error(`Dataset download failed with ${response.status}`)
  const folder = await mkdtemp(join(tmpdir(), "voxshield-dataset-"))
  const file = join(folder, "hinglish.csv")
  await writeFile(file, Buffer.from(await response.arrayBuffer()))
  return file
}

const file = process.argv[2] ?? (await download())
const rows = parseCsv(await readFile(file, "utf8"))
const kept = { kyc: [], power: [], arrest: [], family: [] }
const seen = []

for (const [line, { contexts }] of collect(rows)) {
  const script = scriptOf(line) ?? mostCommon(contexts)
  if (!script || kept[script].length >= PER_SCRIPT) continue
  const words = tokens(line)
  if (seen.some((other) => similarity(words, other) >= NEAR_DUPLICATE)) continue
  seen.push(words)
  kept[script].push(line)
}

await writeFile(OUTPUT, JSON.stringify(kept, null, 2) + "\n")
console.log(
  `Read ${rows.length} rows and kept`,
  Object.fromEntries(
    Object.entries(kept).map(([key, lines]) => [key, lines.length])
  )
)
