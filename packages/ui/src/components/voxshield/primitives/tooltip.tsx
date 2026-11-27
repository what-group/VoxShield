"use client"

import {
  TooltipContent as TooltipContentPart,
  TooltipTrigger as TooltipTriggerPart,
} from "@ui-sdk/react/tooltip"
import * as React from "react"

import { cn } from "@workspace/ui/lib/utils"

function withClass<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

export * from "@ui-sdk/react/tooltip"

function TooltipTrigger({ className, ...props }: React.ComponentProps<typeof TooltipTriggerPart>) {
  return (
    <TooltipTriggerPart
      className={withClass("transition-[scale] duration-[calc(200ms*var(--vs-speed,1))] ease-pop not-data-disabled:active:scale-[calc(1-0.04*var(--vs-flourish,1))] motion-reduce:transition-none!", className)}
      {...props}
    />
  )
}

function TooltipContent<Payload = unknown>({
  className,
  ...props
}: React.ComponentProps<typeof TooltipContentPart<Payload>>) {
  return (
    <TooltipContentPart<Payload>
      className={withClass(
        cn(
          "origin-(--transform-origin) transition-[opacity,scale,translate,filter] duration-[calc(300ms*var(--vs-speed,1))] ease-pop",
          "data-[side=bottom]:[--vs-from:0_-8px] data-[side=left]:[--vs-from:8px_0] data-[side=right]:[--vs-from:-8px_0] data-[side=top]:[--vs-from:0_8px]",
          "data-starting-style:[translate:var(--vs-from,0_0)] data-starting-style:scale-[calc(0.95-0.25*var(--vs-flourish,1))] data-starting-style:opacity-0 data-starting-style:blur-[calc(4px*var(--vs-flourish,1))]",
          "data-ending-style:scale-[calc(0.95-0.05*var(--vs-flourish,1))] data-ending-style:opacity-0 data-ending-style:duration-[calc(150ms*var(--vs-speed,1))] data-ending-style:ease-house",
          "data-instant:transition-none",
          "motion-reduce:transition-none!",
        ),
        className,
      )}
      {...props}
    />
  )
}

export { TooltipContent, TooltipTrigger }
