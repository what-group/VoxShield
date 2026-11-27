"use client"

import {
  SliderIndicator as SliderIndicatorPart,
  SliderThumb as SliderThumbPart,
  SliderValue as SliderValuePart,
} from "@ui-sdk/react/slider"
import * as React from "react"

import { cn } from "@workspace/ui/lib/utils"

export * from "@ui-sdk/react/slider"

function withClass<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

const follow =
  "[transition:left_calc(420ms*var(--vs-speed,1))_var(--ease-spring),right_calc(420ms*var(--vs-speed,1))_var(--ease-spring),width_calc(420ms*var(--vs-speed,1))_var(--ease-spring),bottom_calc(420ms*var(--vs-speed,1))_var(--ease-spring),height_calc(420ms*var(--vs-speed,1))_var(--ease-spring),scale_calc(260ms*var(--vs-speed,1))_var(--ease-pop)]"
const dragging =
  "[[data-slot=slider][data-dragging]_&]:[transition:left_calc(200ms*var(--vs-speed,1))_var(--ease-spring),right_calc(200ms*var(--vs-speed,1))_var(--ease-spring),width_calc(200ms*var(--vs-speed,1))_var(--ease-spring),bottom_calc(200ms*var(--vs-speed,1))_var(--ease-spring),height_calc(200ms*var(--vs-speed,1))_var(--ease-spring),scale_calc(260ms*var(--vs-speed,1))_var(--ease-pop)]"

function SliderIndicator({ className, ...props }: React.ComponentProps<typeof SliderIndicatorPart>) {
  return (
    <SliderIndicatorPart
      className={withClass(
        cn(
          follow, dragging, "motion-reduce:[transition:none]!",
        ),
        className,
      )}
      {...props}
    />
  )
}

function SliderThumb({ className, ...props }: React.ComponentProps<typeof SliderThumbPart>) {
  return (
    <SliderThumbPart
      className={withClass(
        cn(follow, dragging, "data-dragging:scale-[calc(1+0.3*var(--vs-flourish,1))] motion-reduce:[transition:none]!"),
        className,
      )}
      {...props}
    />
  )
}

function Roll({ text }: { text: string }) {
  const chars = text.split("")
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden className="inline-flex h-[1lh] overflow-hidden whitespace-pre">
        {chars.map((c, i) => {
          const key = chars.length - i
          return /\d/.test(c) ? (
            <span key={key} className="relative inline-block">
              <span className="invisible">0</span>
              <span
                style={{ "--vs-d": Number(c) } as React.CSSProperties}
                className="absolute inset-x-0 top-0 flex flex-col [translate:0_calc(var(--vs-d)*-1lh)] transition-[translate] duration-[calc(500ms*var(--vs-speed,1)*var(--vs-flourish,1))] ease-spring motion-reduce:transition-none!"
              >
                {Array.from({ length: 10 }, (_, d) => (
                  <span key={d} className="h-[1lh] text-center">
                    {d}
                  </span>
                ))}
              </span>
            </span>
          ) : (
            <span key={key + c}>{c}</span>
          )
        })}
      </span>
    </>
  )
}

function SliderValue({ className, children, ...props }: React.ComponentProps<typeof SliderValuePart>) {
  return (
    <SliderValuePart
      className={withClass("tabular-nums", className)}
      {...props}
    >
      {children ?? ((state: { text: string }) => <Roll text={state.text} />)}
    </SliderValuePart>
  )
}

export { SliderIndicator, SliderThumb, SliderValue }
