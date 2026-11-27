"use client"

import type { StateOf } from "@ui-sdk/core"
import { createParts, type PartProps, usePart, usePrimitive } from "@ui-sdk/react/primitive"
import * as React from "react"

import { stat, statGroup, type StatOptions } from "@workspace/ui/components/voxshield/core/stat-core"
import { withClass } from "@workspace/ui/lib/class-name"
import { Roll } from "@workspace/ui/lib/roll"
import { cn } from "@workspace/ui/lib/utils"

type StatPart<Slot extends "root" | "label" | "value" | "delta" | "comparison" | "icon" | "chart", Tag extends keyof React.JSX.IntrinsicElements = "div"> = PartProps<Tag, StateOf<typeof stat, Slot>>

const keyframes = "@keyframes vs-stat-part{from{opacity:0;translate:0 10px;filter:blur(5px)}}"

const partMotion = cn(
  "animate-[vs-stat-part_calc(560ms*var(--vs-speed,1)*var(--vs-flourish,1))_var(--ease-spring)_backwards] motion-reduce:animate-none",
  "[animation-delay:calc((calc(40ms*var(--vs-speed,1))+(min(sibling-index(),8)-1)*calc(60ms*var(--vs-speed,1)))*var(--vs-flourish,1))]",
  "transition-[color,background-color,opacity,filter] duration-[calc(420ms*var(--vs-speed,1))] ease-house",
  "[transition-delay:calc((min(sibling-index(),8)-1)*calc(50ms*var(--vs-speed,1))*var(--vs-flourish,1))] data-loading:[transition-delay:0ms]",
  "motion-reduce:transition-none",
)

type StatProps = StatOptions & Omit<StatPart<"root">, keyof StatOptions>

function Stat({ label, value, formatValue, delta, formatDelta, downIsGood, flatThreshold, loading, className, children, ...props }: StatProps) {
  const handle = usePrimitive(stat, { label, value, formatValue, delta, formatDelta, downIsGood, flatThreshold, loading })
  return (
    <>
      <style href="vs-stat" precedence="default">
        {keyframes}
      </style>
      {usePart(
        handle,
        "root",
        {},
        {
          ...props,
          className: withClass("group/stat relative min-w-0", className),
          children: children ?? (
            <>
              <StatLabel />
              <StatValue />
              <StatDelta />
            </>
          ),
        },
        "div",
      )}
    </>
  )
}

function StatLabel({ className, children, ...props }: StatPart<"label">) {
  return usePart(stat, "label", {}, { ...props, className: withClass(partMotion, className), children: children ?? ((state) => state.label) }, "div")
}

function StatValue({ className, children, ...props }: StatPart<"value">) {
  return usePart(stat, "value", {}, { ...props, className: withClass(partMotion, className), children: children ?? ((state) => <Roll duration={560} stagger={18} text={state.text} />) }, "div")
}

function StatDelta({ className, children, ...props }: StatPart<"delta">) {
  return usePart(
    stat,
    "delta",
    {},
    {
      ...props,
      className: withClass(partMotion, className),
      children:
        children ??
        ((state) => (
          <>
            <span className="sr-only">{state.words}</span>
            <span aria-hidden>{state.trend === "up" ? "+" : state.trend === "down" ? "−" : ""}</span>
            <span aria-hidden>
              <Roll duration={560} stagger={18} text={state.text} />
            </span>
          </>
        )),
    },
    "div",
  )
}

function StatComparison({ className, ...props }: StatPart<"comparison">) {
  return usePart(stat, "comparison", {}, { ...props, className: withClass(partMotion, className) }, "div")
}

function StatIcon({ className, ...props }: StatPart<"icon">) {
  return usePart(stat, "icon", {}, { ...props, className: withClass(partMotion, className) }, "div")
}

function StatChart({ className, ...props }: StatPart<"chart">) {
  return usePart(stat, "chart", {}, { ...props, className: withClass(partMotion, className) }, "div")
}

const group = createParts(statGroup, { root: "div", grid: "div" })

function StatGroup({ className, children, gridClassName, ...props }: React.ComponentProps<typeof group.Root> & { gridClassName?: string }) {
  return (
    <group.Root className={withClass("relative min-w-0", className)} {...props}>
      <group.Grid className={cn("grid", gridClassName)}>{children as React.ReactNode}</group.Grid>
    </group.Root>
  )
}

export { Roll, Stat, StatChart, StatComparison, StatDelta, StatGroup, StatIcon, StatLabel, type StatProps, StatValue }
export { defaultFormatDelta, type StatTone, type StatTrend } from "@workspace/ui/components/voxshield/core/stat-core"
