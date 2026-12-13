"use client"

import * as React from "react"

import { PhoneMessages } from "@workspace/blocks/call-message"
import { CallScreen, IncomingCall } from "@workspace/blocks/call-screen"
import { bestVoice } from "@workspace/blocks/setup"
import { RING_BURST_MS } from "@workspace/drill/constants"
import { SCRIPT_IDS, type LanguagePack, type ScriptId } from "@workspace/drill/types"
import { CreditsLeft } from "@/components/drill/credits-left"
import { Setup } from "@/components/drill/setup"
import { useDrill, type Speech } from "@/hooks/use-drill"
import { nextScript, profileId } from "@/lib/profile"
import { api } from "@/lib/surprise/client"
import { parseRing } from "@/lib/surprise/link"
import type { Job, Ring } from "@/lib/surprise/types"
import { ring } from "@/lib/voice/ring"
import { voicesFor } from "@/lib/voice/speech"

type Props = { packs: LanguagePack[]; speech: Speech; pushKey: string; surprise: Ring | null; showCredits: boolean }

type Incoming = { script: ScriptId; lang: string; slow: boolean; job: Job | null }

const SOON_MIN_MS = 20_000
const SOON_SPAN_MS = 100_000
const RING_GAP_MS = 1000
const CALL_NOW_MS = 2500
const UNANSWERED_MS = 45_000

const fromRing = ({ id, drill, script, lang, slow }: Ring): Incoming => ({ script, lang, slow, job: { id, drill } })

function pickScript(): ScriptId {
  return SCRIPT_IDS[Math.floor(Math.random() * SCRIPT_IDS.length)] ?? "kyc"
}

function ringtone(signal: AbortSignal) {
  const context = new AudioContext()
  void context.resume().catch(() => {})
  signal.addEventListener("abort", () => void context.close().catch(() => {}), { once: true })
  const loop = async () => {
    while (!signal.aborted && context.state !== "closed") {
      await ring(context, RING_BURST_MS, signal)
      await new Promise((resolve) => setTimeout(resolve, RING_GAP_MS))
    }
  }
  void loop().catch(() => {})
}

function useRingMessages(onRing: (incoming: Incoming) => void) {
  React.useEffect(() => {
    const worker = typeof navigator !== "undefined" ? navigator.serviceWorker : undefined
    if (!worker) return
    const listen = ({ data }: MessageEvent) => {
      if (data?.kind !== "ring" || typeof data.ring !== "object") return
      const { id, drill, script, lang, slow } = data.ring
      const parsed = parseRing({ surprise: id, call: drill, script, lang, slow: slow ? "1" : "0" })
      if (parsed) onRing(fromRing(parsed))
    }
    worker.addEventListener("message", listen)
    return () => worker.removeEventListener("message", listen)
  }, [onRing])
}

export function Drill({ packs, speech, pushKey, surprise, showCredits }: Props) {
  const { state, reports, prepare, start, send, talking } = useDrill(speech)
  const [incoming, setIncoming] = React.useState<Incoming | null>(surprise && fromRing(surprise))
  const job = React.useRef<Job | null>(null)
  const soon = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const { phase, outcome, passReason } = state
  const idle = phase.tag === "setup"

  const onRing = React.useCallback((next: Incoming) => setIncoming((current) => current ?? next), [])
  useRingMessages(onRing)

  React.useEffect(() => () => clearTimeout(soon.current), [])

  React.useEffect(() => {
    if (!incoming || !idle) return
    prepare({ lang: incoming.lang, slow: incoming.slow, script: incoming.script, profile: profileId() })
    const controller = new AbortController()
    ringtone(controller.signal)
    const missed = setTimeout(() => setIncoming(null), UNANSWERED_MS)
    return () => {
      controller.abort()
      clearTimeout(missed)
    }
  }, [incoming, idle, prepare])

  React.useEffect(() => {
    if (phase.tag !== "done" || !outcome || !job.current) return
    const { result } = outcome
    void api("/api/surprise/result", { ...job.current, result, passReason }).catch(console.error)
    job.current = null
  }, [phase.tag, outcome, passReason])

  const ringIn = (delay: number, lang: string, slow: boolean) => {
    clearTimeout(soon.current)
    soon.current = setTimeout(() => onRing({ script: nextScript() ?? pickScript(), lang, slow, job: null }), delay)
  }

  const pickUp = (call: Incoming, entry: "answered" | "declined") => {
    const pack = packs.find((item) => item.lang === call.lang) ?? packs[0]
    setIncoming(null)
    window.history.replaceState(null, "", "/drill")
    if (!pack) return
    job.current = call.job
    const config = { lang: pack.lang, slow: call.slow, script: call.script, profile: profileId() }
    void start(config, pack, bestVoice(voicesFor(pack.lang)), entry)
  }

  const credits = showCredits ? <CreditsLeft compact /> : null

  if (idle && incoming) {
    return (
      <IncomingCall
        banner={credits}
        onAccept={() => pickUp(incoming, "answered")}
        onDecline={() => pickUp(incoming, "declined")}
      />
    )
  }
  if (idle) {
    return (
      <Setup
        packs={packs}
        speech={speech}
        reports={reports}
        pushKey={pushKey}
        showCredits={showCredits}
        onCallNow={(lang, slow) => ringIn(CALL_NOW_MS, lang, slow)}
        onRingSoon={(lang, slow) => ringIn(SOON_MIN_MS + Math.random() * SOON_SPAN_MS, lang, slow)}
      />
    )
  }
  return (
    <>
      <CallScreen state={state} send={send} talking={talking} banner={credits} />
      <PhoneMessages
        bait={phase.tag === "call" && !state.loss ? state.bait : null}
        onTap={() => send({ type: "tapped" })}
        onReject={() => send({ type: "rejected" })}
      />
    </>
  )
}
