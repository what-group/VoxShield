"use client"

import { DateInput as DateInputRoot, DateInputSegment as DateInputSegmentPart } from "@ui-sdk/react/date-input"
import * as React from "react"

import { cn } from "@workspace/ui/lib/utils"

function withClass<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

export * from "@ui-sdk/react/date-input"

function DateInput({ className, children, ...props }: React.ComponentProps<typeof DateInputRoot>) {
  return (
    <DateInputRoot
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
          state.segments.map((segment) => <DateInputSegment key={segment.key} segment={segment} />))}
    </DateInputRoot>
  )
}

function DateInputSegment({ className, ...props }: React.ComponentProps<typeof DateInputSegmentPart>) {
  return <DateInputSegmentPart className={withClass("first:[anchor-name:--vs-seg-rest] focus:[anchor-name:--vs-seg] first:focus:[anchor-name:--vs-seg,--vs-seg-rest]", className)} {...props} />
}

export { DateInput, DateInputSegment }
