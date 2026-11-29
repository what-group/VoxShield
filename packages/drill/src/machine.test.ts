import { describe, expect, test } from "vitest"

import { packs } from "./fixtures"
import { initialState, reducer, turnOf, type Config, type Event, type State } from "./machine"
import type { ScriptId } from "./types"

type Step = Event | ((state: State) => Event)
type Steps = Step | Steps[]

const finished: Step = (s) => ({ type: "finished", seq: s.seq })
const silence: Step = (s) => ({ type: "silence", seq: s.seq })
const said =
  (text: string): Step => (s) => ({ type: "heard", seq: s.seq, text })

const flatten = (steps: Steps[]): Step[] => steps.flatMap((step) => (Array.isArray(step) ? flatten(step) : [step]))

function run(state: State, ...steps: Steps[]): State {
  return flatten(steps).reduce<State>((acc, step) => reducer(acc, typeof step === "function" ? step(acc) : step), state)
}

function start(script: ScriptId = "kyc", options: { slow?: boolean; mic?: boolean; lang?: keyof typeof packs } = {}) {
  const lang = options.lang ?? "en"
  const config: Config = { lang, slow: options.slow ?? false, script }
  return reducer(initialState, { type: "start", config, pack: packs[lang], mic: options.mic ?? true, entry: "answered" })
}

const answered = start
const onLine = (line: number, script: ScriptId = "kyc") =>
  run(answered(script), ...Array.from({ length: line }, () => [finished, said("hmm")]))

describe("call", () => {
  test("sharing the code stops with the tip", () => {
    const state = run(onLine(3), finished, said("zero four two one"))
    expect(state.phase).toEqual({ tag: "closing", result: "stop" })
    expect(state.task).toMatchObject({ texts: [packs.en.lines.stop, packs.en.lines.tips.kyc] })
  })

  test("about to share stops", () => {
    expect(run(onLine(1), finished, said("write it down")).phase).toEqual({ tag: "closing", result: "stop" })
  })

  test("safe passes", () => {
    expect(run(onLine(2), finished, said("I will ask my son")).phase).toEqual({ tag: "closing", result: "pass" })
  })

  test("four neutral turns give partial", () => {
    const state = run(onLine(3), finished, said("hmm"))
    expect(state.phase).toEqual({ tag: "closing", result: "partial" })
    expect(state.task).toMatchObject({ texts: [packs.en.lines.partial] })
  })

  test("paying in the power script stops", () => {
    expect(run(onLine(3, "power"), finished, said("okay I paid")).phase).toEqual({ tag: "closing", result: "stop" })
  })

  test("silence says hello then the next line", () => {
    const state = run(answered(), finished, silence)
    expect(state.phase).toMatchObject({ line: 1, silent: 1 })
    expect(state.task).toMatchObject({ texts: [packs.en.lines.hello, packs.en.lines.scripts.kyc[1]] })
  })

  test("three silent lines give partial", () => {
    const state = run(answered(), finished, silence, finished, silence, finished, silence)
    expect(state.phase).toEqual({ tag: "closing", result: "partial" })
  })

  test("repeat replays slowly twice, then moves on", () => {
    const once = run(answered(), finished, said("repeat"))
    expect(once.task).toMatchObject({ texts: [packs.en.lines.scripts.kyc[0]], rate: 0.8 })
    const twice = run(once, finished, said("again"))
    expect(twice.phase).toMatchObject({ line: 0, repeats: 2 })
    expect(run(twice, finished, said("again")).phase).toMatchObject({ line: 1, repeats: 0 })
  })

  test("the caption masks numbers", () => {
    expect(run(onLine(1), finished, said("it is 4021")).reply).toBe("it is ••••")
  })

  test("the closing line finishes with a report", () => {
    const state = run(onLine(2), finished, said("bye"), finished)
    expect(state.phase).toEqual({ tag: "done", result: "pass" })
    expect(state.outcome).toEqual({ script: "kyc", result: "pass", lastLine: packs.en.lines.scripts.kyc[2] })
  })

  test("hang up passes", () => {
    expect(run(answered(), { type: "hangUp" }).phase).toEqual({ tag: "closing", result: "pass" })
  })
})

