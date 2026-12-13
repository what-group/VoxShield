import { readFileSync } from "node:fs"
import { describe, expect, test } from "vitest"

import { askOf } from "@workspace/drill/classify"
import { parsePack } from "@workspace/drill/pack"
import { mask } from "@workspace/drill/text"
import { SCRIPT_IDS, type Debrief } from "@workspace/drill/types"
import coach from "../agents/coach.json" with { type: "json" }
import voices from "../agents/voices.json" with { type: "json" }
import dataset from "../data/hinglish.json" with { type: "json" }
import { liveCaller, LIVE_LANGS } from "./live"
import { CALLER_PROMPT, COACH_PROMPT } from "./prompts"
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
  expect(config.tools[0]?.functionDeclarations.map((tool) => tool.name)).toEqual(["verdict", "send_message"])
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
    expect(config.systemInstruction).toContain(
      pack(lang).lines.scripts[script][0]
    )
  })
})
