"use client"

import {
  WaterfallAxis as WaterfallAxisPart,
  WaterfallBar as WaterfallBarPart,
  WaterfallIndicator as WaterfallIndicatorPart,
  WaterfallMark as WaterfallMarkPart,
  WaterfallRow as WaterfallRowPart,
  WaterfallTick as WaterfallTickPart,
} from "@ui-sdk/react/waterfall"
import * as React from "react"

import { cn } from "@workspace/ui/lib/utils"

export * from "@ui-sdk/react/waterfall"

function withClass<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

const keyframes = [
  "@keyframes vs-waterfall-row{from{opacity:0;translate:0 6px;filter:blur(3px)}}",
  "@keyframes vs-waterfall-bar{from{scale:0 1}}",
  "@keyframes vs-waterfall-mark{from{opacity:0;clip-path:inset(0 0 100% 0)}}",
].join("")

function WaterfallRow({ className, ...props }: React.ComponentProps<typeof WaterfallRowPart>) {
  return (
    <>
      <style href="vs-waterfall" precedence="default">
        {keyframes}
      </style>
      <WaterfallRowPart
        className={withClass(
          cn(
            "[--vs-wf-i:attr(aria-posinset_type(<integer>),1)]",
            "[--vs-wf-delay:calc((min(var(--vs-wf-i),10)-1)*calc(36ms*var(--vs-speed,1))*var(--vs-flourish,1))]",
            "animate-[vs-waterfall-row_calc(420ms*var(--vs-speed,1)*var(--vs-flourish,1))_var(--ease-spring)_backwards] [animation-delay:var(--vs-wf-delay)]",
            "motion-reduce:animate-none!",
          ),
          className,
        )}
        {...props}
      />
    </>
  )
}

function WaterfallBar({ className, ...props }: React.ComponentProps<typeof WaterfallBarPart>) {
  return (
    <WaterfallBarPart
      className={withClass(
        cn(
          "relative",
          "before:absolute before:inset-y-2 before:start-(--waterfall-start) before:w-(--waterfall-size) before:min-w-0.5 before:content-['']",
          "before:bg-[color-mix(in_oklch,currentColor_40%,transparent)]",
          "before:origin-left rtl:before:origin-right",
          "before:animate-[vs-waterfall-bar_calc(620ms*var(--vs-speed,1)*var(--vs-flourish,1))_var(--ease-spring)_backwards]",
          "before:[animation-delay:calc(var(--vs-wf-delay,0ms)+calc(90ms*var(--vs-speed,1)*var(--vs-flourish,1)))]",
          "before:transition-[inset-inline-start,width] before:duration-[calc(560ms*var(--vs-speed,1))] before:ease-spring",
          "motion-reduce:before:animate-none! motion-reduce:before:transition-none!",
        ),
        className,
      )}
      {...props}
    />
  )
}

function WaterfallIndicator({ className, ...props }: React.ComponentProps<typeof WaterfallIndicatorPart>) {
  return (
    <WaterfallIndicatorPart
      className={withClass(
        cn(
          "transition-[rotate] duration-[calc(380ms*var(--vs-speed,1))] ease-spring data-expanded:rotate-90 rtl:data-expanded:-rotate-90",
          "motion-reduce:transition-none!",
        ),
        className,
      )}
      {...props}
    />
  )
}

function WaterfallMark({ className, ...props }: React.ComponentProps<typeof WaterfallMarkPart>) {
  return (
    <WaterfallMarkPart
      className={withClass(
        cn(
          "absolute start-(--waterfall-mark)",
          "transition-[inset-inline-start,opacity] duration-[calc(560ms*var(--vs-speed,1))] ease-spring data-outside:opacity-0",
          "animate-[vs-waterfall-mark_calc(520ms*var(--vs-speed,1)*var(--vs-flourish,1))_var(--ease-house)_calc(240ms*var(--vs-speed,1)*var(--vs-flourish,1))_backwards]",
          "motion-reduce:animate-none! motion-reduce:transition-none!",
        ),
        className,
      )}
      {...props}
    />
  )
}

function WaterfallTick({ className, ...props }: React.ComponentProps<typeof WaterfallTickPart>) {
  return (
    <WaterfallTickPart
      className={withClass(
        cn(
          "absolute start-(--waterfall-tick)",
          "transition-[inset-inline-start] duration-[calc(560ms*var(--vs-speed,1))] ease-spring motion-reduce:transition-none!",
        ),
        className,
      )}
      {...props}
    />
  )
}

function WaterfallAxis({ children, ...props }: React.ComponentProps<typeof WaterfallAxisPart>) {
  return (
    <WaterfallAxisPart {...props}>
      {children ?? ((state) => state.ticks.map((tick) => <WaterfallTick key={tick.time} time={tick.time} />))}
    </WaterfallAxisPart>
  )
}

export { WaterfallAxis, WaterfallBar, WaterfallIndicator, WaterfallMark, WaterfallRow, WaterfallTick }
