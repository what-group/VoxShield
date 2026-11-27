"use client"

import type { SlotName, StateOf } from "@ui-sdk/core"
import { type PartProps, usePart, usePrimitive } from "@ui-sdk/react/primitive"
import * as React from "react"

import { chart, type ChartOptions } from "@workspace/ui/components/voxshield/core/chart-core"
import { cn } from "@workspace/ui/lib/utils"

type ChartPart<Slot extends SlotName<typeof chart>, Tag extends keyof React.JSX.IntrinsicElements = "div"> = PartProps<Tag, StateOf<typeof chart, Slot>>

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
              className="flex flex-col transition-[translate] duration-[calc(520ms*var(--vs-speed,1)*var(--vs-flourish,1))] ease-spring [translate:0_calc(var(--d)*-1lh)] motion-reduce:transition-none!"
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

const rootLayout = cn(
  "group/chart relative grid min-w-0 grid-cols-[auto_minmax(0,1fr)] grid-rows-[auto_minmax(0,1fr)_auto_auto]",
  "[grid-template-areas:'top_top'_'y_plot'_'._x'_'bottom_bottom']",
)

type ChartProps = ChartOptions & Omit<ChartPart<"root", "figure">, keyof ChartOptions>

function Chart({
  data,
  config,
  categoryKey,
  type,
  stacked,
  orientation,
  curve,
  categoryGap,
  innerRadius,
  padAngle,
  dots,
  formatValue,
  formatTick,
  formatCategory,
  activeIndex,
  defaultActiveIndex,
  onActiveIndexChange,
  hiddenSeries,
  defaultHiddenSeries,
  onHiddenSeriesChange,
  className,
  children,
  ...props
}: ChartProps) {
  const handle = usePrimitive(chart, {
    data,
    config,
    categoryKey,
    type,
    stacked,
    orientation,
    curve,
    categoryGap,
    innerRadius,
    padAngle,
    dots,
    formatValue,
    formatTick,
    formatCategory,
    activeIndex,
    defaultActiveIndex,
    onActiveIndexChange,
    hiddenSeries,
    defaultHiddenSeries,
    onHiddenSeriesChange,
  })
  return usePart(
    handle,
    "root",
    {},
    {
      ...props,
      className: withClass(rootLayout, className),
      children: (state) => (
        <>
          {typeof children === "function"
            ? children(state)
            : (children ?? (
                <>
                  {state.radial || state.series.length > 1 ? <ChartLegend /> : null}
                  <ChartYAxis />
                  <ChartPlot />
                  <ChartXAxis />
                </>
              ))}
          <ChartTable />
        </>
      ),
    },
    "figure",
  )
}

function ChartPlot({ className, children, ...props }: ChartPart<"plot">) {
  return usePart(
    chart,
    "plot",
    {},
    {
      ...props,
      className: withClass("relative min-h-0 min-w-0 [grid-area:plot] [container-type:size] touch-pan-y", className),
      children: (state) => (
        <>
          {typeof children === "function" ? children(state) : (children ?? (
            <>
              <ChartGrid />
              <ChartCursor />
              <ChartMarks />
              <ChartCenter />
              <ChartTooltip />
            </>
          ))}
          <ChartPoints />
        </>
      ),
    },
    "div",
  )
}

const glide = `transition-[top,left,opacity] duration-[calc(560ms*var(--vs-speed,1))] ease-spring motion-reduce:transition-none`

function ChartGrid({ className, ...props }: ChartPart<"grid">) {
  return usePart(
    chart,
    "grid",
    {},
    {
      ...props,
      className: withClass("pointer-events-none absolute inset-0", className),
      children: (state) => state.ticks.map((key) => <ChartGridLine key={key} value={key} />),
    },
    "div",
  )
}

