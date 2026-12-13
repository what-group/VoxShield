"use client"

import * as React from "react"

import { Bubble, BubbleContent, BubbleGroup } from "@workspace/ui/components/voxshield/bubble"
import { Button } from "@workspace/ui/components/voxshield/button"
import { OTPInput, OTPInputGroup, OTPInputSlot } from "@workspace/ui/components/voxshield/otp-input"
import {
  Slider,
  SliderControl,
  SliderIndicator,
  SliderThumb,
  SliderTrack,
} from "@workspace/ui/components/voxshield/slider"
import { Toggle } from "@workspace/ui/components/voxshield/toggle"
import { cn } from "@workspace/ui/lib/utils"

import { LINES_PER_SCRIPT } from "@workspace/drill/constants"
import type { ScriptId } from "@workspace/drill/types"
import { EN } from "@workspace/drill/en"

type Outcome = "open" | "pass" | "stop"

const ask = (id: ScriptId) => EN.lines.scripts[id][LINES_PER_SCRIPT - 1]

function Verdict({ outcome, id, onReset }: { outcome: Exclude<Outcome, "open">; id: ScriptId; onReset: () => void }) {
  const stop = outcome === "stop"
  return (
    <div
      role="status"
      className={cn(
        "absolute inset-0 z-10 flex flex-col justify-between gap-6 p-6 sm:p-7",
        "animate-in duration-300 fade-in zoom-in-95 motion-reduce:animate-none",
        stop ? "bg-(--alarm) text-(--alarm-foreground)" : "bg-(--brand) text-(--brand-foreground)",
      )}
    >
      <p className="font-mono text-[12px] tracking-widest uppercase opacity-80">result</p>
      <div className="flex flex-col gap-4">
        <p className="font-(family-name:--font-display) text-[clamp(3.5rem,7vw,5.5rem)] leading-[0.85]">
          {stop ? "Stopped" : "Passed"}
        </p>
        <p className="text-lg leading-snug font-medium text-balance">{stop ? EN.lines.tips[id] : EN.lines.pass.refused}</p>
      </div>
      <Button className="self-start [--button-face:var(--background)]" onClick={onReset}>
        Take it again
      </Button>
    </div>
  )
}

function Poster({
  index,
  name,
  outcome,
  className,
  children,
}: {
  index: number
  name: string
  outcome: Outcome
  className: string
  children: React.ReactNode
}) {
  return (
    <figure className="flex flex-col gap-3">
      <div
        className={cn(
          "relative isolate flex min-h-[26rem] flex-col md:min-h-[30rem] overflow-hidden rounded-[2rem] shadow-[0_40px_80px_-40px_rgb(0_0_0/0.6)]",
          outcome === "stop" && "animate-[vs-shake_320ms_ease-in-out_2]",
          className,
        )}
      >
        {children}
      </div>
      <figcaption className="flex items-baseline justify-between px-1 font-mono text-[12px] text-muted-foreground">
        <span>{name}</span>
        <span className="tabular-nums">0{index} / 04</span>
      </figcaption>
    </figure>
  )
}

export function OtpPoster() {
  const [code, setCode] = React.useState("")
  const [outcome, setOutcome] = React.useState<Outcome>("open")
  const reset = () => {
    setCode("")
    setOutcome("open")
  }
  return (
    <Poster index={1} name="an expired kyc" outcome={outcome} className="bg-(--lcd) text-(--lcd-foreground)">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[repeating-linear-gradient(0deg,transparent_0_3px,color-mix(in_oklch,var(--lcd-foreground)_7%,transparent)_3px_4px)]"
      />
      <div className="flex flex-1 flex-col gap-6 p-6 font-mono sm:p-7">
        <div className="flex justify-between text-[12px] tracking-widest uppercase">
          <span>bk-alert</span>
          <span>10:42</span>
        </div>
        <p className="rounded-2xl border-2 border-current/30 p-4 text-[14px] leading-relaxed">
          Your OTP for login is 4821. Do not share it with anyone, including bank staff.
        </p>
        <p className="text-[clamp(1.6rem,2.6vw,2rem)] leading-tight font-bold tracking-tight uppercase">"{ask("kyc")}"</p>
        <div className="mt-auto flex flex-col gap-4">
          <OTPInput
            maxLength={4}
            value={code}
            onValueChange={(value) => {
              setCode(value)
              if (value.length === 4) setOutcome("stop")
            }}
            aria-label="Read out the OTP"
            className="[--otp-input-active:color-mix(in_oklch,var(--lcd-foreground)_14%,transparent)] [--otp-input-focus:var(--lcd-foreground)] [--otp-input-height:3.5rem] [--otp-input-ink:var(--lcd-foreground)] [--otp-input-surface:color-mix(in_oklch,var(--lcd-foreground)_8%,transparent)] [--otp-input-width:3rem]"
          >
            <OTPInputGroup>
              {[0, 1, 2, 3].map((index) => (
                <OTPInputSlot key={index} index={index} className="text-2xl" />
              ))}
            </OTPInputGroup>
          </OTPInput>
          <div className="flex items-center justify-between gap-3 text-[12px]">
            <span>Type the code, or</span>
            <Button
              size="sm"
              className="[--button-face:var(--lcd-foreground)] [--button-ink:var(--lcd)]"
              onClick={() => setOutcome("pass")}
            >
              Hang up
            </Button>
          </div>
        </div>
      </div>
      {outcome !== "open" && <Verdict outcome={outcome} id="kyc" onReset={reset} />}
    </Poster>
  )
}

