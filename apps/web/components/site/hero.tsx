"use client"

import Link from "next/link"
import * as React from "react"

import { Button } from "@workspace/ui/components/voxshield/button"
import { Roll } from "@workspace/ui/lib/roll"
import { cn } from "@workspace/ui/lib/utils"

import { CallerAvatar, EndCallIcon, RingIcon, VoiceBars } from "@/components/drill/call-parts"
import { LINES_PER_SCRIPT } from "@/lib/drill/constants"
import { SCRIPT_LABELS } from "@/lib/drill/labels"
import { SCRIPT_IDS } from "@/lib/drill/types"
import { EN } from "@/lib/site/pack"

const LINES = SCRIPT_IDS.flatMap((id) =>
  EN.lines.scripts[id].map((text, step) => ({ id, text, step }))
)
const LINE_MS = 3200

function clock(seconds: number) {
  return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`
}

function Steps({
  step,
  total,
  done,
}: {
  step: number
  total: number
  done: boolean
}) {
  return (
    <span aria-hidden className="flex gap-1.5">
      {Array.from({ length: total }, (_, index) => (
        <span
          key={index}
          className={cn(
            "h-1 w-8 rounded-full transition-colors duration-500",
            done ? "bg-(--brand)" : index <= step ? "bg-(--alarm)" : "bg-border"
          )}
        />
      ))}
    </span>
  )
}

function Words({ text, tone }: { text: string; tone: "caller" | "app" }) {
  return (
    <p
      aria-hidden
      className={cn(
        "font-(family-name:--font-display) text-[clamp(2.6rem,7.4vw,6.75rem)] leading-[0.95] tracking-[-0.015em] text-balance",
        tone === "app" && "text-(--brand)"
      )}
    >
      {text.split(" ").map((word, index) => (
        <span
          key={`${word}-${index}`}
          style={{ animationDelay: `${index * 70}ms` }}
          className="inline-block [animation:vs-word_520ms_var(--ease-house)_both] motion-reduce:[animation:none]"
        >
          {word}&nbsp;
        </span>
      ))}
    </p>
  )
}

export function Hero() {
  const [line, setLine] = React.useState(0)
  const [seconds, setSeconds] = React.useState(0)
  const [declined, setDeclined] = React.useState(false)

  React.useEffect(() => {
    if (declined) return
    const tick = setInterval(() => setSeconds((value) => value + 1), 1000)
    const next = setInterval(
      () => setLine((value) => (value + 1) % LINES.length),
      LINE_MS
    )
    return () => {
      clearInterval(tick)
      clearInterval(next)
    }
  }, [declined])

  const current = LINES[line] ?? LINES[0]!
  const ring = () => {
    setDeclined(false)
    setSeconds(0)
    setLine(
      (value) =>
        ((Math.floor(value / LINES_PER_SCRIPT) + 1) * LINES_PER_SCRIPT) %
        LINES.length
    )
  }

  return (
    <section
      aria-labelledby="hero"
      className="relative isolate overflow-hidden"
    >
      <div
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-x-0 top-0 -z-10 h-[44rem] transition-[background] duration-700",
          declined
            ? "bg-[radial-gradient(55%_60%_at_30%_10%,color-mix(in_oklch,var(--brand)_16%,transparent),transparent)]"
            : "bg-[radial-gradient(55%_60%_at_30%_10%,color-mix(in_oklch,var(--alarm)_16%,transparent),transparent)]"
        )}
      />
      <div className="mx-auto flex max-w-6xl flex-col gap-12 px-4 pt-8 sm:px-6 sm:pt-12">
        <div className="flex flex-col gap-8 rounded-[2rem] border border-border/70 bg-card/40 p-6 backdrop-blur-sm sm:p-10">
          <div className="flex items-center gap-4">
            <CallerAvatar live={!declined} className="text-[15px]" />
            <div
              className="flex flex-col gap-0.5 font-mono text-[12px] tracking-widest uppercase"
              aria-live="polite"
            >
              <span className="text-foreground">
                {declined ? "call declined" : "unknown number"}
              </span>
              <span className="flex gap-2 text-muted-foreground">
                <span>
                  {declined ? "practice over" : SCRIPT_LABELS[current.id]}
                </span>
              </span>
            </div>
            <span className="ms-auto flex items-center gap-4">
              <Roll text={clock(seconds)} className="font-mono text-[15px] tabular-nums select-none" />
              <VoiceBars live={!declined} />
            </span>
          </div>

          <div className="min-h-[1.95em] text-[clamp(2.6rem,7.4vw,6.75rem)] max-sm:min-h-[2.9em]">
            {declined ? (
              <Words key="pass" text={EN.lines.pass} tone="app" />
            ) : (
              <Words key={line} text={current.text} tone="caller" />
            )}
            <span className="sr-only">
              {declined ? EN.lines.pass : `A scam caller says: ${current.text}`}
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-6">
            <Steps
              step={current.step}
              total={EN.lines.scripts[current.id].length}
              done={declined}
            />
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={declined ? ring : () => setDeclined(true)}
                className={cn(
                  "grid size-16 shrink-0 cursor-pointer place-items-center rounded-full transition-[background-color,transform] duration-200 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-95 motion-reduce:transition-none",
                  declined
                    ? "bg-(--brand) text-(--brand-foreground)"
                    : "bg-(--alarm) text-(--alarm-foreground)"
                )}
              >
                {declined ? (
                  <RingIcon className="size-7" />
                ) : (
                  <EndCallIcon className="size-8" />
                )}
                <span className="sr-only">
                  {declined ? "Ring again" : "Decline the call"}
                </span>
              </button>
              <span className="max-w-[16rem] text-[14px] leading-snug text-muted-foreground">
                {declined
                  ? "Ring again to hear the next caller"
                  : "Press decline, the way you would want your parent to"}
              </span>
            </div>
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:items-end">
          <div className="flex flex-col gap-5">
            <h1
              id="hero"
              className="font-(family-name:--font-display) text-[clamp(2.4rem,5vw,4.25rem)] leading-[0.98] tracking-[-0.01em] text-balance"
            >
              A practice scam call for your parents, so the real one sounds
              familiar
            </h1>
            <p className="max-w-lg text-lg leading-relaxed text-pretty text-muted-foreground">
              VoxShield rings your parent from an unknown number and plays one
              of three scripts out loud. If they refuse or hang up, the call
              ends with a well done, and if they start reading out a code it
              stops and tells them what a real caller would have taken.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2 lg:justify-end">
            <Button
              variant="primary"
              size="lg"
              className="h-12 px-6 text-[15px]"
              render={<Link href="/drill" />}
            >
              Start a practice call
            </Button>
            <Button
              size="lg"
              className="h-12 px-6 text-[15px]"
              render={<Link href="#scripts" />}
            >
              See the scripts
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}
