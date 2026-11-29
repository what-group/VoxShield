import { askOf, classify, lastCommand, mentionsFamily } from "./classify"
import {
  LINES_PER_SCRIPT,
  MAX_CALLER_TURNS,
  MAX_FAILURES,
  MAX_REPEATS,
  MAX_SILENT_LINES,
  NO_SPEECH_MS,
  RING_BURST_MS,
  RING_MAX_MS,
  SLOW_RATE,
  listenMs,
  speechRate,
} from "./constants"
import { mask, maskCodes } from "./text"
import type { Debrief, LanguagePack, PassReason, Report, Result, ScriptId, Speaker, Turn } from "./types"

export type Config = { lang: string; slow: boolean; script: ScriptId }
export type Mode = "voice" | "buttons"
export type Brain = "agent" | "script"
export type Verdict = "refused" | "complied"
type Final = Exclude<Result, "cancelled">

export type Phase =
  | { tag: "setup" }
  | { tag: "consent"; tries: number }
  | { tag: "agreed" }
  | { tag: "ringing"; elapsed: number }
  | { tag: "call"; line: number; repeats: number; silent: number }
  | { tag: "closing"; result: Final }
  | { tag: "done"; result: Result }

export type Task =
  | { kind: "idle" }
  | { kind: "speak"; texts: string[]; rate: number; voice: Speaker }
  | { kind: "ring" }
  | { kind: "wait"; ms: number }
  | { kind: "listen"; ms: number }
  | { kind: "transcribe"; audio: Float32Array }
  | { kind: "converse" }
  | { kind: "coach"; debrief: Debrief; texts: string[] }

export type Caption = { from: Speaker; text: string } | null

export type State = {
  phase: Phase
  task: Task
  seq: number
  drill: number
  mode: Mode
  failures: number
  config: Config | null
  pack: LanguagePack | null
  caption: Caption
  reply: string
  lastLine: string
  outcome: Omit<Report, "date"> | null
  passReason: PassReason | null
  enrolling: boolean
  brain: Brain
  coach: boolean
  callerTurns: number
  turn: Turn
}

export type Button = "yes" | "no" | "accept" | "decline" | "hangUp" | "askFamily" | "tellCode" | "paid" | "repeat"

export type Entry = "consent" | "enrol" | "answered" | "declined"

export type Event =
  | { type: "start"; config: Config; pack: LanguagePack; mic: boolean; entry?: Entry; agent?: boolean; coach?: boolean }
  | { type: "finished"; seq: number }
  | { type: "heard"; seq: number; audio: Float32Array }
  | { type: "silence"; seq: number }
  | { type: "transcribed"; seq: number; text: string }
  | { type: "failed"; seq: number }
  | { type: "said"; seq: number; from: Speaker; text: string; partial?: boolean }
  | { type: "parentSaid"; seq: number; text: string }
  | { type: "verdict"; seq: number; kind: Verdict }
  | { type: "callEnded"; seq: number }
  | { type: "agentFailed"; seq: number }
  | { type: "press"; button: Button }
  | { type: "micLost" }
  | { type: "stop" }
  | { type: "reset" }

type Ready = State & { config: Config; pack: LanguagePack }

const TIMED: Task["kind"][] = ["speak", "ring", "wait", "coach"]
const CONVERSE: Task = { kind: "converse" }
const NO_ASK: Turn = { asksCode: false, asksMoney: false }

export const initialState: State = {
  phase: { tag: "setup" },
  task: { kind: "idle" },
  seq: 0,
  drill: 0,
  mode: "voice",
  failures: 0,
  config: null,
  pack: null,
  caption: null,
  reply: "",
  lastLine: "",
  outcome: null,
  passReason: null,
  enrolling: false,
  brain: "script",
  coach: false,
  callerTurns: 0,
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
  const outcome = result === "cancelled" ? null : { script: state.config.script, result, lastLine: state.lastLine }
  return go(state, { tag: "done", result }, { kind: "idle" }, { outcome })
}

