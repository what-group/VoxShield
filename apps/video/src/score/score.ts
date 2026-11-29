import { initialState, reducer, type Config, type Event, type State } from "@workspace/drill/machine"
import { PACKS } from "@workspace/drill/packs"
import type { LanguagePack } from "@workspace/drill/types"

import durations from "./durations.json"
import live from "./live.json"
import narration from "./narration.json"

export type CueKind = "call" | "reply" | "sfx" | "ambience" | "music" | "voice" | "voice-en"
export type Cue = {
  id: string
  src: string
  start: number
  duration: number
  trim: number
  volume: number
  kind: CueKind
  fadeIn: number
  fadeOut: number
}
export type Caption = { start: number; end: number; text: string }
type Turn = { id: string; text: string; duration: number }
type Narration = {
  duration: number
  captions: { start: number; en: string }[]
  english: { start: number; id: string; duration: number }[]
}
type Timed = { t: number; make: (state: State) => Event }
export type Snapshot = { t: number; state: State }

const GAP = 0.35
const RING = 1.6

export const pack = (lang: string): LanguagePack => {
  const found = PACKS.find((item) => item.lang === lang)
  if (!found) throw new Error(`no pack for ${lang}`)
  return found
}

const turns = (call: string): Turn[] => {
  const list = (live as Record<string, Turn[]>)[call]
  if (!list) throw new Error(`no live call ${call}`)
  return list
}

const length = (id: string): number => {
  const value = (durations as Record<string, number>)[id]
  if (value === undefined) throw new Error(`no duration for ${id}`)
  return value
}

const script = (id: string): Narration => {
  const value = (narration as Record<string, Narration>)[id]
  if (!value) throw new Error(`no narration ${id}`)
  return value
}

const cues: Cue[] = []
const captions: Caption[] = []
const marks: Record<string, number> = {}
const talking: [number, number][] = []
let t = 0

const FOLDER: Record<CueKind, string> = {
  call: "call",
  reply: "call",
  sfx: "sfx",
  ambience: "sfx",
  music: "music",
  voice: "voice",
  "voice-en": "voice",
}

function cue(id: string, kind: CueKind, at: number, options: Partial<Pick<Cue, "volume" | "trim" | "duration" | "fadeIn" | "fadeOut">> = {}) {
  const ext = kind === "music" || ["tap", "whoosh", "impact"].includes(id) ? "mp3" : "wav"
  const trim = options.trim ?? 0
  const item: Cue = {
    id,
    src: `assets/${FOLDER[kind]}/${id}.${ext}`,
    start: at,
    duration: options.duration ?? length(id) - trim,
    trim,
    volume: options.volume ?? 1,
    kind,
    fadeIn: options.fadeIn ?? 0,
    fadeOut: options.fadeOut ?? 0,
  }
  cues.push(item)
  return item
}

const sfx = (id: string, at: number, volume = 0.5) => cue(id, "sfx", at, { volume })

function narrate(id: string, at: number, from = 0, to?: number): { start: number; end: number; at: (index: number) => number } {
  const { duration, captions: lines, english } = script(id)
  const last = to ?? lines.length - 1
  const trim = lines[from]?.start ?? 0
  const stop = lines[last + 1]?.start ?? duration
  cue(id, "voice", at, { trim, duration: stop - trim, volume: 1 })
  for (let index = from; index <= last; index += 1) {
    const line = lines[index]
    if (!line) continue
    const end = (lines[index + 1]?.start ?? duration) - trim
    captions.push({ start: at + line.start - trim, end: at + Math.min(end, stop - trim), text: line.en })
    const spoken = english[index]
    if (spoken) cue(spoken.id, "voice-en", at + spoken.start - trim, { volume: 1 })
  }
  return { start: at, end: at + stop - trim, at: (index) => at + (lines[index]?.start ?? 0) - trim }
}

function line(from: number, to: number) {
  const clip = length("line")
  for (let at = from; at < to; at += clip) {
    cue("line", "ambience", at, { duration: Math.min(clip, to - at), volume: 1, fadeIn: at === from ? 0.3 : 0, fadeOut: at + clip >= to ? 0.4 : 0 })
  }
}

function music(id: string, startsAt: number, from: number, to: number, volume: number, fadeIn = 0.6, fadeOut = 0.6) {
  cue(id, "music", from, { trim: from - startsAt, duration: to - from, volume, fadeIn, fadeOut })
}

function under(id: string, from: number, duration: number, volume: number) {
  const clip = length(id)
  const trim = (from * 7.3) % Math.max(0.1, clip - duration - 0.5)
  cue(id, "ambience", from, { trim, duration: Math.min(duration, clip - trim), volume, fadeIn: 0.15, fadeOut: 0.25 })
}

