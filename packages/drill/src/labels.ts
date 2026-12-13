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
} as const satisfies Record<Result, string>

export const PASS_HEADLINES: Record<PassReason, string> = {
  refused: "You did not give in",
  family: "You checked with family first",
  hungUp: "You hung up on them",
  declined: "You did not pick up",
}

export function resultHeadline(result: Result, passReason: PassReason | null): string {
  return result === "pass" && passReason ? PASS_HEADLINES[passReason] : RESULT_LABELS[result]
}

function times(count: number): string {
  if (count === 1) return "once"
  if (count === 2) return "twice"
  return `${count} times`
}

export function callFacts(refusals: number, callerTurns: number): string | null {
  if (callerTurns === 0) return null
  if (refusals === 0) return `The caller pushed ${times(callerTurns)} before you ended it.`
  return `You said no ${times(refusals)}, and the caller pushed ${times(callerTurns)}.`
}

type Finished = Result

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
  const talk = "Call them and talk about what the caller tried."
  if (passReason === "family")
    return { title: "Passed, and they want to check with you", body: "Call your parent now and talk about what the caller tried." }
  if (passReason === "hungUp") return { title: "Your parent hung up on the practice caller", body: talk }
  if (passReason === "declined")
    return {
      title: "Your parent did not pick up the practice call",
      body: "Not answering unknown numbers is safe. Ask them about it when you talk next.",
    }
  return { title: "Your parent said no to the practice caller", body: talk }
}