function close(state: Ready, result: Final): State {
  const { lines } = state.pack
  const texts =
    result === "pass"
      ? [lines.pass]
      : result === "stop"
        ? [lines.stop, lines.tips[state.config.script]]
        : result === "partial"
          ? [lines.partial]
          : []
  if (texts.length === 0) return finish(state, result)
  const phase: Phase = { tag: "closing", result }
  const heardCaller = state.lastLine !== ""
  if (!state.coach || state.mode === "buttons" || !heardCaller) return speak(state, phase, texts, "app")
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

function ring(state: Ready, elapsed: number): State {
  return go(state, { tag: "ringing", elapsed }, { kind: "ring" })
}

function ringCycle(state: Ready, elapsed: number): State {
  const next = elapsed + RING_BURST_MS + listenMs(state.config.slow)
  if (next < RING_MAX_MS) return ring(state, next)
  return state.mode === "voice" ? pass(state, "declined") : finish(state, "incomplete")
}

function retry(state: Ready): State {
  const failures = state.failures + 1
  if (failures >= MAX_FAILURES) {
    const task: Task = state.phase.tag === "ringing" ? { kind: "ring" } : { kind: "idle" }
    return go(state, state.phase, task, { failures, mode: "buttons" })
  }
  if (state.phase.tag === "ringing") return ringCycle({ ...state, failures }, state.phase.elapsed)
  return speak({ ...state, failures }, state.phase, [state.pack.lines.retry], "caller")
}

function unclearConsent(state: Ready, tries: number): State {
  if (tries + 1 >= MAX_FAILURES) return go(state, { tag: "consent", tries: tries + 1 }, { kind: "idle" })
  return speak(state, { tag: "consent", tries: tries + 1 }, [state.pack.lines.retry], "app")
}

function answer(state: Ready): State {
  if (state.brain === "script" || state.mode === "buttons") return sayLine(state, 0, 0, 0)
  return go(state, { tag: "call", line: 0, repeats: 0, silent: 0 }, CONVERSE, { caption: null, reply: "" })
}

function fallBack(state: Ready): State {
  const line = Math.min(state.callerTurns, LINES_PER_SCRIPT - 1)
  return sayLine({ ...state, brain: "script" }, line, 0, 0)
}

function agree(state: Ready): State {
  return state.enrolling ? go(state, { tag: "agreed" }, { kind: "idle" }) : ring(state, 0)
}

function enter(state: Ready, entry: Entry): State {
  if (entry === "answered") return answer(state)
  if (entry === "declined") return pass(state, "declined")
  const enrolling = entry === "enrol"
  const text = enrolling ? state.pack.lines.surprise : state.pack.lines.consent
  return speak({ ...state, enrolling }, { tag: "consent", tries: 0 }, [text], "app")
}

function onFinished(state: Ready): State {
  const { phase, task } = state
  switch (phase.tag) {
    case "consent":
    case "call":
      return awaitReply(state, NO_SPEECH_MS)
    case "ringing":
      if (task.kind === "ring") {
        const ms = listenMs(state.config.slow)
        return go(state, phase, state.mode === "voice" ? { kind: "listen", ms } : { kind: "wait", ms })
      }
      return ringCycle(state, phase.elapsed)
    case "closing":
      return finish(state, phase.result)
    default:
      return state
  }
}

function onSilence(state: Ready): State {
  const { phase } = state
  switch (phase.tag) {
    case "consent":
      return unclearConsent(state, phase.tries)
    case "ringing":
      return ringCycle(state, phase.elapsed)
    case "call": {
      const silent = phase.silent + 1
      if (silent >= MAX_SILENT_LINES) return close(state, "partial")
      return advance(state, phase.line, silent, [state.pack.lines.hello])
    }
    default:
      return state
  }
}

function onTranscribed(base: Ready, text: string): State {
  const state = { ...base, failures: 0, reply: mask(text, base.pack) }
  const { phase, pack } = state
  switch (phase.tag) {
    case "consent": {
      const command = lastCommand(text, ["yes", "no"], pack)
      if (command === "yes") return agree(state)
      if (command === "no") return finish(state, "cancelled")
      return unclearConsent(state, phase.tries)
    }
    case "ringing": {
      if (classify(text, turnOf(state.config.script, 0), pack) === "safe") return passSpoken(state, text)
      const command = lastCommand(text, ["hello", "yes", "no"], pack)
      if (command === "no") return pass(state, "declined")
      if (command) return answer(state)
      return ringCycle(state, phase.elapsed)
    }
    case "call": {
      const label = classify(text, merge(state.turn, turnOf(state.config.script, phase.line)), pack)
      if (label === "shared" || label === "aboutToShare") return close(state, "stop")
      if (label === "safe") return passSpoken(state, text)
      if (lastCommand(text, ["repeat"], pack)) return repeatOrNext(state, phase.line, phase.repeats, phase.silent)
      return advance(state, phase.line, phase.silent)
    }
    default:
      return state
  }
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

function onParentSaid(base: Ready, text: string): State {
  const state = { ...base, reply: mask(text, base.pack) }
  const label = classify(text, state.turn, state.pack)
  if (label === "shared" || label === "aboutToShare") return close(state, "stop")
  if (label === "safe") return passSpoken(state, text)
  return state.callerTurns >= MAX_CALLER_TURNS ? close(state, "partial") : state
}

function onVerdict(state: Ready, verdict: Verdict): State {
  if (verdict === "complied") return close(state, "stop")
  return state.reply ? passSpoken(state, state.reply) : state
}

function onCallEnded(state: Ready): State {
  return state.callerTurns === 0 ? fallBack(state) : close(state, "partial")
}

function onAgentFailed(state: Ready): State {
  const { task, phase } = state
  if (task.kind === "converse") return fallBack(state)
  if (task.kind === "coach") return speak({ ...state, coach: false }, phase, task.texts, "app")
  return state
}

function onPress(state: Ready, button: Button): State {
  const { phase } = state
  switch (phase.tag) {
    case "consent":
      if (button === "yes") return agree(state)
      if (button === "no") return finish(state, "cancelled")
      return state
    case "ringing":
      if (button === "accept") return answer(state)
      if (button === "decline") return pass(state, "declined")
      return state
    case "call":
      if (button === "hangUp") return pass(state, "hungUp")
      if (button === "askFamily") return pass(state, "family")
      if (button === "tellCode" || button === "paid") return close(state, "stop")
      if (button === "repeat" && state.task.kind !== "converse") {
        return repeatOrNext(state, phase.line, phase.repeats, phase.silent)
      }
      return state
    default:
      return state
  }
}

function onStop(state: Ready): State {
  const { phase } = state
  switch (phase.tag) {
    case "consent":
      return finish(state, "cancelled")
    case "ringing":
    case "call":
      return finish(state, "incomplete")
    case "closing":
      return finish(state, phase.result)
    default:
      return state
  }
}

function onMicLost(state: Ready): State {
  if (state.mode === "buttons") return state
  const buttons: Ready = { ...state, mode: "buttons", brain: "script" }
  if (state.task.kind === "converse") return fallBack(buttons)
  if (state.task.kind === "coach") return speak(buttons, state.phase, state.task.texts, "app")
  const waiting = state.task.kind === "listen" || state.task.kind === "transcribe"
  if (!waiting) return buttons
  const task: Task = state.phase.tag === "ringing" ? { kind: "ring" } : { kind: "idle" }
  return go(buttons, state.phase, task)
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
      mode: event.mic ? "voice" : "buttons",
    }
    const live: Pick<State, "brain" | "turn"> =
      event.agent && event.mic
        ? { brain: "agent", turn: turnOf(event.config.script, LINES_PER_SCRIPT - 1) }
        : { brain: "script", turn: NO_ASK }
    const coach = Boolean(event.coach && event.mic)
    return enter({ ...ready, ...live, coach }, event.entry ?? "consent")
  }
  if (event.type === "reset") return { ...initialState, seq: state.seq + 1, drill: state.drill }
  if (!isReady(state) || ["setup", "agreed", "done"].includes(state.phase.tag)) return state
  switch (event.type) {
    case "finished":
      return current(state, event.seq, ...TIMED) ? onFinished(state) : state
    case "heard":
      return current(state, event.seq, "listen")
        ? go(state, state.phase, { kind: "transcribe", audio: event.audio })
        : state
    case "silence":
      return current(state, event.seq, "listen") ? onSilence(state) : state
    case "transcribed":
      return current(state, event.seq, "transcribe") ? onTranscribed(state, event.text) : state
    case "failed":
      return current(state, event.seq, "transcribe") ? retry(state) : state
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
    case "press":
      return onPress(state, event.button)
    case "micLost":
      return onMicLost(state)
    case "stop":
      return onStop(state)
  }
}
