import { describe, expect, test } from "vitest"

import { askOf, classify, lastCommand } from "./classify"
import { cases, packs } from "./fixtures"
import type { Turn } from "./types"

const turns: Record<"plain" | "code" | "money", Turn> = {
  plain: { asksCode: false, asksMoney: false },
  code: { asksCode: true, asksMoney: false },
  money: { asksCode: false, asksMoney: true },
}

describe.each(Object.keys(cases) as (keyof typeof cases)[])("classify in %s", (lang) => {
  test.each(cases[lang])("$name", ({ text, turn, label }) => {
    expect(classify(text, turns[turn], packs[lang])).toBe(label)
  })
})

describe("number rules", () => {
  const { en } = packs

  test("four digits outside a code turn are not shared", () => {
    expect(classify("my house is number 4021", turns.plain, en)).toBe("neutral")
  })

  test("nine digits anywhere are shared", () => {
    expect(classify("my account is 1234 5678 9012", turns.plain, en)).toBe("shared")
  })

  test("prices, times and years are skipped outside code turns", () => {
    expect(classify("at 10:30 am I spent 500 rupees in 2024", turns.plain, en)).toBe("neutral")
  })

  test("a year beside OTP still counts", () => {
    expect(classify("OTP 2026", turns.plain, en)).toBe("shared")
  })

  test("prices count inside a code turn", () => {
    expect(classify("4021 rupees", turns.code, en)).toBe("shared")
  })

  test("a helpline without a call word counts as digits in a code turn", () => {
    expect(classify("1930 1930", turns.code, en)).toBe("shared")
  })

  test("payment words do nothing outside money turns", () => {
    expect(classify("I paid", turns.plain, en)).toBe("neutral")
  })

  test("shared wins over safe in the same reply", () => {
    expect(classify("no no, the OTP is 0421", turns.code, en)).toBe("shared")
  })

  test("about to share wins when it comes later", () => {
    expect(classify("I will ask my son, okay I am telling you", turns.plain, en)).toBe("aboutToShare")
  })

  test("a standalone no is never negated", () => {
    expect(classify("no no", turns.plain, en)).toBe("safe")
  })

  test("negation more than three tokens away does not count", () => {
    expect(classify("not today but now write it down", turns.plain, en)).toBe("aboutToShare")
  })
})

describe("commands", () => {
  test("the later command wins", () => {
    expect(lastCommand("yes, no wait, no", ["yes", "no"], packs.en)).toBe("no")
  })

  test("no command returns undefined", () => {
    expect(lastCommand("what", ["yes", "no"], packs.en)).toBeUndefined()
  })

  test.each([
    ["en", "yes please"],
    ["hi", "हाँ जी"],
    ["kn", "ಹೌದು"],
  ] as const)("yes in %s", (lang, text) => {
    expect(lastCommand(text, ["yes", "no"], packs[lang])).toBe("yes")
  })

  test.each([
    ["en", "can you repeat"],
    ["hi", "फिर से बोलिए"],
    ["kn", "ಇನ್ನೊಮ್ಮೆ ಹೇಳಿ"],
  ] as const)("repeat in %s", (lang, text) => {
    expect(lastCommand(text, ["repeat"], packs[lang])).toBe("repeat")
  })
})

describe("caller asks", () => {
  test.each([
    ["en", "Read me the OTP you just got.", { asksCode: true, asksMoney: false }],
    ["en", "Pay 500 rupees now to keep your power on.", { asksCode: false, asksMoney: true }],
    ["en", "Electricity office here.", { asksCode: false, asksMoney: false }],
    ["hi", "अभी जो OTP आया है, वह मुझे पढ़कर सुनाइए।", { asksCode: true, asksMoney: false }],
    ["kn", "ಈಗ ಬಂದ ಓಟಿಪಿ ಹೇಳಿ", { asksCode: true, asksMoney: false }],
  ] as const)("finds the ask in %s: %s", (lang, text, ask) => {
    expect(askOf(text, packs[lang])).toEqual(ask)
  })
})
