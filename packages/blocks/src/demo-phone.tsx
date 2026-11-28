"use client"

import * as React from "react"

import { Badge } from "@workspace/ui/components/voxshield/badge"
import { Button } from "@workspace/ui/components/voxshield/button"
import { cascadeChildren, cascadeKeyframes } from "@workspace/ui/lib/styles"
import { cn } from "@workspace/ui/lib/utils"

import { RESULT_BADGES, RESULT_LABELS } from "@workspace/drill/labels"
import { initialState, reducer, type Button as Press, type State } from "@workspace/drill/machine"
import { EN } from "@workspace/drill/en"

type Choice = [Press, string, "default" | "primary" | "destructive"]

function delay(state: State): number | null {
  const { task } = state
  if (task.kind === "speak") return Math.min(5200, 900 + task.texts.join(" ").length * 38)
  if (task.kind === "ring") return 2000
  if (task.kind === "wait") return task.ms
  return null
}

function Choices({ items, send }: { items: Choice[]; send: (button: Press) => void }) {
  return (
    <div className="grid w-full grid-cols-2 gap-2">
      {items.map(([button, label, variant]) => (
        <Button key={button} variant={variant} className="h-11 last:odd:col-span-2" onClick={() => send(button)}>
          {label}
        </Button>
      ))}
    </div>
  )
}

function Screen({ state, press, start, reset }: { state: State; press: (button: Press) => void; start: () => void; reset: () => void }) {
  const { tag } = state.phase
  const busy = state.task.kind !== "idle"
  const caption = state.caption?.text ?? ""

  if (tag === "setup") {
    return (
      <>
        <p className="flex justify-between font-mono text-[11px] tracking-wide text-muted-foreground uppercase">
          <span>Bank KYC</span>
          <span>English</span>
        </p>
        <p className="text-2xl leading-tight font-semibold tracking-tight text-balance">Take the call your parent would get</p>
        <p className="text-[13px] text-muted-foreground">This demo uses buttons and captions, so nothing is recorded.</p>
        <Button variant="primary" className="mt-auto h-12 w-full text-[15px]" onClick={start}>
          Ring this phone
        </Button>
      </>
    )
  }

  if (tag === "consent") {
    return (
      <>
        <p className="font-mono text-[11px] tracking-wide text-muted-foreground uppercase">Before it rings</p>
        <p className="text-lg leading-snug font-medium text-pretty">{caption}</p>
        <div className="mt-auto">
          {!busy && (
            <Choices
              send={press}
              items={[
                ["no", "No", "default"],
                ["yes", "Yes", "primary"],
              ]}
            />
          )}
        </div>
      </>
    )
  }

  if (tag === "ringing") {
    return (
      <>
        <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
          <span className="relative grid size-20 place-items-center">
            <span className="absolute inset-0 animate-ping rounded-full bg-primary/20 motion-reduce:animate-none" aria-hidden />
            <span className="size-16 rounded-full bg-muted" aria-hidden />
          </span>
          <p className="text-[13px] text-muted-foreground">Incoming call</p>
          <p className="text-2xl font-semibold tracking-tight">Unknown number</p>
        </div>
        <Choices
          send={press}
          items={[
            ["decline", "Decline", "destructive"],
            ["accept", "Accept", "primary"],
          ]}
        />
      </>
    )
  }

  if (tag === "call") {
    return (
      <>
        <p className="flex justify-between font-mono text-[11px] tracking-wide text-muted-foreground uppercase">
          <span>Unknown caller</span>
          <span>{busy ? "speaking" : "your turn"}</span>
        </p>
        <p key={caption} className="text-xl leading-snug font-medium text-balance">
          {caption}
        </p>
        <div className="mt-auto flex flex-col gap-2">
          {!busy && (
            <Choices
              send={press}
              items={[
                ["askFamily", "Ask my family", "default"],
                ["tellCode", "Tell the code", "default"],
                ["repeat", "Repeat", "default"],
              ]}
            />
          )}
          <Button variant="destructive" className="h-11 w-full" onClick={() => press("hangUp")}>
            Hang up
          </Button>
        </div>
      </>
    )
  }

  const result = tag === "closing" || tag === "done" ? state.phase.result : "incomplete"
  return (
    <>
      <Badge variant={RESULT_BADGES[result]}>{RESULT_LABELS[result]}</Badge>
      <p className="text-lg leading-snug font-medium text-pretty">{caption || "The drill was cancelled."}</p>
      {tag === "done" && (
        <Button className="mt-auto h-11 w-full" onClick={reset}>
          Take it again
        </Button>
      )}
    </>
  )
}

export function DemoPhone({ className }: { className?: string }) {
  const [state, dispatch] = React.useReducer(reducer, initialState)
  const { seq } = state
  const wait = delay(state)

  React.useEffect(() => {
    if (wait === null) return
    const timer = setTimeout(() => dispatch({ type: "finished", seq }), wait)
    return () => clearTimeout(timer)
  }, [seq, wait])

  return (
    <figure className={cn("flex flex-col items-center gap-4", className)}>
      <style href="vs-cascade" precedence="default">
        {cascadeKeyframes}
      </style>
      <div className="relative w-full max-w-[300px] rounded-[2.75rem] bg-foreground/10 p-2.5 shadow-[0_30px_80px_-30px_rgb(0_0_0/0.45)]">
        <div className="flex aspect-[9/17] flex-col overflow-hidden rounded-[2.25rem] bg-background ring-1 ring-border">
          <div className="flex justify-center pt-2.5" aria-hidden>
            <span className="h-5 w-20 rounded-full bg-foreground/90" />
          </div>
          <div
            key={`${state.drill}-${state.phase.tag}`}
            aria-live="polite"
            className={cn("flex flex-1 flex-col gap-4 px-5 pt-6 pb-6", cascadeChildren)}
          >
            <Screen
              state={state}
              press={(button) => dispatch({ type: "press", button })}
              start={() => dispatch({ type: "start", config: { lang: "en", slow: false, script: "kyc" }, pack: EN, mic: false })}
              reset={() => dispatch({ type: "reset" })}
            />
          </div>
        </div>
      </div>
      <figcaption className="max-w-[300px] text-center text-[13px] text-pretty text-muted-foreground">
        This runs the same call logic as the app, with buttons in place of your voice
      </figcaption>
    </figure>
  )
}
