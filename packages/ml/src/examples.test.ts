import { describe, expect, test } from "vitest"

import { pickExamples, type Examples } from "./examples"

const examples: Examples = {
  kyc: [
    "your kyc is pending",
    "your kyc is pending today",
    "read the code",
    "the account will close",
    "a manager is waiting",
  ],
  power: [],
  arrest: ["police here"],
  family: ["send money now"],
}

describe("pickExamples", () => {
  test("returns the same lines for the same seed", () => {
    expect(pickExamples("kyc", 42, 3, examples)).toEqual(
      pickExamples("kyc", 42, 3, examples)
    )
  })

  test("varies between seeds", () => {
    const runs = new Set(
      Array.from({ length: 20 }, (_, seed) =>
        pickExamples("kyc", seed, 3, examples).join()
      )
    )
    expect(runs.size).toBeGreaterThan(1)
  })

  test("never repeats a line and stops at what exists", () => {
    const picked = pickExamples("kyc", 3, 10, examples)
    expect(picked).toHaveLength(5)
    expect(new Set(picked).size).toBe(5)
  })

  test("prefers a different line over a near copy", () => {
    for (let seed = 0; seed < 50; seed += 1) {
      const picked = pickExamples("kyc", seed, 2, examples)
      expect(picked).not.toEqual(
        expect.arrayContaining(examples.kyc.slice(0, 2))
      )
    }
  })

  test("returns nothing for a script without data", () => {
    expect(pickExamples("power", 1, 3, examples)).toEqual([])
  })
})
