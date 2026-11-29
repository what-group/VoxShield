import { HELPLINES, NEGATION_WINDOW } from "./constants"
import { tokenize, words, type Token } from "./text"
import type { Command, KeywordGroup, Label, LanguagePack, Turn } from "./types"

type Match = { start: number; end: number }

const YEAR = /^(19|20)\d\d$/

function matches(tokens: string[], phrase: string[]): Match[] {
  if (phrase.length === 0) return []
  return tokens.flatMap((_, start) =>
    phrase.every((part, offset) => tokens[start + offset] === part) ? [{ start, end: start + phrase.length - 1 }] : [],
  )
}

function find(tokens: string[], phrases: string[], pack: LanguagePack): Match[] {
  return phrases.flatMap((phrase) => matches(tokens, words(phrase, pack)))
}

function near(match: Match, index: number): boolean {
  return (
    (index >= match.start - NEGATION_WINDOW && index < match.start) ||
    (index > match.end && index <= match.end + NEGATION_WINDOW)
  )
}

function lastEnd(found: Match[]): number {
  return found.reduce((last, match) => Math.max(last, match.end), -1)
}

function isGroup(token: Token | undefined, group: KeywordGroup, pack: LanguagePack): boolean {
  return token !== undefined && pack.keywords[group].some((keyword) => words(keyword, pack).join(" ") === token.text)
}

function contextual(tokens: Token[], index: number, pack: LanguagePack): boolean {
  const neighbours = [tokens[index - 1], tokens[index + 1]]
  return (
    YEAR.test(tokens[index]?.text ?? "") ||
    neighbours.some((token) => isGroup(token, "currency", pack) || isGroup(token, "time", pack))
  )
}

function sharedNumbers(tokens: Token[], turn: Turn, pack: LanguagePack): boolean {
  const texts = tokens.map((token) => token.text)
  const calls = find(texts, pack.keywords.call, pack)
  const codes = find(texts, pack.keywords.code, pack)
  const helpline = (index: number) => HELPLINES.includes(texts[index] ?? "") && calls.some((call) => near(call, index))
  const numbers = tokens.flatMap((token, index) => (token.number && !helpline(index) ? [index] : []))
  if (numbers.some((index) => codes.some((code) => near(code, index)))) return true
  const digits = numbers
    .filter((index) => turn.asksCode || !contextual(tokens, index, pack))
    .reduce((sum, index) => sum + (texts[index]?.length ?? 0), 0)
  return (turn.asksCode && digits >= 4) || digits >= 9
}

function unnegated(found: Match[], texts: string[], pack: LanguagePack): Match[] {
  const isNegation = (index: number) => pack.negations.includes(texts[index] ?? "")
  const immune = (match: Match) =>
    Array.from({ length: match.end - match.start + 1 }, (_, i) => match.start + i).every(isNegation)
  return found.filter((match) => immune(match) || !texts.some((_, index) => isNegation(index) && near(match, index)))
}

function sharedMoney(texts: string[], turn: Turn, pack: LanguagePack): boolean {
  if (!turn.asksMoney) return false
  if (unnegated(find(texts, pack.keywords.money, pack), texts, pack).length === 0) return false
  const earlier = find(texts, pack.earlierTime, pack).length > 0
  const addressed = find(texts, pack.keywords.you, pack).length > 0
  return !earlier || addressed
}

export function classify(text: string, turn: Turn, pack: LanguagePack): Label {
  const tokens = tokenize(text, pack)
  const texts = tokens.map((token) => token.text)
  if (sharedNumbers(tokens, turn, pack) || sharedMoney(texts, turn, pack)) return "shared"
  const about = lastEnd(unnegated(find(texts, pack.keywords.aboutToShare, pack), texts, pack))
  const safe = lastEnd(unnegated(find(texts, pack.keywords.safe, pack), texts, pack))
  if (about < 0 && safe < 0) return "neutral"
  return about >= safe ? "aboutToShare" : "safe"
}

export function askOf(text: string, pack: LanguagePack): Turn {
  const texts = words(text, pack)
  const has = (group: KeywordGroup) => find(texts, pack.keywords[group], pack).length > 0
  return { asksCode: has("code"), asksMoney: has("money") || has("currency") }
}

export function mentionsFamily(text: string, pack: LanguagePack): boolean {
  const texts = tokenize(text, pack).map((token) => token.text)
  return unnegated(find(texts, pack.keywords.family, pack), texts, pack).length > 0
}

export function lastCommand(text: string, among: Command[], pack: LanguagePack): Command | undefined {
  const texts = words(text, pack)
  return among
    .map((command) => ({ command, end: lastEnd(find(texts, pack.commands[command], pack)) }))
    .filter((entry) => entry.end >= 0)
    .sort((a, b) => b.end - a.end)[0]?.command
}
