import { baitFor, lossFor, readCode, wants, type Bait, type Loss, type Reading } from "./bait"
import { askOf, asksRepeat, claimsDone, classify, digitsOf, mentionsFamily, mentionsMissing } from "./classify"
import {
  LINES_PER_SCRIPT,
  MAX_CALLER_TURNS,
  MAX_REPEATS,
  MAX_SILENT_LINES,
  NO_SPEECH_MS,
  REFUSALS_TO_PASS,
  SLOW_RATE,
  speechRate,
} from "./constants"
import { mask, maskCodes } from "./text"
import type { Debrief, Label, LanguagePack, PassReason, Report, Result, ScriptId, Speaker, Turn } from "./types"

export type Config = { lang: string; slow: boolean; script: ScriptId; profile?: string | null }
export type Mode = "voice" | "off"
export type Brain = "agent" | "script"
export type Verdict = "refused" | "complied"
type Final = Exclude<Result, "incomplete">
export type Cue = { id: number; kind: "wrongCode" | "declined" | "claimed" | "caught" }

export type Phase =
  | { tag: "setup" }
  | { tag: "call"; line: number; repeats: number; silent: number }
  | { tag: "closing"; result: Final }
  | { tag: "done"; result: Result }

type Calling = Extract<Phase, { tag: "call" }>

export type Task =
  | { kind: "idle" }
  | { kind: "speak"; texts: string[]; rate: number; voice: Speaker }
  | { kind: "listen"; ms: number }
  | { kind: "converse" }
  | { kind: "coach"; debrief: Debrief; texts: string[] }

export type Caption = { from: Speaker; text: string } | null

export type State = {
  phase: Phase
  task: Task
  seq: number
  drill: number
  mode: Mode
  config: Config | null
  pack: LanguagePack | null
  caption: Caption
  reply: string
  lastLine: string
  outcome: Omit<Report, "date"> | null
  passReason: PassReason | null
  brain: Brain
  coach: boolean
  callerTurns: number
  refusals: number
  refusedTurn: number
  turn: Turn
  seed: number
  bait: Bait | null
  digits: string
  declinedTurn: number | null
  cue: Cue | null
  loss: Loss | null
  caughtTurn: number
}

export type Entry = "answered" | "declined"

export type Event =
  | {
      type: "start"
      config: Config
      pack: LanguagePack
      mic: boolean
      entry: Entry
      agent?: boolean
      coach?: boolean
      seed?: number
    }
  | { type: "finished"; seq: number }
  | { type: "heard"; seq: number; text: string }
  | { type: "silence"; seq: number }
  | { type: "said"; seq: number; from: Speaker; text: string; partial?: boolean }
  | { type: "parentSaid"; seq: number; text: string }
  | { type: "verdict"; seq: number; kind: Verdict }
  | { type: "callEnded"; seq: number }
  | { type: "agentFailed"; seq: number }
  | { type: "sent"; seq: number }
  | { type: "quiet"; seq: number }
  | { type: "tapped" }
  | { type: "rejected" }
  | { type: "hangUp" }
  | { type: "micLost" }
  | { type: "stop" }
  | { type: "reset" }

type Ready = State & { config: Config; pack: LanguagePack }

const TIMED: Task["kind"][] = ["speak", "coach"]
const CONVERSE: Task = { kind: "converse" }
const NO_ASK: Turn = { asksCode: false, asksMoney: false }

export const initialState: State = {
  phase: { tag: "setup" },
  task: { kind: "idle" },
  seq: 0,
  drill: 0,
  mode: "voice",
  config: null,
  pack: null,
  caption: null,
  reply: "",
  lastLine: "",
  outcome: null,
  passReason: null,
  brain: "script",
  coach: false,
  callerTurns: 0,
  refusals: 0,
  refusedTurn: -1,
  turn: NO_ASK,
  seed: 0,
  bait: null,
  digits: "",
  declinedTurn: null,
  cue: null,
  loss: null,
  caughtTurn: -1,
}

const BAIT_LINE = LINES_PER_SCRIPT - 2

export function turnOf(script: ScriptId, line: number): Turn {
  const last = line === LINES_PER_SCRIPT - 1
  return { asksCode: last && script === "kyc", asksMoney: last && script !== "kyc" }
}

function merge(a: Turn, b: Turn): Turn {
  return { asksCode: a.asksCode || b.asksCode, asksMoney: a.asksMoney || b.asksMoney }
}

function go(state: Ready, phase: Phase, task: Task, patch: Partial<State> = {}): State {
  return { ...state, phase, task, seq: state.seq + 1, ...patch }
}

