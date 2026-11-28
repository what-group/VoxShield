"use client"

import * as React from "react"

import { Button } from "@workspace/ui/components/voxshield/button"
import {
  Collapsible,
  CollapsiblePanel,
  CollapsibleTrigger,
} from "@workspace/ui/components/voxshield/collapsible"
import { Radio, RadioGroup } from "@workspace/ui/components/voxshield/radio"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/voxshield/select"
import { Switch, SwitchThumb } from "@workspace/ui/components/voxshield/switch"
import { CheckIcon } from "@workspace/ui/lib/icons"
import { cn } from "@workspace/ui/lib/utils"

import { AnswerIcon } from "@/components/drill/call-parts"
import { Reports } from "@/components/drill/reports"
import { SiteFooter } from "@/components/site/footer"
import { SiteHeader } from "@/components/site/header"
import { LINES_PER_SCRIPT, speechRate } from "@/lib/drill/constants"
import { languageName, SCRIPT_LABELS } from "@/lib/drill/labels"
import type { Config } from "@/lib/drill/machine"
import {
  SCRIPT_IDS,
  type LanguagePack,
  type Report,
  type ScriptId,
} from "@/lib/drill/types"
import { onVoicesChanged, say, voicesFor } from "@/lib/voice/speech"

type Props = {
  packs: LanguagePack[]
  reports: Report[]
  onStart: (
    config: Config,
    pack: LanguagePack,
    voice: SpeechSynthesisVoice | undefined
  ) => void
}

const SWATCH: Record<ScriptId, string> = {
  kyc: "bg-(--lcd) text-(--lcd-foreground)",
  power: "bg-(--paper) text-(--paper-foreground)",
  arrest: "bg-(--notice) text-(--notice-foreground)",
}

