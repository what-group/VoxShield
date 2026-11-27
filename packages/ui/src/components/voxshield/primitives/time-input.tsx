"use client"

import { TimeInput as TimeInputRoot, TimeInputSegment as TimeInputSegmentPart } from "@ui-sdk/react/time-input"
import * as React from "react"

import { cn } from "@workspace/ui/lib/utils"

function withClass<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

export * from "@ui-sdk/react/time-input"

function TimeInput({ className, children, ...props }: React.ComponentProps<typeof TimeInputRoot>) {
  return (
    <TimeInputRoot
      className={withClass(
        cn(
          "relative isolate [anchor-scope:--vs-seg,--vs-seg-rest]",
          "before:pointer-events-none before:absolute before:-z-10 before:opacity-0 before:content-[''] before:[position-anchor:--vs-seg]",
          "before:bg-[color-mix(in_oklch,currentColor_9%,transparent)]",
          "before:top-[anchor(--vs-seg_top,anchor(--vs-seg-rest_top))] before:right-[anchor(--vs-seg_right,anchor(--vs-seg-rest_right))]",
          "before:bottom-[anchor(--vs-seg_bottom,anchor(--vs-seg-rest_bottom))] before:left-[anchor(--vs-seg_left,anchor(--vs-seg-rest_left))]",
          "before:[transition:top_calc(280ms*var(--vs-speed,1))_var(--ease-spring),right_calc(280ms*var(--vs-speed,1))_var(--ease-spring),bottom_calc(280ms*var(--vs-speed,1))_var(--ease-spring),left_calc(280ms*var(--vs-speed,1))_var(--ease-spring),opacity_calc(160ms*var(--vs-speed,1))_var(--ease-house)]",
          "has-[input:focus]:before:opacity-100 motion-reduce:before:[transition:none]!",
        ),
        className,
      )}
      {...props}
    >
      {children ??
        ((state) =>
          state.segments.map((segment) => <TimeInputSegment key={segment.key} segment={segment} />))}
    </TimeInputRoot>
  )
}

function TimeInputSegment({ className, ...props }: React.ComponentProps<typeof TimeInputSegmentPart>) {
  return <TimeInputSegmentPart className={withClass("first:[anchor-name:--vs-seg-rest] focus:[anchor-name:--vs-seg] first:focus:[anchor-name:--vs-seg,--vs-seg-rest]", className)} {...props} />
}

export { TimeInput, TimeInputSegment }