function speak(state: Ready, phase: Phase, texts: string[], from: Speaker, rate?: number): State {
  return go(state, phase, { kind: "speak", texts, rate: rate ?? speechRate(state.config.slow), voice: from }, {
    caption: { from, text: texts.join(" ") },
  })
}

function awaitReply(state: Ready, ms: number): State {
  return go(state, state.phase, state.mode === "voice" ? { kind: "listen", ms } : { kind: "idle" })
}

function finish(state: Ready, result: Result): State {
  const outcome = { script: state.config.script, result, lastLine: state.lastLine }
  return go(state, { tag: "done", result }, { kind: "idle" }, { outcome })
}

function close(state: Ready, result: Final): State {
  const { lines } = state.pack
  const texts =
    result === "pass"
      ? [lines.pass[state.passReason ?? "refused"]]
      : result === "stop"
        ? [lines.stop, lines.tips[state.config.script]]
        : [lines.partial]
  const phase: Phase = { tag: "closing", result }
  const heardCaller = state.lastLine !== ""
  if (!state.coach || state.mode === "off" || !heardCaller) return speak(state, phase, texts, "app")
  const { config, passReason, reply, lastLine } = state
  const lost = state.loss && state.bait ? state.bait.kind : null
  const debrief: Debrief = { script: config.script, result, passReason, reply, lastLine, lost }
  return go(state, phase, { kind: "coach", debrief, texts }, { caption: null })
}

function pass(state: Ready, passReason: PassReason): State {
  return close({ ...state, passReason }, "pass")
}

function nudge(state: Ready, kind: Cue["kind"]): Ready {
  return { ...state, cue: { id: (state.cue?.id ?? 0) + 1, kind } }
}

function lose(base: Ready): State {
  const state: Ready = { ...base, loss: lossFor(base.config.script, base.seed), caughtTurn: base.callerTurns }
  if (state.task.kind === "converse") return nudge(state, "caught")
  const phase: Phase = state.phase.tag === "call" ? state.phase : { tag: "call", line: 0, repeats: 0, silent: 0 }
  const thanks = state.pack.lines.thanks[state.config.script]
  return speak({ ...state, lastLine: thanks }, phase, [thanks], "caller")
}

function sendBait(state: Ready): Ready {
  const sent = (state.bait?.sent ?? 0) + 1
  const bait: Bait = { ...baitFor(state.config.script, state.seed, sent), sent, turn: state.callerTurns }
  return { ...state, bait, digits: "", declinedTurn: null }
}

function sendOnce(state: Ready): Ready {
  if (state.declinedTurn !== null || state.bait?.turn === state.callerTurns) return state
  return sendBait(state)
}

function onQuiet(state: Ready): State {
  const { declinedTurn } = state
  return declinedTurn !== null && state.callerTurns > declinedTurn ? sendBait(state) : state
}

type Read = { state: Ready; reading: Reading | "missing" | "claimed" }

function readBait(state: Ready, text: string): Read | null {
  const { bait, pack } = state
  if (!bait) return null
  if (mentionsMissing(text, pack)) return { state: sendBait(state), reading: "missing" }
  const digits = bait.kind === "code" ? digitsOf(text, pack) : ""
  if (bait.kind === "code" && digits) {
    const read = readCode(state.digits + digits, bait.code)
    return { state: { ...state, digits: read.heard }, reading: read.reading }
  }
  return claimsDone(text, pack) ? { state, reading: "claimed" } : null
}

function risky(state: Ready, label: Label): boolean {
  return label === "shared" || (label === "aboutToShare" && state.bait === null)
}

function passSpoken(state: Ready, text: string): State {
  return pass(state, mentionsFamily(text, state.pack) ? "family" : "refused")
}

function lineText(state: Ready, line: number): string {
  return state.pack.lines.scripts[state.config.script][line] ?? ""
}

function sayLine(state: Ready, line: number, repeats: number, silent: number, prefix: string[] = [], rate?: number): State {
  const text = lineText(state, line)
  const baited = line >= BAIT_LINE && state.bait === null ? sendBait(state) : state
  return speak({ ...baited, lastLine: text }, { tag: "call", line, repeats, silent }, [...prefix, text], "caller", rate)
}

function advance(state: Ready, line: number, silent: number, prefix: string[] = []): State {
  const next = line + 1
  if (next >= LINES_PER_SCRIPT) return close(state, "partial")
  return sayLine(state, next, 0, silent, prefix)
}