const MARK: Record<ScriptId, string> = {
  kyc: "OTP",
  power: "₹500",
  arrest: "FIR",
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

function bestVoice(
  voices: SpeechSynthesisVoice[]
): SpeechSynthesisVoice | undefined {
  return (
    voices.find(
      (voice) => voice.lang.toUpperCase().endsWith("-IN") && voice.localService
    ) ??
    voices.find((voice) => voice.lang.toUpperCase().endsWith("-IN")) ??
    voices.find((voice) => voice.default) ??
    voices[0]
  )
}

function Label({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="font-mono text-[12px] tracking-widest text-muted-foreground uppercase">
      {children}
    </h2>
  )
}

export function Setup({ packs, reports, onStart }: Props) {
  const [lang, setLang] = React.useState(packs[0]?.lang ?? "")
  const [slow, setSlow] = React.useState(false)
  const [script, setScript] = React.useState<ScriptId>("kyc")
  const [voiceUri, setVoiceUri] = React.useState("")
  const voices = useVoices(lang)
  const pack = packs.find((item) => item.lang === lang)
  const voice =
    voices.find((item) => item.voiceURI === voiceUri) ?? bestVoice(voices)

  const preview = () => {
    if (!pack || !voice) return
    speechSynthesis.cancel()
    void say(
      [pack.lines.scripts[script][0] ?? pack.lines.hello],
      voice,
      speechRate(slow),
      new AbortController().signal
    )
  }

  if (!pack) {
    return (
      <>
        <SiteHeader cta={false} />
        <main className="mx-auto flex min-h-[70svh] max-w-lg flex-col gap-10 p-6">
          <p className="font-(family-name:--font-display) text-4xl leading-tight text-balance">
            No language is ready yet. A native speaker has to check a language
            file before it appears here.
          </p>
        </main>
        <SiteFooter />
      </>
    )
  }

  return (
    <>
      <SiteHeader cta={false} />
      <main className="mx-auto flex max-w-lg flex-col gap-10 px-5 pt-8 pb-16">
        <div className="flex flex-col gap-3">
          <h1 className="font-(family-name:--font-display) text-[2.75rem] leading-[0.95] text-balance">
            Set up a practice call
          </h1>
          <p className="text-pretty text-muted-foreground">
            Choose the call your parent will get, then hand them the phone and
            tap Start the call.
          </p>
        </div>

        <section aria-labelledby="script-label" className="flex flex-col gap-3">
          <Label>
            <span id="script-label">The call</span>
          </Label>
          <RadioGroup
            aria-labelledby="script-label"
            value={script}
            onValueChange={(value) => value && setScript(value as ScriptId)}
            className="gap-2 before:hidden"
          >
            {SCRIPT_IDS.map((id) => (
              <Radio
                key={id}
                value={id}
                className="group/script place-items-[center_start] grid size-auto w-full grid-cols-[3.25rem_minmax(0,1fr)_auto] gap-4 rounded-2xl bg-card p-3 pe-4 text-left shadow-none ring-1 ring-border transition-[box-shadow,background-color] dark:shadow-none data-checked:bg-accent data-checked:ring-2 data-checked:ring-(--brand)"
              >
                <span
                  aria-hidden
                  className={cn(
                    "grid size-13 place-items-center rounded-xl font-mono text-[12px] font-bold",
                    SWATCH[id]
                  )}
                >
                  {MARK[id]}
                </span>
                <span className="flex w-full min-w-0 flex-col gap-0.5">
                  <span className="text-[16px] font-semibold">
                    {SCRIPT_LABELS[id]}
                  </span>
                  <span className="truncate text-[13px] text-muted-foreground">
                    &quot;{pack.lines.scripts[id][LINES_PER_SCRIPT - 1]}&quot;
                  </span>
                </span>
                <span
                  aria-hidden
                  className="grid size-6 place-items-center rounded-full ring-1 ring-border group-data-checked/script:bg-(--brand) group-data-checked/script:text-(--brand-foreground) group-data-checked/script:ring-0"
                >
                  <CheckIcon className="size-3.5 opacity-0 group-data-checked/script:opacity-100" />
                </span>
              </Radio>
            ))}
          </RadioGroup>
        </section>

        <section aria-labelledby="voice-label" className="flex flex-col gap-3">
          <Label>
            <span id="voice-label">Language and voice</span>
          </Label>
          <div className="flex flex-col gap-4 rounded-2xl bg-card p-4 ring-1 ring-border">
            <Select
              value={lang}
              onValueChange={(value) => value && setLang(String(value))}
            >
              <SelectTrigger className="h-11 w-full" aria-label="Language">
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

            {voice ? (
              <div className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 flex-col">
                  <span className="text-[13px] text-muted-foreground">
                    The caller speaks as
                  </span>
                  <span className="truncate font-medium">
                    {voice.name}{" "}
                    <span className="font-mono text-[12px] text-muted-foreground">
                      {voice.lang}
                    </span>
                  </span>
                </div>
                <Button onClick={preview} className="shrink-0">
                  Hear the caller
                </Button>
              </div>
            ) : (
              <p className="text-[14px] text-muted-foreground">
                This phone has no {languageName(lang)} voice, so the
                caller&apos;s lines show as captions only.
              </p>
            )}

            {voices.length > 1 && (
              <Collapsible>
                <CollapsibleTrigger className="-mx-2.5 w-[calc(100%+1.25rem)]">
                  Choose another voice
                </CollapsibleTrigger>
                <CollapsiblePanel className="pt-2">
                  <Select
                    value={voice?.voiceURI ?? ""}
                    onValueChange={(value) =>
                      value && setVoiceUri(String(value))
                    }
                  >
                    <SelectTrigger
                      className="h-11 w-full"
                      aria-label="Caller voice"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {voices.map((item) => (
                        <SelectItem key={item.voiceURI} value={item.voiceURI}>
                          {item.name} · {item.lang}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </CollapsiblePanel>
              </Collapsible>
            )}
          </div>
        </section>

        <label className="flex cursor-pointer items-center justify-between gap-4 rounded-2xl bg-card p-4 ring-1 ring-border">
          <span className="flex flex-col gap-0.5">
            <span className="font-medium">Slow mode</span>
            <span className="text-[13px] text-muted-foreground">
              The caller speaks slower and waits longer for an answer
            </span>
          </span>
          <Switch checked={slow} onCheckedChange={setSlow}>
            <SwitchThumb />
          </Switch>
        </label>

        <p className="text-[13px] leading-relaxed text-pretty text-muted-foreground">
          Replies are turned into text by a speech service to decide how the
          call goes. VoxShield saves neither the audio nor the text.
        </p>

        <Reports reports={reports} />

        <div className="fixed inset-x-0 bottom-0 z-20 bg-gradient-to-t from-background via-background/95 to-transparent px-5 pt-8 pb-[calc(1.25rem+env(safe-area-inset-bottom))]">
          <Button
            variant="primary"
            size="lg"
            className="mx-auto flex h-16 w-full max-w-lg text-xl [&_svg]:size-7"
            onClick={() => onStart({ lang, slow, script }, pack, voice)}
          >
            <AnswerIcon />
            Start the call
          </Button>
        </div>
      </main>
      <div className="pb-24">
        <SiteFooter />
      </div>
    </>
  )
}
