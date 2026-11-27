"use client"

import {
  ProgressIndicator as ProgressIndicatorPart,
  ProgressTrack as ProgressTrackPart,
  ProgressValue as ProgressValuePart,
} from "@ui-sdk/react/progress"
import * as React from "react"

import { withClass } from "@workspace/ui/lib/class-name"
import { Roll } from "@workspace/ui/lib/roll"
import { cn } from "@workspace/ui/lib/utils"

export * from "@ui-sdk/react/progress"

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