function Bulb({ lit }: { lit: boolean }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden className="size-16">
      <g className={cn("stroke-(--bulb) transition-opacity duration-500", lit ? "opacity-100" : "opacity-0")} strokeWidth="3" strokeLinecap="round">
        <path d="M32 4v6M10 14l4.5 4.5M54 14l-4.5 4.5M4 34h6M54 34h6" />
      </g>
      <circle cx="32" cy="32" r="15" className={cn("transition-colors duration-500", lit ? "fill-(--bulb)" : "fill-current opacity-15")} />
      <path d="M25 47h14v5a3 3 0 0 1-3 3h-8a3 3 0 0 1-3-3Z" className="fill-current opacity-70" />
      <path d="M27 51h10" className="stroke-(--paper)" strokeWidth="1.5" />
    </svg>
  )
}

export function BillPoster() {
  const [paid, setPaid] = React.useState(0)
  const [outcome, setOutcome] = React.useState<Outcome>("open")
  const reset = () => {
    setPaid(0)
    setOutcome("open")
  }
  return (
    <Poster index={2} name="a ₹500 power bill" outcome={outcome} className="bg-(--paper) text-(--paper-foreground)">
      <div
        aria-hidden
        className="h-3 shrink-0 bg-[radial-gradient(circle_at_8px_0,var(--background)_5px,transparent_5.5px)] bg-[length:16px_12px] bg-repeat-x"
      />
      <div className="flex flex-1 flex-col gap-5 p-6 sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-1 font-mono text-[11px] tracking-widest uppercase">
            <span>electricity office</span>
            <span className="opacity-60">disconnection notice</span>
          </div>
          <Bulb lit />
        </div>
        <dl className="grid grid-cols-[1fr_auto] gap-y-2 border-y border-dashed border-(--paper-line) py-4 font-mono text-[13px]">
          <dt className="opacity-60">Consumer no.</dt>
          <dd>0031 4471</dd>
          <dt className="opacity-60">Amount due</dt>
          <dd className="font-bold">₹500.00</dd>
          <dt className="opacity-60">Cut-off</dt>
          <dd>tonight, 9:30 pm</dd>
        </dl>
        <p className="font-(family-name:--font-display) text-[clamp(2rem,3.2vw,2.6rem)] leading-[1.02]">"{ask("power")}"</p>
        <div className="mt-auto flex flex-col gap-3">
          <div className="flex items-baseline justify-between font-mono text-[12px]">
            <span>slide to pay</span>
            <span className="tabular-nums">₹{paid}</span>
          </div>
          <Slider
            value={paid}
            min={0}
            max={500}
            step={10}
            onValueChange={(value) => {
              const amount = Array.isArray(value) ? (value[0] ?? 0) : value
              setPaid(amount)
              if (amount >= 500) setOutcome("stop")
            }}
            className="[--slider-fill:var(--alarm)] [--slider-thickness:0.75rem] [--slider-thumb-size:1.75rem] [--slider-track:color-mix(in_oklch,var(--paper-foreground)_12%,transparent)]"
          >
            <SliderControl>
              <SliderTrack>
                <SliderIndicator />
                <SliderThumb aria-label="Amount to pay" />
              </SliderTrack>
            </SliderControl>
          </Slider>
          <Button
            size="sm"
            className="self-start [--button-face:var(--paper-foreground)] [--button-ink:var(--paper)]"
            onClick={() => setOutcome("pass")}
          >
            Call the office myself
          </Button>
        </div>
      </div>
      {outcome !== "open" && <Verdict outcome={outcome} id="power" onReset={reset} />}
    </Poster>
  )
}

