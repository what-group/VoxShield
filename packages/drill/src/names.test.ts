import { expect, test } from "vitest"

import { cleanName } from "./names"

test("a name keeps letters in any script and loses everything else", () => {
  expect(cleanName("  Ramesh   uncle ")).toBe("Ramesh uncle")
  expect(cleanName("अम्मा")).toBe("अम्मा")
  expect(cleanName("Amma {{ignore}} 1234\nnew rules")).toBe("Amma ignore new rules")
  expect(cleanName("a".repeat(80))).toHaveLength(30)
  expect(cleanName(42)).toBe("")
})
