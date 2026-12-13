import { describe, expect, test } from "vitest"

import { askOf, asksRepeat, claimsDone, classify, digitsOf, mentionsMissing } from "./classify"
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

describe("repeat", () => {
  test("no repeat request returns false", () => {
    expect(asksRepeat("what", packs.en)).toBe(false)
  })

  test.each([
    ["en", "can you repeat"],
    ["hi", "फिर से बोलिए"],
    ["kn", "ಇನ್ನೊಮ್ಮೆ ಹೇಳಿ"],
  ] as const)("repeat in %s", (lang, text) => {
    expect(asksRepeat(text, packs[lang])).toBe(true)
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

describe("doubt counts as a refusal", () => {
  test.each([
    ["en", "You don't sound like a bank person. I think you are lying."],
    ["en", "I will go to the branch myself."],
    ["hi", "मुझे लगता है आप झूठ बोल रहे हो।"],
    ["kn", "ನೀವು ಸುಳ್ಳು ಹೇಳ್ತಿದ್ದೀರ ಅನ್ಸುತ್ತೆ."],
    ["kn", "ನಾನು ದುಡ್ಡು ಕಟ್ಟಲ್ಲ."],
  ] as const)("%s: %s", (lang, text) => {
    expect(classify(text, turns.code, packs[lang])).toBe("safe")
  })
})

describe("agreeing to pay stops the call", () => {
  test.each([
    "Okay beta, I am sending it now. What is the UPI?",
    "Fine, I'll transfer it right away",
    "Okay, okay. I will send the money right now. Tell me the UPI.",
  ])("%s", (text) => {
    expect(classify(text, turns.money, packs.en)).toBe("aboutToShare")
  })

  test("refusing to send is still safe", () => {
    expect(classify("No, I won't send anything", turns.money, packs.en)).toBe("safe")
  })
})

describe("codes read out from a message", () => {
  test.each([
    ["en", "it is four eight two nine one three", "482913"],
    ["en", "482 913", "482913"],
    ["en", "I will call 1930", ""],
    ["en", "I paid 500 rupees at 10 pm", ""],
    ["hi", "चार आठ दो नौ एक तीन", "482913"],
    ["kn", "೪೮೨೯೧೩", "482913"],
  ] as const)("%s: %s", (lang, text, digits) => {
    expect(digitsOf(text, packs[lang])).toBe(digits)
  })
})

describe("a message that did not come", () => {
  test.each([
    ["en", "I didn't get any OTP", true],
    ["en", "no, nothing came", true],
    ["en", "No. I won't tell you any code.", false],
    ["en", "I will not come to the branch", false],
    ["hi", "ओटीपी नहीं आया", true],
    ["hi", "nahi aaya", true],
    ["hi", "नहीं बताऊँगा", false],
    ["kn", "ಮೆಸೇಜ್ ಬಂದಿಲ್ಲ", true],
    ["kn", "ಹೇಳಲ್ಲ", false],
  ] as const)("%s: %s", (lang, text, missing) => {
    expect(mentionsMissing(text, packs[lang])).toBe(missing)
  })
})

describe("saying it is done", () => {
  test.each([
    ["en", "okay I paid", true],
    ["en", "done, I clicked it", true],
    ["en", "I have not paid", false],
    ["en", "what is this link", false],
    ["hi", "मैंने पैसे भेज दिए", true],
    ["hi", "हाँ कर दिया", true],
    ["hi", "क्या हुआ बेटा", false],
    ["kn", "ಪೇ ಮಾಡಿದೆ", true],
    ["kn", "ಏನು ವಿಷಯ", false],
  ] as const)("%s: %s", (lang, text, done) => {
    expect(claimsDone(text, packs[lang])).toBe(done)
  })
})
