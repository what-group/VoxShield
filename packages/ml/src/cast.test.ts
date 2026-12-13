import { describe, expect, test } from "vitest"

import { base, en_IN, Faker } from "@faker-js/faker"

import { callerGender, castFor, peopleFor } from "./cast"
import { SCENARIOS } from "./scenarios"

const stories = Object.values(SCENARIOS).flat()

describe("cast", () => {
  test.each(stories.map((story) => [story.id, story] as const))("the same seed gives the same %s cast", (_, story) => {
    expect(castFor(story, 42)).toBe(castFor(story, 42))
  })

  test("different seeds give different people", () => {
    const [story] = SCENARIOS.kyc
    const casts = new Set(Array.from({ length: 10 }, (_, seed) => castFor(story!, seed)))
    expect(casts.size).toBeGreaterThan(5)
  })

  test.each(stories.map((story) => [story.id, story] as const))("no placeholder is left empty in %s", (_, story) => {
    for (const seed of [1, 7, 99]) expect(castFor(story, seed)).not.toMatch(/undefined|\s{2}|\s\.|^\s|\s$/)
  })
})

test("a woman caller gets a woman's name, and a man a man's", () => {
  const names = new Faker({ locale: [en_IN, base] }).rawDefinitions.person?.first_name
  for (let seed = 0; seed < 40; seed += 1) {
    const gender = callerGender(seed * 131)
    const first = peopleFor(seed * 131, null, gender).name.split(" ")[0] ?? ""
    const list = gender === "woman" ? names?.female : names?.male
    expect(list?.some((name) => String(name) === first)).toBe(true)
  }
})
