import { describe, expect, test } from "vitest"

import { familyLink, parseRing } from "./surprise-link"

const params = { surprise: "parent", call: "drill", script: "family", lang: "hi", slow: "1" }

describe("surprise links", () => {
  test("reads a ringing link", () => {
    expect(parseRing(params)).toEqual({ kind: "drill", id: "parent", drill: "drill", script: "family", lang: "hi", slow: true })
  })

  test.each([{ surprise: undefined }, { call: undefined }, { script: "other" }, { lang: "xx" }])("ignores %o", (patch) => {
    expect(parseRing({ ...params, ...patch })).toBeNull()
  })

  test("builds the family link", () => {
    expect(familyLink("https://example.test", "abc")).toBe("https://example.test/family?id=abc")
  })
})