function ChartGridLine({ value, className, ...props }: { value: string } & Omit<ChartPart<"grid-line">, "value">) {
  return usePart(
    chart,
    "grid-line",
    { value },
    {
      ...props,
      className: withClass(
        cn(
          "absolute inset-x-0 top-[calc(var(--chart-pos)*1%)] h-0",
          "group-data-[orientation=horizontal]/chart:group-data-[type=bar]/chart:inset-x-auto group-data-[orientation=horizontal]/chart:group-data-[type=bar]/chart:inset-y-0 group-data-[orientation=horizontal]/chart:group-data-[type=bar]/chart:top-0 group-data-[orientation=horizontal]/chart:group-data-[type=bar]/chart:left-[calc(var(--chart-pos)*1%)] group-data-[orientation=horizontal]/chart:group-data-[type=bar]/chart:h-auto group-data-[orientation=horizontal]/chart:group-data-[type=bar]/chart:w-0",
          glide,
          "starting:opacity-0",
        ),
        className,
      ),
    },
    "div",
  )
}

function axis(slot: "x-axis" | "y-axis", area: string) {
  return function ChartAxis({ className, ...props }: ChartPart<typeof slot>) {
    const which = slot === "x-axis" ? "x" : "y"
    return usePart(
      chart,
      slot,
      {},
      {
        ...props,
        className: withClass(cn("relative grid min-h-0 min-w-0", area), className),
        children: (state) => state.ticks.map((tick) => <ChartTick key={tick.key} value={tick.key} axis={which} />),
      },
      "div",
    )
  }
}

const ChartXAxis = axis("x-axis", "[grid-area:x]")
const ChartYAxis = axis("y-axis", "[grid-area:y]")

function ChartTick({ value, axis, className, children, ...props }: { value: string; axis: "x" | "y" } & Omit<ChartPart<"tick">, "value">) {
  return usePart(
    chart,
    "tick",
    { value, axis },
    {
      ...props,
      className: withClass(
        cn(
          "relative [grid-area:1/1] whitespace-nowrap",
          "data-[axis=x]:justify-self-start data-[axis=x]:left-[calc(var(--chart-pos)*1%)] data-[axis=x]:[translate:-50%_0]",
          "data-[axis=y]:self-start data-[axis=y]:top-[calc(var(--chart-pos)*1%)] data-[axis=y]:[translate:0_-50%]",
          "data-hidden:opacity-0",
          glide,
          "starting:opacity-0",
        ),
        className,
      ),
      children: children ?? ((state) => (axis === "y" || /\d/.test(state.label) ? <Roll text={state.label} /> : state.label)),
    },
    "span",
  )
}

function ChartCursor({ className, ...props }: ChartPart<"cursor">) {
  return usePart(
    chart,
    "cursor",
    {},
    {
      ...props,
      className: withClass(
        cn(
          "pointer-events-none absolute opacity-0 data-open:opacity-100",
          "inset-y-0 left-[calc(var(--chart-x)*1%)] w-[calc(var(--chart-w)*1%)]",
          "group-data-[orientation=horizontal]/chart:group-data-[type=bar]/chart:inset-x-0 group-data-[orientation=horizontal]/chart:group-data-[type=bar]/chart:inset-y-auto group-data-[orientation=horizontal]/chart:group-data-[type=bar]/chart:top-[calc(var(--chart-x)*1%)] group-data-[orientation=horizontal]/chart:group-data-[type=bar]/chart:h-[calc(var(--chart-w)*1%)] group-data-[orientation=horizontal]/chart:group-data-[type=bar]/chart:w-auto",
          "group-data-[type=line]/chart:left-[calc(var(--chart-c)*1%)] group-data-[type=line]/chart:w-px group-data-[type=area]/chart:left-[calc(var(--chart-c)*1%)] group-data-[type=area]/chart:w-px",
          `[transition:left_calc(380ms*var(--vs-speed,1))_var(--ease-spring),top_calc(380ms*var(--vs-speed,1))_var(--ease-spring),width_calc(380ms*var(--vs-speed,1))_var(--ease-spring),height_calc(380ms*var(--vs-speed,1))_var(--ease-spring),opacity_calc(200ms*var(--vs-speed,1))_var(--ease-house)]`,
          "motion-reduce:transition-none",
        ),
        className,
      ),
    },
    "div",
  )
}

