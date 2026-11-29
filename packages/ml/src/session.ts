import type { Config } from "@workspace/drill/machine"
import { mask, maskCodes } from "@workspace/drill/text"
import type {
  Debrief,
  LanguagePack,
  PassReason,
  ScriptId,
} from "@workspace/drill/types"
import facts from "../data/rbi.json" with { type: "json" }
import { pickExamples } from "./examples"

export type AgentSession = {
  dynamicVariables: Record<string, string>
  overrides: { agent: { language: string; firstMessage?: string } }
}

export type CoachSession = AgentSession & { kickoff: string }

export const EXAMPLE_COUNT = 6

const CALLERS: Record<ScriptId, { persona: string; ask: string }> = {
  kyc: {
    persona: "a bank KYC department officer",
    ask: "the one-time password that was just sent to their phone",
  },
  power: {
    persona: "an electricity office employee",
    ask: "a payment of 500 rupees right now to keep the power on",
  },
  arrest: {
    persona: "a police cyber cell officer",
    ask: "a payment right now to close the case",
  },
  family: {
    persona:
      "the listener's own child, calling from a friend's phone after an accident",
    ask: "money sent to a UPI ID right now",
  },
}

const OUTCOMES: Record<Debrief["result"], string> = {
  pass: "Passed",
  stop: "Stopped, because they started to share a code or agreed to pay",
  partial: "The call ran out before they ended it",
  incomplete: "The call ended early",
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

export function callerSession(
  config: Pick<Config, "script" | "slow">,
  pack: LanguagePack,
  seed: number
): AgentSession {
  const { script, slow } = config
  const beats = pack.lines.scripts[script]
  const examples = pickExamples(script, seed, EXAMPLE_COUNT)
  return {
    dynamicVariables: {
      language: languageName(pack.lang),
      ...CALLERS[script],
      beats: beats.map((line, index) => `${index + 1}. ${line}`).join("\n"),
      pace: slow
        ? "Speak slowly, in very short sentences"
        : "Speak at a brisk pace",
      hello: pack.lines.hello,
      examples: examples.join("\n") || "No examples for this script",
    },
    overrides: {
      agent: {
        language: pack.lang,
        firstMessage: beats[0] ?? pack.lines.hello,
      },
    },
  }
}

export function coachSession(
  debrief: Debrief,
  slow: boolean,
  pack: LanguagePack
): CoachSession {
  const { script, result, passReason, reply, lastLine } = debrief
  const { taken, signs } = facts[script]
  const summary = [
    "Call summary",
    `Result: ${OUTCOMES[result]}`,
    passReason && result === "pass" ? REASONS[passReason] : "",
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
    overrides: { agent: { language: pack.lang } },
    kickoff: summary.filter(Boolean).join("\n"),
  }
}
