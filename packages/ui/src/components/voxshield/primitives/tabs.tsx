"use client"

/* Animated drop-in for `@ui-sdk/react/tabs`: same parts, same props. Swap the import and keep your code.
   This file adds motion only. Colours, radii, shadows and spacing stay yours. */

import {
  TabsIndicator as TabsIndicatorPart,
  TabsList as TabsListPart,
  TabsPanel as TabsPanelPart,
  TabsTab as TabsTabPart,
} from "@ui-sdk/react/tabs"
import * as React from "react"

import { cn } from "@workspace/ui/lib/utils"

/* UI SDK accepts a class name or a function of state; keep both working. */
function withClass<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

export * from "@ui-sdk/react/tabs"

function TabsList({ className, ...props }: React.ComponentProps<typeof TabsListPart>) {
  return <TabsListPart className={withClass("relative isolate", className)} {...props} />
}

function TabsTab({ className, ...props }: React.ComponentProps<typeof TabsTabPart>) {
  return (
    <TabsTabPart
      className={withClass("transition-[scale] duration-[calc(150ms*var(--vs-speed,1))] ease-spring active:scale-[calc(1-0.04*var(--vs-flourish,1))] motion-reduce:transition-none!", className)}
      {...props}
    />
  )
}

/* Stretch: every edge of the marker is tracked twice, once quickly and once slowly with a
   70ms lag. Each edge then uses whichever of the two is further out, so the edge facing the
   direction of travel leads and the opposite edge follows: the marker stretches toward where
   it is going, then closes up. (No spring here: an overshoot would push it out of its track.) The lag
   and the extra length are flourish: at --vs-flourish 0 (Subtle) both edges move together and the
   marker simply slides. It needs no direction attribute, so it is right on the
   first move and in both directions. The registered properties are inherited, so anything
   inside the indicator can read the same moving edges. */
const stretchProperties = ["la", "lb", "ra", "rb", "ta", "tb", "ba", "bb"]
  .map((n) => `@property --vs-${n}{syntax:"<length>";inherits:true;initial-value:0px}`)
  .join("")

function TabsIndicator({ className, ...props }: React.ComponentProps<typeof TabsIndicatorPart>) {
  /* Hold the transitions until UI SDK has measured the first tab, so the marker
     is simply there on load instead of sliding in from the corner. */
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
      <TabsIndicatorPart
        data-ready={ready || undefined}
        className={withClass(
          cn(
            "pointer-events-none absolute",
            "[--vs-la:var(--active-tab-left,0px)] [--vs-lb:var(--active-tab-left,0px)] [--vs-ra:var(--active-tab-right,0px)] [--vs-rb:var(--active-tab-right,0px)]",
            "[--vs-ba:var(--active-tab-bottom,0px)] [--vs-bb:var(--active-tab-bottom,0px)] [--vs-ta:var(--active-tab-top,0px)] [--vs-tb:var(--active-tab-top,0px)]",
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

/* Optional: put the panels inside TabsPanels and the one leaving overlaps the one
   arriving. Without it, the old panel leaves at once and the new one still animates in. */
function TabsPanels({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="tabs-panels" className={cn("group/panels grid min-w-0", className)} {...props} />
}

function TabsPanel({ className, ...props }: React.ComponentProps<typeof TabsPanelPart>) {
  return (
    <TabsPanelPart
      className={withClass(
        cn(
          "transition-[opacity,translate,filter] duration-[calc(460ms*var(--vs-speed,1))] ease-spring",
          "data-starting-style:opacity-0 data-starting-style:blur-[calc(6px*var(--vs-flourish,1))]",
          "data-[activation-direction=right]:data-starting-style:translate-x-[calc(2rem*var(--vs-flourish,1))] data-[activation-direction=left]:data-starting-style:-translate-x-[calc(2rem*var(--vs-flourish,1))]",
          "data-[activation-direction=down]:data-starting-style:translate-y-[calc(1.5rem*var(--vs-flourish,1))] data-[activation-direction=up]:data-starting-style:-translate-y-[calc(1.5rem*var(--vs-flourish,1))]",
          "data-ending-style:hidden",
          "group-data-[slot=tabs-panels]/panels:[grid-area:1/1] group-data-[slot=tabs-panels]/panels:data-ending-style:block",
          "data-ending-style:opacity-0 data-ending-style:blur-[calc(6px*var(--vs-flourish,1))] data-ending-style:duration-[calc(200ms*var(--vs-speed,1))] data-ending-style:ease-house",
          "data-[activation-direction=right]:data-ending-style:-translate-x-[calc(1.5rem*var(--vs-flourish,1))] data-[activation-direction=left]:data-ending-style:translate-x-[calc(1.5rem*var(--vs-flourish,1))]",
          "data-[activation-direction=down]:data-ending-style:-translate-y-[calc(1rem*var(--vs-flourish,1))] data-[activation-direction=up]:data-ending-style:translate-y-[calc(1rem*var(--vs-flourish,1))]",
          "motion-reduce:transition-none!",
        ),
        className,
      )}
      {...props}
    />
  )
}

export { TabsIndicator, TabsList, TabsPanel, TabsPanels, TabsTab }