const barMotion = cn(
  "absolute",
  "left-[calc(var(--chart-x)*1%+min(var(--chart-bar-gap,4px),var(--chart-w)*0.3%)/2)] w-[max(0px,calc(var(--chart-w)*1%-min(var(--chart-bar-gap,4px),var(--chart-w)*0.3%)))]",
  "bottom-[calc(var(--chart-y)*1%)] h-[calc(var(--chart-h)*1%)] starting:h-[calc(var(--chart-h)*1%*(1-var(--vs-flourish,1)))]",
  "data-negative:bottom-auto data-negative:top-[calc((100-var(--chart-y)-var(--chart-h))*1%)]",
  "group-data-[orientation=horizontal]/chart:bottom-auto group-data-[orientation=horizontal]/chart:top-[calc(var(--chart-y)*1%+min(var(--chart-bar-gap,4px),var(--chart-h)*0.3%)/2)] group-data-[orientation=horizontal]/chart:h-[max(0px,calc(var(--chart-h)*1%-min(var(--chart-bar-gap,4px),var(--chart-h)*0.3%)))]",
  "group-data-[orientation=horizontal]/chart:left-[calc(var(--chart-x)*1%)] group-data-[orientation=horizontal]/chart:w-[calc(var(--chart-w)*1%)] group-data-[orientation=horizontal]/chart:starting:w-[calc(var(--chart-w)*1%*(1-var(--vs-flourish,1)))] group-data-[orientation=horizontal]/chart:starting:h-[max(0px,calc(var(--chart-h)*1%-min(var(--chart-bar-gap,4px),var(--chart-h)*0.3%)))]",
  "group-data-[orientation=horizontal]/chart:data-negative:left-auto group-data-[orientation=horizontal]/chart:data-negative:right-[calc((100-var(--chart-x)-var(--chart-w))*1%)]",
  `transition-[left,right,top,bottom,width,height] duration-[calc(720ms*var(--vs-speed,1))] ease-spring`,
  `[transition-delay:calc(min(var(--chart-i,0),16)*calc(26ms*var(--vs-speed,1))*var(--vs-flourish,1)),calc(min(var(--chart-i,0),16)*calc(26ms*var(--vs-speed,1))*var(--vs-flourish,1)),calc(min(var(--chart-i,0),16)*calc(26ms*var(--vs-speed,1))*var(--vs-flourish,1)),calc(min(var(--chart-i,0),16)*calc(26ms*var(--vs-speed,1))*var(--vs-flourish,1)),calc((min(var(--chart-i,0),16)*calc(26ms*var(--vs-speed,1))+var(--chart-s,0)*calc(300ms*var(--vs-speed,1)))*var(--vs-flourish,1)),calc((min(var(--chart-i,0),16)*calc(26ms*var(--vs-speed,1))+var(--chart-s,0)*calc(300ms*var(--vs-speed,1)))*var(--vs-flourish,1))]`,
  `group-data-entered/marks:[transition-delay:calc(min(var(--chart-i,0),16)*calc(26ms*var(--vs-speed,1))*var(--vs-flourish,1))]`,
  "motion-reduce:transition-none",
)

const lineMotion = cn(
  "fill-none [d:var(--chart-path)] [vector-effect:non-scaling-stroke]",
  "[clip-path:inset(-50%_-4%_-50%_-4%)] starting:[clip-path:inset(-50%_104%_-50%_-4%)]",
  "data-hidden:opacity-0",
  `[transition:d_calc(720ms*var(--vs-speed,1))_var(--ease-spring),clip-path_calc(1100ms*var(--vs-speed,1)*var(--vs-flourish,1))_var(--ease-house),opacity_calc(420ms*var(--vs-speed,1))_var(--ease-house)]`,
  `[transition-delay:0ms,calc(var(--chart-i,0)*calc(90ms*var(--vs-speed,1))*var(--vs-flourish,1)),0ms]`,
  "motion-reduce:transition-none",
)

const areaMotion = cn(
  "[d:var(--chart-path)]",
  "[clip-path:inset(-50%_-4%_-50%_-4%)] starting:[clip-path:inset(-50%_104%_-50%_-4%)]",
  "data-hidden:opacity-0",
  `[transition:d_calc(720ms*var(--vs-speed,1))_var(--ease-spring),clip-path_calc(1100ms*var(--vs-speed,1)*var(--vs-flourish,1))_var(--ease-house),opacity_calc(420ms*var(--vs-speed,1))_var(--ease-house)]`,
  `[transition-delay:0ms,calc(var(--chart-i,0)*calc(90ms*var(--vs-speed,1))*var(--vs-flourish,1)),0ms]`,
  "motion-reduce:transition-none",
)

