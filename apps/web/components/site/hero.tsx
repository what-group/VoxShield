"use client"

import Link from "next/link"
import * as React from "react"

import { Button } from "@workspace/ui/components/voxshield/button"
import { Roll } from "@workspace/ui/lib/roll"
import { cn } from "@workspace/ui/lib/utils"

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

function EndCallIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className}>
      <path
        d="M3.4 14.2c4.6-4.3 12.6-4.3 17.2 0l-1.7 2.7a1.2 1.2 0 0 1-1.5.5l-2.6-1.1a1.2 1.2 0 0 1-.7-1.2l.1-1.6a9.6 9.6 0 0 0-4.4 0l.1 1.6a1.2 1.2 0 0 1-.7 1.2l-2.6 1.1a1.2 1.2 0 0 1-1.5-.5Z"
        className="fill-current"
      />
    </svg>
  )
}

function RingIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden fill="none" className={className}>
      <path
        d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3M19.5 4.5v4h-4"
        className="stroke-current"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Caller({ live }: { live: boolean }) {
  return (
    <span
      className="relative grid size-11 shrink-0 place-items-center"
      aria-hidden
    >
      {live &&
        [0, 1].map((ring) => (
          <span
            key={ring}
            style={{ animationDelay: `${ring * 900}ms` }}
            className="absolute inset-0 [animation:vs-wave_1.8s_ease-out_infinite] rounded-full border border-(--alarm) motion-reduce:hidden"
          />
        ))}
      <span
        className={cn(
          "grid size-11 place-items-center rounded-full font-mono text-[15px] font-semibold transition-colors",
          live
            ? "bg-(--alarm) text-(--alarm-foreground)"
            : "bg-(--brand) text-(--brand-foreground)"
        )}
      >
        ?
      </span>
    </span>
  )
}

function Voice({ live }: { live: boolean }) {
  return (
    <span aria-hidden className="ms-auto flex h-6 items-center gap-[3px]">
      {[0.5, 0.9, 0.6, 1, 0.7, 0.4].map((height, index) => (
        <span
          key={index}
          style={{
            height: `${height * 100}%`,
            animationDelay: `${index * 110}ms`,
          }}
          className={cn(
            "w-[3px] origin-center rounded-full transition-colors",
            live
              ? "[animation:vs-voice_700ms_ease-in-out_infinite_alternate] bg-(--alarm) motion-reduce:[animation:none]"
              : "scale-y-[0.2] bg-(--brand)"
          )}
        />
      ))}
    </span>
  )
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
    setLine((value) => ((Math.floor(value / LINES_PER_SCRIPT) + 1) * LINES_PER_SCRIPT) % LINES.length)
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
      <div className="mx-auto flex max-w-6xl flex-col gap-12 px-4 pt-14 sm:px-6 sm:pt-20">
        <h1
          id="hero"
          className="max-w-xl text-xl leading-snug font-medium text-pretty sm:text-2xl"
        >
          VoxShield gives older parents a practice scam call, so the real one
          sounds familiar when it comes
        </h1>

        <div className="flex flex-col gap-8 rounded-[2rem] border border-border/70 bg-card/40 p-6 backdrop-blur-sm sm:p-10">
          <div className="flex items-center gap-4">
            <Caller live={!declined} />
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
                <span>·</span>
                <Roll text={clock(seconds)} />
              </span>
            </div>
            <Voice live={!declined} />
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

        <div className="flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
          <p className="max-w-lg text-lg leading-relaxed text-pretty text-muted-foreground">
            The app rings your parent from an unknown number and plays one of
            three scripts out loud. If they refuse or hang up, the call ends
            with a well done, and if they start reading out a code it stops and
            tells them what a real caller would have taken.
          </p>
          <div className="flex shrink-0 flex-wrap gap-2">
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
