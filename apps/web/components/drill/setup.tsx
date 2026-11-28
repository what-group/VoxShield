"use client"

import Link from "next/link"
import * as React from "react"

import { Button } from "@workspace/ui/components/voxshield/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@workspace/ui/components/voxshield/card"
import { Field, FieldDescription, FieldLabel } from "@workspace/ui/components/voxshield/field"
import {
  SegmentedControl,
  SegmentedControlItem,
} from "@workspace/ui/components/voxshield/segmented-control"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@workspace/ui/components/voxshield/select"
import { Switch, SwitchThumb } from "@workspace/ui/components/voxshield/switch"

import { Reports } from "@/components/drill/reports"
import { LogoMark } from "@/components/site/logo"
import { speechRate } from "@/lib/drill/constants"
import { languageName, SCRIPT_LABELS } from "@/lib/drill/labels"
import type { Config } from "@/lib/drill/machine"
import { SCRIPT_IDS, type LanguagePack, type Report, type ScriptId } from "@/lib/drill/types"
import { onVoicesChanged, say, voicesFor } from "@/lib/voice/speech"

type Props = {
  packs: LanguagePack[]
  reports: Report[]
  onStart: (config: Config, pack: LanguagePack, voice: SpeechSynthesisVoice | undefined) => void
}

function useVoices(lang: string): SpeechSynthesisVoice[] {
  const key = React.useSyncExternalStore(
    onVoicesChanged,
    () => voicesFor(lang).map((voice) => voice.voiceURI).join("|"),
    () => "",
  )
  return React.useMemo(() => (key ? voicesFor(lang) : []), [key, lang])
}

export function Setup({ packs, reports, onStart }: Props) {
  const [lang, setLang] = React.useState(packs[0]?.lang ?? "")
  const [slow, setSlow] = React.useState(false)
  const [script, setScript] = React.useState<ScriptId>("kyc")
  const [voiceUri, setVoiceUri] = React.useState("")
  const voices = useVoices(lang)
  const pack = packs.find((item) => item.lang === lang)
  const voice = voices.find((item) => item.voiceURI === voiceUri) ?? voices[0]

  const preview = () => {
    if (!pack || !voice) return
    speechSynthesis.cancel()
    void say([pack.lines.hello], voice, speechRate(slow), new AbortController().signal)
  }

  if (!pack) {
    return (
      <main className="mx-auto flex min-h-svh max-w-lg flex-col justify-center gap-3 p-6">
        <h1 className="text-2xl font-semibold">VoxShield</h1>
        <p className="text-muted-foreground">
          No language is ready yet. A native speaker has to check a language file before it appears here.
        </p>
      </main>
    )
  }

  return (
    <main className="mx-auto flex min-h-svh max-w-lg flex-col gap-6 p-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold">
          <Link href="/" className="inline-flex items-center gap-2 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <LogoMark className="size-8" />
            VoxShield
          </Link>
        </h1>
        <p className="text-muted-foreground">Choose a call for your parent to practise on, then hand them the phone and tap Start.</p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Call settings</CardTitle>
          <CardDescription>Replies go to a speech service to be turned into text. Neither the audio nor the text is saved.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-5">
          <Field>
            <FieldLabel>Language</FieldLabel>
            <Select value={lang} onValueChange={(value) => value && setLang(String(value))}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {packs.map((item) => (
                  <SelectItem key={item.lang} value={item.lang}>
                    {languageName(item.lang)}
                    {item.reviewed ? "" : " · unreviewed"}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>

          {voices.length > 0 ? (
            <Field>
              <FieldLabel>Voice</FieldLabel>
              <div className="flex gap-2">
                <Select value={voice?.voiceURI ?? ""} onValueChange={(value) => value && setVoiceUri(String(value))}>
                  <SelectTrigger className="min-w-0 flex-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {voices.map((item) => (
                      <SelectItem key={item.voiceURI} value={item.voiceURI}>
                        {item.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button onClick={preview}>Preview</Button>
              </div>
            </Field>
          ) : (
            <p className="text-sm text-muted-foreground">
              This phone has no {languageName(lang)} voice, so the drill shows captions only.
            </p>
          )}

          <Field>
            <FieldLabel>Script</FieldLabel>
            <SegmentedControl className="w-full" value={script} onValueChange={(value) => value && setScript(value as ScriptId)}>
              {SCRIPT_IDS.map((id) => (
                <SegmentedControlItem key={id} value={id} className="flex-1">
                  {SCRIPT_LABELS[id]}
                </SegmentedControlItem>
              ))}
            </SegmentedControl>
          </Field>

          <Field>
            <div className="flex items-center justify-between gap-4">
              <div className="flex flex-col gap-1">
                <FieldLabel>Slow mode</FieldLabel>
                <FieldDescription>Speaks slower and waits longer for answers.</FieldDescription>
              </div>
              <Switch checked={slow} onCheckedChange={setSlow}>
                <SwitchThumb />
              </Switch>
            </div>
          </Field>
        </CardContent>
      </Card>

      <Button
        variant="primary"
        size="lg"
        className="h-20 w-full text-2xl"
        onClick={() => onStart({ lang, slow, script }, pack, voice)}
      >
        Start
      </Button>

      <Reports reports={reports} />
    </main>
  )
}