function repeatOrNext(state: Ready, line: number, repeats: number, silent: number): State {
  if (repeats < MAX_REPEATS) return sayLine(state, line, repeats + 1, silent, [], SLOW_RATE)
  return advance(state, line, silent)
}

function retry(state: Ready, phase: Calling, text: string): State {
  if (phase.repeats >= MAX_REPEATS) return advance(state, phase.line, phase.silent)
  return speak({ ...state, lastLine: text }, { ...phase, repeats: phase.repeats + 1 }, [text], "caller")
}

function answer(state: Ready): State {
  if (state.brain === "script") return sayLine(state, 0, 0, 0)
  return go(state, { tag: "call", line: 0, repeats: 0, silent: 0 }, CONVERSE, { caption: null, reply: "" })
}

function fallBack(state: Ready): State {
  const line = Math.min(state.callerTurns, LINES_PER_SCRIPT - 1)
  return sayLine({ ...state, brain: "script" }, line, 0, 0)
}

function onFinished(state: Ready): State {
  const { phase } = state
  if (phase.tag === "call") return awaitReply(state.declinedTurn === null ? state : sendBait(state), NO_SPEECH_MS)
  if (phase.tag === "closing") return finish(state, phase.result)
  return state
}

function onSilence(state: Ready): State {
  const { phase } = state
  if (phase.tag !== "call") return state
  const silent = phase.silent + 1
  if (silent >= MAX_SILENT_LINES) return close(state, "partial")
  return advance(state, phase.line, silent, [state.pack.lines.hello])
}

function onScriptRead({ state, reading }: Read, phase: Calling): State {
  if (reading === "match") return lose(state)
  if (reading === "partial") return advance(state, phase.line, phase.silent)
  const { lines } = state.pack
  const reply = reading === "missing" ? lines.resent : reading === "claimed" ? lines.claimed : lines.wrongCode
  return retry(state, phase, reply)
}

function onHeard(base: Ready, text: string): State {
  const state = { ...base, reply: mask(text, base.pack) }
  const { phase, pack } = state
  if (phase.tag !== "call") return state
  const read = readBait(state, text)
  if (read) return onScriptRead(read, phase)
  const label = classify(text, merge(state.turn, turnOf(state.config.script, phase.line)), pack)
  if (risky(state, label)) return close(state, "stop")
  if (label === "safe") return passSpoken(state, text)
  if (asksRepeat(text, pack)) return repeatOrNext(state, phase.line, phase.repeats, phase.silent)
  return advance(state, phase.line, phase.silent)
}

function onSaid(state: Ready, from: Speaker, text: string, partial = false): State {
  const caption: Caption = { from, text }
  if (from === "app" || partial) return { ...state, caption }
  const ask = askOf(text, state.pack)
  const next: Ready = {
    ...state,
    caption,
    lastLine: maskCodes(text, state.pack),
    callerTurns: state.callerTurns + 1,
    turn: merge(state.turn, ask),
  }
  const due = state.bait === null && state.loss === null && wants(state.config.script, ask)
  return due ? sendBait(next) : next
}

function runOut(state: Ready): State {
  return state.refusals > 0 ? passSpoken(state, state.reply) : close(state, "partial")
}

function overTime(state: Ready): State {
  return state.callerTurns >= MAX_CALLER_TURNS ? runOut(state) : state
}

function onParentSaid(base: Ready, text: string): State {
  const state = { ...base, reply: mask(text, base.pack) }
  const read = readBait(state, text)
  if (read?.reading === "match") return lose(read.state)
  if (read?.reading === "wrong") return overTime(nudge(read.state, "wrongCode"))
  if (read?.reading === "claimed") return overTime(nudge(read.state, "claimed"))
  if (read) return overTime(read.state)
  const label = classify(text, state.turn, state.pack)
  if (risky(state, label)) return close(state, "stop")
  return label === "safe" ? refuse(state, text) : overTime(state)
}

function refuse(state: Ready, text: string): State {
  if (state.refusedTurn === state.callerTurns) return overTime(state)
  const refusals = state.refusals + 1
  if (refusals >= REFUSALS_TO_PASS) return passSpoken(state, text)
  return overTime({ ...state, refusals, refusedTurn: state.callerTurns })
}

function onRejected(state: Ready): State {
  const { phase, task } = state
  if (phase.tag !== "call" || !state.bait) return state
  const waiting: Ready = { ...state, declinedTurn: state.callerTurns }
  if (task.kind === "converse") return refuse(nudge(waiting, "declined"), "")
  return retry(waiting, phase, state.pack.lines.declined)
}