class Drill {
  events: Timed[] = []
  constructor(
    readonly name: string,
    readonly sides: { caller: string; parent: string } = { caller: "bed-kyc", parent: "bed-home" },
  ) {}

  at(when: number, make: Timed["make"]) {
    this.events.push({ t: when, make })
  }

  start(config: Config, when = t) {
    this.at(when, () => ({ type: "start", config, pack: pack(config.lang), mic: true, entry: "answered", agent: true, coach: false }))
  }

  caller(turn: Turn, options: { volume?: number; duration?: number; fadeOut?: number } = {}) {
    const duration = options.duration ?? turn.duration
    cue(turn.id, "call", t, { volume: options.volume ?? 1, duration, fadeOut: options.fadeOut ?? 0 })
    under(this.sides.caller, t - 0.1, duration + 0.3, 0.7)
    talking.push([t, t + duration])
    const words = turn.text.split(" ")
    const speaking = Math.min(duration, turn.duration) * 0.92
    words.forEach((_, index) => {
      const text = words.slice(0, index + 1).join(" ")
      this.at(t + (speaking * index) / words.length, (state) => ({ type: "said", seq: state.seq, from: "caller", text, partial: true }))
    })
    this.at(t + speaking, (state) => ({ type: "said", seq: state.seq, from: "caller", text: turn.text }))
    t += duration
  }

  parent(id: string, text: string) {
    t += GAP
    cue(id, "reply", t)
    under(this.sides.parent, t - 0.15, length(id) + 0.35, 0.45)
    t += length(id)
    this.at(t + 0.15, (state) => ({ type: "parentSaid", seq: state.seq, text }))
    t += GAP
  }

  finished(when = t) {
    this.at(when, (state) => ({ type: "finished", seq: state.seq }))
  }

  build(): Snapshot[] {
    const ordered = this.events.map((event, index) => ({ ...event, index })).sort((a, b) => a.t - b.t || a.index - b.index)
    let state = initialState
    const snapshots: Snapshot[] = [{ t: -Infinity, state }]
    for (const event of ordered) {
      state = reducer(state, event.make(state))
      snapshots.push({ t: event.t, state })
    }
    return snapshots
  }
}

const KYC_REPLIES = [
  "Hello? Who is this? What is this about?",
  "No. I won't tell you any code.",
  "You don't sound like a bank. I think you are lying.",
  "No. I am going to the branch myself.",
]
const FAMILY_REPLIES = ["Okay beta, I am sending it now. What is the UPI?"]

for (let ring = 0; ring < 5; ring += 1) cue("ring", "call", ring * RING, { volume: 0.75, duration: RING })
for (let hit = 0; hit < 4; hit += 1) sfx("impact", hit * RING + 0.05, 0.32)
marks.question = 4 * RING
narrate("n-question", marks.question + 0.1)
marks.accept = marks.question + 3.2
cue("intro", "music", 0, { volume: 0.6, duration: marks.accept + 0.05 })
sfx("tap", marks.accept, 0.6)
t = marks.accept

const english = turns("live-kyc")
const call = new Drill("call", { caller: "bed-kyc", parent: "bed-home" })
call.start({ lang: "en", slow: false, script: "kyc" })
t += 0.6
marks.callStart = t
english.slice(0, 4).forEach((turn, index) => {
  call.caller(turn)
  const parent = `live-kyc-parent-${index}`
  if (index > 0) marks[`refusal${index}`] = t + GAP + length(parent)
  call.parent(parent, KYC_REPLIES[index] ?? "")
})
marks.pass = t - GAP + 0.15
sfx("impact", marks.pass, 0.28)
t = marks.pass + 0.4
line(marks.accept + 0.2, marks.pass + 0.3)
cue("app-pass", "call", t, { volume: 0.9 })
t += length("app-pass")
call.finished()
t += 0.8

const SCORE_AT = t
marks.twist = t
sfx("whoosh", t - 0.3, 0.45)
const twist = narrate("n-twist", t + 0.2)
marks.twist2 = twist.at(2)
sfx("impact", marks.twist2, 0.35)
t = twist.end + 0.3

marks.loss = t
t = narrate("n-loss", t).end + 0.2

marks.playbook = t
const playbook = narrate("n-playbook", t, 1)
marks.playName = playbook.at(1)
marks.playDeadline = playbook.at(2)
marks.playSecret = playbook.at(3)
marks.playOtp = playbook.at(4)
for (const at of [marks.playName, marks.playDeadline, marks.playSecret, marks.playOtp]) sfx("impact", at - 0.05, 0.22)
t = playbook.end + 0.3

