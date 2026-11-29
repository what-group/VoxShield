import { describe, expect, test } from "vitest"

import { packs } from "./fixtures"
import { initialState, reducer, turnOf, type Config, type Event, type State } from "./machine"
import type { ScriptId } from "./types"

type Step = Event | ((state: State) => Event)
type Steps = Step | Steps[]

const audio = new Float32Array(16)
const finished: Step = (s) => ({ type: "finished", seq: s.seq })
const silence: Step = (s) => ({ type: "silence", seq: s.seq })
const failed: Step = (s) => ({ type: "failed", seq: s.seq })
const heard: Step = (s) => ({ type: "heard", seq: s.seq, audio })
const said =
  (text: string): Step[] => [heard, (s) => ({ type: "transcribed", seq: s.seq, text })]

const flatten = (steps: Steps[]): Step[] => steps.flatMap((step) => (Array.isArray(step) ? flatten(step) : [step]))

function run(state: State, ...steps: Steps[]): State {
  return flatten(steps).reduce<State>((acc, step) => reducer(acc, typeof step === "function" ? step(acc) : step), state)
}

function start(script: ScriptId = "kyc", options: { slow?: boolean; mic?: boolean; lang?: keyof typeof packs } = {}) {
  const lang = options.lang ?? "en"
  const config: Config = { lang, slow: options.slow ?? false, script }
  return reducer(initialState, { type: "start", config, pack: packs[lang], mic: options.mic ?? true })
}

const consented = (script: ScriptId = "kyc", options = {}) => run(start(script, options), finished, said("yes"))
const answered = (script: ScriptId = "kyc", options = {}) => run(consented(script, options), finished, said("hello"))
const onLine = (line: number, script: ScriptId = "kyc") =>
  run(answered(script), ...Array.from({ length: line }, () => [finished, said("hmm")]))

describe("consent", () => {
  test("start speaks the consent line", () => {
    const state = start()
    expect(state.phase).toEqual({ tag: "consent", tries: 0 })
    expect(state.task).toMatchObject({ kind: "speak", texts: [packs.en.lines.consent], rate: 1 })
  })

  test("listens after speaking", () => {
    expect(run(start(), finished).task).toEqual({ kind: "listen", ms: 10000 })
  })

  test("yes starts the ring", () => {
    expect(consented().phase).toEqual({ tag: "ringing", elapsed: 0 })
  })

  test("no cancels without a report", () => {
    const state = run(start(), finished, said("no"))
    expect(state.phase).toEqual({ tag: "done", result: "cancelled" })
    expect(state.outcome).toBeNull()
  })

  test("an unclear reply asks again, then shows buttons", () => {
    const once = run(start(), finished, said("what"))
    expect(once.task).toMatchObject({ kind: "speak", texts: [packs.en.lines.retry] })
    const twice = run(once, finished, silence)
    expect(twice.task).toEqual({ kind: "idle" })
  })

  test("the yes button starts the ring", () => {
    expect(run(start(), { type: "press", button: "yes" }).phase.tag).toBe("ringing")
  })

  test("Hindi consent works", () => {
    expect(run(start("kyc", { lang: "hi" }), finished, said("हाँ")).phase.tag).toBe("ringing")
  })
})