const sliceMotion = cn(
  "fill-none origin-center [transform-box:view-box] -rotate-90",
  "[stroke-dasharray:var(--chart-len)_100] [stroke-dashoffset:var(--chart-offset)] [stroke-width:var(--chart-ring)]",
  "starting:[stroke-dasharray:calc(var(--chart-len)*(1-var(--vs-flourish,1)))_100] starting:[stroke-dashoffset:calc(var(--chart-offset)*(1-var(--vs-flourish,1)))]",
  "group-data-active/chart:opacity-40 data-active:opacity-100!",
  `[transition:stroke-dasharray_calc(900ms*var(--vs-speed,1))_var(--ease-spring),stroke-dashoffset_calc(900ms*var(--vs-speed,1))_var(--ease-spring),opacity_calc(260ms*var(--vs-speed,1))_var(--ease-house)]`,
  `[transition-delay:calc(min(var(--chart-i,0),10)*calc(40ms*var(--vs-speed,1))*var(--vs-flourish,1)),calc(min(var(--chart-i,0),10)*calc(40ms*var(--vs-speed,1))*var(--vs-flourish,1)),0ms]`,
  "motion-reduce:transition-none",
)

const dotMotion = cn(
  "absolute left-[calc(var(--chart-x)*1%)] top-[calc(var(--chart-y)*1%)] size-[var(--chart-dot,8px)] -translate-1/2",
  "scale-[calc(1-var(--vs-flourish,1))] opacity-0 data-shown:scale-100 data-shown:opacity-100 starting:scale-[calc(1-var(--vs-flourish,1))] starting:opacity-0",
  "data-hidden:scale-[calc(1-var(--vs-flourish,1))]! data-hidden:opacity-0!",
  `[transition:left_calc(720ms*var(--vs-speed,1))_var(--ease-spring),top_calc(720ms*var(--vs-speed,1))_var(--ease-spring),scale_calc(360ms*var(--vs-speed,1))_var(--ease-pop),opacity_calc(200ms*var(--vs-speed,1))_var(--ease-house)]`,
  `[transition-delay:0ms,0ms,calc(var(--chart-i,0)*calc(60ms*var(--vs-speed,1))*var(--vs-flourish,1)),calc(var(--chart-i,0)*calc(60ms*var(--vs-speed,1))*var(--vs-flourish,1))]`,
  "motion-reduce:transition-none",
)

function ChartMarks({ className, children, onTransitionEnd, ...props }: ChartPart<"marks">) {
  const [entered, setEntered] = React.useState(false)
  return usePart(
    chart,
    "marks",
    {},
    {
      ...props,
      ...(entered ? { "data-entered": "" } : null),
      onTransitionEnd: (event: React.TransitionEvent<HTMLDivElement>) => {
        if (!entered && (event.target as HTMLElement).dataset.slot === "chart-bar") setEntered(true)
        onTransitionEnd?.(event)
      },
      className: withClass("group/marks pointer-events-none absolute inset-0", className),
      children:
        children ??
        ((state) => {
          if (state.barKeys.length) return state.barKeys.map((key) => <ChartBar key={key} value={key} />)
          if (state.sliceKeys.length)
            return (
              <ChartSvg>
                {state.sliceKeys.map((key) => (
                  <ChartSlice key={key} value={key} />
                ))}
              </ChartSvg>
            )
          return (
            <>
              <ChartSvg>
                <defs>
                  {state.series.map((s) => (
                    <ChartGradient key={s.key} value={s.key} />
                  ))}
                </defs>
                {state.series.map((s) => (
                  <ChartArea key={s.key} value={s.key} />
                ))}
                {state.series.map((s) => (
                  <ChartLine key={s.key} value={s.key} />
                ))}
              </ChartSvg>
              {state.series.flatMap((s) =>
                state.categories.map((c) => <ChartDot key={`${s.key}\u001f${c}`} value={`${s.key}\u001f${c}`} />),
              )}
              {state.series.map((s) => (
                <ChartMarker key={s.key} value={s.key} />
              ))}
            </>
          )
        }),
    },
    "div",
  )
}

