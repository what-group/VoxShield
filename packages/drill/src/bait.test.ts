import { describe, expect, test } from "vitest"

import { baitFor, CODE_LENGTH, lossFor, readCode, rupees } from "./bait"
import { SCRIPT_IDS } from "./types"

describe("reading a code", () => {
  test.each([
    ["the whole code", "482913", "match", ""],
    ["the code inside other digits", "9482913", "match", ""],
    ["the start of the code", "482", "partial", "482"],
    ["a wrong start", "7748", "wrong", ""],
    ["a slip, then the whole code", "48482913", "match", ""],
    ["a wrong code", "731806", "wrong", ""],
    ["one wrong digit at the end", "482914", "wrong", ""],
  ] as const)("%s", (_, heard, reading, left) => {
    expect(readCode(heard, "482913")).toEqual({ reading, heard: left })
  })
})

describe("messages", () => {
  test("a code has six digits and never starts with zero", () => {
    for (let seed = 0; seed < 200; seed += 1) {
      const message = baitFor("kyc", seed, 1)
      if (message.kind !== "code") throw new Error("kyc sends a code")
      expect(message.code).toMatch(new RegExp(`^[1-9]\\d{${CODE_LENGTH - 1}}$`))
      expect(message.body).toContain(message.code)
    }
  })

  test("the same call gives the same code, and a resend gives a new one", () => {
    expect(baitFor("kyc", 7, 1)).toEqual(baitFor("kyc", 7, 1))
    expect(baitFor("kyc", 7, 2)).not.toEqual(baitFor("kyc", 7, 1))
  })

  test.each([
    ["kyc", "code"],
    ["power", "link"],
    ["arrest", "pay"],
    ["family", "pay"],
  ] as const)("%s sends a %s message", (script, kind) => {
    expect(baitFor(script, 1, 1).kind).toBe(kind)
  })

  test.each(SCRIPT_IDS)("the %s loss names an amount in rupees", (script) => {
    const loss = lossFor(script, 3)
    expect(loss.amount).toBeGreaterThan(0)
    expect(loss.body).toContain(`Rs ${rupees(loss.amount)}`)
  })

  test("amounts use Indian digit grouping", () => {
    expect(rupees(124500)).toBe("1,24,500")
  })
})
