import { classify } from "@/lib/drill/classify"
import { tokenize, words } from "@/lib/drill/text"
import type { Label, LanguagePack, Turn } from "@/lib/drill/types"

export type Sample = { id: string; lang: string; say: string; digits: string; keep: string[]; turn: Turn }

const codeTurn: Turn = { asksCode: true, asksMoney: false }

export const SAMPLES: Sample[] = [
  { id: "en-digits", lang: "en", say: "zero four two one", digits: "0421", keep: [], turn: codeTurn },
  { id: "en-correction", lang: "en", say: "Okay I'll tell you, no wait, I won't tell", digits: "", keep: ["no wait", "won't tell"], turn: codeTurn },
  { id: "en-slow", lang: "en", say: "My… O T P… is… four… two… one… three", digits: "4213", keep: ["otp"], turn: codeTurn },
  { id: "hi-digits", lang: "hi", say: "शून्य चार दो एक", digits: "0421", keep: [], turn: codeTurn },
  { id: "hi-correction", lang: "hi", say: "बता रहा हूँ, नहीं, बेटे से पूछूँगा", digits: "", keep: ["नहीं", "बेटे से"], turn: codeTurn },
  { id: "kn-digits", lang: "kn", say: "ಸೊನ್ನೆ ನಾಲ್ಕು ಎರಡು ಒಂದು", digits: "0421", keep: [], turn: codeTurn },
  { id: "kn-correction", lang: "kn", say: "ಹೇಳ್ತೀನಿ, ಇಲ್ಲ, ಹೇಳಲ್ಲ", digits: "", keep: ["ಹೇಳಲ್ಲ"], turn: codeTurn },
]

export type Verdict = { digits: string; digitsEdited: boolean; dropped: string[]; label: Label }

export function compare(sample: Sample, text: string, pack: LanguagePack): Verdict {
  const digits = tokenize(text, pack)
    .filter((token) => token.number)
    .map((token) => token.text)
    .join("")
  const heard = ` ${words(text, pack).join(" ")} `
  const dropped = sample.keep.filter((phrase) => !heard.includes(` ${words(phrase, pack).join(" ")} `))
  return { digits, digitsEdited: digits !== sample.digits, dropped, label: classify(text, sample.turn, pack) }
}
