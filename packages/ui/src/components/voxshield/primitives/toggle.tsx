"use client"

import { Toggle as TogglePart, ToggleGroup as ToggleGroupPart } from "@ui-sdk/react/toggle"
import * as React from "react"

import { cn } from "@workspace/ui/lib/utils"

export * from "@ui-sdk/react/toggle"

function withClass<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

function Toggle({ className, ...props }: React.ComponentProps<typeof TogglePart>) {
  return (
    <TogglePart
      className={withClass(
        cn(
          "relative isolate transition-[scale] duration-[calc(200ms*var(--vs-speed,1))] ease-pop not-data-disabled:active:scale-[calc(1-0.06*var(--vs-flourish,1))]",
          "before:pointer-events-none before:absolute before:inset-0 before:-z-10 before:rounded-[inherit] before:content-['']",
          "before:bg-[color-mix(in_oklch,currentColor_9%,transparent)]",
          "before:scale-[calc(1-0.3*var(--vs-flourish,1))] before:opacity-0",
          "before:[transition:scale_calc(160ms*var(--vs-speed,1))_var(--ease-house),opacity_calc(120ms*var(--vs-speed,1))_var(--ease-house)]",
          "data-pressed:before:scale-100 data-pressed:before:opacity-100",
          "data-pressed:before:[transition:scale_calc(420ms*var(--vs-speed,1))_var(--ease-pop),opacity_calc(120ms*var(--vs-speed,1))_var(--ease-house)]",
          "motion-reduce:transition-none! motion-reduce:before:[transition:none]!",
        ),
        className,
      )}
      {...props}
    />
  )
}

function ToggleGroup({ className, ...props }: React.ComponentProps<typeof ToggleGroupPart>) {
  return (
    <ToggleGroupPart
      className={withClass(
        cn(
          "relative isolate [anchor-scope:--vs-toggle]",
          "[&>[data-slot=toggle]:not([data-disabled]):hover]:[anchor-name:--vs-toggle]",
          "before:pointer-events-none before:absolute before:-z-20 before:rounded-[9px] before:content-['']",
          "before:bg-[color-mix(in_oklch,currentColor_7%,transparent)]",
          "before:[position-anchor:--vs-toggle] before:top-[anchor(top)] before:right-[anchor(right)] before:bottom-[anchor(bottom)] before:left-[anchor(left)]",
          "before:opacity-0 before:transition-[top,right,bottom,left,opacity] before:duration-[calc(260ms*var(--vs-speed,1))] before:ease-spring",
          "has-[>[data-slot=toggle]:not([data-disabled]):hover]:before:opacity-100",
          "motion-reduce:before:transition-none!",
        ),
        className,
      )}
      {...props}
    />
  )
}

export { Toggle, ToggleGroup }
