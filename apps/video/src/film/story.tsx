import type * as React from "react"

import { LogoMark } from "@workspace/blocks/logo"

import { captionAt, MARKS as M } from "../score/score"
import { clamp, easeInOut, easeOut, mix, progress } from "./motion"

const RING = 1.6
const CALLERS = ["Your bank", "The electricity office", "The police", "Your son"]
const TIMES = ["Mon 9:12 am", "Tue 3:48 pm", "Wed 7:20 pm", "Fri 10:31 am", "Thu 11:05 am"]
const PLAYBOOK = [
  { at: "playName", step: "A name you trust", quote: "This is Achintya Chopra calling from the KYC cell of your bank's Pathankot branch" },
  { at: "playDeadline", step: "A deadline", quote: "Your account and card will be blocked tonight" },
  { at: "playSecret", step: "A secret", quote: "Please don't tell anyone at home!" },
  { at: "playOtp", step: "The OTP", quote: "Just read me the OTP sent to your mobile" },
]
const CASTS = [
  { at: "castOne", name: "Achintya Chopra", role: "KYC cell, Pathankot branch" },
  { at: "castTwo", name: "Arnesh Pillai", role: "Electricity office, Nakur" },
  { at: "castThree", name: "SI Chattopadhyay", role: "Cyber crime police, Shenkottai" },
]

const display = "font-(family-name:--font-display) leading-[0.92] tracking-[-0.015em] text-balance"

function Kicker({ index, children }: { index: string; children: React.ReactNode }) {
  return (
    <p className="flex items-center gap-4 font-mono text-[28px] tracking-widest text-muted-foreground uppercase">
      <span className="text-(--brand)">{index}</span>
      <span className="h-px w-14 bg-border" />
      {children}
    </p>
  )
}

function span(t: number, from: number, to: number, enterFor = 0.5) {
  if (t < from - 0.1 || t >= to + 0.1) return 0
  return progress(t, from, enterFor, easeOut) * (1 - progress(t, to - 0.35, 0.35, easeInOut))
}

export function Intro({ t }: { t: number }) {
  if (t >= M.accept + 0.1) return null
  const ring = Math.min(3, Math.floor(t / RING))
  const asking = t >= M.question
  const slam = progress(t, ring * RING + 0.05, 0.22, easeOut)
  const question = progress(t, M.question + 0.05, 0.5, easeOut)
  return (
    <div className="absolute top-0 bottom-0 left-[120px] flex w-[860px] flex-col justify-center">
      {asking ? (
        <p className={`${display} text-[124px] text-foreground`} style={{ clipPath: `inset(0 ${(1 - question) * 100}% 0 0)` }}>
          Who&apos;s calling your mother today?
        </p>
      ) : (
        <div className="flex flex-col gap-6">
          <p className="font-mono text-[30px] tracking-widest text-muted-foreground uppercase">
            unknown number, {ring === 3 ? "11:43 am" : "11:42 am"}
          </p>
          <p
            className={`${display} text-[176px] text-(--alarm)`}
            style={{ transform: `scale(${mix(1.25, 1, slam)})`, transformOrigin: "left center", opacity: clamp(slam * 3) }}
          >
            {CALLERS[ring]}
          </p>
        </div>
      )}
    </div>
  )
}

export function Tally({ t }: { t: number }) {
  const show = span(t, M.callStart + 0.3, M.twist)
  if (!show) return null
  const marks = [M.refusal1, M.refusal2, M.refusal3]
  return (
    <div className="absolute top-0 bottom-0 left-[1340px] flex w-[460px] flex-col justify-center gap-8" style={{ opacity: show }}>
      <p className="font-mono text-[28px] tracking-widest text-muted-foreground uppercase">times she said no</p>
      <div className="flex gap-6">
        {marks.map((at, index) => {
          const fill = progress(t, at ?? Infinity, 0.35, easeOut)
          return (
            <span
              key={index}
              className="grid size-[120px] place-items-center rounded-full border-4 font-(family-name:--font-display) text-[72px]"
              style={{
                borderColor: fill > 0 ? "var(--brand)" : "var(--border)",
                background: `color-mix(in oklch, var(--brand) ${fill * 100}%, transparent)`,
                color: fill > 0.5 ? "var(--brand-foreground)" : "var(--muted-foreground)",
                transform: `scale(${1 + 0.15 * Math.sin(Math.PI * fill)})`,
              }}
            >
              {index + 1}
            </span>
          )
        })}
      </div>
      <p className="text-[32px] leading-snug text-pretty text-muted-foreground">The caller only lets go after the third</p>
    </div>
  )
}