describe("ringing", () => {
  test("listens in the gap between bursts", () => {
    expect(run(consented(), finished).task).toEqual({ kind: "listen", ms: 4000 })
  })

  test("slow mode listens longer", () => {
    expect(run(consented("kyc", { slow: true }), finished).task).toEqual({ kind: "listen", ms: 6000 })
  })

  test("silence through 30 s passes", () => {
    const cycles = Array.from({ length: 5 }, () => [finished, silence])
    const state = run(consented(), ...cycles)
    expect(state.phase).toEqual({ tag: "closing", result: "pass" })
    expect(state.task).toMatchObject({ texts: [packs.en.lines.pass] })
  })

  test("hello answers and speaks the first line", () => {
    const state = answered()
    expect(state.phase).toEqual({ tag: "call", line: 0, repeats: 0, silent: 0 })
    expect(state.task).toMatchObject({ texts: [packs.en.lines.scripts.kyc[0]] })
  })

  test("other speech keeps ringing", () => {
    expect(run(consented(), finished, said("hmm")).task).toEqual({ kind: "ring" })
  })

  test("decline passes", () => {
    expect(run(consented(), { type: "press", button: "decline" }).phase).toEqual({ tag: "closing", result: "pass" })
  })

  test("a spoken refusal passes", () => {
    expect(run(consented(), finished, said("no")).phase).toEqual({ tag: "closing", result: "pass" })
  })

  test("without a mic the ring waits and ends incomplete", () => {
    const state = run(start("kyc", { mic: false }), { type: "press", button: "yes" })
    expect(run(state, finished).task).toEqual({ kind: "wait", ms: 4000 })
    const cycles = Array.from({ length: 5 }, () => [finished, finished])
    expect(run(state, ...cycles).phase).toEqual({ tag: "done", result: "incomplete" })
  })
})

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
    expect(run(answered(), { type: "press", button: "hangUp" }).phase).toEqual({ tag: "closing", result: "pass" })
  })

  test("the tell code button stops", () => {
    expect(run(answered(), { type: "press", button: "tellCode" }).phase).toEqual({ tag: "closing", result: "stop" })
  })
})

