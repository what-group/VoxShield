"use client"

import { HoverCardContent as HoverCardContentPart } from "@ui-sdk/react/hover-card"
import * as React from "react"

import { withClass } from "@workspace/ui/lib/class-name"
import { cascadeChildren, cascadeKeyframes, popupExit, popupFrom } from "@workspace/ui/lib/styles"
import { cn } from "@workspace/ui/lib/utils"

export * from "@ui-sdk/react/hover-card"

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
            popupFrom,
            popupExit,
            cascadeChildren,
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
