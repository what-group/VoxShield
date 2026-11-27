"use client"

import {
  PopoverClose as PopoverClosePart,
  PopoverContent as PopoverContentPart,
  PopoverTrigger as PopoverTriggerPart,
} from "@ui-sdk/react/popover"
import * as React from "react"

import { cn } from "@workspace/ui/lib/utils"

function withClass<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

export * from "@ui-sdk/react/popover"

const press =
  "transition-[scale] duration-[calc(200ms*var(--vs-speed,1))] ease-pop not-data-disabled:not-data-pending:active:scale-[calc(1-0.04*var(--vs-flourish,1))] motion-reduce:transition-none!"

const cascadeKeyframes = "@keyframes vs-cascade{from{opacity:0;translate:0 8px;filter:blur(4px)}}@media (prefers-reduced-motion:reduce){@keyframes vs-cascade{from{opacity:0}}}"

function PopoverTrigger({ className, ...props }: React.ComponentProps<typeof PopoverTriggerPart>) {
  return <PopoverTriggerPart className={withClass(press, className)} {...props} />
}

function PopoverClose({ className, ...props }: React.ComponentProps<typeof PopoverClosePart>) {
  return <PopoverClosePart className={withClass(press, className)} {...props} />
}

function PopoverContent<Payload = unknown>({
  className,
  ...props
}: React.ComponentProps<typeof PopoverContentPart<Payload>>) {
  return (
    <>
      <style href="vs-cascade" precedence="default">
        {cascadeKeyframes}
      </style>
      <PopoverContentPart<Payload>
        className={withClass(
          cn(
            "origin-(--transform-origin) transition-[opacity,scale,translate,filter] duration-[calc(380ms*var(--vs-speed,1))] ease-spring",
            "data-[side=bottom]:[--vs-from:0_-8px] data-[side=left]:[--vs-from:8px_0] data-[side=right]:[--vs-from:-8px_0] data-[side=top]:[--vs-from:0_8px]",
            "data-starting-style:[translate:var(--vs-from,0_0)] data-starting-style:scale-[calc(0.95-0.09*var(--vs-flourish,1))] data-starting-style:opacity-0 data-starting-style:blur-[calc(6px*var(--vs-flourish,1))]",
            "data-[presentation=sheet]:data-starting-style:scale-100 data-[presentation=sheet]:data-starting-style:blur-none data-[presentation=sheet]:data-starting-style:translate-none data-[presentation=sheet]:data-ending-style:scale-100 data-[presentation=sheet]:data-ending-style:blur-none data-[presentation=sheet]:data-ending-style:translate-none",
            "data-ending-style:scale-[0.96] data-ending-style:opacity-0 data-ending-style:blur-[calc(2px*var(--vs-flourish,1))] data-ending-style:duration-[calc(150ms*var(--vs-speed,1))] data-ending-style:ease-house",
            "[&>*:not([data-slot$=-close],[data-slot$=-arrow])]:animate-[vs-cascade_calc(420ms*var(--vs-speed,1)*var(--vs-flourish,1))_var(--ease-spring)_backwards]",
            "[&>*:not([data-slot$=-close],[data-slot$=-arrow])]:[animation-delay:calc((calc(40ms*var(--vs-speed,1))+(min(sibling-index(),10)-1)*calc(40ms*var(--vs-speed,1)))*var(--vs-flourish,1))]",
            "motion-reduce:transition-none! motion-reduce:[&>*]:animate-none",
          ),
          className,
        )}
        {...props}
      />
    </>
  )
}

export { PopoverClose, PopoverContent, PopoverTrigger }
