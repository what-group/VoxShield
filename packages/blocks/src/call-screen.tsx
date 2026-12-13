"use client"

import type * as React from "react"

import { Button } from "@workspace/ui/components/voxshield/button"
import { cn } from "@workspace/ui/lib/utils"

import { DrillNote, LostMoney } from "./call-message"
import { AnswerIcon, CallerAvatar, EndCallIcon, RoundButton, VoiceBars } from "./call-parts"
import { callFacts, resultHeadline, shareMessage } from "@workspace/drill/labels"
import type { Event, State, Task } from "@workspace/drill/machine"

type Props = { state: State; send: (event: Event) => void; talking?: boolean }

const STATUS: Record<Task["kind"], string> = {
  idle: "on the line",
  speak: "speaking",
  listen: "listening",
  converse: "listening",
  coach: "your coach",
}

const LONG_CAPTION = 110

function VoiceOff() {
  return (
    <p role="status" className="rounded-2xl bg-card p-4 text-[15px] text-pretty ring-1 ring-(--alarm)">
      VoxShield cannot hear you. Check that the microphone is allowed for this site in the address bar, then hang up and
      wait for the next call
    </p>
  )
}

function Caption({ state }: { state: State }) {
  const long = (state.caption?.text.length ?? 0) > LONG_CAPTION
  return (
    <div aria-live="polite" className="flex flex-col gap-5">
      {state.caption && (
        <p
          key={long ? state.caption.from : state.caption.text}
          className={cn(
            "font-(family-name:--font-display) text-balance",
            long ? "text-[1.75rem] leading-[1.15]" : "text-[clamp(2.25rem,9vw,3.75rem)] leading-[1.02]",
          )}
        >
          {state.caption.text}
        </p>
      )}
      {state.reply && (
        <p className="text-xl text-muted-foreground">
          <span className="font-mono text-[12px] tracking-widest uppercase">you said</span>
          <br />
          {state.reply}
        </p>
      )}
    </div>
  )
}

function Status({ state, live, talking }: { state: State; live: boolean; talking: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <CallerAvatar live={live} className="text-[14px]" />
      <div className="flex flex-col font-mono text-[12px] tracking-widest uppercase">
        <span>unknown caller</span>
        <span className="text-muted-foreground">{talking ? STATUS.speak : STATUS[state.task.kind]}</span>
      </div>
      <VoiceBars live={talking || state.task.kind === "speak"} rest="bg-muted-foreground/50" className="ms-auto" />
    </div>
  )
}

function Ringing({ onAccept, onDecline }: { onAccept: () => void; onDecline: () => void }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-between gap-10 pt-10 text-center">
      <div className="flex flex-col items-center gap-5">
        <CallerAvatar live className="size-28 text-4xl" />
        <p className="font-mono text-[12px] tracking-widest text-muted-foreground uppercase">incoming call</p>
        <p className="font-(family-name:--font-display) text-6xl leading-none">Unknown number</p>
        <p className="text-muted-foreground">ringing</p>
      </div>
      <div className="flex w-full max-w-xs justify-between">
        <RoundButton tone="alarm" label="Decline" onClick={onDecline}>
          <EndCallIcon className="size-10" />
        </RoundButton>
        <RoundButton tone="brand" label="Accept" onClick={onAccept}>
          <AnswerIcon className="size-9" />
        </RoundButton>
      </div>
    </div>
  )
}

function Call({ state, send, talking = false }: Props) {
  return (
    <div className="flex flex-1 flex-col justify-between gap-8">
      <div className="flex flex-col gap-8">
        <Status state={state} live talking={talking} />
        <Caption state={state} />
      </div>
      <div className="flex flex-col items-center gap-6">
        <RoundButton tone="alarm" label="Hang up" onClick={() => send({ type: "hangUp" })}>
          <EndCallIcon className="size-10" />
        </RoundButton>
      </div>
    </div>
  )
}

