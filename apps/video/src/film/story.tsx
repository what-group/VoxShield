import type * as React from "react"

import { LogoMark } from "@workspace/blocks/logo"

import { MARKS as M } from "../score/score"
import { clamp, easeInOut, easeOut, mix, progress } from "./motion"

const RING = 1.6
const CALLERS = ["Your bank", "The electricity office", "The police", "Your son"]
const TIMES = ["Mon 9:12 am", "Tue 3:48 pm", "Wed 7:20 pm", "Fri 10:31 am", "Thu 11:05 am"]

function Kicker({ index, children }: { index: string; children: React.ReactNode }) {
  return (
    <p className="flex items-center gap-4 font-mono text-[28px] tracking-widest text-muted-foreground uppercase">
      <span className="text-(--brand)">{index}</span>
      <span className="h-px w-14 bg-border" />
      {children}
    </p>
  )
}

const display = "font-(family-name:--font-display) leading-[0.92] tracking-[-0.015em] text-balance"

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
            unknown number, {["11:42 am", "11:42 am", "11:42 am", "11:43 am"][ring]}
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
  if (t < M.callStart || t >= M.twist) return null
  const show = progress(t, M.callStart + 0.3, 0.5, easeOut) * (1 - progress(t, M.twist - 0.5, 0.4, easeInOut))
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
      <p className="text-[32px] leading-snug text-pretty text-muted-foreground">
        The caller only lets go after the third
      </p>
    </div>
  )
}

export function Twist({ t }: { t: number }) {
  if (t < M.twist - 0.1 || t >= M.number + 0.4) return null
  const first = progress(t, M.twist, 0.7, easeInOut)
  const second = progress(t, M.twist2, 0.7, easeInOut)
  const out = progress(t, M.number - 0.35, 0.35, easeInOut)
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-6 text-center" style={{ opacity: 1 - out }}>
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
  if (t < M.number - 0.1 || t >= M.reveal + 0.4) return null
  const enter = progress(t, M.number, 0.4, easeOut)
  const count = Math.round(mix(0, 22845, progress(t, M.number + 0.1, 1.5, easeOut)))
  const label = progress(t, M.number + 1.2, 0.5, easeOut)
  const source = progress(t, M.number + 1.9, 0.5, easeOut)
  const out = progress(t, M.reveal - 0.35, 0.35, easeInOut)
  return (
    <div className="absolute inset-0 flex flex-col justify-center gap-8 px-[160px]" style={{ opacity: enter * (1 - out) }}>
      <p className={`${display} text-[260px] text-(--alarm) tabular-nums`}>₹{count.toLocaleString("en-IN")} crore</p>
      <p className="max-w-[30ch] text-[56px] leading-tight text-balance" style={{ opacity: label }}>
        lost to cyber fraud in India in 2024
      </p>
      <p className="font-mono text-[28px] text-muted-foreground" style={{ opacity: source }}>
        Ministry of Home Affairs, reported to Parliament in July 2025
      </p>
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
  if (t < M.reveal - 0.1 || t >= M.setup + 0.4) return null
  const mark = progress(t, M.reveal, 0.6, easeOut)
  const word = progress(t, M.reveal + 0.35, 0.6, easeOut)
  const line = progress(t, M.reveal + 1.0, 0.7, easeOut)
  const out = progress(t, M.setup - 0.35, 0.35, easeInOut)
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-14" style={{ opacity: 1 - out }}>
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

function Beat({ t, from, to, index, kicker, title, body }: { t: number; from: number; to: number; index: string; kicker: string; title: string; body: string }) {
  if (t < from - 0.1 || t >= to + 0.1) return null
  const enter = progress(t, from, 0.6, easeOut)
  const out = progress(t, to - 0.4, 0.4, easeInOut)
  return (
    <div
      className="absolute top-0 bottom-0 left-[140px] flex w-[760px] flex-col justify-center gap-8"
      style={{ opacity: enter * (1 - out), transform: `translateX(${mix(-40, 0, enter)}px)` }}
    >
      <Kicker index={index}>{kicker}</Kicker>
      <p className={`${display} text-[104px] text-foreground`}>{title}</p>
      <p className="max-w-[28ch] text-[38px] leading-snug text-pretty text-muted-foreground">{body}</p>
    </div>
  )
}

export function SetupBeat({ t }: { t: number }) {
  return (
    <Beat
      t={t}
      from={M.setup}
      to={M.random}
      index="01"
      kicker="set it up once"
      title="Turn it on from their phone"
      body="Pick their language, read them the consent line and they agree"
    />
  )
}

export function RandomBeat({ t }: { t: number }) {
  if (t < M.random - 0.1 || t >= M.referee + 0.1) return null
  const enter = progress(t, M.random, 0.6, easeOut)
  const out = progress(t, M.referee - 0.4, 0.4, easeInOut)
  const spin = clamp((t - M.random) / (M.randomLand - M.random))
  const index = Math.min(TIMES.length - 1, Math.floor(easeOut(spin) * TIMES.length))
  const landed = t >= M.randomLand
  return (
    <div className="absolute top-0 bottom-0 left-[140px] flex w-[780px] flex-col justify-center gap-8" style={{ opacity: enter * (1 - out) }}>
      <Kicker index="02">a surprise</Kicker>
      <p className={`${display} text-[150px] tabular-nums ${landed ? "text-(--alarm)" : "text-foreground"}`}>{TIMES[index]}</p>
      <p className="max-w-[26ch] text-[38px] leading-snug text-pretty text-muted-foreground">
        It rings at a random hour of the week, with a scam picked at random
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
