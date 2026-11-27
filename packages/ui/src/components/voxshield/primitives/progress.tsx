"use client"

import {
  ProgressIndicator as ProgressIndicatorPart,
  ProgressTrack as ProgressTrackPart,
  ProgressValue as ProgressValuePart,
} from "@ui-sdk/react/progress"
import * as React from "react"

import { cn } from "@workspace/ui/lib/utils"

function withClass<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

export * from "@ui-sdk/react/progress"

function Roll({ text, className }: { text: string; className?: string }) {
  const chars = text.split("")
  return (
    <>
    <span className="sr-only">{text}</span>
    <span data-slot="roll" aria-hidden className={cn("inline-flex h-[1lh] overflow-hidden whitespace-pre tabular-nums", className)}>
      {chars.map((c, i) => {
        const key = chars.length - i
        return /\d/.test(c) ? (
          <span
            key={key}
            style={{ "--d": Number(c) } as React.CSSProperties}
            className="flex flex-col transition-[translate] duration-[calc(500ms*var(--vs-speed,1)*var(--vs-flourish,1))] ease-spring [translate:0_calc(var(--d)*-1lh)] motion-reduce:transition-none!"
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

function ProgressValue({ children, ...props }: React.ComponentProps<typeof ProgressValuePart>) {
  return (
    <ProgressValuePart {...props}>
      {children ?? ((state) => <Roll text={state.text} />)}
    </ProgressValuePart>
  )
}

function ProgressTrack({ className, ...props }: React.ComponentProps<typeof ProgressTrackPart>) {
  return <ProgressTrackPart className={withClass("overflow-hidden", className)} {...props} />
}

function ProgressIndicator({ className, ...props }: React.ComponentProps<typeof ProgressIndicatorPart>) {
  return (
    <>
      <style href="vs-progress-slide" precedence="default">
        {"@keyframes vs-progress-slide{from{translate:-100% 0}to{translate:250% 0}}"}
      </style>
      <ProgressIndicatorPart
        className={withClass(
          cn(
            "block h-full [transition:width_calc(700ms*var(--vs-speed,1))_var(--ease-spring),background-color_calc(300ms*var(--vs-speed,1))_var(--ease-house)]",
            "data-indeterminate:w-2/5 data-indeterminate:animate-[vs-progress-slide_1.3s_cubic-bezier(0.65,0,0.35,1)_infinite]",
            "motion-reduce:transition-none! motion-reduce:data-indeterminate:w-full motion-reduce:data-indeterminate:animate-none!",
          ),
          className,
        )}
        {...props}
      />
    </>
  )
}

export { ProgressIndicator, ProgressTrack, ProgressValue, Roll }
