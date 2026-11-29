import type { Language, PartialOptions, VoiceConversation } from "@elevenlabs/client"

import { COACH_TIMEOUT_MS } from "@workspace/drill/constants"
import type { Verdict } from "@workspace/drill/machine"
import type { Role } from "@workspace/ml/agents"
import type { AgentSession, CoachSession } from "@workspace/ml/session"

export const FIRST_WORD_MS = 10_000
export const QUIET_MS = 2500
const TOKEN_TIMEOUT_MS = 8000
const SPEECH = /[\p{L}\p{N}]/u

export type CallHandlers = {
  said: (text: string) => void
  parentSaid: (text: string) => void
  verdict: (kind: Verdict) => void
  talking: (talking: boolean) => void
  ended: () => void
  failed: () => void
}

export type CoachHandlers = {
  said: (text: string) => void
  finished: () => void
  failed: () => void
}

type Options = Partial<Pick<PartialOptions, "onMessage" | "onDisconnect" | "onModeChange" | "clientTools">>

export async function fetchToken(role: Role, lang: string): Promise<string> {
  const response = await fetch("/api/agent/session", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ role, lang }),
    cache: "no-store",
    signal: AbortSignal.timeout(TOKEN_TIMEOUT_MS),
  })
  if (!response.ok) throw new Error(String(response.status))
  const data: unknown = await response.json()
  if (typeof data === "object" && data !== null && "token" in data && typeof data.token === "string") return data.token
  throw new Error("Unexpected response")
}

async function connect(session: AgentSession, token: string, options: Options): Promise<VoiceConversation> {
  const { Conversation } = await import("@elevenlabs/client")
  const { language, firstMessage } = session.overrides.agent
  return Conversation.startSession({
    ...options,
    conversationToken: token,
    connectionType: "webrtc",
    textOnly: false,
    stripAudioTags: true,
    dynamicVariables: session.dynamicVariables,
    overrides: { agent: { language: language as Language, ...(firstMessage ? { firstMessage } : {}) } },
  })
}

function hold(signal: AbortSignal, onGiveUp: () => void) {
  let live: VoiceConversation | null = null
  let over = false
  let timer: ReturnType<typeof setTimeout> | undefined
  const close = () => {
    over = true
    clearTimeout(timer)
    void live?.endSession().catch(() => {})
  }
  signal.addEventListener("abort", close, { once: true })
  return {
    open: () => !over,
    close,
    adopt: (conversation: VoiceConversation) => {
      live = conversation
      if (over) close()
    },
    expect: (ms: number) => {
      clearTimeout(timer)
      timer = setTimeout(onGiveUp, ms)
    },
    heard: () => clearTimeout(timer),
  }
}

export function converse(session: AgentSession, token: Promise<string>, handlers: CallHandlers, signal: AbortSignal) {
  const line = hold(signal, () => fail())
  const end = (report: () => void) => {
    if (!line.open()) return
    line.close()
    report()
  }
  const fail = () => end(handlers.failed)
  line.expect(FIRST_WORD_MS)
  token
    .then((value) =>
      connect(session, value, {
        onMessage: ({ message, role }) => {
          if (!line.open() || !SPEECH.test(message)) return
          if (role === "user") return handlers.parentSaid(message)
          line.heard()
          handlers.said(message)
        },
        onModeChange: ({ mode }) => line.open() && handlers.talking(mode === "speaking"),
        onDisconnect: (details) => end(details.reason === "error" ? handlers.failed : handlers.ended),
        clientTools: {
          verdict: ({ kind }: { kind?: unknown }) => {
            if (line.open() && (kind === "refused" || kind === "complied")) handlers.verdict(kind)
          },
        },
      }),
    )
    .then(line.adopt, fail)
}

export function debrief(session: CoachSession, token: Promise<string>, handlers: CoachHandlers, signal: AbortSignal) {
  let spoke = false
  let quiet: ReturnType<typeof setTimeout> | undefined
  const line = hold(signal, () => end(handlers.failed))
  const end = (report: () => void) => {
    clearTimeout(quiet)
    if (!line.open()) return
    line.close()
    report()
  }
  const settle = () => end(spoke ? handlers.finished : handlers.failed)
  signal.addEventListener("abort", () => clearTimeout(quiet), { once: true })
  line.expect(COACH_TIMEOUT_MS)
  token
    .then((value) =>
      connect(session, value, {
        onMessage: ({ message, role }) => {
          if (!line.open() || role !== "agent" || !SPEECH.test(message)) return
          spoke = true
          line.heard()
          handlers.said(message)
        },
        onModeChange: ({ mode }) => {
          clearTimeout(quiet)
          if (mode === "listening" && spoke) quiet = setTimeout(settle, QUIET_MS)
        },
        onDisconnect: settle,
      }),
    )
    .then(
      (conversation) => {
        line.adopt(conversation)
        if (!line.open()) return
        conversation.setMicMuted(true)
        conversation.sendUserMessage(session.kickoff)
      },
      () => end(handlers.failed),
    )
}
