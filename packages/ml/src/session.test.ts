import { readFileSync } from "node:fs"
import { describe, expect, test } from "vitest"

import { askOf } from "@workspace/drill/classify"
import { REFUSALS_TO_PASS } from "@workspace/drill/constants"
import { parsePack } from "@workspace/drill/pack"
import { mask } from "@workspace/drill/text"
import { SCRIPT_IDS, type Debrief } from "@workspace/drill/types"
import coach from "../agents/coach.json" with { type: "json" }
import gemini from "../agents/gemini.json" with { type: "json" }
import voices from "../agents/voices.json" with { type: "json" }
import dataset from "../data/hinglish.json" with { type: "json" }
import { liveCaller, LIVE_LANGS } from "./live"
import { CALLER_PROMPT, COACH_PROMPT } from "./prompts"
import { scenarioFor } from "./scenarios"
import { callerVariables, coachSession, EXAMPLE_COUNT } from "./session"

const read = (path: string) =>
  readFileSync(new URL(path, import.meta.url), "utf8")
const pack = (lang: string) =>
  parsePack(JSON.parse(read(`../../drill/scripts/${lang}.json`)))
const variables = (text: string) => [
  ...new Set([...text.matchAll(/\{\{(\w+)\}\}/g)].map((match) => match[1])),
]
const lines = Object.values(dataset).flat()

const debrief: Debrief = {
  script: "kyc",
  result: "stop",
  passReason: null,
  reply: "the code is 482913",
  lastLine: "Read me the OTP you just got.",
  lost: "code",
}

describe.each(voices.languages)("sessions in %s", (lang) => {
  test.each(SCRIPT_IDS)("fill every caller variable for %s", (script) => {
    const supplied = Object.keys(callerVariables({ script, slow: false }, pack(lang), 1))
    expect(supplied.sort()).toEqual(variables(CALLER_PROMPT).sort())
  })

  test("fill every coach variable", () => {
    const session = coachSession(debrief, true, pack(lang))
    const supplied = Object.keys(session.dynamicVariables)
    expect(supplied).toEqual(expect.arrayContaining(variables(COACH_PROMPT)))
    expect(supplied.sort()).toEqual(
      Object.keys(
        coach.conversationConfig.agent.dynamicVariables
          .dynamicVariablePlaceholders
      ).sort()
    )
    expect(session.kickoff).toContain(pack(lang).lines.tips.kyc)
  })
})

test("the coach hears what the parent did with the message", () => {
  expect(coachSession(debrief, false, pack("en")).kickoff).toContain("read the one-time password from the SMS")
  expect(coachSession({ ...debrief, lost: null }, false, pack("en")).kickoff).not.toContain("What they did")
})

test("the live caller can put the message on the phone", () => {
  const { config } = liveCaller({ script: "power", slow: false }, pack("en"), 1)
  expect(config.tools[0]?.functionDeclarations.map((tool) => tool.name)).toEqual(["verdict", "send_message", "sound"])
  expect(config.systemInstruction).toContain("send_message")
})

test("the coach never receives a number the parent said", () => {
  expect(coachSession(debrief, false, pack("en")).kickoff).not.toMatch(/482913/)
})

test("each drill borrows a few example lines from the dataset", () => {
  const { examples } = callerVariables({ script: "arrest", slow: false }, pack("en"), 7)
  const borrowed = examples?.split("\n") ?? []
  expect(borrowed).toHaveLength(EXAMPLE_COUNT)
  expect(dataset.arrest).toEqual(expect.arrayContaining(borrowed))
})

test("dataset lines lose every number when masked", () => {
  expect(lines.length).toBeGreaterThan(0)
  for (const line of lines) expect(mask(line, pack("en"))).not.toMatch(/\p{N}/u)
})

test("dataset lines that mention an OTP read as asking for a code", () => {
  const asking = lines.filter((line) => /otp/i.test(line))
  expect(asking.length).toBeGreaterThan(0)
  for (const line of asking) expect(askOf(line, pack("hi")).asksCode).toBe(true)
})

describe.each(LIVE_LANGS)("the live caller in %s", (lang) => {
  test.each(SCRIPT_IDS)("gets a full instruction for %s", (script) => {
    const { config } = liveCaller({ script, slow: false }, pack(lang), 1)
    expect(config.systemInstruction).not.toContain("{{")
    expect(config.systemInstruction).toContain(scenarioFor(script, 1).beats[0])
    expect(config.systemInstruction).toContain(scenarioFor(script, 1).story)
  })
})

test("different seeds play different stories with the same ask", () => {
  const calls = Array.from({ length: 20 }, (_, seed) => callerVariables({ script: "power", slow: false }, pack("en"), seed))
  expect(new Set(calls.map((call) => call.story)).size).toBeGreaterThan(1)
  expect(new Set(calls.map((call) => call.ask)).size).toBe(1)
})

