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

import { AnswerIcon } from "./call-parts"
import { Reports } from "./reports"
import { SiteFooter } from "./footer"
import { SiteHeader } from "./header"
import { LINES_PER_SCRIPT } from "@workspace/drill/constants"
import { languageName, SCRIPT_LABELS } from "@workspace/drill/labels"
import {
  SCRIPT_IDS,
  type LanguagePack,
  type Report,
  type ScriptId,
} from "@workspace/drill/types"

export type CallerVoice = { name: string; lang: string; voiceURI: string; localService?: boolean; default?: boolean }

export type SetupViewProps = {
  packs: LanguagePack[]
  reports: Report[]
  lang: string
  slow: boolean
  script: ScriptId
  voices: CallerVoice[]
  voice: CallerVoice | undefined
  studio?: boolean
  liveCaller?: boolean
  onLang: (lang: string) => void
  onSlow: (slow: boolean) => void
  onScript: (script: ScriptId) => void
  onVoice: (voiceUri: string) => void
  onPreview: () => void
  onStart: () => void
  extra?: React.ReactNode
}

const SWATCH: Record<ScriptId, string> = {
  kyc: "bg-(--lcd) text-(--lcd-foreground)",
  power: "bg-(--paper) text-(--paper-foreground)",
  arrest: "bg-(--notice) text-(--notice-foreground)",
  family: "bg-(--chat) text-(--chat-foreground)",
}

const MARK: Record<ScriptId, string> = {
  kyc: "OTP",
  power: "₹500",
  arrest: "FIR",
  family: "SOS",
}

export function bestVoice<Voice extends CallerVoice>(voices: Voice[]): Voice | undefined {
  return (
    voices.find(
      (voice) => voice.lang.toUpperCase().endsWith("-IN") && voice.localService
    ) ??
    voices.find((voice) => voice.lang.toUpperCase().endsWith("-IN")) ??
    voices.find((voice) => voice.default) ??
    voices[0]
  )
}

export function SetupLabel({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="font-mono text-[12px] tracking-widest text-muted-foreground uppercase">
      {children}
    </h2>
  )
}

export function SetupView({
  packs,
  reports,
  lang,
  slow,
  script,
  voices,
  voice,
  studio = false,
  liveCaller = false,
  onLang,
  onSlow,
  onScript,
  onVoice,
  onPreview,
  onStart,
  extra,
}: SetupViewProps) {
  const pack = packs.find((item) => item.lang === lang)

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
      <main className="mx-auto grid w-full max-w-5xl gap-10 px-5 pt-8 pb-16 sm:px-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-14 lg:pt-14">
        <div className="flex min-w-0 flex-col gap-10">
          <div className="flex flex-col gap-3">
            <h1 className="font-(family-name:--font-display) text-[2.75rem] leading-[0.95] text-balance">
              Set up a practice call
            </h1>
            <p className="text-pretty text-muted-foreground">
              Choose the call your parent will get, then hand them the phone and
              tap Start the call.
            </p>
          </div>

          <section
            aria-labelledby="script-label"
            className="flex flex-col gap-3"
          >
            <SetupLabel>
              <span id="script-label">The call</span>
            </SetupLabel>
            <RadioGroup
              aria-labelledby="script-label"
              value={script}
              onValueChange={(value) => value && onScript(value as ScriptId)}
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

          <section
            aria-labelledby="voice-label"
            className="flex flex-col gap-3"
          >
            <SetupLabel>
              <span id="voice-label">Language and voice</span>
            </SetupLabel>
            <div className="flex flex-col gap-4 rounded-2xl bg-card p-4 ring-1 ring-border">
              <Select
                value={lang}
                onValueChange={(value) => value && onLang(String(value))}
              >
                <SelectTrigger className="h-11 w-full" aria-label="Language">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {packs.map((item) => (
                    <SelectItem key={item.lang} value={item.lang}>
                      {languageName(item.lang)}
                      {item.reviewed ? "" : " (unreviewed)"}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {liveCaller || studio || voice ? (
                <div className="flex items-center justify-between gap-3">
                  <div className="flex min-w-0 flex-col">
                    <span className="text-[13px] text-muted-foreground">
                      {liveCaller
                        ? "The caller talks with you as"
                        : "The caller speaks as"}
                    </span>
                    <span className="truncate font-medium">
                      {liveCaller
                        ? "A live AI voice"
                        : studio
                          ? "An ElevenLabs voice"
                          : voice?.name}{" "}
                      {!studio && !liveCaller && (
                        <span className="font-mono text-[12px] text-muted-foreground">
                          {voice?.lang}
                        </span>
                      )}
                    </span>
                  </div>
                  <Button onClick={onPreview} className="shrink-0">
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
                    {studio ? "Choose the backup voice" : "Choose another voice"}
                  </CollapsibleTrigger>
                  <CollapsiblePanel className="pt-2">
                    <Select
                      value={voice?.voiceURI ?? ""}
                      onValueChange={(value) =>
                        value && onVoice(String(value))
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
                            {item.name} ({item.lang})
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
            <Switch checked={slow} onCheckedChange={onSlow}>
              <SwitchThumb />
            </Switch>
          </label>

          {extra}

          <p className="text-[13px] leading-relaxed text-pretty text-muted-foreground">
            {liveCaller
              ? "A voice AI service hears the replies during the call and answers them, while word rules decide how the call goes."
              : "Replies are turned into text by a speech service to decide how the call goes."}{" "}
            VoxShield saves neither the audio nor the text.
          </p>

          <Reports reports={reports} />
        </div>

        <aside className="max-lg:sticky max-lg:bottom-0 max-lg:z-20 max-lg:-mx-5 max-lg:bg-gradient-to-t max-lg:from-background max-lg:via-background/95 max-lg:to-transparent max-lg:px-5 max-lg:pt-6 max-lg:pb-[calc(1rem+env(safe-area-inset-bottom))] lg:sticky lg:top-24 lg:self-start">
          <div className="flex flex-col gap-5 lg:rounded-3xl lg:bg-card lg:p-5 lg:ring-1 lg:ring-border">
            <div className="flex flex-col gap-4 max-lg:hidden">
              <SetupLabel>Your call</SetupLabel>
              <div
                className={cn(
                  "flex aspect-[4/3] flex-col justify-between rounded-2xl p-5",
                  SWATCH[script]
                )}
              >
                <span className="font-mono text-[12px] font-bold tracking-widest uppercase">
                  {SCRIPT_LABELS[script]}
                </span>
                <p className="font-(family-name:--font-display) text-[1.75rem] leading-[1.05] text-balance">
                  &quot;{pack.lines.scripts[script][LINES_PER_SCRIPT - 1]}&quot;
                </p>
              </div>
              <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2 text-[14px]">
                <dt className="text-muted-foreground">Language</dt>
                <dd className="truncate">{languageName(lang)}</dd>
                <dt className="text-muted-foreground">Voice</dt>
                <dd className="truncate">
                  {liveCaller
                    ? "Live AI"
                    : studio
                      ? "ElevenLabs"
                      : (voice?.name ?? "Captions only")}
                </dd>
                <dt className="text-muted-foreground">Speed</dt>
                <dd>{slow ? "Slow" : "Normal"}</dd>
              </dl>
            </div>
            <Button
              variant="primary"
              size="lg"
              className="flex h-16 w-full text-xl [&_svg]:size-7"
              onClick={onStart}
            >
              <AnswerIcon />
              Start the call
            </Button>
          </div>
        </aside>
      </main>
      <SiteFooter />
    </>
  )
}
