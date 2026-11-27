"use client"

/* Animated drop-in for `@ui-sdk/react/segmented-control`: same parts, same props. Swap the import and
   keep your code. This file adds motion only. Colours, radii, shadows and spacing stay yours. */

import {
  SegmentedControl as SegmentedControlRoot,
  SegmentedControlIndicator as SegmentedControlIndicatorPart,
  SegmentedControlItem as SegmentedControlItemPart,
} from "@ui-sdk/react/segmented-control"
import * as React from "react"

import { cn } from "@workspace/ui/lib/utils"

export * from "@ui-sdk/react/segmented-control"

/* UI SDK accepts a class name or a function of state; keep both working. */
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

/* Stretch, the same recipe as the tabs primitive: every edge of the marker is tracked twice,
   once quickly and once slowly with an 80ms lag, and each edge uses whichever of the two is
   further out. The edge facing the direction of travel leads, the other follows, so the
   marker stretches toward the item you pick and closes up there. The lag and the extra length are
   flourish: at --vs-flourish 0 (Subtle) both edges move together and the marker simply slides. The registered properties
   are inherited, so anything inside the indicator can read the same moving edges. */
const stretchProperties = ["la", "lb", "ra", "rb", "ta", "tb", "ba", "bb"]
  .map((n) => `@property --vs-${n}{syntax:"<length>";inherits:true;initial-value:0px}`)
  .join("")

function SegmentedControlIndicator({
  className,
  ...props
}: React.ComponentProps<typeof SegmentedControlIndicatorPart>) {
  /* Hold the transitions until UI SDK has measured the checked item, so the marker is
     simply there on load instead of sliding in from the corner. */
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
            /* No box while nothing is checked. */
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
