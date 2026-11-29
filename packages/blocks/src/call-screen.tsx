"use client"

import type * as React from "react"

import { Button } from "@workspace/ui/components/voxshield/button"
import { cn } from "@workspace/ui/lib/utils"

import { AnswerIcon, CallerAvatar, EndCallIcon, RoundButton, VoiceBars } from "./call-parts"
import { RESULT_LABELS, shareMessage } from "@workspace/drill/labels"
import type { Button as Press, Event, State, Task } from "@workspace/drill/machine"

type Props = { state: State; send: (event: Event) => void; talking?: boolean }

const STATUS: Record<Task["kind"], string> = {
  idle: "tap an answer",
  speak: "speaking",
  ring: "ringing",
  wait: "ringing",
  listen: "listening",
  transcribe: "checking",
  converse: "listening",
  coach: "your coach",
}

const LONG_CAPTION = 110

function VoiceOff() {
  return (
    <p role="status" className="rounded-2xl bg-card p-4 text-[15px] text-pretty ring-1 ring-(--alarm)">
      Voice is off because this browser is not giving VoxShield the microphone. To talk to the caller, open this page in
      Chrome and allow the microphone, or tap an answer below
    </p>
  )
}

function press(send: Props["send"], button: Press) {
  return () => send({ type: "press", button })
}

function Choices({ items, send }: { items: [Press, string, "default" | "primary"][]; send: Props["send"] }) {
  return (
    <div className="grid w-full grid-cols-2 gap-3">
      {items.map(([button, label, variant]) => (
        <Button key={button} variant={variant} size="lg" className="h-16 text-lg last:odd:col-span-2" onClick={press(send, button)}>
          {label}
        </Button>
      ))}
    </div>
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

function Consent({ state, send }: Props) {
  const manual = state.mode === "buttons" || state.task.kind === "idle"
  return (
    <div className="flex flex-1 flex-col justify-between gap-8">
      <div className="flex flex-col gap-6">
        <p className="flex justify-between font-mono text-[12px] tracking-widest text-muted-foreground uppercase">
          <span>before it rings</span>
          <span>{STATUS[state.task.kind]}</span>
        </p>
        <Caption state={state} />
      </div>
      {manual && (
        <Choices
          send={send}
          items={[
            ["no", "No", "default"],
            ["yes", "Yes", "primary"],
          ]}
        />
      )}
    </div>
  )
}

function Ringing({ status, onAccept, onDecline }: { status: string; onAccept: () => void; onDecline: () => void }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-between gap-10 pt-10 text-center">
      <div className="flex flex-col items-center gap-5">
        <CallerAvatar live className="size-28 text-4xl" />
        <p className="font-mono text-[12px] tracking-widest text-muted-foreground uppercase">incoming call</p>
        <p className="font-(family-name:--font-display) text-6xl leading-none">Unknown number</p>
        <p className="text-muted-foreground">{status}</p>
      </div>
      <div className="flex w-full max-w-xs justify-between">
        <RoundButton tone="alarm" label="Decline" onClick={onDecline}>
          <EndCallIcon className="size-9" />
        </RoundButton>
        <RoundButton tone="brand" label="Accept" onClick={onAccept}>
          <AnswerIcon className="size-9" />
        </RoundButton>
      </div>
    </div>
  )
}

function Call({ state, send, talking = false }: Props) {
  const manual = state.mode === "buttons" || state.task.kind === "idle"
  const shared: Press = state.config?.script === "kyc" ? "tellCode" : "paid"
  return (
    <div className="flex flex-1 flex-col justify-between gap-8">
      <div className="flex flex-col gap-8">
        <Status state={state} live talking={talking} />
        <Caption state={state} />
      </div>
      <div className="flex flex-col items-center gap-6">
        {manual && (
          <Choices
            send={send}
            items={[
              ["askFamily", "Ask my family", "default"],
              [shared, shared === "tellCode" ? "Tell the code" : "I paid", "default"],
              ["repeat", "Repeat", "default"],
            ]}
          />
        )}
        <RoundButton tone="alarm" label="Hang up" onClick={press(send, "hangUp")}>
          <EndCallIcon className="size-9" />
        </RoundButton>
      </div>
    </div>
  )
}

function Finished({ state, send }: Props) {
  const result = state.phase.tag === "closing" || state.phase.tag === "done" ? state.phase.result : "incomplete"
  return (
    <div className="flex flex-1 flex-col justify-between gap-8">
      <div className="flex flex-col gap-6">
        <p className="font-mono text-[12px] tracking-widest text-muted-foreground uppercase">result</p>
        <h2
          className={cn(
            "font-(family-name:--font-display) text-7xl leading-none",
            result === "pass" && "text-(--brand)",
            result === "stop" && "text-(--alarm)",
          )}
        >
          {RESULT_LABELS[result]}
        </h2>
        {state.task.kind === "coach" && !state.caption && (
          <p role="status" className="text-xl text-muted-foreground">
            Your coach is joining
          </p>
        )}
        <Caption state={state} />
      </div>
      {state.phase.tag === "done" && (
        <div className="flex flex-col gap-3">
          {state.phase.result !== "cancelled" && (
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
          )}
          <Button variant="primary" size="lg" className="h-16 w-full text-lg" onClick={() => send({ type: "reset" })}>
            Done
          </Button>
        </div>
      )}
    </div>
  )
}

function Frame({ calm = false, action, children }: { calm?: boolean; action?: React.ReactNode; children: React.ReactNode }) {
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
        <div className="flex min-h-9 items-center justify-between">
          <span className="font-mono text-[12px] tracking-widest text-muted-foreground uppercase">practice call</span>
          {action}
        </div>
        {children}
      </div>
    </main>
  )
}

export function IncomingCall({ onAccept, onDecline }: { onAccept: () => void; onDecline: () => void }) {
  return (
    <Frame>
      <Ringing status={STATUS.ring} onAccept={onAccept} onDecline={onDecline} />
    </Frame>
  )
}

export function CallScreen({ state, send, talking }: Props) {
  const { tag } = state.phase
  const result = tag === "closing" || tag === "done" ? state.phase.result : null
  return (
    <Frame
      calm={result === "pass"}
      action={
        tag !== "done" && (
          <Button variant="ghost" size="sm" onClick={() => send({ type: "stop" })}>
            Stop drill
          </Button>
        )
      }
    >
      {state.mode === "buttons" && (tag === "consent" || tag === "ringing" || tag === "call") && <VoiceOff />}
      {tag === "consent" && <Consent state={state} send={send} />}
      {tag === "ringing" && (
        <Ringing status={STATUS[state.task.kind]} onAccept={press(send, "accept")} onDecline={press(send, "decline")} />
      )}
      {tag === "call" && <Call state={state} send={send} talking={talking} />}
      {(tag === "closing" || tag === "done") && <Finished state={state} send={send} />}
    </Frame>
  )
}
