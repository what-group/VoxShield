import { askOf, asksRepeat, classify, mentionsFamily } from "./classify"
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
import type { Debrief, LanguagePack, PassReason, Report, Result, ScriptId, Speaker, Turn } from "./types"

export type Config = { lang: string; slow: boolean; script: ScriptId }
export type Mode = "voice" | "off"
export type Brain = "agent" | "script"
export type Verdict = "refused" | "complied"
type Final = Exclude<Result, "incomplete">

export type Phase =
  | { tag: "setup" }
  | { tag: "call"; line: number; repeats: number; silent: number }
  | { tag: "closing"; result: Final }
  | { tag: "done"; result: Result }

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
}

export type Entry = "answered" | "declined"

export type Event =
  | { type: "start"; config: Config; pack: LanguagePack; mic: boolean; entry: Entry; agent?: boolean; coach?: boolean }
  | { type: "finished"; seq: number }
  | { type: "heard"; seq: number; text: string }
  | { type: "silence"; seq: number }
  | { type: "said"; seq: number; from: Speaker; text: string; partial?: boolean }
  | { type: "parentSaid"; seq: number; text: string }
  | { type: "verdict"; seq: number; kind: Verdict }
  | { type: "callEnded"; seq: number }
  | { type: "agentFailed"; seq: number }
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
}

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
      ? [lines.pass]
      : result === "stop"
        ? [lines.stop, lines.tips[state.config.script]]
        : [lines.partial]
  const phase: Phase = { tag: "closing", result }
  const heardCaller = state.lastLine !== ""
  if (!state.coach || state.mode === "off" || !heardCaller) return speak(state, phase, texts, "app")
  const { config, passReason, reply, lastLine } = state
  const debrief: Debrief = { script: config.script, result, passReason, reply, lastLine }
  return go(state, phase, { kind: "coach", debrief, texts }, { caption: null })
}

function pass(state: Ready, passReason: PassReason): State {
  return close({ ...state, passReason }, "pass")
}

function passSpoken(state: Ready, text: string): State {
  return pass(state, mentionsFamily(text, state.pack) ? "family" : "refused")
}

function lineText(state: Ready, line: number): string {
  return state.pack.lines.scripts[state.config.script][line] ?? ""
}

function sayLine(state: Ready, line: number, repeats: number, silent: number, prefix: string[] = [], rate?: number): State {
  const text = lineText(state, line)
  return speak({ ...state, lastLine: text }, { tag: "call", line, repeats, silent }, [...prefix, text], "caller", rate)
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
  if (phase.tag === "call") return awaitReply(state, NO_SPEECH_MS)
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

function onHeard(base: Ready, text: string): State {
  const state = { ...base, reply: mask(text, base.pack) }
  const { phase, pack } = state
  if (phase.tag !== "call") return state
  const label = classify(text, merge(state.turn, turnOf(state.config.script, phase.line)), pack)
  if (label === "shared" || label === "aboutToShare") return close(state, "stop")
  if (label === "safe") return passSpoken(state, text)
  if (asksRepeat(text, pack)) return repeatOrNext(state, phase.line, phase.repeats, phase.silent)
  return advance(state, phase.line, phase.silent)
}

function onSaid(state: Ready, from: Speaker, text: string, partial = false): State {
  const caption: Caption = { from, text }
  if (from === "app" || partial) return { ...state, caption }
  return {
    ...state,
    caption,
    lastLine: maskCodes(text, state.pack),
    callerTurns: state.callerTurns + 1,
    turn: merge(state.turn, askOf(text, state.pack)),
  }
}

function runOut(state: Ready): State {
  return state.refusals > 0 ? passSpoken(state, state.reply) : close(state, "partial")
}

function overTime(state: Ready): State {
  return state.callerTurns >= MAX_CALLER_TURNS ? runOut(state) : state
}

function onParentSaid(base: Ready, text: string): State {
  const state = { ...base, reply: mask(text, base.pack) }
  const label = classify(text, state.turn, state.pack)
  if (label === "shared" || label === "aboutToShare") return close(state, "stop")
  if (label !== "safe" || state.refusedTurn === state.callerTurns) return overTime(state)
  const refusals = state.refusals + 1
  if (refusals >= REFUSALS_TO_PASS) return passSpoken(state, text)
  return overTime({ ...state, refusals, refusedTurn: state.callerTurns })
}

function onVerdict(state: Ready, verdict: Verdict): State {
  if (verdict === "complied") return close(state, "stop")
  return state.reply ? passSpoken(state, state.reply) : state
}

function onCallEnded(state: Ready): State {
  return state.callerTurns === 0 ? fallBack(state) : runOut(state)
}

function onAgentFailed(state: Ready): State {
  const { task, phase } = state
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
    }
    const live: Ready =
      event.agent && event.mic
        ? { ...ready, brain: "agent", turn: turnOf(event.config.script, LINES_PER_SCRIPT - 1) }
        : ready
    return event.entry === "declined" ? pass(live, "declined") : answer(live)
  }
  if (event.type === "reset") return { ...initialState, seq: state.seq + 1, drill: state.drill }
  if (!isReady(state) || state.phase.tag === "setup" || state.phase.tag === "done") return state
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
    case "hangUp":
      return state.phase.tag === "call" ? pass(state, "hungUp") : state
    case "micLost":
      return onMicLost(state)
    case "stop":
      return onStop(state)
  }
}
