"use client"

import {
  SegmentedControl as SegmentedControlRoot,
  SegmentedControlIndicator as SegmentedControlIndicatorPart,
  SegmentedControlItem as SegmentedControlItemPart,
} from "@ui-sdk/react/segmented-control"
import * as React from "react"

import { cn } from "@workspace/ui/lib/utils"

export * from "@ui-sdk/react/segmented-control"

function withClass<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

function SegmentedControl({ className, ...props }: React.ComponentProps<typeof SegmentedControlRoot>) {
  return <SegmentedControlRoot className={withClass("relative isolate", className)} {...props} />
}

function SegmentedControlItem({ className, ...props }: React.ComponentProps<typeof SegmentedControlItemPart>) {
  return (
    <SegmentedControlItemPart
      className={withClass(
        "transition-[scale] duration-[calc(200ms*var(--vs-speed,1))] ease-pop not-data-disabled:not-data-readonly:active:scale-[calc(1-0.04*var(--vs-flourish,1))] motion-reduce:transition-none!",
        className,
      )}
      {...props}
    />
  )
}

const stretchProperties = ["la", "lb", "ra", "rb", "ta", "tb", "ba", "bb"]
  .map((n) => `@property --vs-${n}{syntax:"<length>";inherits:true;initial-value:0px}`)
  .join("")

function SegmentedControlIndicator({
  className,
  ...props
}: React.ComponentProps<typeof SegmentedControlIndicatorPart>) {
  const [ready, setReady] = React.useState(false)
  React.useEffect(() => {
    const timer = setTimeout(() => setReady(true), 150)
    return () => clearTimeout(timer)
  }, [])

  return (
    <>
      <style href="vs-stretch" precedence="default">
        {stretchProperties}
      </style>
      <SegmentedControlIndicatorPart
        data-ready={ready || undefined}
        className={withClass(
          cn(
            "pointer-events-none absolute",
            "[[data-slot=segmented-control]:not(:has([data-checked]))>&]:invisible",
            "[--vs-la:var(--segmented-control-indicator-left,0px)] [--vs-lb:var(--segmented-control-indicator-left,0px)]",
            "[--vs-ra:var(--segmented-control-indicator-right,0px)] [--vs-rb:var(--segmented-control-indicator-right,0px)]",
            "[--vs-ta:var(--segmented-control-indicator-top,0px)] [--vs-tb:var(--segmented-control-indicator-top,0px)]",
            "[--vs-ba:var(--segmented-control-indicator-bottom,0px)] [--vs-bb:var(--segmented-control-indicator-bottom,0px)]",
            "top-[min(var(--vs-ta),var(--vs-tb))] right-[min(var(--vs-ra),var(--vs-rb))] bottom-[min(var(--vs-ba),var(--vs-bb))] left-[min(var(--vs-la),var(--vs-lb))]",
            "motion-reduce:transition-none! data-ready:[transition:--vs-la_calc(260ms*var(--vs-speed,1))_var(--ease-house),--vs-ra_calc(260ms*var(--vs-speed,1))_var(--ease-house),--vs-ta_calc(260ms*var(--vs-speed,1))_var(--ease-house),--vs-ba_calc(260ms*var(--vs-speed,1))_var(--ease-house),--vs-lb_calc((260ms+120ms*var(--vs-flourish,1))*var(--vs-speed,1))_var(--ease-house)_calc(80ms*var(--vs-flourish,1)*var(--vs-speed,1)),--vs-rb_calc((260ms+120ms*var(--vs-flourish,1))*var(--vs-speed,1))_var(--ease-house)_calc(80ms*var(--vs-flourish,1)*var(--vs-speed,1)),--vs-tb_calc((260ms+120ms*var(--vs-flourish,1))*var(--vs-speed,1))_var(--ease-house)_calc(80ms*var(--vs-flourish,1)*var(--vs-speed,1)),--vs-bb_calc((260ms+120ms*var(--vs-flourish,1))*var(--vs-speed,1))_var(--ease-house)_calc(80ms*var(--vs-flourish,1)*var(--vs-speed,1))]",
            "motion-reduce:[transition:none]!",
          ),
          className,
        )}
        {...props}
      />
    </>
  )
}

export { SegmentedControl, SegmentedControlIndicator, SegmentedControlItem }
