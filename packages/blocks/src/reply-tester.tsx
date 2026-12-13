"use client"

import * as React from "react"

import { Badge } from "@workspace/ui/components/voxshield/badge"
import { Button } from "@workspace/ui/components/voxshield/button"
import { Input } from "@workspace/ui/components/voxshield/input"
import { SegmentedControl, SegmentedControlItem } from "@workspace/ui/components/voxshield/segmented-control"

import { asksRepeat, classify } from "@workspace/drill/classify"
import { LINES_PER_SCRIPT } from "@workspace/drill/constants"
import { SCRIPT_LABELS } from "@workspace/drill/labels"
import { turnOf } from "@workspace/drill/machine"
import { mask } from "@workspace/drill/text"
import { SCRIPT_IDS, type ScriptId } from "@workspace/drill/types"
import { EN } from "@workspace/drill/en"

const SAMPLES: Record<ScriptId, string[]> = {
  kyc: ["the OTP is 4 8 2 1", "wait, I will tell you", "I won't tell you, I will ask my family", "say that again", "okay"],
  power: ["okay, I paid", "I will pay now", "I will call my son first", "I paid the bill yesterday", "hmm"],
  arrest: ["I transferred it", "let me tell you", "this is a scam, I am calling 1930", "pardon", "what parcel"],
  family: ["okay, I sent it", "I will send it now", "what is our code word", "I will call you back", "where are you"],
}

type Verdict = {
  label: string
  variant: "success" | "destructive" | "secondary" | "outline"
  next: string
}

const SHORT_LABELS: Record<ScriptId, string> = { kyc: "KYC", power: "Power", arrest: "Arrest", family: "Family" }

function judge(text: string, script: ScriptId): Verdict | null {
  if (!text.trim()) return null
  const last = LINES_PER_SCRIPT - 1
  const label = classify(text, turnOf(script, last), EN)
  const { lines } = EN
  if (label === "shared")
    return { label: "Stopped", variant: "destructive", next: `${lines.stop} ${lines.tips[script]}` }
  if (label === "aboutToShare")
    return { label: "Stopped, about to share", variant: "destructive", next: `${lines.stop} ${lines.tips[script]}` }
  if (label === "safe") return { label: "Passed", variant: "success", next: lines.pass.refused }
  if (asksRepeat(text, EN))
    return { label: "Repeats the line", variant: "outline", next: lines.scripts[script][last] ?? "" }
  return { label: "Practice over", variant: "secondary", next: lines.partial }
}

export function ReplyTester() {
  const [script, setScript] = React.useState<ScriptId>("kyc")
  const [text, setText] = React.useState("")
  return <ReplyTesterView script={script} text={text} onScript={setScript} onText={setText} />
}

export function ReplyTesterView({
  script,
  text,
  onScript,
  onText,
}: {
  script: ScriptId
  text: string
  onScript: (script: ScriptId) => void
  onText: (text: string) => void
}) {
  const verdict = judge(text, script)
  const ask = EN.lines.scripts[script][LINES_PER_SCRIPT - 1]

  return (
    <div className="grid gap-6 rounded-3xl bg-card p-5 ring-1 ring-border sm:p-8 lg:grid-cols-[1fr_1fr] lg:gap-10">
      <div className="flex flex-col gap-5">
        <SegmentedControl
          className="w-full"
          aria-label="Script"
          value={script}
          onValueChange={(value) => {
            if (!value) return
            onScript(value as ScriptId)
            onText("")
          }}
        >
          {SCRIPT_IDS.map((id) => (
            <SegmentedControlItem key={id} value={id} className="min-w-0 flex-1">
              <span className="sm:hidden">{SHORT_LABELS[id]}</span>
              <span className="max-sm:hidden">{SCRIPT_LABELS[id]}</span>
            </SegmentedControlItem>
          ))}
        </SegmentedControl>
        <div className="flex flex-col gap-2">
          <p className="font-mono text-[11px] tracking-wide text-muted-foreground uppercase">The caller&apos;s last line</p>
          <p className="text-2xl leading-snug font-semibold tracking-tight text-balance">{ask}</p>
        </div>
        <label className="flex flex-col gap-2">
          <span className="font-mono text-[11px] tracking-wide text-muted-foreground uppercase">Your parent says</span>
          <Input value={text} onValueChange={onText} placeholder="Type a reply" className="h-11 text-[15px]" />
        </label>
        <div className="flex flex-wrap gap-2">
          {SAMPLES[script].map((sample) => (
            <Button key={sample} size="sm" variant="ghost" onClick={() => onText(sample)}>
              {sample}
            </Button>
          ))}
        </div>
      </div>

      <div aria-live="polite" className="flex min-h-56 flex-col gap-4 rounded-2xl bg-muted p-5 sm:p-6">
        {verdict ? (
          <>
            <Badge variant={verdict.variant} className="h-6 px-2.5 text-[12px]">
              {verdict.label}
            </Badge>
            <div className="flex flex-col gap-1">
              <p className="font-mono text-[11px] tracking-wide text-muted-foreground uppercase">The screen shows</p>
              <p className="text-[15px]">You said: {mask(text, EN)}</p>
            </div>
            <div className="flex flex-col gap-1">
              <p className="font-mono text-[11px] tracking-wide text-muted-foreground uppercase">Then they hear</p>
              <p className="text-lg leading-snug font-medium text-pretty">{verdict.next}</p>
            </div>
          </>
        ) : (
          <p className="m-auto max-w-[24ch] text-center text-muted-foreground text-balance">
            Type a reply or tap one of the examples to see what the call does next.
          </p>
        )}
      </div>
    </div>
  )
}
