"use client"

import { Button } from "@workspace/ui/components/voxshield/button"

import { RESULT_LABELS } from "@/lib/drill/labels"
import type { Button as Press, Event, State, Task } from "@/lib/drill/machine"

type Props = { state: State; send: (event: Event) => void }

const STATUS: Record<Task["kind"], string> = {
  idle: "Tap an answer",
  speak: "Speaking",
  ring: "Ringing",
  wait: "Ringing",
  listen: "Listening",
  transcribe: "Checking",
}

function Choices({ items, send }: { items: [Press, string, "default" | "primary" | "destructive"][]; send: Props["send"] }) {
  return (
    <div className="grid w-full grid-cols-2 gap-3">
      {items.map(([button, label, variant]) => (
        <Button
          key={button}
          variant={variant}
          size="lg"
          className="h-16 text-lg last:odd:col-span-2"
          onClick={() => send({ type: "press", button })}
        >
          {label}
        </Button>
      ))}
    </div>
  )
}

function Caption({ state }: { state: State }) {
  return (
    <div aria-live="polite" className="flex flex-col gap-4">
      {state.caption && <p className="text-3xl leading-snug font-medium text-balance">{state.caption.text}</p>}
      {state.reply && <p className="text-xl text-muted-foreground">You said: {state.reply}</p>}
    </div>
  )
}

function Ringing({ state, send }: Props) {
  return (
    <div className="flex flex-1 flex-col items-center justify-between gap-8 py-10 text-center">
      <div className="flex flex-col items-center gap-4">
        <div className="size-28 animate-pulse rounded-full bg-muted motion-reduce:animate-none" aria-hidden />
        <p className="text-lg text-muted-foreground">Incoming call</p>
        <p className="text-4xl font-semibold tracking-tight">Unknown number</p>
        <p className="text-muted-foreground">{STATUS[state.task.kind]}</p>
      </div>
      <Choices
        send={send}
        items={[
          ["decline", "Decline", "destructive"],
          ["accept", "Accept", "primary"],
        ]}
      />
    </div>
  )
}

function Call({ state, send }: Props) {
  const manual = state.mode === "buttons" || state.task.kind === "idle"
  const shared: Press = state.config?.script === "kyc" ? "tellCode" : "paid"
  return (
    <div className="flex flex-1 flex-col justify-between gap-8 py-6">
      <div className="flex flex-col gap-2">
        <p className="text-muted-foreground">Unknown caller · {STATUS[state.task.kind]}</p>
        <Caption state={state} />
      </div>
      <div className="flex flex-col gap-3">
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
        <Button variant="destructive" size="lg" className="h-16 w-full text-lg" onClick={() => send({ type: "press", button: "hangUp" })}>
          Hang up
        </Button>
      </div>
    </div>
  )
}

function Consent({ state, send }: Props) {
  const manual = state.mode === "buttons" || state.task.kind === "idle"
  return (
    <div className="flex flex-1 flex-col justify-between gap-8 py-6">
      <div className="flex flex-col gap-2">
        <p className="text-muted-foreground">{STATUS[state.task.kind]}</p>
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

function Finished({ state, send }: Props) {
  const result = state.phase.tag === "closing" || state.phase.tag === "done" ? state.phase.result : "incomplete"
  return (
    <div className="flex flex-1 flex-col justify-between gap-8 py-6">
      <div className="flex flex-col gap-4">
        <h2 className="text-4xl font-semibold tracking-tight">{RESULT_LABELS[result]}</h2>
        <Caption state={state} />
      </div>
      {state.phase.tag === "done" && (
        <Button size="lg" className="h-16 w-full text-lg" onClick={() => send({ type: "reset" })}>
          Done
        </Button>
      )}
    </div>
  )
}

export function CallScreen({ state, send }: Props) {
  const { tag } = state.phase
  return (
    <main className="fixed inset-0 flex flex-col bg-background p-6">
      {tag !== "done" && (
        <Button variant="ghost" size="sm" className="self-end" onClick={() => send({ type: "stop" })}>
          Stop drill
        </Button>
      )}
      {tag === "consent" && <Consent state={state} send={send} />}
      {tag === "ringing" && <Ringing state={state} send={send} />}
      {tag === "call" && <Call state={state} send={send} />}
      {(tag === "closing" || tag === "done") && <Finished state={state} send={send} />}
    </main>
  )
}
