import { describe, expect, test } from "vitest"

import { SCRIPT_IDS } from "@workspace/drill/types"
import { SCENARIOS, scenarioFor } from "./scenarios"

describe.each(SCRIPT_IDS)("%s stories", (script) => {
  test("there are at least four", () => {
    expect(SCENARIOS[script].length).toBeGreaterThanOrEqual(4)
  })

  test("each has four beats, a persona and a story", () => {
    for (const story of SCENARIOS[script]) {
      expect(story.beats).toHaveLength(4)
      expect(story.persona.trim()).not.toBe("")
      expect(story.story.trim()).not.toBe("")
    }
  })

  test("seeds reach every story", () => {
    const reached = new Set(Array.from({ length: 200 }, (_, seed) => scenarioFor(script, seed * 7919).id))
    expect(reached.size).toBe(SCENARIOS[script].length)
  })

  test("the same seed gives the same story", () => {
    expect(scenarioFor(script, 2 ** 31 + 5)).toBe(scenarioFor(script, 2 ** 31 + 5))
  })
})

test("story ids are unique", () => {
  const ids = Object.values(SCENARIOS).flatMap((stories) => stories.map((story) => story.id))
  expect(new Set(ids).size).toBe(ids.length)
})