function ChartSvg({ className, ...props }: ChartPart<"svg", "svg">) {
  return usePart(chart, "svg", {}, { ...props, className: withClass("absolute inset-0 size-full overflow-visible", className) }, "svg")
}

function ChartGradient({ value, ...props }: { value: string } & Omit<ChartPart<"gradient", "linearGradient">, "value">) {
  return usePart(
    chart,
    "gradient",
    { value },
    {
      ...props,
      children: (
        <>
          <stop offset="0" style={{ stopColor: "var(--chart-color)", stopOpacity: "var(--chart-area-top,0.32)" }} />
          <stop offset="1" style={{ stopColor: "var(--chart-color)", stopOpacity: "var(--chart-area-bottom,0.02)" }} />
        </>
      ),
    },
    "linearGradient",
  )
}

function ChartBar({ value, className, ...props }: { value: string } & Omit<ChartPart<"bar">, "value">) {
  return usePart(chart, "bar", { value }, { ...props, className: withClass(barMotion, className) }, "div")
}

function ChartLine({ value, className, ...props }: { value: string } & Omit<ChartPart<"line", "path">, "value">) {
  return usePart(chart, "line", { value }, { ...props, className: withClass(lineMotion, className) }, "path")
}

function ChartArea({ value, className, ...props }: { value: string } & Omit<ChartPart<"area", "path">, "value">) {
  return usePart(chart, "area", { value }, { ...props, className: withClass(areaMotion, className) }, "path")
}

function ChartDot({ value, className, ...props }: { value: string } & Omit<ChartPart<"dot">, "value">) {
  return usePart(chart, "dot", { value }, { ...props, className: withClass(dotMotion, className) }, "div")
}

function ChartMarker({ value, className, ...props }: { value: string } & Omit<ChartPart<"marker">, "value">) {
  return usePart(
    chart,
    "marker",
    { value },
    {
      ...props,
      className: withClass(
        cn(
          "absolute left-[calc(var(--chart-x)*1%)] top-[calc(var(--chart-y)*1%)] size-[calc(var(--chart-dot,8px)+3px)] -translate-1/2 scale-[calc(0.95-0.55*var(--vs-flourish,1))] opacity-0",
          "data-open:scale-100 data-open:opacity-100",
          `[transition:left_calc(380ms*var(--vs-speed,1))_var(--ease-spring),top_calc(380ms*var(--vs-speed,1))_var(--ease-spring),scale_calc(320ms*var(--vs-speed,1))_var(--ease-pop),opacity_calc(180ms*var(--vs-speed,1))_var(--ease-house)]`,
          "motion-reduce:transition-none",
        ),
        className,
      ),
    },
    "div",
  )
}

function ChartSlice({ value, className, ...props }: { value: string } & Omit<ChartPart<"slice", "circle">, "value">) {
  return usePart(chart, "slice", { value }, { ...props, className: withClass(sliceMotion, className) }, "circle")
}

function ChartCenter({ className, children, ...props }: ChartPart<"center">) {
  return usePart(
    chart,
    "center",
    {},
    {
      ...props,
      className: withClass("pointer-events-none absolute inset-0 grid place-content-center justify-items-center text-center", className),
      children:
        children ??
        ((state) => (
          <>
            <Roll text={state.text} />
            <span key={state.label ?? "total"} className={`animate-[vs-chart-rise_calc(360ms*var(--vs-speed,1)*var(--vs-flourish,1))_var(--ease-spring)_backwards] motion-reduce:animate-none`}>
              {state.label ?? "Total"}
            </span>
          </>
        )),
    },
    "div",
  )
}

const onRing = "group-data-[type=pie]/chart:left-[calc(50%+(var(--chart-x)-50)*1cqmin)] group-data-[type=pie]/chart:top-[calc(50%+(var(--chart-y)-50)*1cqmin)] group-data-[type=donut]/chart:left-[calc(50%+(var(--chart-x)-50)*1cqmin)] group-data-[type=donut]/chart:top-[calc(50%+(var(--chart-y)-50)*1cqmin)]"

