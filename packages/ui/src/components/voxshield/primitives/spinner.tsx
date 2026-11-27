"use client"

import type { StateOf } from "@ui-sdk/core"
import { type PartProps, usePart, usePrimitive } from "@ui-sdk/react/primitive"
import * as React from "react"

import { spinner, type SpinnerOptions, type SpinnerVariant } from "@workspace/ui/components/voxshield/core/spinner-core"
import { cn } from "@workspace/ui/lib/utils"

function withClass<C>(className: C, ...base: string[]): C {
  return (typeof className === "function"
    ? (state: unknown) => cn(...base, (className as (state: unknown) => string | undefined)(state))
    : cn(...base, className as string | undefined)) as C
}

const keyframes =
  "@keyframes vs-spinner-in{from{opacity:0;scale:0.4;filter:blur(2px)}}" +
  "@keyframes vs-spinner-turn{to{rotate:360deg}}" +
  "@keyframes vs-spinner-arc{0%{stroke-dasharray:6 100;stroke-dashoffset:0}50%{stroke-dasharray:62 100;stroke-dashoffset:-14}100%{stroke-dasharray:6 100;stroke-dashoffset:-94}}" +
  "@keyframes vs-spinner-spoke{from{opacity:1}to{opacity:0.16}}" +
  "@media (prefers-reduced-motion:reduce){@keyframes vs-spinner-in{from{opacity:0}}}"

const spokes = Array.from({ length: 8 }, (_, i) => i)

function Ring() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="size-full animate-[vs-spinner-turn_calc(780ms*var(--vs-speed,1))_linear_infinite] motion-reduce:animate-none"
    >
      <circle cx="12" cy="12" r="9.5" stroke="currentColor" strokeWidth="2.5" opacity="0.16" />
      <circle
        cx="12"
        cy="12"
        r="9.5"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        pathLength={100}
        className="origin-center -rotate-90 [stroke-dasharray:72_100] animate-[vs-spinner-arc_calc(1500ms*var(--vs-speed,1))_var(--ease-house)_infinite] motion-reduce:animate-none"
      />
    </svg>
  )
}

function Spokes() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="size-full">
      {spokes.map((i) => (
        <line
          key={i}
          x1="12"
          y1="3"
          x2="12"
          y2="7.5"
          stroke="currentColor"
          strokeWidth="2.25"
          strokeLinecap="round"
          transform={`rotate(${i * 45} 12 12)`}
          style={{ "--vs-i": i, opacity: 1 - i * 0.1 } as React.CSSProperties}
          className="animate-[vs-spinner-spoke_calc(800ms*var(--vs-speed,1))_linear_infinite] [animation-delay:calc((var(--vs-i)-8)*100ms*var(--vs-speed,1))] motion-reduce:animate-none"
        />
      ))}
    </svg>
  )
}

function Spinner({
  label,
  variant = "ring",
  className,
  children,
  ...props
}: SpinnerOptions & PartProps<"span", StateOf<typeof spinner, "root">>) {
  const handle = usePrimitive(spinner, { label, variant })
  return (
    <>
      <style href="vs-spinner" precedence="default">
        {keyframes}
      </style>
      {usePart(
        handle,
        "root",
        {},
        {
          ...props,
          className: withClass(className, "inline-flex shrink-0 animate-[vs-spinner-in_calc(420ms*var(--vs-speed,1)*var(--vs-flourish,1))_var(--ease-pop)_backwards] motion-reduce:animate-none"),
          children: children ?? (variant === "spokes" ? <Spokes /> : <Ring />),
        },
        "span",
      )}
    </>
  )
}

export { Spinner, type SpinnerVariant }
