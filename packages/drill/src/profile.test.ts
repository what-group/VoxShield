import { describe, expect, test } from "vitest"

import { nextScript, parseDrillInput, parseProfileInput, recentScenarios, summarise, type DrillRecord } from "./profile"

const valid = {
  people: [
    { name: "Ramesh", age: 68, gender: "man" },
    { name: "", age: 64, gender: "woman" },
  ],
  langs: ["kn", "en", "kn"],
  place: { area: "Jayanagar", city: "Bengaluru" },
}

describe("profile input", () => {
  test("keeps what a caller needs and fills defaults", () => {
    expect(parseProfileInput(valid)).toEqual({
      people: [
        { name: "Ramesh", age: 68, gender: "man" },
        { name: "", age: 64, gender: "woman" },
      ],
      langs: ["kn", "en"],
      slow: false,
      place: { area: "Jayanagar", city: "Bengaluru" },
      scripts: ["kyc", "power", "arrest", "family"],
      invite: null,
    })
  })

  test("drops impossible ages, unknown genders and empty people", () => {
    const parsed = parseProfileInput({ ...valid, people: [{ name: "Amma", age: 4, gender: "robot" }, {}] })
    expect(parsed?.people).toEqual([{ name: "Amma", age: null, gender: null }])
  })

  test("needs at least one person and one language", () => {
    expect(parseProfileInput({ ...valid, people: [] })).toBeNull()
    expect(parseProfileInput({ ...valid, langs: ["xx"] })).toBeNull()
    expect(parseProfileInput({ ...valid, people: Array(5).fill(valid.people[0]) })).toBeNull()
  })

  test("a place without a city is no place, and odd characters go", () => {
    expect(parseProfileInput({ ...valid, place: { area: "Jayanagar" } })?.place).toBeNull()
    expect(parseProfileInput({ ...valid, place: { area: "<b>4th Block</b>", city: "Bengaluru" } })?.place).toEqual({
      area: "b4th Blockb",
      city: "Bengaluru",
    })
  })
})

const run = (script: DrillRecord["script"], result: DrillRecord["result"], scenario = `${script}-x`): DrillRecord => ({
  script,
  scenario,
  lang: "en",
  result,
  passReason: result === "pass" ? "refused" : null,
  refusals: 0,
  callerTurns: 0,
  at: "2026-12-13T08:00:00.000Z",
})

describe("drill history", () => {
  test("drill input never keeps a pass reason on a stop", () => {
    expect(parseDrillInput({ ...run("kyc", "stop"), passReason: "refused" })?.passReason).toBeNull()
    expect(parseDrillInput({ ...run("kyc", "pass"), scenario: "Ramesh 4821" })?.scenario).toBe("script")
    expect(parseDrillInput({ ...run("kyc", "pass"), refusals: -1 })).toBeNull()
  })

  test("the next call goes back to the story that stopped them, but never twice in a row", () => {
    expect(nextScript([run("power", "pass"), run("kyc", "stop")], ["kyc", "power", "family"])).toBe("kyc")
    expect(nextScript([run("kyc", "stop")], ["kyc", "power"], () => 0)).toBe("power")
  })

  test("without a failure the next call avoids the last story", () => {
    for (let index = 0; index < 20; index += 1)
      expect(nextScript([run("family", "pass")], ["kyc", "family"], Math.random)).toBe("kyc")
  })

  test("recent stories for a category are remembered", () => {
    expect(recentScenarios([run("kyc", "pass", "kyc-a"), run("power", "pass"), run("kyc", "stop", "kyc-b")], "kyc")).toEqual([
      "kyc-a",
      "kyc-b",
    ])
  })

  test("the summary reads like the family would say it", () => {
    expect(summarise([run("kyc", "pass"), run("power", "pass"), run("kyc", "stop")])).toBe("2 passes in a row")
    expect(summarise([run("kyc", "stop"), run("power", "pass"), run("kyc", "stop")])).toBe(
      "Stopped 2 times by the bank code story",
    )
    expect(summarise([])).toBeNull()
  })
})