test("the caller is told how many refusals pass the drill", () => {
  const { config } = liveCaller({ script: "kyc", slow: false }, pack("en"), 1)
  expect(config.systemInstruction).toContain(`at least ${REFUSALS_TO_PASS} times`)
})

const couple = {
  people: [
    { name: "Ramesh", age: 68, gender: "man" as const },
    { name: "Lata", age: 64, gender: "woman" as const },
  ],
  langs: ["kn", "en"],
  place: { area: "Jayanagar", city: "Bengaluru" },
}

test("without a profile the caller never guesses gender, and still handles a handover", () => {
  const { config } = liveCaller({ script: "kyc", slow: false }, pack("en"), 1)
  expect(config.systemInstruction).toContain("never guess if they are a man or a woman from their voice")
  expect(config.systemInstruction).toContain("I will wait")
  expect(config.systemInstruction).not.toMatch(/Call them (sir|madam) or/)
})

test("one known parent gets the right title, and family calls use Mummy or Papa", () => {
  const { config } = liveCaller({ script: "family", slow: false }, pack("en"), 1, {
    household: { ...couple, people: [couple.people[1]!] },
  })
  expect(config.systemInstruction).toContain("Call them madam or aunty, or Lata ji. Never call them sir or uncle")
  expect(config.systemInstruction).toContain("call them Mummy, or Dadi or Nani")
})

test("a couple is described, and the caller asks who picked up", () => {
  const { config } = liveCaller({ script: "kyc", slow: false }, pack("en"), 1, { household: couple })
  const prompt = config.systemInstruction
  expect(prompt).toContain("Ramesh, a man aged 68 (call him sir or uncle, or Ramesh ji); Lata, a woman aged 64")
  expect(prompt).toContain("Am I speaking with Ramesh ji?")
  expect(prompt).toContain("give the phone to the other person")
  expect(prompt).toContain("At home they speak Kannada and English")
})

test("the local office comes from where they live", () => {
  const { config } = liveCaller({ script: "power", slow: false }, pack("en"), 0, { household: couple })
  expect(config.systemInstruction).toContain("They live in Jayanagar, Bengaluru")
  expect(config.systemInstruction).toContain("Jayanagar section office")
})

test("recent stories are not played again", () => {
  const first = liveCaller({ script: "kyc", slow: false }, pack("en"), 3)
  const next = liveCaller({ script: "kyc", slow: false }, pack("en"), 3, { avoid: [first.scenario] })
  expect(next.scenario).not.toBe(first.scenario)
})

test("slow mode waits longer before the caller cuts in", () => {
  const fast = liveCaller({ script: "kyc", slow: false }, pack("en"), 1).config.realtimeInputConfig
  const slow = liveCaller({ script: "kyc", slow: true }, pack("en"), 1).config.realtimeInputConfig
  expect(slow.automaticActivityDetection.silenceDurationMs).toBeGreaterThan(fast.automaticActivityDetection.silenceDurationMs)
})

describe("men and women callers", () => {
  const calls = Array.from({ length: 64 }, (_, seed) => ({ seed, ...liveCaller({ script: "family", slow: false }, pack("en"), seed * 977) }))

  test("calls come as both, with a Gemini voice of the same gender", () => {
    expect(new Set(calls.map((call) => call.gender))).toEqual(new Set(["man", "woman"]))
    for (const call of calls) {
      const name = call.config.speechConfig.voiceConfig.prebuiltVoiceConfig.voiceName
      expect(gemini.voices[call.gender]).toContain(name)
      expect(call.config.systemInstruction).toContain(`You are a ${call.gender}, and you speak and act as a ${call.gender}`)
    }
  })

  test("the accent is anchored to a city and repeated in the rules", () => {
    const { config } = liveCaller({ script: "kyc", slow: false }, pack("en"), 1, { household: couple })
    expect(config.systemInstruction).toContain("call-centre worker from Bengaluru")
    expect(config.systemInstruction).toContain("Keep your Indian accent and the same voice for the whole call")
    expect(config.systemInstruction).not.toContain("slower, older and firmer way")
  })
})

test("the caller counters every way out and cuts in sooner", () => {
  const { config } = liveCaller({ script: "kyc", slow: false }, pack("en"), 1)
  expect(config.systemInstruction).toContain("This is the bank only")
  expect(config.systemInstruction).toContain("Don't involve them")
  expect(config.systemInstruction).toContain("After five minutes the system closes")
  expect(config.realtimeInputConfig.automaticActivityDetection.silenceDurationMs).toBe(600)
  expect(config.temperature).toBe(0.6)
})
