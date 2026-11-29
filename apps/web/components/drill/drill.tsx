"use client"

import * as React from "react"

import { CallScreen, IncomingCall } from "@workspace/blocks/call-screen"
import { bestVoice } from "@workspace/blocks/setup"
import { SCRIPT_IDS, type LanguagePack } from "@workspace/drill/types"
import type { Config } from "@workspace/drill/machine"
import { Setup } from "@/components/drill/setup"
import { Agreed } from "@/components/surprise/agreed"
import type { SurprisePlan } from "@/components/surprise/panel"
import { useDrill, type Speech } from "@/hooks/use-drill"
import type { Engine } from "@/lib/voice/recognize"
import { voicesFor } from "@/lib/voice/speech"
import { api, parseSurprise, readSurprise, saveSurprise, subscribePush } from "@/lib/surprise-client"
import type { Enrolled, Job, Ring } from "@/lib/surprise-types"

type Props = { packs: LanguagePack[]; engine: Engine; speech: Speech; pushKey: string; surprise: Ring | null }

export function Drill({ packs, engine, speech, pushKey, surprise }: Props) {
  const { state, reports, start, send, talking } = useDrill(engine, speech)
  const [incoming, setIncoming] = React.useState(surprise)
  const job = React.useRef<Job | null>(null)
  const enrolment = React.useRef<{ config: Config; plan: SurprisePlan } | null>(null)
  const { phase, outcome, passReason } = state

  React.useEffect(() => {
    if (phase.tag !== "done" || !outcome || !job.current) return
    const { result } = outcome
    void api("/api/surprise/result", { ...job.current, result, passReason }).catch(console.error)
    job.current = null
  }, [phase.tag, outcome, passReason])

  const pickUp = (ring: Ring, entry: "answered" | "declined") => {
    const pack = packs.find((item) => item.lang === ring.lang) ?? packs[0]
    setIncoming(null)
    window.history.replaceState(null, "", "/drill")
    if (!pack) return
    job.current = { id: ring.id, drill: ring.drill }
    const config = { lang: pack.lang, slow: ring.slow, script: ring.script }
    void start(config, pack, bestVoice(voicesFor(pack.lang)), entry)
  }

  const enrol = async () => {
    if (!enrolment.current) return
    const { config, plan } = enrolment.current
    const subscription = await subscribePush(pushKey)
    const previous = parseSurprise(readSurprise())
    const surprise = await api<Enrolled>("/api/surprise", {
      subscription,
      lang: config.lang,
      slow: config.slow,
      scripts: plan.mix ? SCRIPT_IDS : [config.script],
      calls: plan.calls,
      startHour: plan.startHour,
      endHour: plan.endHour,
      offset: new Date().getTimezoneOffset(),
    })
    saveSurprise(surprise)
    if (previous) await api("/api/surprise", { id: previous.id }, "DELETE").catch(console.error)
    send({ type: "reset" })
  }

  if (phase.tag === "setup" && incoming) {
    return <IncomingCall onAccept={() => pickUp(incoming, "answered")} onDecline={() => pickUp(incoming, "declined")} />
  }
  if (phase.tag === "setup") {
    return (
      <Setup
        packs={packs}
        speech={speech}
        reports={reports}
        surprises={pushKey !== ""}
        onStart={start}
        onEnrol={(config, pack, voice, plan) => {
          enrolment.current = { config, plan }
          void start(config, pack, voice, "enrol")
        }}
      />
    )
  }
  if (phase.tag === "agreed") return <Agreed onConfirm={enrol} onCancel={() => send({ type: "reset" })} />
  return <CallScreen state={state} send={send} talking={talking} />
}
