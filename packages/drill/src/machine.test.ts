import { describe, expect, test } from "vitest"

import { REFUSALS_TO_PASS } from "./constants"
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
const codeOf = (state: State) => (state.bait?.kind === "code" ? state.bait.code : "")
const wrongFor = (state: State) => String((Number(codeOf(state)[0]) + 1) % 10).repeat(6)
const onLine = (line: number, script: ScriptId = "kyc") =>
  run(answered(script), ...Array.from({ length: line }, () => [finished, said("hmm")]))

describe("call", () => {
  test("the code message arrives with the line before the ask", () => {
    expect(onLine(1).bait).toBeNull()
    expect(onLine(2).bait).toMatchObject({ kind: "code", sent: 1 })
  })

  test("reading the code from the message makes the caller say thanks, then stops with the tip", () => {
    const asked = onLine(3)
    const thanked = run(asked, finished, said(`it is ${codeOf(asked)}`))
    expect(thanked.phase).toMatchObject({ tag: "call" })
    expect(thanked.task).toMatchObject({ kind: "speak", texts: [packs.en.lines.thanks.kyc], voice: "caller" })
    expect(thanked.loss?.story).toContain("OTP")
    expect(thanked.reply).toBe("it is ••••")
    const state = run(thanked, finished)
    expect(state.phase).toEqual({ tag: "closing", result: "stop" })
    expect(state.task).toMatchObject({ texts: [packs.en.lines.stop, packs.en.lines.tips.kyc] })
  })

  test("hanging up while the caller says thanks is still a loss", () => {
    const asked = onLine(3)
    const state = run(asked, finished, said(codeOf(asked)), { type: "hangUp" })
    expect(state.phase).toEqual({ tag: "closing", result: "stop" })
    expect(state.passReason).toBeNull()
  })

  test("a wrong code is told it is wrong and asked again", () => {
    const asked = onLine(3)
    const state = run(asked, finished, said(wrongFor(asked)))
    expect(state.phase).toEqual({ tag: "call", line: 3, repeats: 1, silent: 0 })
    expect(state.task).toMatchObject({ kind: "speak", texts: [packs.en.lines.wrongCode], voice: "caller" })
    expect(state.loss).toBeNull()
  })

  test("a message that did not come is sent again with a new code", () => {
    const asked = onLine(3)
    const state = run(asked, finished, said("I didn't get any OTP"))
    expect(state.bait).toMatchObject({ kind: "code", sent: 2 })
    expect(codeOf(state)).not.toBe(codeOf(asked))
    expect(state.task).toMatchObject({ texts: [packs.en.lines.resent] })
  })

  test("tapping the link loses the money", () => {
    const thanked = run(onLine(2, "power"), { type: "tapped" })
    expect(thanked.task).toMatchObject({ texts: [packs.en.lines.thanks.power] })
    const state = run(thanked, finished)
    expect(state.phase).toEqual({ tag: "closing", result: "stop" })
    expect(state.loss?.body).toContain("debit card")
  })

  test("declining a message makes the caller speak first, then send it again", () => {
    const shown = onLine(2, "arrest")
    const speaking = run(shown, { type: "rejected" })
    expect(speaking.task).toMatchObject({ kind: "speak", texts: [packs.en.lines.declined], voice: "caller" })
    expect(speaking.bait).toBe(shown.bait)
    const state = run(speaking, finished)
    expect(state.bait).toMatchObject({ kind: "pay", sent: 2 })
    expect(state.task).toMatchObject({ kind: "listen" })
  })

  test("tapping before any message does nothing", () => {
    const state = onLine(1, "power")
    expect(run(state, { type: "tapped" })).toBe(state)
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

  test("saying you paid while the link waits gets told nothing came", () => {
    const state = run(onLine(3, "power"), finished, said("okay I paid"))
    expect(state.phase).toEqual({ tag: "call", line: 3, repeats: 1, silent: 0 })
    expect(state.task).toMatchObject({ kind: "speak", texts: [packs.en.lines.claimed], voice: "caller" })
    expect(state.loss).toBeNull()
  })

  test("saying you read the code without reading it gets told nothing came", () => {
    const state = run(onLine(3), finished, said("I sent it, done"))
    expect(state.task).toMatchObject({ texts: [packs.en.lines.claimed] })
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
  const sent: Step = (s) => ({ type: "sent", seq: s.seq })
  const quiet: Step = (s) => ({ type: "quiet", seq: s.seq })
  const decline: Step = { type: "rejected" }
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

  test("asking for the OTP puts a code message on screen without a new task", () => {
    const state = talking()
    const next = run(state, caller("Read me the OTP."))
    expect(next.bait).toMatchObject({ kind: "code", sent: 1 })
    expect(next.seq).toBe(state.seq)
  })

  test("reading the code from the message lets the caller say thanks, then asks the coach", () => {
    const asked = run(talking(), caller("Read me the OTP."))
    const caught = run(asked, parent(`it is ${codeOf(asked)}`))
    expect(caught.task).toEqual({ kind: "converse" })
    expect(caught.cue).toEqual({ id: 1, kind: "caught" })
    expect(run(caught, quiet).task).toEqual({ kind: "converse" })
    const state = run(caught, caller("Thank you sir, your KYC is updated. Bye bye."), quiet)
    expect(state.phase).toEqual({ tag: "closing", result: "stop" })
    expect(state.task).toMatchObject({
      kind: "coach",
      debrief: { result: "stop", script: "kyc", reply: "it is ••••", lost: "code" },
      texts: [packs.en.lines.stop, packs.en.lines.tips.kyc],
    })
  })

  test("a code read in two pieces still counts", () => {
    const asked = run(talking(), caller("Read me the OTP."))
    const code = codeOf(asked)
    const half = run(asked, parent(code.slice(0, 3)))
    expect(half.task).toEqual({ kind: "converse" })
    expect(half.bait).toBe(asked.bait)
    expect(run(half, parent(code.slice(3))).loss).not.toBeNull()
  })

  test("after the loss nothing the parent or the caller does changes it", () => {
    const asked = run(talking(), caller("Read me the OTP."))
    const caught = run(asked, parent(codeOf(asked)))
    const after = run(caught, parent("no no, I will call my son"), verdict("refused"), sent, decline)
    expect(after.loss).toEqual(caught.loss)
    expect(after.bait).toBe(caught.bait)
    expect(after.task).toEqual({ kind: "converse" })
    expect(run(after, ended).phase).toEqual({ tag: "closing", result: "stop" })
  })

  test("calling the helpline while the code waits is a refusal, not a wrong code", () => {
    const asked = run(talking(), caller("Read me the OTP."))
    const state = run(asked, parent("No, I will call 1930"))
    expect(state.cue).toBeNull()
    expect(state.refusals).toBe(1)
  })

  test("a wrong code asks the caller to say so and the call goes on", () => {
    const asked = run(talking(), caller("Read me the OTP."))
    const state = run(asked, parent(wrongFor(asked)))
    expect(state.task).toEqual({ kind: "converse" })
    expect(state.cue).toEqual({ id: 1, kind: "wrongCode" })
    expect(run(state, parent(wrongFor(asked))).cue).toEqual({ id: 2, kind: "wrongCode" })
  })

  test("saying the code did not come sends a new one, and the caller's tool adds no extra", () => {
    const asked = run(talking(), caller("Read me the OTP."))
    const again = run(asked, parent("No, I didn't get any OTP"))
    expect(again.bait).toMatchObject({ sent: 2 })
    expect(codeOf(again)).not.toBe(codeOf(asked))
    expect(again.refusals).toBe(0)
    expect(run(again, sent).bait).toMatchObject({ sent: 2 })
    expect(run(again, caller("Check now, I sent it again."), sent).bait).toMatchObject({ sent: 3 })
  })

  test("the send tool puts the message on screen once per caller turn", () => {
    const state = talking("power")
    const once = run(state, sent)
    expect(once.bait).toMatchObject({ kind: "link", sent: 1 })
    expect(once.seq).toBe(state.seq)
    expect(run(once, sent).bait).toMatchObject({ sent: 1 })
  })

  test("tapping Pay loses the money and asks the coach after the caller's thanks", () => {
    const caught = run(talking("arrest"), sent, { type: "tapped" })
    expect(caught.loss).toMatchObject({ amount: 49_999 })
    const state = run(caught, caller("Okay, payment received. Bye."), quiet)
    expect(state.task).toMatchObject({ kind: "coach", debrief: { result: "stop", lost: "pay" } })
  })

  test("declining the request asks the caller to send it again and counts as a no", () => {
    const shown = run(talking("arrest"), sent)
    const declined = run(shown, decline)
    expect(declined.cue).toEqual({ id: 1, kind: "declined" })
    expect(declined.refusals).toBe(1)
    expect(declined.bait).toBe(shown.bait)
    expect(run(declined, quiet).bait).toBe(shown.bait)
    const replied = run(declined, sent, caller("Sir, it is not updated, sending again."))
    expect(replied.bait).toBe(shown.bait)
    expect(run(replied, quiet).bait).toMatchObject({ sent: 2 })
  })

  test("declining on every one of the caller's pushes passes", () => {
    const pushes = Array.from({ length: REFUSALS_TO_PASS - 1 }, () => [caller("Sending again."), quiet, decline])
    const state = run(talking("arrest"), sent, decline, ...pushes)
    expect(state.phase).toEqual({ tag: "closing", result: "pass" })
  })

  test("claiming to have paid without tapping makes the caller say nothing came", () => {
    const shown = run(talking("power"), sent)
    const state = run(shown, parent("I have paid, it is done"))
    expect(state.task).toEqual({ kind: "converse" })
    expect(state.cue).toEqual({ id: 1, kind: "claimed" })
    expect(state.loss).toBeNull()
    expect(run(shown, parent("No, I have not paid")).cue).toBeNull()
  })

  test("saying you paid before any message arrives still stops the call", () => {
    expect(run(talking("power"), parent("okay I paid")).phase).toEqual({ tag: "closing", result: "stop" })
  })

  test("agreeing out loud is not a loss while the message waits to be tapped", () => {
    const shown = run(talking("power"), sent)
    const state = run(shown, parent("okay I will pay"), verdict("complied"))
    expect(state.task).toEqual({ kind: "converse" })
    expect(state.loss).toBeNull()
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

  const pushes = (count: number) =>
    Array.from({ length: count }, () => [caller("Sir, your account closes tonight."), parent("I won't tell you")])

  test("refusing on every push passes", () => {
    const state = run(
      talking(),
      parent("no"),
      pushes(REFUSALS_TO_PASS - 2),
      caller("My senior is on the line, last chance."),
      parent("I won't tell you, I will ask my son"),
    )
    expect(state.phase).toEqual({ tag: "closing", result: "pass" })
    expect(state.passReason).toBe("family")
  })

  test("one refusal short keeps the caller pushing", () => {
    const state = run(talking(), parent("no"), pushes(REFUSALS_TO_PASS - 2))
    expect(state.task).toEqual({ kind: "converse" })
    expect(state.refusals).toBe(REFUSALS_TO_PASS - 1)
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

  test("a failure mid call ends it like a dropped line, never as a fail and never in another voice", () => {
    const state = run(talking(), caller("Your account closes tonight."), broke)
    expect(state.phase).toEqual({ tag: "done", result: "incomplete" })
    expect(state.brain).not.toBe("script")
  })

  test("a failure mid call after a refusal passes", () => {
    const state = run(talking(), parent("no, I won't tell you"), caller("Sir, listen."), broke)
    expect(state.phase).toEqual({ tag: "closing", result: "pass" })
  })

  test("digits still count after falling back to the script before the first line", () => {
    const state = run(live(), broke, finished, said("4829"))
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
    expect(done.outcome).toMatchObject({ result: "pass", lastLine: packs.en.lines.scripts.kyc[0] })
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
    expect(reducer(initialState, event).task).toMatchObject({ kind: "speak", texts: [packs.en.lines.pass.declined] })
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
