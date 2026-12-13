import { describe, expect, test } from "vitest"

import { callFacts, familyNotice, resultHeadline } from "./labels"
import { PASS_REASONS } from "./types"

describe("result labels", () => {
  test("a pass says what the parent did", () => {
    expect(resultHeadline("pass", "family")).toBe("You checked with family first")
    expect(resultHeadline("pass", "hungUp")).toBe("You hung up on them")
    expect(resultHeadline("stop", null)).toBe("Stopped")
  })

  test("the facts count refusals and pushes", () => {
    expect(callFacts(5, 9)).toBe("You said no 5 times, and the caller pushed 9 times.")
    expect(callFacts(1, 2)).toBe("You said no once, and the caller pushed twice.")
    expect(callFacts(0, 3)).toBe("The caller pushed 3 times before you ended it.")
    expect(callFacts(0, 0)).toBeNull()
  })

  test.each(PASS_REASONS)("the family notice for %s never just says well done", (reason) => {
    const notice = familyNotice("pass", reason)
    expect(notice.title).not.toBe("")
    expect(notice.body).not.toMatch(/well done/i)
  })
})
