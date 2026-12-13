import type { LiveServerMessage } from "@google/genai"

import { MAX_SILENT_LINES } from "@workspace/drill/constants"
import { SILENCE } from "@workspace/ml/cues"
import type { CallHandlers } from "@/lib/voice/agent"
import type { Player } from "@/lib/voice/playback"
import { turnBuffer } from "@/lib/voice/turns"

export const QUIET_MS = 800
export const NUDGE_MS = 10_000

export type Wire = { cue: (text: string) => void; answer: (id: string, name: string, result: string) => void }

const SENT = "The message is on their phone now"

export function liveTurns(handlers: CallHandlers, wire: Wire, player: Player) {
  let saying = ""
  let silent = 0
  let nudge: ReturnType<typeof setTimeout> | undefined
  const parent = turnBuffer((text) => handlers.parentSaid(text), QUIET_MS)
  const stopWaiting = () => clearTimeout(nudge)
  const finish = () => {
    const text = saying.trim()
    saying = ""
    if (text) handlers.said(text)
  }
  return {
    message({ serverContent, toolCall }: LiveServerMessage) {
      if (serverContent?.interrupted) {
        player.flush()
        finish()
      }
      const heard = serverContent?.inputTranscription?.text
      if (heard) {
        silent = 0
        stopWaiting()
        parent.add(heard)
      }
      for (const part of serverContent?.modelTurn?.parts ?? []) {
        if (!part.inlineData?.data) continue
        stopWaiting()
        player.play(part.inlineData.data)
      }
      const spoken = serverContent?.outputTranscription?.text
      if (spoken) {
        saying += spoken
        handlers.saying(saying.trim())
      }
      if (serverContent?.turnComplete) {
        parent.flush()
        finish()
      }
      for (const { id, name, args } of toolCall?.functionCalls ?? []) {
        parent.flush()
        if (id && name) wire.answer(id, name, name === "send_message" ? SENT : "noted")
        if (name === "verdict" && (args?.kind === "refused" || args?.kind === "complied")) handlers.verdict(args.kind)
        if (name === "send_message") handlers.sent()
      }
    },
    drained() {
      stopWaiting()
      nudge = setTimeout(() => {
        silent += 1
        if (silent >= MAX_SILENT_LINES) handlers.ended()
        else wire.cue(SILENCE)
      }, NUDGE_MS)
    },
    stop() {
      stopWaiting()
      parent.cancel()
    },
  }
}
