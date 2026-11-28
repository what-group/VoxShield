"use client"

import Link from "next/link"
import * as React from "react"

import { Button } from "@workspace/ui/components/voxshield/button"
import { Toggle } from "@workspace/ui/components/voxshield/toggle"
import { CheckIcon } from "@workspace/ui/lib/icons"
import { Roll } from "@workspace/ui/lib/roll"
import { cn } from "@workspace/ui/lib/utils"

const BUBBLE =
  "M9 3.5h22a6 6 0 0 1 6 6v11c0 8.4-7.6 14.6-17 18-2.6-.9-5-2.1-7.1-3.5L5 37.5l2.2-6.6C4.6 28 3 24.5 3 20.5v-11a6 6 0 0 1 6-6Z"
const PERIOD = 360
const AMPS = [10, 34, 18, 52, 26, 70, 40, 88, 30, 60, 20, 76, 46, 24, 64, 14, 38, 82, 28, 50]

function wave(offset: number) {
  const step = PERIOD / AMPS.length
  return AMPS.map((amp, index) => {
    const x = offset + index * step
    const y = index % 2 === 0 ? 120 - amp : 120 + amp
    return `${index === 0 ? "M" : "L"}${x.toFixed(1)} ${y}`
  }).join(" ")
}

function clock(seconds: number) {
  return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`
}

function Handset({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className}>
      <path
        d="M3.4 14.2c4.6-4.3 12.6-4.3 17.2 0l-1.7 2.7a1.2 1.2 0 0 1-1.5.5l-2.6-1.1a1.2 1.2 0 0 1-.7-1.2l.1-1.6a9.6 9.6 0 0 0-4.4 0l.1 1.6a1.2 1.2 0 0 1-.7 1.2l-2.6 1.1a1.2 1.2 0 0 1-1.5-.5Z"
        className="fill-current"
      />
    </svg>
  )
}

function Flatline({ ended }: { ended: boolean }) {
  const id = React.useId()
  return (
    <svg viewBox="0 0 1200 240" className="h-auto w-full" role="img" aria-label="A scam caller's voice runs into the VoxShield bubble and comes out as a flat line">
      <defs>
        <clipPath id={id}>
          <rect x="0" y="0" width="520" height="240" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id})`}>
        <g
          className={cn(
            "origin-[0_120px] transition-transform duration-700 ease-house",
            ended ? "scale-y-[0.02]" : "scale-y-100",
          )}
        >
          <path
            d={`${wave(-PERIOD)} ${wave(0).replace("M", "L")} ${wave(PERIOD).replace("M", "L")}`}
            fill="none"
            className="stroke-(--alarm) animate-[vs-scroll_2.4s_linear_infinite] motion-reduce:animate-none"
            strokeWidth="5"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        </g>
      </g>
      <path d="M680 120H1200" className="stroke-(--brand)" strokeWidth="5" strokeLinecap="round" strokeDasharray={ended ? "0" : "2 14"} />
      <g transform="translate(520 40) scale(4)">
        <path d={BUBBLE} className="fill-(--brand)" />
        <path
          d="M12.2 18.2l5.6 6.4L28.6 11.6"
          fill="none"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="stroke-(--brand-foreground)"
        />
      </g>
    </svg>
  )
}

export function Hero() {
  const [ended, setEnded] = React.useState(false)
  const [seconds, setSeconds] = React.useState(0)

  React.useEffect(() => {
    if (ended) return
    const timer = setInterval(() => setSeconds((value) => value + 1), 1000)
    return () => clearInterval(timer)
  }, [ended])

  return (
    <section aria-labelledby="hero" className="relative overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[38rem] bg-[radial-gradient(60%_60%_at_50%_0%,color-mix(in_oklch,var(--brand)_14%,transparent),transparent)]"
      />
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4 pt-16 sm:px-6 sm:pt-24">
        <p className="flex items-center gap-2 font-mono text-[12px] tracking-widest text-muted-foreground uppercase" aria-live="polite">
          <span className={cn("size-2 rounded-full", ended ? "bg-(--brand)" : "animate-pulse bg-(--alarm) motion-reduce:animate-none")} />
          {ended ? "call ended at" : "incoming · unknown number ·"}
          <Roll text={clock(seconds)} className="text-foreground" />
        </p>
        <h1
          id="hero"
          className="max-w-[14ch] font-(family-name:--font-display) text-[clamp(3.4rem,10vw,9rem)] leading-[0.86] tracking-[-0.02em] text-balance"
        >
          Practise the{" "}
          <Toggle
            pressed={ended}
            onPressedChange={setEnded}
            aria-label={ended ? "Call ended. Ring again" : "Hang up the call"}
            className={cn(
              "relative -top-[0.06em] inline-flex h-[0.78em] gap-[0.14em] rounded-full px-[0.3em] align-middle font-(family-name:--font-display) text-[1em] italic before:hidden",
              "shadow-[0_0.2em_0.5em_-0.15em_var(--glow)] transition-[background-color,transform,box-shadow] active:translate-y-[0.03em]",
              ended
                ? "bg-(--brand)! text-(--brand-foreground) [--glow:color-mix(in_oklch,var(--brand)_55%,transparent)] hover:text-(--brand-foreground) data-pressed:text-(--brand-foreground)"
                : "bg-(--alarm)! text-(--alarm-foreground) [--glow:color-mix(in_oklch,var(--alarm)_70%,transparent)] hover:text-(--alarm-foreground)",
            )}
          >
            {ended ? <CheckIcon className="size-[0.55em]! stroke-[2.5]" /> : <Handset className="size-[0.62em]!" />}
            hang-up
          </Toggle>{" "}
          before the real call.
        </h1>
        <div className="flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
          <p className="max-w-lg text-lg leading-relaxed text-pretty text-muted-foreground">
            VoxShield rings your parent with a fake scam call and listens to how they answer. Saying no ends it with a
            well done. Reading out the OTP ends it too, with the rule that keeps the money safe next time.
          </p>
          <div className="flex shrink-0 flex-wrap gap-2">
            <Button variant="primary" size="lg" className="h-12 px-6 text-[15px]" render={<Link href="/drill" />}>
              Start a practice call
            </Button>
            <Button size="lg" className="h-12 px-6 text-[15px]" render={<Link href="#scripts" />}>
              See the scripts
            </Button>
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <Flatline ended={ended} />
          <div className="flex justify-between font-mono text-[11px] tracking-widest text-muted-foreground uppercase">
            <span>{ended ? "caller cut off" : "scam caller"}</span>
            <span>{ended ? "silence" : "your parent"}</span>
          </div>
        </div>
      </div>
    </section>
  )
}