function ChartPoints({ className, ...props }: ChartPart<"points">) {
  return usePart(
    chart,
    "points",
    {},
    {
      ...props,
      className: withClass("absolute inset-0 outline-none", className),
      children: (state) => state.categories.map((key) => <ChartPoint key={key} value={key} />),
    },
    "div",
  )
}

function ChartPoint({ value, className, ...props }: { value: string } & Omit<ChartPart<"point">, "value">) {
  return usePart(
    chart,
    "point",
    { value },
    {
      ...props,
      className: withClass(
        cn(
          "absolute inset-y-0 left-[calc(var(--chart-x)*1%)] w-[calc(var(--chart-w)*1%)] outline-none",
          "group-data-[orientation=horizontal]/chart:group-data-[type=bar]/chart:inset-x-0 group-data-[orientation=horizontal]/chart:group-data-[type=bar]/chart:inset-y-auto group-data-[orientation=horizontal]/chart:group-data-[type=bar]/chart:top-[calc(var(--chart-x)*1%)] group-data-[orientation=horizontal]/chart:group-data-[type=bar]/chart:h-[calc(var(--chart-w)*1%)] group-data-[orientation=horizontal]/chart:group-data-[type=bar]/chart:w-auto",
          "group-data-[type=pie]/chart:inset-auto group-data-[type=pie]/chart:size-7 group-data-[type=pie]/chart:-translate-1/2 group-data-[type=donut]/chart:inset-auto group-data-[type=donut]/chart:size-7 group-data-[type=donut]/chart:-translate-1/2",
          onRing,
        ),
        className,
      ),
    },
    "div",
  )
}

function dataAttribute<Name extends string, Value>(name: Name, value: Value) {
  return { [`data-${name}`]: value } as { [Key in `data-${Name}`]: Value }
}

function ChartTooltip({
  indicator = "dot",
  hideLabel = false,
  className,
  children,
  ...props
}: ChartPart<"tooltip"> & { indicator?: "dot" | "line" | "dashed"; hideLabel?: boolean }) {
  return usePart(
    chart,
    "tooltip",
    {},
    {
      ...props,
      ...dataAttribute("indicator", indicator),
      className: withClass(
        cn(
          "pointer-events-none absolute z-10 w-max",
          "left-[calc(var(--chart-x)*1%)] top-[calc(var(--chart-y)*1%)]",
          onRing,
          "[translate:14px_calc(var(--chart-y)*-1%)] origin-left data-[side=left]:[translate:calc(-100%-14px)_calc(var(--chart-y)*-1%)] data-[side=left]:origin-right",
          "scale-[calc(0.95-0.09*var(--vs-flourish,1))] opacity-0 blur-[calc(5px*var(--vs-flourish,1))] data-open:scale-100 data-open:opacity-100 data-open:blur-none",
          `[transition:left_calc(420ms*var(--vs-speed,1))_var(--ease-spring),top_calc(420ms*var(--vs-speed,1))_var(--ease-spring),translate_calc(420ms*var(--vs-speed,1))_var(--ease-spring),scale_calc(160ms*var(--vs-speed,1))_var(--ease-house),opacity_calc(160ms*var(--vs-speed,1))_var(--ease-house),filter_calc(160ms*var(--vs-speed,1))_var(--ease-house)]`,
          `data-open:[transition:left_calc(420ms*var(--vs-speed,1))_var(--ease-spring),top_calc(420ms*var(--vs-speed,1))_var(--ease-spring),translate_calc(420ms*var(--vs-speed,1))_var(--ease-spring),scale_calc(320ms*var(--vs-speed,1))_var(--ease-pop),opacity_calc(220ms*var(--vs-speed,1))_var(--ease-house),filter_calc(260ms*var(--vs-speed,1))_var(--ease-house)]`,
          "motion-reduce:transition-none",
        ),
        className,
      ),
      children:
        children ??
        ((state) => (
          <>
            {hideLabel || !state.title ? null : <ChartTooltipLabel>{state.title}</ChartTooltipLabel>}
            {state.rows.map((row) => (
              <ChartTooltipItem key={row.key} value={row.key}>
                <span data-indicator="" />
                <span>{row.label}</span>
                <Roll text={row.text} />
              </ChartTooltipItem>
            ))}
            {state.total ? (
              <ChartTooltipTotal>
                <span>Total</span>
                <Roll text={state.total.text} />
              </ChartTooltipTotal>
            ) : null}
          </>
        )),
    },
    "div",
  )
}

