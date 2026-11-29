"use client"

import * as React from "react"

import { bestVoice, SetupView } from "@workspace/blocks/setup"
import { speechRate } from "@workspace/drill/constants"
import type { Config } from "@workspace/drill/machine"
import type { LanguagePack, Report, ScriptId } from "@workspace/drill/types"

import { SurprisePanel, type SurprisePlan } from "@/components/surprise/panel"
import type { Speech } from "@/hooks/use-drill"
import { createPlayer } from "@/lib/voice/device"
import { onVoicesChanged, say, voicesFor } from "@/lib/voice/speech"

type Props = {
  packs: LanguagePack[]
  speech: Speech
  reports: Report[]
  surprises: boolean
  onStart: (config: Config, pack: LanguagePack, voice: SpeechSynthesisVoice | undefined) => void
  onEnrol: (config: Config, pack: LanguagePack, voice: SpeechSynthesisVoice | undefined, plan: SurprisePlan) => void
}

function useVoices(lang: string): SpeechSynthesisVoice[] {
  const key = React.useSyncExternalStore(
    onVoicesChanged,
    () =>
      voicesFor(lang)
        .map((voice) => voice.voiceURI)
        .join("|"),
    () => ""
  )
  return React.useMemo(() => (key ? voicesFor(lang) : []), [key, lang])
}

export function Setup({ packs, speech, reports, surprises, onStart, onEnrol }: Props) {
  const [lang, setLang] = React.useState(packs[0]?.lang ?? "")
  const [slow, setSlow] = React.useState(false)
  const [script, setScript] = React.useState<ScriptId>("kyc")
  const [voiceUri, setVoiceUri] = React.useState("")
  const voices = useVoices(lang)
  const pack = packs.find((item) => item.lang === lang)
  const voice = voices.find((item) => item.voiceURI === voiceUri) ?? bestVoice(voices)

  const previewing = React.useRef<AbortController | null>(null)
  React.useEffect(() => () => previewing.current?.abort(), [])

  const preview = () => {
    if (!pack) return
    previewing.current?.abort()
    previewing.current = new AbortController()
    if (typeof speechSynthesis !== "undefined") speechSynthesis.cancel()
    const text = pack.lines.scripts[script][0] ?? pack.lines.hello
    const remote =
      speech.voice === "eleven" ? { player: createPlayer(), lang: pack.lang, voice: "caller" as const } : undefined
    void say([text], voice, speechRate(slow), previewing.current.signal, remote)
  }

  return (
    <SetupView
      packs={packs}
      reports={reports}
      lang={lang}
      slow={slow}
      script={script}
      voices={voices}
      voice={voice}
      studio={speech.voice === "eleven"}
      liveCaller={speech.callerLangs.includes(lang)}
      onLang={setLang}
      onSlow={setSlow}
      onScript={setScript}
      onVoice={setVoiceUri}
      onPreview={preview}
      onStart={() => pack && onStart({ lang, slow, script }, pack, voice)}
      extra={surprises && <SurprisePanel onEnrol={(plan) => pack && onEnrol({ lang, slow, script }, pack, voice, plan)} />}
    />
  )
}
