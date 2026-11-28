import type { PassReason, Result, ScriptId } from "./types"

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

type Finished = Exclude<Result, "cancelled">

export function shareMessage(result: Finished, passReason: PassReason | null): string {
  if (result === "stop") return "A VoxShield practice scam call caught me today. Can you call me so we can go over it?"
  if (result === "partial") return "I stayed on a VoxShield practice scam call until the end. Can you call me so we can go over it?"
  if (result === "incomplete") return "I could not finish a VoxShield practice scam call today. Can you help me try again?"
  return passReason === "family"
    ? "I passed a VoxShield practice scam call. I said I would check with family first, so please call me back."
    : "I passed a VoxShield practice scam call today. Call me when you can."
}

export function familyNotice(result: Finished, passReason: PassReason | null): { title: string; body: string } {
  if (result === "stop")
    return { title: "The practice call caught them", body: "Call your parent and go over the rule together." }
  if (result === "partial")
    return { title: "They stayed on the practice call", body: "Call your parent and remind them to hang up sooner." }
  if (result === "incomplete")
    return { title: "The practice call was not finished", body: "Call your parent and help them try again." }
  return passReason === "family"
    ? { title: "Passed, and they want to check with you", body: "Call your parent now and say well done." }
    : { title: "Your parent passed the practice call", body: "Call them and say well done." }
}
