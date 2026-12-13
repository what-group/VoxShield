"use client"

import * as React from "react"

import { SiteFooter } from "@workspace/blocks/footer"
import { SiteHeader } from "@workspace/blocks/header"
import { Reports } from "@workspace/blocks/reports"
import { SetupLabel } from "@workspace/blocks/setup"
import { languageName } from "@workspace/drill/labels"
import type { LanguagePack, Report } from "@workspace/drill/types"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@workspace/ui/components/voxshield/select"
import { Switch, SwitchThumb } from "@workspace/ui/components/voxshield/switch"

import { CreditsLeft } from "@/components/drill/credits-left"
import { ProfileForm } from "@/components/drill/profile-form"
import { CallNow, SurprisePanel } from "@/components/surprise/panel"
import type { Speech } from "@/hooks/use-drill"

type Props = {
  packs: LanguagePack[]
  speech: Speech
  reports: Report[]
  pushKey: string
  showCredits: boolean
  onCallNow: (lang: string, slow: boolean) => void
  onRingSoon: (lang: string, slow: boolean) => void
}

function KeyNotice({ speech }: { speech: Speech }) {
  const missing = [
    speech.callerLangs.length === 0 && {
      keys: ["GEMINI_API_KEY"],
      effect: "the live AI caller is off, so calls follow a fixed script",
    },
    speech.voice === "device" && {
      keys: ["ELEVENLABS_API_KEY"],
      effect: "the phone's own voice reads the fixed lines",
    },
    speech.coachLangs.length === 0 && {
      keys: ["ELEVENLABS_API_KEY", "ELEVENLABS_COACH_AGENT_ID"],
      effect: "there is no spoken coach after the call, and the result line is read out instead",
    },
  ].filter((item) => item !== false)
  if (missing.length === 0) return null
  return (
    <section role="status" aria-label="Keys not set" className="flex flex-col gap-3 rounded-2xl bg-card p-4 ring-1 ring-border">
      <p className="font-medium">Some keys are not set, so VoxShield runs with less</p>
      <ul className="flex flex-col gap-2 text-[14px] text-muted-foreground">
        {missing.map(({ keys, effect }) => (
          <li key={effect} className="text-pretty">
            Without{" "}
            {keys.map((key, index) => (
              <React.Fragment key={key}>
                {index > 0 && " and "}
                <code className="font-mono text-[13px] text-foreground">{key}</code>
              </React.Fragment>
            ))}
            , {effect}
          </li>
        ))}
      </ul>
    </section>
  )
}

export function Setup({ packs, speech, reports, pushKey, showCredits, onCallNow, onRingSoon }: Props) {
  const [lang, setLang] = React.useState(packs[0]?.lang ?? "")
  const [slow, setSlow] = React.useState(false)
  const pack = packs.find((item) => item.lang === lang)
  const live = speech.callerLangs.includes(lang)

  return (
    <>
      <SiteHeader cta={false} />
      <main className="mx-auto flex w-full max-w-2xl flex-col gap-10 px-5 pt-8 pb-16 sm:px-6 lg:pt-14">
        <div className="flex flex-col gap-3">
          <h1 className="font-(family-name:--font-display) text-[2.75rem] leading-[0.95] text-balance">
            Surprise scam calls
          </h1>
          <p className="text-pretty text-muted-foreground">
            This phone rings at a random time with a made up scam, picked at random each time. Your parent answers and
            talks to the caller like on any other call. The caller keeps pushing until they hang up or say no five
            times, and the call stops the moment they start to give something away.
          </p>
        </div>

        {showCredits ? <CreditsLeft /> : null}

        {pack ? (
          <>
            <KeyNotice speech={speech} />
            <section aria-labelledby="voice-label" className="flex flex-col gap-3">
              <SetupLabel>
                <span id="voice-label">Language</span>
              </SetupLabel>
              <div className="flex flex-col gap-4 rounded-2xl bg-card p-4 ring-1 ring-border">
                <Select value={lang} onValueChange={(value) => value && setLang(String(value))}>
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
                <label className="flex cursor-pointer items-center justify-between gap-4">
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
              </div>
            </section>

            <ProfileForm
              lang={lang}
              slow={slow}
              onLoaded={(profile) => {
                const first = profile.langs.find((item) => packs.some((candidate) => candidate.lang === item))
                if (first) setLang(first)
                setSlow(profile.slow)
              }}
            />

            <CallNow pack={pack} onCall={() => onCallNow(lang, slow)} />

            <SurprisePanel pack={pack} slow={slow} pushKey={pushKey} onRingSoon={() => onRingSoon(lang, slow)} />

            <p className="text-[13px] leading-relaxed text-pretty text-muted-foreground">
              {live
                ? "A voice AI plays the caller and answers whatever your parent says, while word rules decide when the call ends."
                : "The caller follows a short script in this language, and a speech service turns the replies into text."}{" "}
              VoxShield saves neither the audio nor the text.
            </p>
          </>
        ) : (
          <p className="font-(family-name:--font-display) text-4xl leading-tight text-balance">
            No language is ready yet. A native speaker has to check a language file before it appears here.
          </p>
        )}

        <Reports reports={reports} />
      </main>
      <SiteFooter />
    </>
  )
}
