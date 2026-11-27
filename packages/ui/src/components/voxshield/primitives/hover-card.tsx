"use client"

/* Animated drop-in for `@ui-sdk/react/hover-card`: same parts, same props. Swap the import and keep
   your code. This file adds motion only. Colours, radii, shadows and spacing stay yours. */

import { HoverCardContent as HoverCardContentPart } from "@ui-sdk/react/hover-card"
import * as React from "react"

import { cn } from "@workspace/ui/lib/utils"

/* UI SDK accepts a class name or a function of state; keep both working. */
function withClass<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

export * from "@ui-sdk/react/hover-card"

/* Cascade: each direct child of the card rises in out of a blur a little after the one before it.
   A keyframe animation, since the children have no earlier style to transition from when the card
   first appears. The arrow is left out. */
const cascadeKeyframes = "@keyframes vs-cascade{from{opacity:0;translate:0 8px;filter:blur(4px)}}@media (prefers-reduced-motion:reduce){@keyframes vs-cascade{from{opacity:0}}}"

/* Unfold: the card grows out of its link from 0.86, 8px closer to it and out of a 6px blur,
   settling on a spring; then its sections cascade in. It leaves in 150ms, shrinking only a little.
   The scale below 0.95, the blur and the cascade scale with --vs-flourish. */
function HoverCardContent<Payload = unknown>({
  className,
  ...props
}: React.ComponentProps<typeof HoverCardContentPart<Payload>>) {
  return (
    <>
      <style href="vs-cascade" precedence="default">
        {cascadeKeyframes}
      </style>
      <HoverCardContentPart<Payload>
        className={withClass(
          cn(
            "origin-(--transform-origin) transition-[opacity,scale,translate,filter] duration-[calc(380ms*var(--vs-speed,1))] ease-spring",
            "data-[side=bottom]:[--vs-from:0_-8px] data-[side=left]:[--vs-from:8px_0] data-[side=right]:[--vs-from:-8px_0] data-[side=top]:[--vs-from:0_8px]",
            "data-starting-style:[translate:var(--vs-from,0_0)] data-starting-style:scale-[calc(0.95-0.09*var(--vs-flourish,1))] data-starting-style:opacity-0 data-starting-style:blur-[calc(6px*var(--vs-flourish,1))]",
            "data-ending-style:scale-[0.96] data-ending-style:opacity-0 data-ending-style:blur-[calc(2px*var(--vs-flourish,1))] data-ending-style:duration-[calc(150ms*var(--vs-speed,1))] data-ending-style:ease-house",
            "[&>*:not([data-slot$=-close],[data-slot$=-arrow])]:animate-[vs-cascade_calc(420ms*var(--vs-speed,1)*var(--vs-flourish,1))_var(--ease-spring)_backwards]",
            "[&>*:not([data-slot$=-close],[data-slot$=-arrow])]:[animation-delay:calc(calc(40ms*var(--vs-speed,1)*var(--vs-flourish,1))+(min(sibling-index(),10)-1)*calc(40ms*var(--vs-speed,1)*var(--vs-flourish,1)))]",
            "motion-reduce:transition-none! motion-reduce:[&>*]:animate-none",
          ),
          className,
        )}
        {...props}
      />
    </>
  )
}

export { HoverCardContent }
