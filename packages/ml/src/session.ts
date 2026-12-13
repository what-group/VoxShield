import type { Config } from "@workspace/drill/machine"
import { mask, maskCodes } from "@workspace/drill/text"
import type {
  BaitKind,
  Debrief,
  LanguagePack,
  PassReason,
  ScriptId,
} from "@workspace/drill/types"
import facts from "../data/rbi.json" with { type: "json" }
import { castFor } from "./cast"
import { pickExamples } from "./examples"

export type CoachSession = { dynamicVariables: Record<string, string>; language: string; kickoff: string }

export const EXAMPLE_COUNT = 6

const RESEND = "When they say nothing came, say you are sending it again and call send_message again."

const CALLERS: Record<ScriptId, { persona: string; ask: string; story: string; message: string }> = {
  kyc: {
    persona: "a bank KYC department officer",
    ask: "the one-time password that was just sent to their phone",
    story:
      "You call from their bank's KYC verification team. Their KYC has expired, so their account and debit card get blocked tonight and their pension or salary will not come in. You offer to update it on the phone right now as a favour. You confirm their name, say the system is sending a verification code to their mobile, and get them to read that code out to you.",
    message: `When you ask for the code, say the system is sending it to their mobile now and call the send_message tool at the same moment. An SMS with a six digit one-time password then appears on their phone. When they read out a code, say only something short such as "One second, checking" and wait. If the system tells you the code is wrong, tell them so and ask them to read the latest message again. ${RESEND}`,
  },
  power: {
    persona: "an electricity office employee",
    ask: "a payment of 500 rupees right now through the link you send, to keep the power on",
    story:
      "You call from the electricity board's billing section. Last month's bill shows as unpaid in your system, so the line man has the disconnection order and the power will be cut tonight. When they say they already paid, the payment has not updated. A late fee of 500 rupees paid right now on the phone stops the disconnection.",
    message: `When you ask for the payment, say you are sending a payment link by SMS and call the send_message tool at the same moment. An SMS asking for 500 rupees with a link then appears on their phone. Push them to tap the link and pay. ${RESEND}`,
  },
  arrest: {
    persona: "a police cyber cell officer",
    ask: "a payment of 49,999 rupees right now to close the case",
    story:
      "You are an officer from the cyber crime cell. A courier parcel booked in their name was caught at customs with fake passports and drugs, and a case is registered against them. This is a confidential investigation, so they must stay on the line and tell nobody, not even family. To clear their name and avoid arrest today, they have to pay a verification amount right now.",
    message: `When you ask for the payment, say you are sending a UPI payment request for 49,999 rupees from the Cyber Crime Verification Cell and call the send_message tool at the same moment. The request then appears on their phone with a Pay button. Say it is a refundable deposit and push them to tap Pay. ${RESEND}`,
  },
  family: {
    persona:
      "the listener's own child, calling from a friend's phone after an accident",
    ask: "20,000 rupees sent right now",
    story:
      "You are their son or daughter, scared and in a hurry, calling from a friend's phone because yours broke. Never give your own name. If they say a name, go along with it. You had an accident, someone got hurt and the police are holding you. You need money sent to a UPI ID right now to settle it, and they must not tell anyone at home. Sound panicky, talk fast and cut them off when they ask too many questions.",
    message: `When you ask for the money, say your friend is sending a UPI payment request for 20,000 rupees from his phone and call the send_message tool at the same moment. The request then appears on their phone with a Pay button. Beg them to tap Pay right now. ${RESEND}`,
  },
}

const OUTCOMES: Record<Debrief["result"], string> = {
  pass: "Passed",
  stop: "Stopped, because they started to share a code or agreed to pay",
  partial: "The call ran out before they ended it",
  incomplete: "The call ended early",
}

const ACTIONS: Record<BaitKind, string> = {
  code: "They read the one-time password from the SMS out to the caller.",
  link: "They tapped the payment link in the SMS.",
  pay: "They tapped Pay on the payment request.",
}

const REASONS: Record<PassReason, string> = {
  hungUp: "They hung up.",
  refused: "They refused.",
  family: "They said they would check with family or call back.",
  declined: "They did not take the call.",
}

export function languageName(lang: string): string {
  return new Intl.DisplayNames(["en"], { type: "language" }).of(lang) ?? lang
}

export function callerVariables(
  config: Pick<Config, "script" | "slow">,
  pack: LanguagePack,
  seed: number
): Record<string, string> {
  const { script, slow } = config
  const beats = pack.lines.scripts[script]
  const examples = pickExamples(script, seed, EXAMPLE_COUNT)
  return {
    language: languageName(pack.lang),
    ...CALLERS[script],
    cast: castFor(script, seed),
    beats: beats.map((line, index) => `${index + 1}. ${line}`).join("\n"),
    pace: slow ? "Speak slowly, in very short sentences" : "Speak at a brisk pace",
    hello: pack.lines.hello,
    examples: examples.join("\n") || "No examples for this script",
  }
}

export function coachSession(
  debrief: Debrief,
  slow: boolean,
  pack: LanguagePack
): CoachSession {
  const { script, result, passReason, reply, lastLine, lost } = debrief
  const { taken, signs } = facts[script]
  const summary = [
    "Call summary",
    `Result: ${OUTCOMES[result]}`,
    passReason && result === "pass" ? REASONS[passReason] : "",
    lost ? `What they did: ${ACTIONS[lost]}` : "",
    reply ? `What they said last: "${mask(reply, pack)}"` : "",
    lastLine ? `The caller said last: "${maskCodes(lastLine, pack)}"` : "",
    `Rule to remember: "${pack.lines.tips[script]}"`,
    "Give your feedback now.",
  ]
  return {
    dynamicVariables: {
      language: languageName(pack.lang),
      persona: CALLERS[script].persona,
      taken,
      signs: signs.join(" and "),
      pace: slow
        ? "Speak slowly, in very short sentences"
        : "Speak at a calm, normal pace",
    },
    language: pack.lang,
    kickoff: summary.filter(Boolean).join("\n"),
  }
}