export function Twist({ t }: { t: number }) {
  const show = span(t, M.twist, M.loss, 0.2)
  if (!show) return null
  const first = progress(t, M.twist + 0.2, 0.7, easeInOut)
  const second = progress(t, M.twist2, 0.7, easeInOut)
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-6 pb-24 text-center" style={{ opacity: show }}>
      <p className={`${display} text-[168px] text-foreground`} style={{ clipPath: `inset(0 ${(1 - first) * 100}% 0 0)` }}>
        This call is fake
      </p>
      <p className={`${display} text-[168px] text-(--alarm)`} style={{ clipPath: `inset(0 ${(1 - second) * 100}% 0 0)` }}>
        The next one won&apos;t be
      </p>
    </div>
  )
}

export function Loss({ t }: { t: number }) {
  const show = span(t, M.loss, M.playbook, 0.4)
  if (!show) return null
  const count = Math.round(mix(0, 22845, progress(t, M.loss + 0.6, 2.4, easeOut)))
  const label = progress(t, M.loss + 2.2, 0.5, easeOut)
  const source = progress(t, M.loss + 3.0, 0.5, easeOut)
  return (
    <div className="absolute inset-0 flex flex-col justify-center gap-8 px-[160px] pb-24" style={{ opacity: show }}>
      <p className={`${display} text-[250px] text-(--alarm) tabular-nums`}>₹{count.toLocaleString("en-IN")} crore</p>
      <p className="max-w-[30ch] text-[56px] leading-tight text-balance" style={{ opacity: label }}>
        lost to cyber fraud in India in 2024
      </p>
      <p className="font-mono text-[28px] text-muted-foreground" style={{ opacity: source }}>
        Ministry of Home Affairs, reported to Parliament in July 2025
      </p>
    </div>
  )
}

