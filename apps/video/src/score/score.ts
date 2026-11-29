import { initialState, reducer, type Config, type Event, type State } from "@workspace/drill/machine"
import { PACKS } from "@workspace/drill/packs"
import type { LanguagePack } from "@workspace/drill/types"

import durations from "./durations.json"
import live from "./live.json"

export type CueKind = "call" | "reply" | "sfx" | "ambience" | "music"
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
type Turn = { id: string; text: string; duration: number }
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

const cues: Cue[] = []
const marks: Record<string, number> = {}
const talking: [number, number][] = []
let t = 0

const FOLDER: Record<CueKind, string> = { call: "call", reply: "call", sfx: "sfx", ambience: "sfx", music: "music" }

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

function bed(id: string, from: number, to: number, volume: number) {
  const clip = length(id)
  for (let at = from; at < to; at += clip) {
    cue(id, "ambience", at, { volume, duration: Math.min(clip, to - at), fadeIn: at === from ? 0.4 : 0, fadeOut: at + clip >= to ? 0.8 : 0 })
  }
}

class Drill {
  events: Timed[] = []
  constructor(readonly name: string) {}

  at(when: number, make: Timed["make"]) {
    this.events.push({ t: when, make })
  }

  start(config: Config, when = t) {
    this.at(when, () => ({ type: "start", config, pack: pack(config.lang), mic: true, entry: "answered", agent: true, coach: false }))
  }

  caller(turn: Turn, options: { volume?: number; duration?: number; fadeOut?: number } = {}) {
    const duration = options.duration ?? turn.duration
    cue(turn.id, "call", t, { volume: options.volume ?? 1, duration, fadeOut: options.fadeOut ?? 0 })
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

const REPLIES = [
  "Hello? Who is this? What is this about?",
  "No. I won't tell you any code.",
  "You don't sound like a bank. I think you are lying.",
  "No. I am going to the branch myself.",
]

marks.rings = 0
for (let ring = 0; ring < 5; ring += 1) cue("ring", "call", ring * RING, { volume: 0.75, duration: RING })
marks.question = 4 * RING
marks.accept = 5 * RING + 0.5
cue("intro", "music", 0, { volume: 0.55, duration: marks.accept + 0.05 })
for (let hit = 0; hit < 4; hit += 1) sfx("impact", hit * RING + 0.05, 0.32)
sfx("tap", marks.accept, 0.6)
t = marks.accept

const english = turns("live-kyc")
const call = new Drill("call")
call.start({ lang: "en", slow: false, script: "kyc" })
t += 0.6
marks.callStart = t
english.slice(0, 4).forEach((turn, index) => {
  call.caller(turn)
  if (index === 1) marks.refusal1 = t + GAP + length("parent-1")
  if (index === 2) marks.refusal2 = t + GAP + length("parent-2")
  if (index === 3) marks.refusal3 = t + GAP + length("parent-3")
  call.parent(`parent-${index}`, REPLIES[index] ?? "")
})
marks.pass = t - GAP + 0.15
sfx("impact", marks.pass, 0.28)
t = marks.pass + 0.4
cue("app-pass", "call", t, { volume: 0.9 })
t += length("app-pass")
call.finished()
bed("bed-kyc", marks.callStart - 0.3, marks.pass + 0.2, 0.55)
t += 0.9

marks.twist = t
sfx("whoosh", t - 0.3, 0.45)
cue("score", "music", t, { volume: 0.5, duration: 0, fadeIn: 0.4 })
const scoreCue = cues[cues.length - 1]!
marks.twist2 = t + 2.1
sfx("impact", marks.twist2, 0.35)
t += 5.2

marks.number = t
t += 4.8

marks.reveal = t
t += 4.2

marks.setup = t
marks.setupScroll = t + 1.0
marks.setupTap = t + 3.4
sfx("tap", marks.setupTap, 0.55)
marks.setupOn = t + 3.7
t += 6.4

marks.random = t
marks.randomLand = t + 2.4
cue("ring", "call", marks.randomLand, { volume: 0.55, duration: RING })
cue("ring", "call", marks.randomLand + RING, { volume: 0.55, duration: RING })
t += 5.0

marks.referee = t
marks.typeStart = t + 1.6
marks.typeEnd = t + 3.0
t += 7.0

marks.langs = t
const hindiTurn = turns("live-hi")[0]!
const kannadaTurn = turns("live-kn")[0]!
const hindi = new Drill("hindi")
hindi.start({ lang: "hi", slow: false, script: "power" }, t - 1)
const kannada = new Drill("kannada")
kannada.start({ lang: "kn", slow: false, script: "arrest" }, t - 1)
t += 0.5
marks.hindi = t
hindi.caller(hindiTurn, { duration: 5.2, fadeOut: 0.5, volume: 0.9 })
t += 0.2
marks.kannada = t
kannada.caller(kannadaTurn, { duration: 5.6, fadeOut: 0.5, volume: 0.9 })
t += 0.6

marks.end = t
marks.lockup = t + 0.3
t += 6.4
marks.done = t

export const DURATION = Math.ceil(t * 10) / 10
scoreCue.duration = Math.min(length("score"), DURATION - marks.twist)
scoreCue.fadeOut = 2.5

export const DRILLS = {
  call: call.build(),
  hindi: hindi.build(),
  kannada: kannada.build(),
}

export const MARKS = marks as Readonly<Record<string, number>>
export const CUES: readonly Cue[] = cues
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
