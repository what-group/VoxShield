import type { Language, PartialOptions, VoiceConversation } from "@elevenlabs/client"

import { COACH_TIMEOUT_MS } from "@workspace/drill/constants"
import type { Verdict } from "@workspace/drill/machine"
import type { ScriptId } from "@workspace/drill/types"
import type { Role } from "@workspace/ml/agents"
import type { AgentSession, CoachSession } from "@workspace/ml/session"
import { parseGrant, type Grant } from "@/lib/grant"
import { dialGemini } from "@/lib/voice/gemini"

export const FIRST_WORD_MS = 10_000
export const QUIET_MS = 2500
const GRANT_TIMEOUT_MS = 10_000
const SPEECH = /[\p{L}\p{N}]/u

export type CallHandlers = {
  saying: (text: string) => void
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

export type GrantRequest = { role: Role; lang: string; script?: ScriptId; slow?: boolean }

type Options = Partial<Pick<PartialOptions, "onMessage" | "onDisconnect" | "onModeChange" | "clientTools">>

export async function fetchGrant(request: GrantRequest): Promise<Grant> {
  const response = await fetch("/api/agent/session", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(request),
    cache: "no-store",
    signal: AbortSignal.timeout(GRANT_TIMEOUT_MS),
  })
  if (!response.ok) throw new Error(String(response.status))
  return parseGrant(await response.json())
}

async function connect(session: AgentSession, grant: Grant, options: Options): Promise<VoiceConversation> {
  if (grant.provider !== "elevenlabs") throw new Error("Not an ElevenLabs grant")
  const { Conversation } = await import("@elevenlabs/client")
  const { language, firstMessage } = session.overrides.agent
  return Conversation.startSession({
    ...options,
    conversationToken: grant.token,
    connectionType: "webrtc",
    textOnly: false,
    stripAudioTags: true,
    dynamicVariables: session.dynamicVariables,
    overrides: { agent: { language: language as Language, ...(firstMessage ? { firstMessage } : {}) } },
  })
}

const hangUp = (conversation: VoiceConversation) => () => void conversation.endSession().catch(() => {})

function hold(signal: AbortSignal, onGiveUp: () => void) {
  let release: (() => void) | null = null
  let over = false
  let timer: ReturnType<typeof setTimeout> | undefined
  const close = () => {
    over = true
    clearTimeout(timer)
    release?.()
    release = null
  }
  signal.addEventListener("abort", close, { once: true })
  return {
    open: () => !over,
    close,
    adopt: (end: () => void) => {
      release = end
      if (over) close()
    },
    expect: (ms: number) => {
      clearTimeout(timer)
      timer = setTimeout(onGiveUp, ms)
    },
    heard: () => clearTimeout(timer),
  }
}

async function dialAgent(session: AgentSession, grant: Grant, handlers: CallHandlers): Promise<() => void> {
  const conversation = await connect(session, grant, {
    onMessage: ({ message, role }) => {
      if (!SPEECH.test(message)) return
      if (role === "user") handlers.parentSaid(message)
      else handlers.said(message)
    },
    onModeChange: ({ mode }) => handlers.talking(mode === "speaking"),
    onDisconnect: (details) => (details.reason === "error" ? handlers.failed() : handlers.ended()),
    clientTools: {
      verdict: ({ kind }: { kind?: unknown }) => {
        if (kind === "refused" || kind === "complied") handlers.verdict(kind)
      },
    },
  })
  return hangUp(conversation)
}

export function converse(
  session: AgentSession,
  grant: Promise<Grant>,
  speakers: AudioContext,
  handlers: CallHandlers,
  signal: AbortSignal,
) {
  const line = hold(signal, () => end(handlers.failed))
  const end = (report: () => void) => {
    if (!line.open()) return
    line.close()
    report()
  }
  const guard =
    <Args extends unknown[]>(run: (...args: Args) => void) =>
    (...args: Args) => {
      if (line.open()) run(...args)
    }
  const answered = <Args extends unknown[]>(run: (...args: Args) => void) =>
    guard((...args: Args) => {
      line.heard()
      run(...args)
    })
  const live: CallHandlers = {
    saying: answered(handlers.saying),
    said: answered(handlers.said),
    parentSaid: guard(handlers.parentSaid),
    verdict: guard(handlers.verdict),
    talking: guard(handlers.talking),
    ended: () => end(handlers.ended),
    failed: () => end(handlers.failed),
  }
  line.expect(FIRST_WORD_MS)
  grant
    .then((value) =>
      value.provider === "gemini" ? dialGemini(value, speakers, live) : dialAgent(session, value, live),
    )
    .then(line.adopt, live.failed)
}

export function debrief(session: CoachSession, grant: Promise<Grant>, handlers: CoachHandlers, signal: AbortSignal) {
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
  grant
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
        line.adopt(hangUp(conversation))
        if (!line.open()) return
        conversation.setMicMuted(true)
        conversation.sendUserMessage(session.kickoff)
      },
      () => end(handlers.failed),
    )
}