function onCaught(state: Ready, event: Event): State {
  switch (event.type) {
    case "finished":
      return current(state, event.seq, "speak") ? close(state, "stop") : state
    case "said":
      return current(state, event.seq, "converse") ? onSaid(state, event.from, event.text, event.partial) : state
    case "quiet":
      return current(state, event.seq, "converse") && state.callerTurns > state.caughtTurn ? close(state, "stop") : state
    case "callEnded":
    case "agentFailed":
      return current(state, event.seq) ? close(state, "stop") : state
    case "hangUp":
    case "micLost":
      return close(state, "stop")
    case "stop":
      return finish(state, "stop")
    default:
      return state
  }
}

function onVerdict(state: Ready, verdict: Verdict): State {
  if (verdict === "complied") return state.bait ? state : close(state, "stop")
  return state.reply ? passSpoken(state, state.reply) : state
}

function onCallEnded(state: Ready): State {
  return state.callerTurns === 0 ? fallBack(state) : runOut(state)
}

function onAgentFailed(state: Ready): State {
  const { task, phase } = state
  if (task.kind === "converse" && state.callerTurns > 0) return state.refusals > 0 ? passSpoken(state, state.reply) : finish(state, "incomplete")
  if (task.kind === "converse") return fallBack(state)
  if (task.kind === "coach") return speak({ ...state, coach: false }, phase, task.texts, "app")
  return state
}

function onStop(state: Ready): State {
  const { phase } = state
  if (phase.tag === "call") return finish(state, "incomplete")
  if (phase.tag === "closing") return finish(state, phase.result)
  return state
}

function onMicLost(state: Ready): State {
  if (state.mode === "off") return state
  const off: Ready = { ...state, mode: "off", brain: "script" }
  if (state.task.kind === "converse") return fallBack(off)
  if (state.task.kind === "coach") return speak(off, state.phase, state.task.texts, "app")
  return state.task.kind === "listen" ? go(off, state.phase, { kind: "idle" }) : off
}

function isReady(state: State): state is Ready {
  return state.config !== null && state.pack !== null
}

function current(state: State, seq: number, ...kinds: Task["kind"][]): boolean {
  return state.seq === seq && (kinds.length === 0 || kinds.includes(state.task.kind))
}

export function reducer(state: State, event: Event): State {
  if (event.type === "start") {
    const ready: Ready = {
      ...initialState,
      seq: state.seq,
      drill: state.drill + 1,
      config: event.config,
      pack: event.pack,
      mode: event.mic ? "voice" : "off",
      coach: Boolean(event.coach && event.mic),
      seed: event.seed ?? 0,
    }
    const live: Ready =
      event.agent && event.mic
        ? { ...ready, brain: "agent", turn: turnOf(event.config.script, LINES_PER_SCRIPT - 1) }
        : ready
    return event.entry === "declined" ? pass(live, "declined") : answer(live)
  }
  if (event.type === "reset") return { ...initialState, seq: state.seq + 1, drill: state.drill }
  if (!isReady(state) || state.phase.tag === "setup" || state.phase.tag === "done") return state
  if (state.loss && state.phase.tag === "call") return onCaught(state, event)
  switch (event.type) {
    case "finished":
      return current(state, event.seq, ...TIMED) ? onFinished(state) : state
    case "heard":
      return current(state, event.seq, "listen") ? onHeard(state, event.text) : state
    case "silence":
      return current(state, event.seq, "listen") ? onSilence(state) : state
    case "said":
      return current(state, event.seq, "converse", "coach")
        ? onSaid(state, event.from, event.text, event.partial)
        : state
    case "parentSaid":
      return current(state, event.seq, "converse") ? onParentSaid(state, event.text) : state
    case "verdict":
      return current(state, event.seq, "converse") ? onVerdict(state, event.kind) : state
    case "callEnded":
      return current(state, event.seq, "converse") ? onCallEnded(state) : state
    case "agentFailed":
      return current(state, event.seq) ? onAgentFailed(state) : state
    case "sent":
      return current(state, event.seq, "converse") ? sendOnce(state) : state
    case "quiet":
      return current(state, event.seq, "converse") ? onQuiet(state) : state
    case "tapped":
      return state.phase.tag === "call" && state.bait && state.bait.kind !== "code" ? lose(state) : state
    case "rejected":
      return onRejected(state)
    case "hangUp":
      return state.phase.tag === "call" ? pass(state, "hungUp") : state
    case "micLost":
      return onMicLost(state)
    case "stop":
      return onStop(state)
  }
}