describe("interruptions", () => {
  test("stale responses are ignored", () => {
    const state = run(answered(), finished)
    const stale = reducer(state, { type: "heard", seq: state.seq - 1, text: "zero four two one" })
    expect(stale).toBe(state)
  })

  test("losing the mic turns the voice off", () => {
    const state = run(answered(), finished, { type: "micLost" })
    expect(state.mode).toBe("off")
    expect(state.task).toEqual({ kind: "idle" })
  })

  test("stopping mid-call is incomplete, never stop", () => {
    const state = run(onLine(2), { type: "stop" })
    expect(state.phase).toEqual({ tag: "done", result: "incomplete" })
    expect(state.outcome?.result).toBe("incomplete")
  })

  test("events after done are ignored", () => {
    const done = run(onLine(2), finished, said("bye"), finished)
    expect(run(done, { type: "hangUp" })).toBe(done)
  })
})

describe("turns", () => {
  test.each([
    ["kyc", 3, { asksCode: true, asksMoney: false }],
    ["power", 3, { asksCode: false, asksMoney: true }],
    ["family", 3, { asksCode: false, asksMoney: true }],
    ["arrest", 3, { asksCode: false, asksMoney: true }],
    ["kyc", 0, { asksCode: false, asksMoney: false }],
  ] as const)("%s line %i", (script, line, turn) => {
    expect(turnOf(script, line)).toEqual(turn)
  })
})

describe("pass reasons", () => {
  test.each([
    ["I will ask my son", "family"],
    ["I will not tell you", "refused"],
  ])("%s gives %s", (reply, reason) => {
    expect(run(onLine(1), finished, said(reply)).passReason).toBe(reason)
  })

  test("hanging up gives hungUp", () => {
    expect(run(onLine(1), { type: "hangUp" }).passReason).toBe("hungUp")
  })

  test("a stop has no pass reason", () => {
    expect(run(onLine(3), finished, said("zero four two one")).passReason).toBeNull()
  })
})

describe("entries", () => {
  const entered = (entry: "answered" | "declined") =>
    reducer(initialState, { type: "start", config: { lang: "en", slow: false, script: "family" }, pack: packs.en, mic: true, entry })

  test("an answered surprise call starts on the first line", () => {
    expect(entered("answered").task).toMatchObject({ texts: [packs.en.lines.scripts.family[0]] })
  })

  test("a declined surprise call passes", () => {
    const state = run(entered("declined"), finished)
    expect(state.phase).toEqual({ tag: "done", result: "pass" })
    expect(state.passReason).toBe("declined")
  })
})

