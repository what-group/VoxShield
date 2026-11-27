"use client"

import type { SlotName, StateOf } from "@ui-sdk/core"
import { type PartProps, usePart, usePrimitive } from "@ui-sdk/react/primitive"
import * as React from "react"

import { sparkline, type SparklineOptions } from "@workspace/ui/components/voxshield/core/sparkline-core"
import { cn } from "@workspace/ui/lib/utils"

type SparklinePart<Slot extends SlotName<typeof sparkline>, Tag extends keyof React.JSX.IntrinsicElements = "div"> = PartProps<Tag, StateOf<typeof sparkline, Slot>>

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
              style={{ "--d": Number(c) } as React.CSSProperties}
              className="flex flex-col transition-[translate] duration-[calc(480ms*var(--vs-speed,1)*var(--vs-flourish,1))] ease-spring [translate:0_calc(var(--d)*-1lh)] motion-reduce:transition-none!"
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

type SparklineProps = SparklineOptions & Omit<SparklinePart<"root">, keyof SparklineOptions>

function Sparkline({
  data,
  labels,
  type,
  curve,
  label,
  period,
  formatValue,
  downIsGood,
  flatThreshold,
  reference,
  extremes,
  includeZero,
  activeIndex,
  defaultActiveIndex,
  onActiveIndexChange,
  className,
  children,
  ...props
}: SparklineProps) {
  const handle = usePrimitive(sparkline, {
    data,
    labels,
    type,
    curve,
    label,
    period,
    formatValue,
    downIsGood,
    flatThreshold,
    reference,
    extremes,
    includeZero,
    activeIndex,
    defaultActiveIndex,
    onActiveIndexChange,
  })
  return usePart(
    handle,
    "root",
    {},
    {
      ...props,
      className: withClass("group/sparkline relative isolate block min-w-0", className),
      children: children ?? <SparklinePlot />,
    },
    "div",
  )
}

function SparklinePlot({ className, children, ...props }: SparklinePart<"plot">) {
  return usePart(
    sparkline,
    "plot",
    {},
    {
      ...props,
      className: withClass("absolute inset-[var(--sparkline-inset,4px)] touch-pan-y", className),
      children: (state) => (
        <>
          {typeof children === "function"
            ? children(state)
            : (children ?? (
                <>
                  <SparklineReference />
                  <SparklineCursor />
                  {state.type === "bar" ? <SparklineBars count={state.count} /> : <SparklineSvg />}
                  <SparklineExtreme value="max" />
                  <SparklineExtreme value="min" />
                  <SparklineMarker />
                  <SparklineEnd />
                  <SparklineReadout />
                </>
              ))}
          <SparklinePoints />
        </>
      ),
    },
    "div",
  )
}

const lineMotion = cn(
  "fill-none [d:var(--sparkline-path)] [vector-effect:non-scaling-stroke]",
  "[clip-path:inset(-50%_-6%_-50%_-6%)] starting:[clip-path:inset(-50%_106%_-50%_-6%)]",
  `[transition:d_calc(720ms*var(--vs-speed,1))_var(--ease-spring),clip-path_calc(900ms*var(--vs-speed,1)*var(--vs-flourish,1))_var(--ease-house)]`,
  "motion-reduce:transition-none",
)