function Finished({ state, send }: Props) {
  const result = state.phase.tag === "closing" || state.phase.tag === "done" ? state.phase.result : "incomplete"
  const passed = result === "pass" && state.passReason !== null && !state.loss
  const facts = callFacts(state.refusals, state.callerTurns)
  return (
    <div className="flex flex-1 flex-col justify-between gap-8">
      <div className="flex flex-col gap-6">
        <p className="font-mono text-[12px] tracking-widest text-muted-foreground uppercase">result</p>
        <h2
          className={cn(
            "font-(family-name:--font-display) leading-none text-balance",
            passed ? "text-6xl" : "text-7xl",
            result === "pass" && "text-(--brand-ink)",
            result === "stop" && "text-(--alarm-ink)",
          )}
        >
          {state.loss ? "Failed" : resultHeadline(result, state.passReason)}
        </h2>
        {passed && facts && <p className="text-xl text-pretty text-muted-foreground">{facts}</p>}
        {state.loss && <LostMoney loss={state.loss} />}
        {state.task.kind === "coach" && !state.caption && (
          <p role="status" className="text-xl text-muted-foreground">
            Your coach is joining
          </p>
        )}
        <Caption state={state} />
      </div>
      <div className="flex flex-col gap-3">
        {result === "stop" && <DrillNote />}
        {state.phase.tag === "done" && (
          <>
            <Button
              size="lg"
              className="flex h-16 w-full text-lg"
              render={
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(shareMessage(state.phase.result, state.passReason))}`}
                  target="_blank"
                  rel="noreferrer"
                />
              }
            >
              Tell family on WhatsApp
            </Button>
            <Button variant="primary" size="lg" className="h-16 w-full text-lg" onClick={() => send({ type: "reset" })}>
              Done
            </Button>
          </>
        )}
      </div>
    </div>
  )
}

type Banner = { banner?: React.ReactNode }

type FrameProps = Banner & { calm?: boolean; label?: string; action?: React.ReactNode; children: React.ReactNode }

function Frame({ calm = false, label = "VoxShield drill", action, banner, children }: FrameProps) {
  return (
    <main className="fixed inset-0 flex flex-col overflow-y-auto bg-background px-6 pt-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
      <div
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-x-0 top-0 -z-10 h-[60svh] transition-[background] duration-700",
          calm
            ? "bg-[radial-gradient(70%_60%_at_50%_0%,color-mix(in_oklch,var(--brand)_18%,transparent),transparent)]"
            : "bg-[radial-gradient(70%_60%_at_50%_0%,color-mix(in_oklch,var(--alarm)_16%,transparent),transparent)]",
        )}
      />
      <div className="mx-auto flex w-full max-w-lg flex-1 flex-col gap-6">
        <div className="flex flex-col gap-2">
          {banner}
          {(label || action || !banner) && (
            <div className="flex min-h-9 items-center justify-between">
              <span className="font-mono text-[12px] tracking-widest text-muted-foreground uppercase">{label}</span>
              {action}
            </div>
          )}
        </div>
        {children}
      </div>
    </main>
  )
}

export function IncomingCall({ onAccept, onDecline, banner }: Banner & { onAccept: () => void; onDecline: () => void }) {
  return (
    <Frame label="" banner={banner}>
      <Ringing onAccept={onAccept} onDecline={onDecline} />
    </Frame>
  )
}

export function CallScreen({ state, send, talking, banner }: Props & Banner) {
  const { tag } = state.phase
  const result = tag === "closing" || tag === "done" ? state.phase.result : null
  return (
    <Frame
      calm={result === "pass"}
      banner={banner}
      action={
        tag !== "done" && (
          <Button variant="ghost" size="sm" onClick={() => send({ type: "stop" })}>
            Stop drill
          </Button>
        )
      }
    >
      {state.mode === "off" && tag === "call" && <VoiceOff />}
      {tag === "call" && <Call state={state} send={send} talking={talking} />}
      {(tag === "closing" || tag === "done") && <Finished state={state} send={send} />}
    </Frame>
  )
}
