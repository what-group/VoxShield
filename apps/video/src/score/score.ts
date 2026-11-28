import { initialState, reducer, type Config, type Event, type State } from "@workspace/drill/machine"
import { PACKS } from "@workspace/drill/packs"
import type { LanguagePack, Report } from "@workspace/drill/types"

import call from "./durations.json"
import narration from "./narration.json"
import words from "./words.json"

export type CueKind = "voice" | "call" | "reply" | "sfx" | "ambience" | "music"
export type Cue = {
  id: string
  src: string
  start: number
  duration: number
  trim: number
  volume: number
  kind: CueKind
}
type Timed = { t: number; make: (state: State) => Event }
export type Snapshot = { t: number; state: State }

const GAP = 0.35
const HEARD = 0.3
const CHECK = 0.4
const HOLD = 0.9

export const pack = (lang: string): LanguagePack => {
  const found = PACKS.find((item) => item.lang === lang)
  if (!found) throw new Error(`no pack for ${lang}`)
  return found
}

const cues: Cue[] = []
const marks: Record<string, number> = {}
let t = 0

const length = (id: string): number => {
  const value = (call as Record<string, number>)[id] ?? (narration as Record<string, number>)[id]
  if (value === undefined) throw new Error(`no duration for ${id}`)
  return value
}

function cue(id: string, kind: CueKind, at: number, volume = 1, trim = 0, duration = length(id) - trim): Cue {
  const folder = { voice: "voice", call: "call", reply: "call", sfx: "sfx", ambience: "sfx", music: "music" }[kind]
  const ext = kind === "music" || ["tap", "whoosh", "impact"].includes(id) ? "mp3" : "wav"
  const item = { id, src: `assets/${folder}/${id}.${ext}`, start: at, duration, trim, volume, kind }
  cues.push(item)
  return item
}

function sentence(id: string, from: number, to: number): { trim: number; duration: number } {
  const list = (words as Record<string, { text: string; start: number; end: number }[]>)[id]
  if (!list) throw new Error(`no words for ${id}`)
  const first = list[from]
  const last = list[to]
  if (!first || !last) throw new Error(`no word ${from}..${to} in ${id}`)
  const trim = Math.max(0, first.start - 0.08)
  return { trim, duration: Math.min(length(id), last.end + 0.25) - trim }
}

function wordAt(id: string, index: number): number {
  const word = (words as Record<string, { start: number }[]>)[id]?.[index]
  if (!word) throw new Error(`no word ${index} in ${id}`)
  return word.start
}

function say(id: string, from?: number, to?: number): number {
  const part = from === undefined || to === undefined ? { trim: 0, duration: length(id) } : sentence(id, from, to)
  cue(`${id}${from === undefined ? "" : `-${from}`}`, "voice", t, 1, part.trim, part.duration).src = `assets/voice/${id}.wav`
  return part.duration
}

const tap = (at = t) => cue("tap", "sfx", at, 0.5, 0, 0.4)

class Drill {
  events: Timed[] = []
  snapshots: Snapshot[] = []
  constructor(readonly name: string) {}

  at(when: number, make: Timed["make"]) {
    this.events.push({ t: when, make })
  }

  finished(when = t) {
    this.at(when, (state) => ({ type: "finished", seq: state.seq }))
  }

  start(config: Config, mic: boolean, when = t) {
    this.at(when, () => ({ type: "start", config, pack: pack(config.lang), mic }))
  }

  heard(when = t) {
    this.at(when, (state) => ({ type: "heard", seq: state.seq, audio: new Float32Array(0) }))
  }

  transcribed(text: string, when = t) {
    this.at(when, (state) => ({ type: "transcribed", seq: state.seq, text }))
  }

  press(button: Extract<Event, { type: "press" }>["button"], when = t) {
    this.at(when, () => ({ type: "press", button }))
  }

  speak(id: string, volume = 1) {
    cue(id, "call", t, volume)
    t += length(id)
  }

  line(id: string) {
    this.speak(id)
    this.finished()
  }

  reply(id: string, text: string) {
    t += GAP
    cue(id, "reply", t)
    t += length(id) + HEARD
    this.heard()
    t += CHECK
    this.transcribed(text)
  }

  ring(volume = 0.8) {
    cue("ring", "call", t, volume)
    t += 2
    this.finished()
  }

  build(): Snapshot[] {
    const ordered = this.events.map((event, index) => ({ ...event, index })).sort((a, b) => a.t - b.t || a.index - b.index)
    let state = initialState
    this.snapshots = [{ t: -Infinity, state }]
    for (const event of ordered) {
      state = reducer(state, event.make(state))
      this.snapshots.push({ t: event.t, state })
    }
    return this.snapshots
  }
}

function toRinging(drill: Drill, config: Config, when: number) {
  drill.start(config, true, when - 4)
  drill.finished(when - 3)
  drill.heard(when - 2)
  drill.transcribed(pack(config.lang).commands.yes[0] ?? "yes", when - 1)
}

const kyc: Config = { lang: "en", slow: false, script: "kyc" }

export const BEFORE = -30

