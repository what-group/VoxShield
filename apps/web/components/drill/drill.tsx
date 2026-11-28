"use client"

import { CallScreen } from "@/components/drill/call-screen"
import { Setup } from "@/components/drill/setup"
import { useDrill } from "@/hooks/use-drill"
import type { LanguagePack } from "@/lib/drill/types"

export function Drill({ packs }: { packs: LanguagePack[] }) {
  const { state, reports, start, send } = useDrill()
  if (state.phase.tag === "setup") return <Setup packs={packs} reports={reports} onStart={start} />
  return <CallScreen state={state} send={send} />
}
