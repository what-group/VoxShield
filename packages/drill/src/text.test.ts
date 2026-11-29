import { afterEach, describe, expect, test, vi } from "vitest"

import { packs } from "./fixtures"
import { asciiDigits, digitValue, mask, MASK, tokenize, maskCodes } from "./text"

const numbers = (text: string, lang: keyof typeof packs = "en") =>
  tokenize(text, packs[lang]).filter((token) => token.number).map((token) => token.text)

describe("native numerals", () => {
  test.each([
    ["०", "0"],
    ["९", "9"],
    ["೪", "4"],
    ["٣", "3"],
    ["৭", "7"],
  ])("%s is %s", (char, value) => {
    expect(digitValue(char)).toBe(value)
  })

  test("mixed scripts become ASCII", () => {
    expect(asciiDigits("०४ 2 ೧")).toBe("04 2 1")
  })
})

describe("digit joining", () => {
  test("joins across spaces and keeps leading zeros", () => {
    expect(numbers("0 4 2 1")).toEqual(["0421"])
  })

  test("joins across hyphens", () => {
    expect(numbers("04-21")).toEqual(["0421"])
  })

  test("never joins across colons", () => {
    expect(numbers("10:30")).toEqual(["10", "30"])
  })

  test("never joins across decimals", () => {
    expect(numbers("1.5")).toEqual(["1", "5"])
  })

  test("joins thousands separators", () => {
    expect(numbers("1,000")).toEqual(["1000"])
  })

  test("number words join with digits", () => {
    expect(numbers("zero 4 two one")).toEqual(["0421"])
  })

  test("words between digits stop joining", () => {
    expect(numbers("4 and 2")).toEqual(["4", "2"])
  })

  test.each([
    ["hi", "चार दो"],
    ["kn", "ನಾಲ್ಕು ಎರಡು"],
  ] as const)("number words in %s", (lang, text) => {
    expect(numbers(text, lang)).toEqual(["42"])
  })
})

describe("normalisation", () => {
  test("case, punctuation and aliases", () => {
    expect(tokenize("My O.T.P, please!", packs.en).map((token) => token.text)).toEqual(["my", "otp", "please"])
  })

  test("Hindi alias for OTP", () => {
    expect(tokenize("ओटीपी", packs.hi).map((token) => token.text)).toEqual(["otp"])
  })
})

describe("regex fallback without Intl.Segmenter", () => {
  afterEach(() => vi.unstubAllGlobals())

  test("splits words the same way", () => {
    vi.stubGlobal("Intl", { ...Intl, Segmenter: undefined })
    expect(tokenize("I won't tell, 0 4", packs.en).map((token) => token.text)).toEqual(["i", "won't", "tell", "04"])
  })
})

describe("masking", () => {
  test.each([
    ["en", "my otp is 0421", `my otp is ${MASK}`],
    ["en", "zero four two one", MASK],
    ["en", "pay ₹500 now", `pay ₹${MASK} now`],
    ["hi", "ओटीपी ०४२१", `ओटीपी ${MASK}`],
    ["kn", "ಸೊನ್ನೆ ನಾಲ್ಕು", MASK],
  ] as const)("%s %s", (lang, text, expected) => {
    expect(mask(text, packs[lang])).toBe(expected)
  })

  test("leaves words alone", () => {
    expect(mask("someone is calling", packs.en)).toBe("someone is calling")
  })
})

describe("masking codes in a caller's line", () => {
  test.each([
    ["en", "Hurry, tell no one."],
    ["en", "Pay 500 rupees now to keep your power on."],
    ["en", "It is the one-time password."],
  ] as const)("keeps %s: %s", (lang, text) => {
    expect(maskCodes(text, packs[lang])).toBe(text)
  })

  test.each([
    ["en", "So the code is four eight two one.", "So the code is ••••."],
    ["en", "I heard 48 21, thank you.", "I heard ••••, thank you."],
    ["en", "Account 1234 5678 9012 is blocked.", "Account •••• is blocked."],
    ["hi", "कोड चार आठ दो नौ है", "कोड •••• है"],
  ] as const)("hides a code in %s: %s", (lang, text, hidden) => {
    expect(maskCodes(text, packs[lang])).toBe(hidden)
  })
})
