"use client"

import {
  TimelineConnector as TimelineConnectorPart,
  TimelineItem as TimelineItemPart,
  TimelineMarker as TimelineMarkerPart,
} from "@ui-sdk/react/timeline"
import * as React from "react"

import { cn } from "@workspace/ui/lib/utils"

function withClass<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

export * from "@ui-sdk/react/timeline"

const keyframes =
  "@keyframes vs-timeline-pop{from{scale:.6}}" +
  "@keyframes vs-timeline-draw{from{stroke-dashoffset:var(--vs-draw,24)}to{stroke-dashoffset:0}}"

function TimelineItem({ className, ...props }: React.ComponentProps<typeof TimelineItemPart>) {
  return (
    <TimelineItemPart
      className={withClass(
        cn(
          "transition-[opacity,translate,filter] duration-[calc(420ms*var(--vs-speed,1)*var(--vs-flourish,1))] ease-spring [transition-delay:calc((min(sibling-index(),10)-1)*calc(32ms*var(--vs-speed,1)*var(--vs-flourish,1)))]",
          "starting:translate-y-2 starting:opacity-0 starting:blur-[4px]",
          "motion-reduce:transition-none!",
        ),
        className,
      )}
      {...props}
    />
  )
}

function TimelineMarker({ className, ...props }: React.ComponentProps<typeof TimelineMarkerPart>) {
  return (
    <>
      <style href="vs-timeline" precedence="default">
        {keyframes}
      </style>
      <TimelineMarkerPart
        className={withClass(
          cn(
            "motion-reduce:animate-none! motion-reduce:[&_path]:animate-none! data-complete:animate-[vs-timeline-pop_calc(420ms*var(--vs-speed,1)*var(--vs-flourish,1))_var(--ease-pop)]",
            "data-complete:[&_path]:[stroke-dasharray:var(--vs-draw,24)] data-complete:[&_path]:animate-[vs-timeline-draw_calc(260ms*var(--vs-speed,1)*var(--vs-flourish,1))_var(--ease-house)_calc(140ms*var(--vs-speed,1)*var(--vs-flourish,1))_both]",
            "motion-reduce:animate-none! motion-reduce:[&_path]:animate-none",
          ),
          className,
        )}
        {...props}
      />
    </>
  )
}

function TimelineConnector({ className, ...props }: React.ComponentProps<typeof TimelineConnectorPart>) {
  return (
    <TimelineConnectorPart
      className={withClass(
        cn(
          "overflow-hidden",
          "after:absolute after:inset-0 after:origin-top after:scale-y-0 after:content-['']",
          "after:bg-[color-mix(in_oklch,currentColor_35%,transparent)]",
          "data-[orientation=horizontal]:after:origin-left data-[orientation=horizontal]:after:scale-x-0 data-[orientation=horizontal]:after:scale-y-100",
          "data-complete:after:scale-100",
          "after:transition-[scale] after:delay-[calc(200ms*var(--vs-speed,1)*var(--vs-flourish,1))] after:duration-[calc(600ms*var(--vs-speed,1))] after:ease-house motion-reduce:after:transition-none!",
        ),
        className,
      )}
      {...props}
    />
  )
}

export { TimelineConnector, TimelineItem, TimelineMarker }
