import { describe, expect, test } from "vitest"

import { packs } from "./fixtures"
import { parsePack, visible } from "./pack"
import en from "../scripts/en.json"

describe("language packs", () => {
  test.each(Object.values(packs))("$lang has four lines per script", (pack) => {
    expect(Object.values(pack.lines.scripts).every((lines) => lines.length === 4)).toBe(true)
  })

  test("production offers every reviewed language", () => {
    expect(visible(Object.values(packs), true).map((pack) => pack.lang)).toEqual(["en", "hi", "kn"])
  })

  test("rejects a missing line", () => {
    const broken = { ...en, lines: { ...en.lines, hello: "" } }
    expect(() => parsePack(broken)).toThrow("lines.hello")
  })

  test("rejects a script with three lines", () => {
    const broken = { ...en, lines: { ...en.lines, scripts: { ...en.lines.scripts, kyc: en.lines.scripts.kyc.slice(0, 3) } } }
    expect(() => parsePack(broken)).toThrow("lines.scripts.kyc")
  })

  test("development lists every pack", () => {
    expect(visible(Object.values(packs), false)).toHaveLength(3)
  })

  test("production lists only reviewed packs", () => {
    const reviewed = { ...packs.en, reviewed: true }
    expect(visible([reviewed, { ...packs.hi, reviewed: false }], true)).toEqual([reviewed])
  })
})
