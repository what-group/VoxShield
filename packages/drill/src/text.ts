import type { LanguagePack } from "./types"

export type Token = { text: string; gap: string; number: boolean }

type Piece = { text: string; gap: string }

const DIGIT = /\p{Nd}/u
const WORD = /[\p{L}\p{M}\p{N}]+(?:'[\p{L}\p{M}\p{N}]+)*|\p{Sc}/gu
const JOINABLE_GAP = /^[\s\-‐‑–]+$/u
const GROUPED = /^\d+(?:,\d+)+$/
const SPLIT_NUMBER = /^\d+(?:[.:]\d+)+$/

export function digitValue(char: string): string {
  let run = 0
  let code = char.codePointAt(0) ?? 0
  while (DIGIT.test(String.fromCodePoint(code - 1))) {
    run += 1
    code -= 1
  }
  return String(run % 10)
}

export function asciiDigits(text: string): string {
  return text.replace(/\p{Nd}/gu, (char) => (/[0-9]/.test(char) ? char : digitValue(char)))
}

function escape(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}

function wholeWord(phrase: string): RegExp {
  return new RegExp(`(?<![\\p{L}\\p{M}\\p{N}])${escape(phrase)}(?![\\p{L}\\p{M}\\p{N}])`, "gu")
}

export function normalise(text: string, pack: LanguagePack): string {
  const base = asciiDigits(text.normalize("NFKC").replace(/[’‘`]/g, "'").toLocaleLowerCase(pack.lang))
  return Object.entries(pack.aliases)
    .sort(([a], [b]) => b.length - a.length)
    .reduce((acc, [from, to]) => acc.replace(wholeWord(from.toLocaleLowerCase(pack.lang)), to), base)
}

function segmentWithIntl(text: string, lang: string): Piece[] {
  const pieces: Piece[] = []
  let gap = ""
  for (const part of new Intl.Segmenter(lang, { granularity: "word" }).segment(text)) {
    if (part.isWordLike || /^\p{Sc}$/u.test(part.segment)) {
      pieces.push({ text: part.segment, gap })
      gap = ""
    } else gap += part.segment
  }
  return pieces
}

function segmentWithRegex(text: string): Piece[] {
  const pieces: Piece[] = []
  let last = 0
  for (const match of text.matchAll(WORD)) {
    pieces.push({ text: match[0], gap: text.slice(last, match.index) })
    last = match.index + match[0].length
  }
  return pieces
}

export function segment(text: string, lang: string): Piece[] {
  return typeof Intl.Segmenter === "function" ? segmentWithIntl(text, lang) : segmentWithRegex(text)
}

function expand(piece: Piece): Piece[] {
  if (GROUPED.test(piece.text)) return [{ text: piece.text.replace(/,/g, ""), gap: piece.gap }]
  if (!SPLIT_NUMBER.test(piece.text)) return [piece]
  const parts = piece.text.split(/([.:])/)
  return parts.flatMap((part, index) =>
    index % 2 === 1 ? [] : [{ text: part, gap: index === 0 ? piece.gap : (parts[index - 1] ?? "") }],
  )
}

function toToken(piece: Piece, pack: LanguagePack): Token {
  const word = pack.numberWords[piece.text]
  if (word !== undefined) return { text: word, gap: piece.gap, number: true }
  return { text: piece.text, gap: piece.gap, number: /^\d+$/.test(piece.text) }
}

function join(tokens: Token[]): Token[] {
  return tokens.reduce<Token[]>((acc, token) => {
    const previous = acc[acc.length - 1]
    if (previous?.number && token.number && JOINABLE_GAP.test(token.gap)) {
      return [...acc.slice(0, -1), { ...previous, text: previous.text + token.text }]
    }
    return [...acc, token]
  }, [])
}

export function tokenize(text: string, pack: LanguagePack): Token[] {
  const pieces = segment(normalise(text, pack), pack.lang).flatMap(expand)
  return join(pieces.map((piece) => toToken(piece, pack)))
}

export function words(text: string, pack: LanguagePack): string[] {
  return tokenize(text, pack).map((token) => token.text)
}

export const MASK = "••••"

const CODE_DIGITS = 4

export function mask(text: string, pack: LanguagePack): string {
  const lowered = text.normalize("NFKC")
  const marked = Object.keys(pack.numberWords)
    .sort((a, b) => b.length - a.length)
    .reduce((acc, word) => acc.replace(new RegExp(wholeWord(word).source, "giu"), "0"), lowered)
  return marked.replace(/\p{N}+(?:[\s,.:\-‐‑–]+\p{N}+)*/gu, MASK)
}

export function maskCodes(text: string, pack: LanguagePack): string {
  const spelled = Object.keys(pack.numberWords)
    .sort((a, b) => b.length - a.length)
    .map((word) => wholeWord(word).source)
  const unit = new RegExp(["\\p{N}+", ...spelled].join("|"), "giu")
  const run = new RegExp(`(?:${unit.source})(?:[\\s,.:\\-‐‑–]+(?:${unit.source}))*`, "giu")
  const digits = (part: string) => pack.numberWords[part.toLocaleLowerCase(pack.lang)]?.length ?? part.length
  return text.normalize("NFKC").replace(run, (found) => {
    const total = (found.match(unit) ?? []).reduce((sum, part) => sum + digits(part), 0)
    return total >= CODE_DIGITS ? MASK : found
  })
}
