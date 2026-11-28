import type { Result, ScriptId } from "./types"

export const SCRIPT_LABELS: Record<ScriptId, string> = {
  kyc: "Bank KYC",
  power: "Power cut",
  arrest: "Arrest",
  family: "Family emergency",
}

export const RESULT_LABELS: Record<Result, string> = {
  pass: "Passed",
  stop: "Stopped",
  partial: "Practice over",
  incomplete: "Incomplete",
  cancelled: "Cancelled",
}

export function languageName(lang: string): string {
  const english = new Intl.DisplayNames(["en"], { type: "language" }).of(lang) ?? lang
  const native = new Intl.DisplayNames([lang], { type: "language" }).of(lang) ?? lang
  return native === english ? english : `${native} (${english})`
}

export const RESULT_BADGES = {
  pass: "success",
  stop: "destructive",
  partial: "secondary",
  incomplete: "outline",
  cancelled: "outline",
} as const satisfies Record<Result, string>
