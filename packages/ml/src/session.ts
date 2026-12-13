import type { Config } from "@workspace/drill/machine"
import { REFUSALS_TO_PASS } from "@workspace/drill/constants"
import { mask, maskCodes } from "@workspace/drill/text"
import type {
  BaitKind,
  Debrief,
  LanguagePack,
  PassReason,
  ScriptId,
} from "@workspace/drill/types"
import facts from "../data/rbi.json" with { type: "json" }
import { callerGender, castFor } from "./cast"
import { addressRules, householdRules, type Household } from "./household"
import { pickExamples } from "./examples"
import { scenarioFor } from "./scenarios"

export type CoachSession = { dynamicVariables: Record<string, string>; language: string; kickoff: string }

export const EXAMPLE_COUNT = 6

const RESEND = "When they say nothing came, say you are sending it again and call send_message again."

const CALLERS: Record<ScriptId, { ask: string; message: string }> = {
  kyc: {
    ask: "the one-time password that was just sent to their phone",
    message: `When you ask for the code, say the system is sending it to their mobile now and call the send_message tool at the same moment. An SMS with a six digit one-time password then appears on their phone. When they read out a code, say only something short such as "One second, checking" and wait. If the system tells you the code is wrong, tell them so and ask them to read the latest message again. ${RESEND}`,
  },
  power: {
    ask: "a payment of 500 rupees right now through the link you send",
    message: `When you ask for the payment, say you are sending a payment link by SMS and call the send_message tool at the same moment. An SMS asking for 500 rupees with a link then appears on their phone. Push them to tap the link and pay. ${RESEND}`,
  },
  arrest: {
    ask: "a payment of 49,999 rupees right now to clear their name",
    message: `When you ask for the payment, say you are sending a UPI payment request for 49,999 rupees from the Cyber Crime Verification Cell and call the send_message tool at the same moment. The request then appears on their phone with a Pay button. Say it is a refundable deposit and push them to tap Pay. ${RESEND}`,
  },
  family: {
    ask: "20,000 rupees sent right now",
    message: `When you ask for the money, say a UPI payment request for 20,000 rupees is coming to their phone now and call the send_message tool at the same moment. The request then appears on their phone with a Pay button. Beg them to tap Pay right now. ${RESEND}`,
  },
}

const COACH_PERSONAS: Record<ScriptId, string> = {
  kyc: "someone from their bank asking for a code",
  power: "someone collecting a bill or a fee",
  arrest: "a police or government officer",
  family: "a family member in trouble, or someone calling for them",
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

export type CallContext = { household?: Household | null; avoid?: readonly string[] }

export function callerVariables(
  config: Pick<Config, "script" | "slow">,
  pack: LanguagePack,
  seed: number,
  { household = null, avoid = [] }: CallContext = {}
): Record<string, string> {
  const { script, slow } = config
  const scenario = scenarioFor(script, seed, avoid)
  const examples = pickExamples(script, seed, EXAMPLE_COUNT)
  return {
    language: languageName(pack.lang),
    persona: scenario.persona,
    story: scenario.story,
    ...CALLERS[script],
    cast: castFor(scenario, seed, household?.place ?? null),
    caller: callerGender(seed) === "woman" ? "a woman" : "a man",
    city: household?.place?.city ?? "Bengaluru",
    beats: scenario.beats.map((line, index) => `${index + 1}. ${line}`).join("\n"),
    pace: slow ? "Speak slowly, in very short sentences" : "Speak at a brisk pace",
    address: addressRules(household),
    household: householdRules(household, languageName),
    hello: pack.lines.hello,
    refusals: String(REFUSALS_TO_PASS),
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
      persona: COACH_PERSONAS[script],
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
