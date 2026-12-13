import type { Language } from "@elevenlabs/client"

import { COACH_TIMEOUT_MS } from "@workspace/drill/constants"
import type { Verdict } from "@workspace/drill/machine"
import type { ScriptId } from "@workspace/drill/types"
import type { Role } from "@workspace/ml/agents"
import type { Sound } from "@workspace/ml/live"
import type { CoachSession } from "@workspace/ml/session"
import { parseGrant, type Grant } from "@/lib/grant"
import { dialGemini } from "@/lib/voice/gemini"

const FIRST_WORD_MS = 10_000
const COACH_QUIET_MS = 2500
const GRANT_TIMEOUT_MS = 10_000
const SPEECH = /[\p{L}\p{N}]/u

export type CallHandlers = {
  saying: (text: string) => void
  said: (text: string) => void
  parentSaid: (text: string) => void
  verdict: (kind: Verdict) => void
  sent: () => void
  sound: (kind: Sound) => void
  quiet: () => void
  talking: (talking: boolean) => void
  ended: () => void
  failed: () => void
}

export type CoachHandlers = {
  said: (text: string) => void
  finished: () => void
  failed: () => void
}

type GrantRequest = {
  role: Role
  lang: string
  script?: ScriptId
  slow?: boolean
  profile?: string | null
}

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

export function converse(
  grant: Promise<Grant>,
  speakers: AudioContext,
  output: AudioNode,
  mic: MediaStream,
  handlers: CallHandlers,
  signal: AbortSignal,
): { cue: (text: string) => void } {
  const line = hold(signal, () => end(handlers.failed))
  let cue: ((text: string) => void) | null = null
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
    sent: guard(handlers.sent),
    sound: guard(handlers.sound),
    quiet: guard(handlers.quiet),
    talking: guard(handlers.talking),
    ended: () => end(handlers.ended),
    failed: () => end(handlers.failed),
  }
  line.expect(FIRST_WORD_MS)
  grant
    .then((value) => {
      if (value.provider !== "gemini") throw new Error("The caller needs a Gemini grant")
      return dialGemini(value, speakers, output, mic, live)
    })
    .then((call) => {
      cue = call.cue
      line.adopt(call.close)
    }, live.failed)
  return { cue: (text) => line.open() && cue?.(text) }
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
    .then(async (value) => {
      if (value.provider !== "elevenlabs") throw new Error("The coach needs an ElevenLabs grant")
      const { Conversation } = await import("@elevenlabs/client")
      return Conversation.startSession({
        conversationToken: value.token,
        connectionType: "webrtc",
        textOnly: false,
        stripAudioTags: true,
        dynamicVariables: session.dynamicVariables,
        overrides: { agent: { language: session.language as Language } },
        onMessage: ({ message, role }) => {
          if (!line.open() || role !== "agent" || !SPEECH.test(message)) return
          spoke = true
          line.heard()
          handlers.said(message)
        },
        onModeChange: ({ mode }) => {
          clearTimeout(quiet)
          if (mode === "listening" && spoke) quiet = setTimeout(settle, COACH_QUIET_MS)
        },
        onDisconnect: settle,
      })
    })
    .then(
      (conversation) => {
        line.adopt(() => void conversation.endSession().catch(() => {}))
        if (!line.open()) return
        conversation.setMicMuted(true)
        conversation.sendUserMessage(session.kickoff)
      },
      () => end(handlers.failed),
    )
}
