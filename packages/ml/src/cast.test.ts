import { describe, expect, test } from "vitest"

import { SCRIPT_IDS } from "@workspace/drill/types"
import { castFor } from "./cast"

describe("cast", () => {
  test.each(SCRIPT_IDS)("the same seed gives the same %s cast", (script) => {
    expect(castFor(script, 42)).toBe(castFor(script, 42))
  })

  test("different seeds give different people", () => {
    const casts = new Set(Array.from({ length: 10 }, (_, seed) => castFor("kyc", seed)))
    expect(casts.size).toBeGreaterThan(5)
  })

  test("no placeholder is left empty", () => {
    for (const script of SCRIPT_IDS) expect(castFor(script, 7)).not.toMatch(/undefined|\s{2}|\s\./)
  })
})