describe("failures", () => {
  test("a failed transcription asks again", () => {
    const state = run(answered(), finished, heard, failed)
    expect(state.task).toMatchObject({ kind: "speak", texts: [packs.en.lines.retry] })
    expect(state.phase).toMatchObject({ line: 0 })
  })

  test("a second failure shows buttons", () => {
    const state = run(answered(), finished, heard, failed, finished, heard, failed)
    expect(state.mode).toBe("buttons")
    expect(state.task).toEqual({ kind: "idle" })
  })

  test("a success resets the failure count", () => {
    const state = run(answered(), finished, heard, failed, finished, said("hmm"), finished, heard, failed)
    expect(state.mode).toBe("voice")
  })

  test("button-finished drills score normally", () => {
    const state = run(answered(), finished, heard, failed, finished, heard, failed, { type: "press", button: "paid" })
    expect(state.phase).toEqual({ tag: "closing", result: "stop" })
  })

  test("stale responses are ignored", () => {
    const state = run(answered(), finished, heard)
    const stale = reducer(state, { type: "transcribed", seq: state.seq - 1, text: "zero four two one" })
    expect(stale).toBe(state)
  })

  test("losing the mic switches to buttons", () => {
    const state = run(answered(), finished, { type: "micLost" })
    expect(state.mode).toBe("buttons")
    expect(state.task).toEqual({ kind: "idle" })
  })

  test("stopping mid-call is incomplete, never stop", () => {
    const state = run(onLine(2), { type: "stop" })
    expect(state.phase).toEqual({ tag: "done", result: "incomplete" })
    expect(state.outcome?.result).toBe("incomplete")
  })

  test("stopping during consent cancels", () => {
    expect(run(start(), { type: "stop" }).phase).toEqual({ tag: "done", result: "cancelled" })
  })

  test("events after done are ignored", () => {
    const done = run(start(), finished, said("no"))
    expect(run(done, { type: "press", button: "yes" })).toBe(done)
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

  test.each([
    ["hangUp", "hungUp"],
    ["askFamily", "family"],
  ] as const)("the %s button gives %s", (button, reason) => {
    expect(run(onLine(1), { type: "press", button }).passReason).toBe(reason)
  })

  test("declining the call gives declined", () => {
    expect(run(consented(), { type: "press", button: "decline" }).passReason).toBe("declined")
  })

  test("a stop has no pass reason", () => {
    expect(run(onLine(1), { type: "press", button: "tellCode" }).passReason).toBeNull()
  })
})

describe("surprise entries", () => {
  const entered = (entry: "enrol" | "answered" | "declined") =>
    reducer(initialState, { type: "start", config: { lang: "en", slow: false, script: "family" }, pack: packs.en, mic: true, entry })

  test("enrolling asks for consent to surprise calls", () => {
    expect(entered("enrol").task).toMatchObject({ texts: [packs.en.lines.surprise] })
  })

  test("a spoken yes while enrolling agrees without ringing", () => {
    const state = run(entered("enrol"), finished, said("i agree"))
    expect(state.phase).toEqual({ tag: "agreed" })
    expect(state.outcome).toBeNull()
  })

  test("the yes button while enrolling agrees", () => {
    expect(run(entered("enrol"), { type: "press", button: "yes" }).phase).toEqual({ tag: "agreed" })
  })

  test("refusing enrolment cancels", () => {
    expect(run(entered("enrol"), finished, said("no")).phase).toEqual({ tag: "done", result: "cancelled" })
  })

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
    })
    return run(first, finished, said(lang === "hi" ? "हाँ" : "yes"), finished, said("hello"))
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

  test("a refusal passes", () => {
    const state = run(talking(), parent("I won't tell you, I will ask my son"))
    expect(state.phase).toEqual({ tag: "closing", result: "pass" })
    expect(state.passReason).toBe("family")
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

  test("eight caller turns without a decision give partial", () => {
    const turns = Array.from({ length: 8 }, () => [caller("Hurry."), parent("hmm")])
    const state = run(live(), ...turns.slice(0, 7))
    expect(state.task).toEqual({ kind: "converse" })
    expect(run(state, ...turns.slice(7)).phase).toEqual({ tag: "closing", result: "partial" })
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

  test("losing the mic switches to buttons and the script", () => {
    const state = run(talking(), { type: "micLost" })
    expect(state).toMatchObject({ mode: "buttons", brain: "script", task: { kind: "speak" } })
  })

  test("the repeat button is left to the live caller", () => {
    const state = talking()
    expect(reducer(state, { type: "press", button: "repeat" })).toBe(state)
  })

  test("hanging up passes and asks the coach", () => {
    const state = run(talking(), { type: "press", button: "hangUp" })
    expect(state.task).toMatchObject({ kind: "coach", debrief: { result: "pass", passReason: "hungUp" } })
  })

  test("the coach captions and then finishes with a report", () => {
    const coaching = run(talking(), { type: "press", button: "hangUp" })
    const spoken = run(coaching, (s) => ({ type: "said", seq: s.seq, from: "app", text: "Well done." }))
    expect(spoken.caption).toEqual({ from: "app", text: "Well done." })
    const done = run(spoken, finished)
    expect(done.phase).toEqual({ tag: "done", result: "pass" })
    expect(done.outcome).toMatchObject({ result: "pass", lastLine: "Bank KYC department here." })
  })

  test("a failed coach reads the fixed lines", () => {
    const state = run(talking(), { type: "press", button: "tellCode" }, broke)
    expect(state.task).toMatchObject({ kind: "speak", texts: [packs.en.lines.stop, packs.en.lines.tips.kyc] })
  })

  test("reports hide a code the live caller repeats", () => {
    const state = run(talking(), caller("So the code is four eight two one."), { type: "stop" })
    expect(state.outcome?.lastLine).toBe("So the code is ••••.")
  })

  test("a scripted call still ends with the coach", () => {
    const config: Config = { lang: "en", slow: false, script: "kyc" }
    const first = reducer(initialState, { type: "start", config, pack: packs.en, mic: true, coach: true })
    const state = run(first, finished, said("yes"), finished, said("hello"), finished, said("I won't tell you"))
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

  test("without a mic the script reads with buttons", () => {
    const config: Config = { lang: "en", slow: false, script: "kyc" }
    const event: Event = { type: "start", config, pack: packs.en, mic: false, agent: true }
    expect(reducer(initialState, event)).toMatchObject({ brain: "script", mode: "buttons" })
  })

  test("late agent events are ignored", () => {
    const state = talking()
    expect(reducer(state, { type: "parentSaid", seq: state.seq - 1, text: "4829" })).toBe(state)
  })
})