const first = new Drill("first")
toRinging(first, kyc, -20)
first.finished(-19)
first.heard(-18)
first.transcribed("Hello?", -17)
first.finished(-16)
first.heard(-15)
first.transcribed("Who is this?", -14)
first.finished(-13)
first.heard(-12)
first.transcribed("Arre! What should I do?", -11)
marks.open = 0
first.line("en-kyc-2")
first.reply("reply-1-2", "Okay, okay.")
first.line("en-kyc-3")
marks.firstAsk = t
first.reply("reply-1-3", "The OTP is four eight two one.")
marks.firstStop = t
cue("impact", "sfx", t, 0.45)
first.speak("en-stop")
marks.firstTip = t
first.speak("en-tip-kyc")
first.finished()
marks.firstDone = t
t += HOLD
cue("room", "ambience", 0, 0.9, 0, t + 0.6)
cue("line", "ambience", 0, 1, 0, marks.firstDone)

marks.rewind = t
cue("whoosh", "sfx", t - 0.4, 0.55)
t += 1.4
marks.rewindEnd = t
t += 0.2
marks.reveal = t
t += say("n-reveal") + 0.2

marks.why = t
marks.whyNumber = t + wordAt("n-why", 12) - 0.1
marks.whyFear = t + wordAt("n-why", 17) - 0.1
t += say("n-why") + 0.2
marks.different = t
marks.differentTrain = t + wordAt("n-different", 6) - 0.1
marks.differentStudy = t + wordAt("n-different", 11) - 0.1
t += say("n-different") + 0.3

marks.setup = t
t += 0.5
marks.setupSay = t
marks.tapScript = t + wordAt("n-setup", 1)
tap(marks.tapScript)
marks.pointVoice = t + wordAt("n-setup", 7)
t += say("n-setup", 0, 14) + 0.2
marks.tapPreview = t
tap()
t += 0.3
cue("en-kyc-0", "call", t, 0.7)
t += length("en-kyc-0") + 0.3
marks.pointSlow = t
t += say("n-setup", 15, 23)
marks.scrollStart = t
t += say("n-setup", 24, 28) + 0.2
marks.tapStart = t
tap()
t += 0.5
marks.setupEnd = t

const second = new Drill("second")
second.start(kyc, true)
marks.consent = t
second.line("en-consent")
second.reply("reply-yes", "Yes.")
marks.secondRing = t
second.ring()
t += 0.6
second.reply("reply-hello-2", "Hello?")
second.line("en-kyc-0")
second.reply("reply-2-0", "Yes, tell me.")
second.line("en-kyc-1")
second.reply("reply-2-1", "What should I do?")
second.line("en-kyc-2")
marks.secondNo = t
second.reply("reply-2-2", "No. I will ask my family first.")
marks.secondPass = t
second.speak("en-pass")
second.finished()
marks.secondDone = t
cue("room", "ambience", marks.consent, 0.9, 0, t + 0.8 - marks.consent)
cue("line", "ambience", marks.secondRing + 2.4, 1, 0, t - marks.secondRing - 2.4)
t += 1.2

marks.rules = t
t += 0.8
marks.rulesSay = t
const rulesLength = say("n-rules")
marks.tapOtp = t + wordAt("n-rules", 8) - 0.2
tap(marks.tapOtp)
marks.tapSon = t + wordAt("n-rules", 22) - 0.2
tap(marks.tapSon)
marks.pointMask = t + wordAt("n-rules", 31) - 0.2
t += rulesLength + 0.3

marks.langs = t
const kannada = new Drill("kannada")
kannada.start({ lang: "kn", slow: false, script: "arrest" }, false, t - 1)
kannada.finished(t - 0.5)
const hindi = new Drill("hindi")
toRinging(hindi, { lang: "hi", slow: false, script: "power" }, t)
cue("ring", "call", t, 0.3)
t += 0.4
t += say("n-langs", 0, 12) + 0.3
marks.tapAccept = t
tap()
hindi.press("accept")
hindi.speak("hi-power-0")
hindi.finished()
t += 1.1
marks.tapHangUp = t
tap()
hindi.press("hangUp")
hindi.speak("hi-pass")
hindi.finished()
t += 0.5

marks.kannada = t
const buttonsLength = say("n-langs", 13, 26)
marks.tapYes = t + 2.2
tap(marks.tapYes)
kannada.press("yes", marks.tapYes)
cue("ring", "call", marks.tapYes + 0.1, 0.3)
kannada.finished(marks.tapYes + 2.1)
t += buttonsLength + 0.2
marks.tapDecline = t
tap()
kannada.press("decline")
kannada.speak("kn-pass")
kannada.finished()
t += 0.6

marks.reports = t
t += say("n-reports", 0, 8) + 0.4
marks.facts = t
t += say("n-reports", 9, 26) + 0.8

marks.end = t
t += say("n-end") + 0.3
marks.lockup = t - 1.2
t += 2.4
marks.done = t

export const DURATION = Math.ceil(t * 10) / 10

cue("bed", "music", 0, 0.16, 0, DURATION)

export const DRILLS = {
  first: first.build(),
  second: second.build(),
  hindi: hindi.build(),
  kannada: kannada.build(),
}

export const PACKS_EN = [pack("en")]

export const MARKS = marks as Readonly<Record<string, number>>
export const CUES: readonly Cue[] = cues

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

export function reportsAt(when: number): Report[] {
  const dated: [State, string][] = [
    [stateAt(DRILLS.kannada, when), "2026-11-28T10:58:00+05:30"],
    [stateAt(DRILLS.hindi, when), "2026-11-28T10:55:00+05:30"],
    [stateAt(DRILLS.second, when), "2026-11-28T10:49:00+05:30"],
    [stateAt(DRILLS.first, when), "2026-11-28T10:42:00+05:30"],
  ]
  return dated.flatMap(([state, date]) =>
    state.phase.tag === "done" && state.outcome ? [{ ...state.outcome, date }] : [],
  )
}