function ChartTooltipLabel(props: ChartPart<"tooltip-label">) {
  return usePart(chart, "tooltip-label", {}, props, "div")
}

function ChartTooltipTotal(props: ChartPart<"tooltip-total">) {
  return usePart(chart, "tooltip-total", {}, props, "div")
}

function ChartTooltipItem({ value, ...props }: { value: string } & Omit<ChartPart<"tooltip-item">, "value">) {
  return usePart(chart, "tooltip-item", { value }, props, "div")
}

function ChartLegend({ side = "bottom", className, children, ...props }: ChartPart<"legend"> & { side?: "top" | "bottom" }) {
  return usePart(
    chart,
    "legend",
    {},
    {
      ...props,
      ...dataAttribute("side", side),
      className: withClass("flex flex-wrap [grid-area:bottom] data-[side=top]:[grid-area:top]", className),
      children: children ?? ((state) => state.items.map((item) => <ChartLegendItem key={item.value} value={item.value} />)),
    },
    "div",
  )
}

function ChartLegendItem({ value, className, children, ...props }: { value: string } & Omit<ChartPart<"legend-item", "button">, "value">) {
  return usePart(
    chart,
    "legend-item",
    { value },
    {
      ...props,
      className: withClass(
        cn(
          `inline-flex items-center transition-[scale,opacity] duration-[calc(240ms*var(--vs-speed,1))] ease-pop active:scale-[calc(1-0.04*var(--vs-flourish,1))] motion-reduce:transition-none`,
          `[&>[data-indicator]]:transition-[scale,background-color,box-shadow] [&>[data-indicator]]:duration-[calc(320ms*var(--vs-speed,1))] [&>[data-indicator]]:ease-pop`,
          "data-hidden:[&>[data-indicator]]:scale-[0.7]",
        ),
        className,
      ),
      children:
        children ??
        ((state) => (
          <>
            <span data-indicator="" />
            {state.label}
          </>
        )),
    },
    "button",
  )
}

function ChartTable({ className, ...props }: ChartPart<"table", "table">) {
  return usePart(
    chart,
    "table",
    {},
    {
      ...props,
      className: withClass("sr-only", className),
      children: (state) => (
        <>
          <thead>
            <tr>
              {state.head.map((cell, i) => (
                <th key={i} scope="col">
                  {cell}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {state.rows.map((row) => (
              <tr key={row.key}>
                {row.cells.map((cell, i) =>
                  i === 0 ? (
                    <th key={i} scope="row">
                      {cell}
                    </th>
                  ) : (
                    <td key={i}>{cell}</td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </>
      ),
    },
    "table",
  )
}

function ChartKeyframes() {
  return (
    <style href="vs-chart" precedence="default">
      {"@keyframes vs-chart-rise{from{opacity:0;translate:0 6px;filter:blur(3px)}}"}
    </style>
  )
}

function ChartRoot(props: ChartProps) {
  return (
    <>
      <ChartKeyframes />
      <Chart {...props} />
    </>
  )
}

export {
  ChartRoot as Chart,
  ChartArea,
  ChartBar,
  ChartCenter,
  ChartCursor,
  ChartDot,
  ChartGrid,
  ChartGridLine,
  ChartLegend,
  ChartLegendItem,
  ChartLine,
  ChartMarker,
  ChartMarks,
  ChartPlot,
  ChartPoint,
  ChartPoints,
  type ChartProps,
  ChartSlice,
  ChartTable,
  ChartTick,
  ChartTooltip,
  ChartTooltipItem,
  ChartTooltipLabel,
  ChartTooltipTotal,
  ChartXAxis,
  ChartYAxis,
  ChartRoot as ChartContainer,
  Roll,
}
export {
  type ChartConfig,
  type ChartCurve,
  type ChartDatum,
  type ChartOrientation,
  type ChartSeriesConfig,
  type ChartType,
} from "@workspace/ui/components/voxshield/core/chart-core"