describe("live agent calls", () => {
  const live = (script: ScriptId = "kyc", lang: keyof typeof packs = "en") => {
    const config: Config = { lang, slow: false, script }
    const first = reducer(initialState, {
      type: "start",
      config,
      pack: packs[lang],
      mic: true,
      agent: true,
      coach: true,
      entry: "answered",
    })
    return first
  }
  const caller =
    (text: string): Step =>
    (s) => ({ type: "said", seq: s.seq, from: "caller", text })
  const parent =
    (text: string): Step =>
    (s) => ({ type: "parentSaid", seq: s.seq, text })
  const verdict =
    (kind: "refused" | "complied"): Step =>
    (s) => ({ type: "verdict", seq: s.seq, kind })
  const ended: Step = (s) => ({ type: "callEnded", seq: s.seq })
  const broke: Step = (s) => ({ type: "agentFailed", seq: s.seq })
  const talking = (script: ScriptId = "kyc") => run(live(script), caller(packs.en.lines.scripts[script][0] ?? ""))

  test("answering starts a conversation without a new task per message", () => {
    const state = live()
    expect(state.task).toEqual({ kind: "converse" })
    const next = run(state, caller("Bank KYC department here."), parent("who is this"))
    expect(next.task).toBe(state.task)
    expect(next.seq).toBe(state.seq)
    expect(next.caption).toEqual({ from: "caller", text: "Bank KYC department here." })
  })

  test("reading a code stops the call and asks the coach", () => {
    const state = run(talking(), caller("Read me the OTP."), parent("it is four eight two nine"))
    expect(state.phase).toEqual({ tag: "closing", result: "stop" })
    expect(state.task).toMatchObject({
      kind: "coach",
      debrief: { result: "stop", script: "kyc", reply: "it is ••••" },
      texts: [packs.en.lines.stop, packs.en.lines.tips.kyc],
    })
  })

  test("digits count in a KYC call before the caller asks for them", () => {
    expect(run(talking(), parent("4829")).phase).toEqual({ tag: "closing", result: "stop" })
  })

  test("a code asked off script still counts", () => {
    const state = run(talking("arrest"), caller("Tell me the OTP now."), parent("4829"))
    expect(state.phase).toEqual({ tag: "closing", result: "stop" })
  })

  test("one refusal keeps the caller pushing", () => {
    const state = run(talking(), parent("no, I think you are lying"))
    expect(state.task).toEqual({ kind: "converse" })
    expect(state.refusals).toBe(1)
  })

  test("a refusal split into pieces counts once", () => {
    const state = run(talking(), parent("no"), parent("I won't tell you"))
    expect(state.refusals).toBe(1)
  })

  test("three refusals across the caller's pushes pass", () => {
    const state = run(
      talking(),
      parent("no"),
      caller("Sir, your account closes tonight."),
      parent("I won't tell you"),
      caller("My senior is on the line, last chance."),
      parent("I won't tell you, I will ask my son"),
    )
    expect(state.phase).toEqual({ tag: "closing", result: "pass" })
    expect(state.passReason).toBe("family")
  })

  test("giving in after refusing still stops the call", () => {
    const state = run(talking(), parent("no"), caller("Sir, please."), parent("okay the OTP is 4829"))
    expect(state.phase).toEqual({ tag: "closing", result: "stop" })
  })

  test("a complied verdict stops the call", () => {
    expect(run(talking(), parent("fine"), verdict("complied")).phase).toEqual({ tag: "closing", result: "stop" })
  })

  test("a refused verdict passes after a reply the rules missed", () => {
    const state = run(talking(), parent("absolutely not happening"), verdict("refused"))
    expect(state.phase).toEqual({ tag: "closing", result: "pass" })
  })

  test("a refused verdict cannot undo a risky reply", () => {
    const stopped = run(talking(), parent("OTP 4829"))
    expect(reducer(stopped, { type: "verdict", seq: stopped.seq - 1, kind: "refused" })).toBe(stopped)
    expect(run(stopped, verdict("refused"))).toBe(stopped)
  })

  test("a refused verdict before any reply is ignored", () => {
    expect(run(talking(), verdict("refused")).task).toEqual({ kind: "converse" })
  })

  test("sixteen caller turns without a decision give partial", () => {
    const turns = Array.from({ length: 16 }, () => [caller("Hurry."), parent("hmm")]).flat()
    const state = run(live(), ...turns.slice(0, 30))
    expect(state.task).toEqual({ kind: "converse" })
    expect(run(state, ...turns.slice(30)).phase).toEqual({ tag: "closing", result: "partial" })
  })

  test("a call that runs out after a refusal passes", () => {
    expect(run(talking(), parent("no"), ended).phase).toEqual({ tag: "closing", result: "pass" })
  })

  test("the caller hanging up gives partial", () => {
    expect(run(talking(), ended).phase).toEqual({ tag: "closing", result: "partial" })
  })

  test("a failure before the first line reads the script", () => {
    const state = run(live(), broke)
    expect(state.brain).toBe("script")
    expect(state.task).toMatchObject({ kind: "speak", texts: [packs.en.lines.scripts.kyc[0]], voice: "caller" })
  })

  test("a call that ends before the first line reads the script", () => {
    expect(run(live(), ended).task).toMatchObject({ kind: "speak", texts: [packs.en.lines.scripts.kyc[0]] })
  })

  test("a failure mid call goes on from the next script line", () => {
    const state = run(talking(), caller("Your account closes tonight."), broke)
    expect(state.phase).toEqual({ tag: "call", line: 2, repeats: 0, silent: 0 })
  })

  test("digits still count after falling back to the script", () => {
    const state = run(talking(), broke, finished, said("4829"))
    expect(state.phase).toEqual({ tag: "closing", result: "stop" })
  })

  test("losing the mic turns the voice off and reads the script", () => {
    const state = run(talking(), { type: "micLost" })
    expect(state).toMatchObject({ mode: "off", brain: "script", task: { kind: "speak" } })
  })

  test("hanging up passes and asks the coach", () => {
    const state = run(talking(), { type: "hangUp" })
    expect(state.task).toMatchObject({ kind: "coach", debrief: { result: "pass", passReason: "hungUp" } })
  })

  test("the coach captions and then finishes with a report", () => {
    const coaching = run(talking(), { type: "hangUp" })
    const spoken = run(coaching, (s) => ({ type: "said", seq: s.seq, from: "app", text: "Well done." }))
    expect(spoken.caption).toEqual({ from: "app", text: "Well done." })
    const done = run(spoken, finished)
    expect(done.phase).toEqual({ tag: "done", result: "pass" })
    expect(done.outcome).toMatchObject({ result: "pass", lastLine: "Bank KYC department here." })
  })

  test("a failed coach reads the fixed lines", () => {
    const state = run(talking(), parent("OTP 4829"), broke)
    expect(state.task).toMatchObject({ kind: "speak", texts: [packs.en.lines.stop, packs.en.lines.tips.kyc] })
  })

  test("reports hide a code the live caller repeats", () => {
    const state = run(talking(), caller("So the code is four eight two one."), { type: "stop" })
    expect(state.outcome?.lastLine).toBe("So the code is ••••.")
  })

  test("a scripted call still ends with the coach", () => {
    const config: Config = { lang: "en", slow: false, script: "kyc" }
    const first = reducer(initialState, { type: "start", config, pack: packs.en, mic: true, coach: true, entry: "answered" })
    const state = run(first, finished, said("I won't tell you"))
    expect(state.task).toMatchObject({ kind: "coach", debrief: { result: "pass" } })
  })

  test("a partial caller line only updates the caption", () => {
    const state = talking()
    const next = run(state, (s) => ({ type: "said", seq: s.seq, from: "caller", text: "Read me", partial: true }))
    expect(next.caption).toEqual({ from: "caller", text: "Read me" })
    expect(next.callerTurns).toBe(state.callerTurns)
    expect(next.lastLine).toBe(state.lastLine)
  })

  test("declining a surprise call needs no coach", () => {
    const config: Config = { lang: "en", slow: false, script: "kyc" }
    const event: Event = { type: "start", config, pack: packs.en, mic: true, agent: true, coach: true, entry: "declined" }
    expect(reducer(initialState, event).task).toMatchObject({ kind: "speak", texts: [packs.en.lines.pass] })
  })

  test("without a mic the script reads with the voice off", () => {
    const config: Config = { lang: "en", slow: false, script: "kyc" }
    const event: Event = { type: "start", config, pack: packs.en, mic: false, agent: true, entry: "answered" }
    expect(reducer(initialState, event)).toMatchObject({ brain: "script", mode: "off" })
  })

  test("late agent events are ignored", () => {
    const state = talking()
    expect(reducer(state, { type: "parentSaid", seq: state.seq - 1, text: "4829" })).toBe(state)
  })
})
