"use client"

import {
  PopoverClose as PopoverClosePart,
  PopoverContent as PopoverContentPart,
  PopoverTrigger as PopoverTriggerPart,
} from "@ui-sdk/react/popover"
import * as React from "react"

import { withClass } from "@workspace/ui/lib/class-name"
import { cascadeChildren, cascadeKeyframes, popupExit, popupFrom, sheetStill } from "@workspace/ui/lib/styles"
import { cn } from "@workspace/ui/lib/utils"

export * from "@ui-sdk/react/popover"

const press =
  "transition-[scale] duration-[calc(200ms*var(--vs-speed,1))] ease-pop not-data-disabled:not-data-pending:active:scale-[calc(1-0.04*var(--vs-flourish,1))] motion-reduce:transition-none!"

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
            popupFrom,
            sheetStill,
            popupExit,
            cascadeChildren,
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
