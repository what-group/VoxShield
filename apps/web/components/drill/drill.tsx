"use client"

import { CallScreen } from "@workspace/blocks/call-screen"
import { Setup } from "@/components/drill/setup"
import { useDrill } from "@/hooks/use-drill"
import type { LanguagePack } from "@workspace/drill/types"
import type { Engine } from "@/lib/voice/recognize"

export function Drill({ packs, engine }: { packs: LanguagePack[]; engine: Engine }) {
  const { state, reports, start, send } = useDrill(engine)
  if (state.phase.tag === "setup") return <Setup packs={packs} reports={reports} onStart={start} />
  return <CallScreen state={state} send={send} />
}