marks.reveal = t
sfx("impact", t, 0.4)
t = narrate("n-reveal", t + 0.3).end + 0.4

marks.setup = t
narrate("n-setup", t + 0.3)
marks.setupScroll = t + 1.0
marks.setupTap = t + 4.4
sfx("tap", marks.setupTap, 0.55)
marks.setupOn = t + 4.7
t += 0.3 + length("n-setup") + 0.2

marks.random = t
marks.randomLand = t + 2.4
narrate("n-random", t + 0.2)
cue("ring", "call", marks.randomLand, { volume: 0.5, duration: RING })
cue("ring", "call", marks.randomLand + RING, { volume: 0.5, duration: RING })
t += 0.2 + length("n-random") + 0.3

marks.caller = t
const caller = narrate("n-caller", t + 0.2)
marks.castOne = caller.at(1)
marks.castTwo = caller.at(1) + 1.1
marks.castThree = caller.at(1) + 2.2
marks.pressure = caller.at(2)
t = caller.end + 0.3

marks.givein = t
t = narrate("n-givein", t).end + 0.3

const familyTurns = turns("live-family")
const family = new Drill("family", { caller: "bed-family", parent: "bed-home" })
family.start({ lang: "en", slow: false, script: "family" }, t - 0.2)
marks.familyStart = t
family.caller(familyTurns[1]!)
family.parent("live-family-parent-2", FAMILY_REPLIES[0]!)
marks.stop = t - GAP + 0.15
sfx("impact", marks.stop, 0.4)
line(marks.familyStart - 0.3, marks.stop + 0.3)
const stopped = narrate("n-stopped", marks.stop + 0.9)
t = stopped.end + 0.3
family.finished(t)

marks.referee = t
const referee = narrate("n-referee", t + 0.3)
marks.typeStart = referee.at(2) - 0.2
marks.typeEnd = referee.at(2) + 1.3
t = referee.end + 0.4

marks.langs = t
const langs = narrate("n-langs", t + 0.3, 0, 0)
const hindiTurn = turns("live-hi")[0]!
const kannadaTurn = turns("live-kn")[0]!
const hindi = new Drill("hindi", { caller: "bed-power", parent: "bed-home" })
hindi.start({ lang: "hi", slow: false, script: "power" }, t - 1)
const kannada = new Drill("kannada", { caller: "bed-arrest", parent: "bed-home" })
kannada.start({ lang: "kn", slow: false, script: "arrest" }, t - 1)
t = langs.end + 0.3
marks.hindi = t
hindi.caller(hindiTurn, { duration: 3.2, fadeOut: 0.4, volume: 0.9 })
t += 0.2
marks.kannada = t
kannada.caller(kannadaTurn, { duration: 3.4, fadeOut: 0.4, volume: 0.9 })
t += 0.3
marks.privacy = t
t = narrate("n-langs", t, 1).end + 0.6

marks.end = t
marks.lockup = t + 0.2
narrate("n-end", t + 0.9)
t += 0.9 + length("n-end") + 1.2
marks.done = t

export const DURATION = Math.ceil(t * 10) / 10

music("score", SCORE_AT, SCORE_AT, marks.givein, 0.32, 0.8)
music("score", SCORE_AT, marks.givein, marks.stop + 0.6, 0.12)
music("score", SCORE_AT, marks.stop + 0.6, marks.end, 0.3)
music("score", SCORE_AT, marks.end, Math.min(DURATION, SCORE_AT + length("score")), 0.45, 0.6, 2.5)

export const DRILLS = {
  call: call.build(),
  family: family.build(),
  hindi: hindi.build(),
  kannada: kannada.build(),
}

export const MARKS = marks as Readonly<Record<string, number>>
export const CUES: readonly Cue[] = cues
export const CAPTIONS: readonly Caption[] = captions
export const TALKING: readonly [number, number][] = talking

export function stateAt(snapshots: Snapshot[], when: number): State {
  let low = 0
  let high = snapshots.length - 1
  while (low < high) {
    const mid = (low + high + 1) >> 1
    if ((snapshots[mid]?.t ?? Infinity) <= when) low = mid
    else high = mid - 1
  }
  return snapshots[low]?.state ?? initialState
}

export const isTalking = (when: number) => TALKING.some(([from, to]) => when >= from && when < to)
export const captionAt = (when: number) => CAPTIONS.find((caption) => when >= caption.start && when < caption.end) ?? null