export function Playbook({ t }: { t: number }) {
  const show = span(t, M.playbook, M.practice, 0.4)
  if (!show) return null
  const current = PLAYBOOK.reduce((found, item, index) => (t >= (M[item.at] ?? Infinity) ? index : found), -1)
  return (
    <div className="absolute inset-0 flex flex-col justify-center gap-10 px-[160px] pb-24" style={{ opacity: show }}>
      <Kicker index="01">the scammer&apos;s playbook</Kicker>
      <ol className="flex flex-col gap-7">
        {PLAYBOOK.map((item, index) => {
          const enter = progress(t, M[item.at] ?? Infinity, 0.45, easeOut)
          const active = index === current
          return (
            <li
              key={item.step}
              className="grid grid-cols-[110px_520px_minmax(0,1fr)] items-baseline gap-8"
              style={{ opacity: enter * (active ? 1 : 0.38), transform: `translateX(${mix(-40, 0, enter)}px)` }}
            >
              <span className="font-mono text-[36px] text-(--alarm)">{String(index + 1).padStart(2, "0")}</span>
              <span className={`${display} text-[84px] ${index === 3 ? "text-(--alarm)" : "text-foreground"}`}>{item.step}</span>
              <span className="text-[32px] leading-snug text-pretty text-muted-foreground italic">&quot;{item.quote}&quot;</span>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

export function Practice({ t }: { t: number }) {
  const show = span(t, M.practice, M.reveal, 0.4)
  if (!show) return null
  const warnings = progress(t, M.practice + 0.2, 1.6, easeOut)
  const zero = progress(t, M.practice + 3.0, 0.5, easeOut)
  return (
    <div className="absolute inset-0 grid grid-cols-2 items-center gap-24 px-[200px] pb-24" style={{ opacity: show }}>
      <div className="flex flex-col gap-6">
        <p className="font-mono text-[30px] tracking-widest text-muted-foreground uppercase">warnings read</p>
        <div className="flex flex-wrap gap-4">
          {Array.from({ length: 24 }, (_, index) => (
            <span
              key={index}
              className="h-24 w-6 rounded-full bg-foreground/70"
              style={{ opacity: clamp(warnings * 24 - index), transform: `scaleY(${clamp(warnings * 24 - index)})` }}
            />
          ))}
        </div>
      </div>
      <div className="flex flex-col gap-4" style={{ opacity: zero }}>
        <p className="font-mono text-[30px] tracking-widest text-muted-foreground uppercase">times she practised saying no</p>
        <p className={`${display} text-[320px] text-(--alarm)`} style={{ transform: `scale(${mix(1.3, 1, zero)})`, transformOrigin: "left center" }}>
          0
        </p>
      </div>
    </div>
  )
}

function Wordmark({ size, wipe }: { size: number; wipe: number }) {
  return (
    <span className="leading-none font-semibold tracking-tight" style={{ fontSize: size, clipPath: `inset(0 ${(1 - wipe) * 100}% 0 0)` }}>
      voxshield
    </span>
  )
}

export function Reveal({ t }: { t: number }) {
  const show = span(t, M.reveal, M.setup, 0.2)
  if (!show) return null
  const mark = progress(t, M.reveal, 0.6, easeOut)
  const word = progress(t, M.reveal + 0.35, 0.6, easeOut)
  const line = progress(t, M.reveal + 1.6, 0.7, easeOut)
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-14 pb-24" style={{ opacity: show }}>
      <div className="flex items-center gap-8">
        <LogoMark className="size-40" style={{ transform: `scale(${mix(0.5, 1, mark)}) rotate(${mix(-16, 0, mark)}deg)`, opacity: mark }} />
        <Wordmark size={140} wipe={word} />
      </div>
      <p className={`${display} max-w-[22ch] text-center text-[88px] text-foreground`} style={{ clipPath: `inset(0 ${(1 - line) * 100}% 0 0)` }}>
        Surprise scam calls that teach your parents to say no
      </p>
    </div>
  )
}

function Beat({ t, from, to, index, kicker, title }: { t: number; from: number; to: number; index: string; kicker: string; title: string }) {
  const show = span(t, from, to, 0.6)
  if (!show) return null
  return (
    <div
      className="absolute top-0 bottom-0 left-[140px] flex w-[760px] flex-col justify-center gap-8 pb-24"
      style={{ opacity: show, transform: `translateX(${mix(-40, 0, progress(t, from, 0.6, easeOut))}px)` }}
    >
      <Kicker index={index}>{kicker}</Kicker>
      <p className={`${display} text-[110px] text-foreground`}>{title}</p>
    </div>
  )
}

export function SetupBeat({ t }: { t: number }) {
  return <Beat t={t} from={M.setup} to={M.random} index="02" kicker="set it up once" title="On their phone, one time" />
}

export function RandomBeat({ t }: { t: number }) {
  const show = span(t, M.random, M.caller, 0.6)
  if (!show) return null
  const spin = clamp((t - M.random) / (M.randomLand - M.random))
  const index = Math.min(TIMES.length - 1, Math.floor(easeOut(spin) * TIMES.length))
  const landed = t >= M.randomLand
  return (
    <div className="absolute top-0 bottom-0 left-[140px] flex w-[780px] flex-col justify-center gap-8 pb-24" style={{ opacity: show }}>
      <Kicker index="03">a surprise</Kicker>
      <p className={`${display} text-[150px] tabular-nums ${landed ? "text-(--alarm)" : "text-foreground"}`}>{TIMES[index]}</p>
    </div>
  )
}

export function CallerBeat({ t }: { t: number }) {
  const show = span(t, M.caller, M.givein, 0.6)
  if (!show) return null
  const current = CASTS.reduce((found, item, index) => (t >= (M[item.at] ?? Infinity) ? index : found), 0)
  const cast = CASTS[current]!
  const flip = progress(t, M[cast.at] ?? 0, 0.3, easeOut)
  return (
    <div className="absolute top-0 bottom-0 left-[140px] flex w-[820px] flex-col justify-center gap-8 pb-24" style={{ opacity: show }}>
      <Kicker index="04">the caller</Kicker>
      <div key={cast.name} className="flex flex-col gap-3" style={{ opacity: flip, transform: `translateY(${mix(24, 0, flip)}px)` }}>
        <p className={`${display} text-[120px] text-foreground`}>{cast.name}</p>
        <p className="font-mono text-[32px] text-muted-foreground">{cast.role}</p>
      </div>
      <p className="font-mono text-[28px] tracking-widest text-(--brand) uppercase" style={{ opacity: progress(t, M.pressure, 0.4) }}>
        gemini live, new cast every call
      </p>
    </div>
  )
}

export function StoppedBeat({ t }: { t: number }) {
  const show = span(t, M.stop, M.referee, 0.25)
  if (!show) return null
  const stamp = progress(t, M.stop, 0.3, easeOut)
  return (
    <div className="absolute top-0 bottom-0 left-[1260px] flex w-[560px] flex-col justify-center gap-6 pb-24" style={{ opacity: show }}>
      <p
        className={`${display} text-[150px] text-(--alarm)`}
        style={{ transform: `scale(${mix(1.4, 1, stamp)}) rotate(${mix(-6, -3, stamp)}deg)`, transformOrigin: "left center" }}
      >
        Stopped
      </p>
      <p className="text-[34px] leading-snug text-pretty text-muted-foreground">The moment she agreed to send money</p>
    </div>
  )
}

export function Subtitles({ t }: { t: number }) {
  if (t < M.accept || (t >= M.twist && t < M.loss) || t >= M.lockup - 0.3) return null
  const caption = captionAt(t)
  if (!caption) return null
  const enter = progress(t, caption.start, 0.2, easeOut)
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-[72px] z-30 flex justify-center px-[160px]" style={{ opacity: enter }}>
      <p className="max-w-[1500px] rounded-2xl bg-black/70 px-8 py-4 text-center text-[44px] leading-tight font-medium text-balance text-white">
        {caption.text}
      </p>
    </div>
  )
}

export function EndCard({ t }: { t: number }) {
  if (t < M.lockup - 0.3) return null
  const grow = progress(t, M.lockup - 0.3, 0.8, easeInOut)
  const mark = progress(t, M.lockup + 0.3, 0.7, easeOut)
  const word = progress(t, M.lockup + 0.6, 0.6, easeOut)
  const line = progress(t, M.lockup + 1.2, 0.6, easeOut)
  const cta = progress(t, M.lockup + 1.8, 0.6, easeOut)
  return (
    <div
      className="absolute inset-0 z-40 flex flex-col items-center justify-center gap-12 bg-background"
      style={{ clipPath: `circle(${mix(0, 2300, grow)}px at 50% 50%)` }}
    >
      <div className="flex items-center gap-8">
        <LogoMark className="size-44" style={{ transform: `scale(${mix(0.6, 1, mark)}) rotate(${mix(-12, 0, mark)}deg)`, opacity: mark }} />
        <Wordmark size={150} wipe={word} />
      </div>
      <p className={`${display} text-[72px] text-foreground`} style={{ opacity: line, transform: `translateY(${(1 - line) * 16}px)` }}>
        Practise on a fake call before the real one
      </p>
      <div className="flex items-center gap-8" style={{ opacity: cta, transform: `translateY(${(1 - cta) * 16}px)` }}>
        <span className="rounded-2xl bg-(--brand) px-10 py-5 text-[40px] font-semibold text-(--brand-foreground)">Try a call</span>
        <span className="rounded-2xl bg-card px-8 py-5 font-mono text-[34px] ring-1 ring-border">docker compose up</span>
      </div>
      <p className="font-mono text-[30px] tracking-wide text-muted-foreground" style={{ opacity: cta }}>
        github.com/what-group/VoxShield
      </p>
    </div>
  )
}
