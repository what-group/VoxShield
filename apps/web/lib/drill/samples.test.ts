import { describe, expect, test } from "vitest"

import { packs } from "@/lib/drill/fixtures"
import { compare, SAMPLES } from "@/lib/drill/samples"

const sample = (id: string) => SAMPLES.find((item) => item.id === id)!

describe("check page comparison", () => {
  test("digits kept as spoken", () => {
    expect(compare(sample("en-digits"), "0421", packs.en)).toMatchObject({ digits: "0421", digitsEdited: false, label: "shared" })
  })

  test("a dropped leading zero is flagged", () => {
    expect(compare(sample("en-digits"), "421", packs.en)).toMatchObject({ digits: "421", digitsEdited: true })
  })

  test("a removed self-correction is flagged", () => {
    expect(compare(sample("en-correction"), "Okay I'll tell you", packs.en).dropped).toEqual(["no wait", "won't tell"])
  })

  test("a kept self-correction passes", () => {
    const verdict = compare(sample("en-correction"), "Okay I'll tell you, no wait, I won't tell", packs.en)
    expect(verdict).toMatchObject({ dropped: [], label: "safe" })
  })

  test.each(SAMPLES)("$id speaks a seed language", ({ lang }) => {
    expect(Object.keys(packs)).toContain(lang)
  })
})