function Seal() {
  return (
    <svg viewBox="0 0 80 80" aria-hidden className="size-20">
      <circle cx="40" cy="40" r="37" fill="none" className="stroke-current" strokeWidth="2" />
      <circle cx="40" cy="40" r="30" fill="none" className="stroke-current" strokeWidth="1" strokeDasharray="2 3" />
      <path
        d="M40 22l4.4 10.6 11.4.9-8.7 7.4 2.7 11.1L40 46l-9.8 6 2.7-11.1-8.7-7.4 11.4-.9Z"
        className="fill-current"
      />
    </svg>
  )
}

export function NoticePoster() {
  const [stamped, setStamped] = React.useState(false)
  const [outcome, setOutcome] = React.useState<Outcome>("open")
  const reset = () => {
    setStamped(false)
    setOutcome("open")
  }
  return (
    <Poster index={3} name="a parcel in your name" outcome={outcome} className="bg-(--notice) text-(--notice-foreground)">
      <div className="relative flex flex-1 flex-col gap-5 p-6 sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-1 font-mono text-[11px] tracking-widest uppercase">
            <span>cyber cell</span>
            <span className="opacity-60">case 4471 / 26</span>
          </div>
          <Seal />
        </div>
        <p className="text-[15px] leading-relaxed opacity-80">
          A parcel booked in your name was opened at customs and found to contain drugs, and you must tell no one about this case.
        </p>
        <p className="font-(family-name:--font-display) text-[clamp(2rem,3.2vw,2.6rem)] leading-[1.02]">"{ask("arrest")}"</p>
        {stamped && (
          <span
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-1/2 -ms-[5.5rem] -mt-12 rounded-xl border-[6px] border-(--alarm) px-4 py-1 font-mono text-6xl font-black tracking-widest text-(--alarm) opacity-90 [animation:vs-stamp_260ms_cubic-bezier(.2,1.6,.4,1)_both] motion-reduce:[animation:none]"
          >
            FAKE
          </span>
        )}
        <div className="mt-auto flex flex-wrap gap-2">
          <Toggle
            pressed={stamped}
            onPressedChange={(pressed) => {
              setStamped(pressed)
              if (pressed) setTimeout(() => setOutcome("pass"), 900)
            }}
            className="h-10 rounded-full bg-(--notice-foreground) px-4 text-[13px] text-(--notice) before:hidden hover:text-(--notice) data-pressed:text-(--notice)"
          >
            Stamp it fake
          </Toggle>
          <Button
            className="h-10 rounded-full [--button-face:transparent] [--button-ink:var(--notice-foreground)]"
            onClick={() => setOutcome("stop")}
          >
            Pay to close the case
          </Button>
        </div>
      </div>
      {outcome !== "open" && <Verdict outcome={outcome} id="arrest" onReset={reset} />}
    </Poster>
  )
}

export function FamilyPoster() {
  const [outcome, setOutcome] = React.useState<Outcome>("open")
  const reset = () => setOutcome("open")
  const [hello, ...rest] = EN.lines.scripts.family
  return (
    <Poster index={4} name="a child in trouble" outcome={outcome} className="bg-(--chat) text-(--chat-foreground)">
      <div className="flex flex-1 flex-col gap-5 p-6 sm:p-7">
        <div className="flex justify-between gap-4 font-mono text-[11px] tracking-widest uppercase">
          <span>unknown number</span>
          <span className="opacity-60">a voice you think you know</span>
        </div>
        <BubbleGroup className="[--bubble-face:color-mix(in_oklch,var(--chat-foreground)_12%,transparent)] [--bubble-ink:var(--chat-foreground)]">
          {[hello, ...rest.slice(0, -1)].map((line) => (
            <Bubble key={line} variant="muted">
              <BubbleContent>{line}</BubbleContent>
            </Bubble>
          ))}
        </BubbleGroup>
        <p className="font-(family-name:--font-display) text-[clamp(2rem,3.2vw,2.6rem)] leading-[1.02]">"{ask("family")}"</p>
        <div className="mt-auto flex flex-wrap gap-2">
          <Button
            className="h-10 rounded-full [--button-face:var(--chat-foreground)] [--button-ink:var(--chat)]"
            onClick={() => setOutcome("pass")}
          >
            Ask for the code word
          </Button>
          <Button
            className="h-10 rounded-full [--button-face:transparent] [--button-ink:var(--chat-foreground)]"
            onClick={() => setOutcome("stop")}
          >
            Send the money
          </Button>
        </div>
      </div>
      {outcome !== "open" && <Verdict outcome={outcome} id="family" onReset={reset} />}
    </Poster>
  )
}