function SparklineSvg({ className, children, ...props }: SparklinePart<"svg", "svg">) {
  const id = React.useId().replace(/[^\w-]/g, "")
  return usePart(
    sparkline,
    "svg",
    {},
    {
      ...props,
      className: withClass("pointer-events-none absolute inset-0 size-full overflow-visible", className),
      children: children ?? (
        <>
          <defs>
            <linearGradient id={`${id}-fill`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" style={{ stopColor: "var(--sparkline-tone,currentColor)", stopOpacity: "var(--sparkline-fill-top,0.24)" }} />
              <stop offset="1" style={{ stopColor: "var(--sparkline-tone,currentColor)", stopOpacity: "var(--sparkline-fill-bottom,0)" }} />
            </linearGradient>
          </defs>
          <SparklineArea fill={`url(#${id}-fill)`} />
          <SparklineLine />
        </>
      ),
    },
    "svg",
  )
}

function SparklineLine({ className, ...props }: SparklinePart<"line", "path">) {
  return usePart(sparkline, "line", {}, { ...props, className: withClass(lineMotion, className) }, "path")
}

function SparklineArea({ className, ...props }: SparklinePart<"area", "path">) {
  return usePart(sparkline, "area", {}, { ...props, className: withClass(lineMotion.replace("fill-none ", ""), className) }, "path")
}

const barMotion = cn(
  "absolute left-[calc(var(--sparkline-x)*1%)] w-[calc(var(--sparkline-w)*1%)] bottom-[calc(var(--sparkline-y)*1%)] h-[calc(var(--sparkline-h)*1%)] starting:h-[calc(var(--sparkline-h)*1%*(1-var(--vs-flourish,1)))]",
  "data-negative:bottom-auto data-negative:top-[calc((100-var(--sparkline-y)-var(--sparkline-h))*1%)]",
  "data-dim:opacity-45",
  `transition-[left,width,bottom,top,height,opacity] duration-[calc(640ms*var(--vs-speed,1))] ease-spring`,
  `[transition-delay:calc(var(--sparkline-i,0)*calc(520ms*var(--vs-speed,1)*var(--vs-flourish,1))/var(--sparkline-n,1)),calc(var(--sparkline-i,0)*calc(520ms*var(--vs-speed,1)*var(--vs-flourish,1))/var(--sparkline-n,1)),calc(var(--sparkline-i,0)*calc(520ms*var(--vs-speed,1)*var(--vs-flourish,1))/var(--sparkline-n,1)),calc(var(--sparkline-i,0)*calc(520ms*var(--vs-speed,1)*var(--vs-flourish,1))/var(--sparkline-n,1)),calc(var(--sparkline-i,0)*calc(520ms*var(--vs-speed,1)*var(--vs-flourish,1))/var(--sparkline-n,1)),0ms]`,
  "motion-reduce:transition-none",
)

function SparklineBars({ count, className, ...props }: { count: number } & React.ComponentProps<"div">) {
  return (
    <div aria-hidden className={cn("pointer-events-none absolute inset-0", className)} style={{ "--sparkline-n": Math.max(1, count) } as React.CSSProperties} {...props}>
      {Array.from({ length: count }, (_, i) => (
        <SparklineBar key={i} value={String(i)} />
      ))}
    </div>
  )
}

function SparklineBar({ value, className, ...props }: { value: string } & Omit<SparklinePart<"bar">, "value">) {
  return usePart(sparkline, "bar", { value }, { ...props, className: withClass(barMotion, className) }, "div")
}

const pointBox = "absolute left-[calc(var(--sparkline-x)*1%)] top-[calc(var(--sparkline-y)*1%)] -translate-1/2"
const follow = `[transition:left_calc(720ms*var(--vs-speed,1))_var(--ease-spring),top_calc(720ms*var(--vs-speed,1))_var(--ease-spring),scale_calc(360ms*var(--vs-speed,1))_var(--ease-pop),opacity_calc(200ms*var(--vs-speed,1))_var(--ease-house)]`

function SparklineReference({ className, ...props }: SparklinePart<"reference">) {
  return usePart(
    sparkline,
    "reference",
    {},
    {
      ...props,
      className: withClass(
        cn(
          "pointer-events-none absolute inset-x-0 top-[calc(var(--sparkline-y)*1%)] h-0 starting:opacity-[calc(1-var(--vs-flourish,1))]",
          `[transition:top_calc(720ms*var(--vs-speed,1))_var(--ease-spring),opacity_calc(400ms*var(--vs-speed,1))_var(--ease-house)] motion-reduce:transition-none`,
        ),
        className,
      ),
    },
    "div",
  )
}

function SparklineExtreme({ value, className, ...props }: { value: "max" | "min" } & Omit<SparklinePart<"extreme">, "value">) {
  return usePart(
    sparkline,
    "extreme",
    { value },
    {
      ...props,
      className: withClass(
        cn(
          pointBox,
          "pointer-events-none size-[var(--sparkline-dot,6px)] starting:scale-[calc(1-var(--vs-flourish,1))] starting:opacity-[calc(1-var(--vs-flourish,1))]",
          follow,
          `[transition-delay:0ms,0ms,calc(760ms*var(--vs-speed,1)*var(--vs-flourish,1)),calc(760ms*var(--vs-speed,1)*var(--vs-flourish,1))] motion-reduce:transition-none`,
        ),
        className,
      ),
    },
    "div",
  )
}

function SparklineEnd({ className, ...props }: SparklinePart<"end">) {
  return usePart(
    sparkline,
    "end",
    {},
    {
      ...props,
      className: withClass(
        cn(
          pointBox,
          "pointer-events-none size-[var(--sparkline-dot,6px)] starting:scale-[calc(1-var(--vs-flourish,1))] starting:opacity-[calc(1-var(--vs-flourish,1))] data-[type=bar]:hidden",
          "group-data-active/sparkline:scale-75 group-data-active/sparkline:opacity-50",
          follow,
          `[transition-delay:0ms,0ms,calc(820ms*var(--vs-speed,1)*var(--vs-flourish,1)),calc(820ms*var(--vs-speed,1)*var(--vs-flourish,1))] motion-reduce:transition-none`,
        ),
        className,
      ),
    },
    "div",
  )
}

const glide = `[transition:left_calc(320ms*var(--vs-speed,1))_var(--ease-spring),top_calc(320ms*var(--vs-speed,1))_var(--ease-spring),translate_calc(320ms*var(--vs-speed,1))_var(--ease-spring),scale_calc(300ms*var(--vs-speed,1))_var(--ease-pop),opacity_calc(160ms*var(--vs-speed,1))_var(--ease-house)]`

function SparklineCursor({ className, ...props }: SparklinePart<"cursor">) {
  return usePart(
    sparkline,
    "cursor",
    {},
    {
      ...props,
      className: withClass(
        cn("pointer-events-none absolute inset-y-0 left-[calc(var(--sparkline-x)*1%)] w-px -translate-x-1/2 opacity-0 data-open:opacity-100", glide, "motion-reduce:transition-none"),
        className,
      ),
    },
    "div",
  )
}

function SparklineMarker({ className, ...props }: SparklinePart<"marker">) {
  return usePart(
    sparkline,
    "marker",
    {},
    {
      ...props,
      className: withClass(
        cn(pointBox, "pointer-events-none size-[calc(var(--sparkline-dot,6px)+2px)] scale-[calc(0.95-0.55*var(--vs-flourish,1))] opacity-0 data-open:scale-100 data-open:opacity-100", glide, "motion-reduce:transition-none"),
        className,
      ),
    },
    "div",
  )
}

function SparklineReadout({ className, children, ...props }: SparklinePart<"readout">) {
  return usePart(
    sparkline,
    "readout",
    {},
    {
      ...props,
      className: withClass(
        cn(
          "pointer-events-none absolute bottom-[calc(100%+var(--sparkline-inset,4px)+6px)] left-[calc(var(--sparkline-x)*1%)] z-10 w-max",
          "[translate:-50%_0] data-[side=left]:[translate:calc(-100%+10px)_0] data-[side=right]:[translate:-10px_0]",
          "origin-bottom scale-[calc(0.95-0.25*var(--vs-flourish,1))] opacity-0 data-open:scale-100 data-open:opacity-100",
          glide,
          "motion-reduce:transition-none",
        ),
        className,
      ),
      children:
        children ??
        ((state) => (
          <>
            {state.label ? <span data-readout-label="">{state.label}</span> : null}
            <Roll text={state.text} />
          </>
        )),
    },
    "div",
  )
}

function SparklinePoints({ className, ...props }: SparklinePart<"points">) {
  return usePart(
    sparkline,
    "points",
    {},
    {
      ...props,
      className: withClass("absolute inset-0 outline-none", className),
      children: (state) => state.keys.map((key) => <SparklinePoint key={key} value={key} />),
    },
    "div",
  )
}

function SparklinePoint({ value, className, ...props }: { value: string } & Omit<SparklinePart<"point">, "value">) {
  return usePart(
    sparkline,
    "point",
    { value },
    { ...props, className: withClass("absolute inset-y-0 left-[calc(var(--sparkline-x)*1%)] w-[calc(var(--sparkline-w)*1%)] outline-none", className) },
    "div",
  )
}

export {
  Roll,
  Sparkline,
  SparklineArea,
  SparklineBar,
  SparklineBars,
  SparklineCursor,
  SparklineEnd,
  SparklineExtreme,
  SparklineLine,
  SparklineMarker,
  SparklinePlot,
  SparklinePoint,
  SparklinePoints,
  type SparklineProps,
  SparklineReadout,
  SparklineReference,
  SparklineSvg,
}
export { percent, type SparklineCurve, type SparklineTone, type SparklineTrend, type SparklineType } from "@workspace/ui/components/voxshield/core/sparkline-core"
