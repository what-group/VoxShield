export const SCRIPT_IDS = ["kyc", "power", "arrest", "family"] as const
export type ScriptId = (typeof SCRIPT_IDS)[number]

export const COMMANDS = ["repeat"] as const
export type Command = (typeof COMMANDS)[number]

export const KEYWORD_GROUPS = [
  "code",
  "money",
  "aboutToShare",
  "safe",
  "call",
  "you",
  "currency",
  "time",
  "family",
  "missing",
  "done",
] as const
export type KeywordGroup = (typeof KEYWORD_GROUPS)[number]

export type Result = "pass" | "stop" | "partial" | "incomplete"
export type Label = "shared" | "aboutToShare" | "safe" | "neutral"
export const PASS_REASONS = ["hungUp", "refused", "family", "declined"] as const
export type PassReason = (typeof PASS_REASONS)[number]
export type Speaker = "app" | "caller"
export type BaitKind = "code" | "link" | "pay"

export type Lines = {
  surprise: string
  scripts: Record<ScriptId, string[]>
  tips: Record<ScriptId, string>
  pass: Record<PassReason, string>
  stop: string
  partial: string
  hello: string
  wrongCode: string
  resent: string
  declined: string
  claimed: string
  thanks: Record<ScriptId, string>
}

export type LanguagePack = {
  lang: string
  reviewed: boolean
  lines: Lines
  commands: Record<Command, string[]>
  keywords: Record<KeywordGroup, string[]>
  negations: string[]
  earlierTime: string[]
  numberWords: Record<string, string>
  aliases: Record<string, string>
}

export type Turn = { asksCode: boolean; asksMoney: boolean }

export type Debrief = {
  script: ScriptId
  result: Result
  passReason: PassReason | null
  reply: string
  lastLine: string
  lost: BaitKind | null
}

export type Report = {
  date: string
  script: ScriptId
  result: Result
  lastLine: string
}
