"use client"

import type { StateOf } from "@ui-sdk/core"
import { createParts, type PartProps, usePart, usePrimitive } from "@ui-sdk/react/primitive"
import * as React from "react"

import { stat, statGroup, type StatOptions } from "@workspace/ui/components/voxshield/core/stat-core"
import { cn } from "@workspace/ui/lib/utils"

type StatPart<Slot extends "root" | "label" | "value" | "delta" | "comparison" | "icon" | "chart", Tag extends keyof React.JSX.IntrinsicElements = "div"> = PartProps<Tag, StateOf<typeof stat, Slot>>

function withClass<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

function Roll({ text, className }: { text: string; className?: string }) {
  const chars = text.split("")
  return (
    <>
      <span className="sr-only">{text}</span>
      <span data-roll="" aria-hidden className={cn("inline-flex h-[1lh] overflow-hidden whitespace-pre tabular-nums", className)}>
        {chars.map((c, i) => {
          const key = chars.length - i
          return /\d/.test(c) ? (
            <span
              key={key}
              style={{ "--d": Number(c), "--k": key } as React.CSSProperties}
              className="flex flex-col transition-[translate] duration-[calc(560ms*var(--vs-speed,1)*var(--vs-flourish,1))] ease-spring [transition-delay:calc(min(var(--k),8)*calc(18ms*var(--vs-speed,1))*var(--vs-flourish,1))] [translate:0_calc(var(--d)*-1lh)] motion-reduce:transition-none!"
            >
              {Array.from({ length: 10 }, (_, d) => (
                <span key={d} className="h-[1lh]">
                  {d}
                </span>
              ))}
            </span>
          ) : (
            <span key={key}>{c}</span>
          )
        })}
      </span>
    </>
  )
}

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
  return usePart(stat, "value", {}, { ...props, className: withClass(partMotion, className), children: children ?? ((state) => <Roll text={state.text} />) }, "div")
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
              <Roll text={state.text} />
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
