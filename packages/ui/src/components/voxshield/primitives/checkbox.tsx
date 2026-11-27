"use client"

import {
  Checkbox as CheckboxPart,
  CheckboxIndicator as CheckboxIndicatorPart,
} from "@ui-sdk/react/checkbox"
import * as React from "react"

import { cn } from "@workspace/ui/lib/utils"

export * from "@ui-sdk/react/checkbox"

function withClass<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

function Checkbox({ className, ...props }: React.ComponentProps<typeof CheckboxPart>) {
  return (
    <CheckboxPart
      className={withClass(
        cn(
          "transition-[scale] duration-[calc(200ms*var(--vs-speed,1))] ease-pop motion-reduce:transition-none!",
          "not-data-disabled:not-data-readonly:active:scale-[calc(1-0.14*var(--vs-flourish,1))]",
        ),
        className,
      )}
      {...props}
    />
  )
}

function CheckboxIndicator({
  className,
  ...props
}: React.ComponentProps<typeof CheckboxIndicatorPart>) {
  return (
    <CheckboxIndicatorPart
      className={withClass(
        cn(
          "transition-[scale,opacity] duration-[calc(480ms*var(--vs-speed,1))] ease-pop",
          "data-starting-style:scale-[calc(1-0.5*var(--vs-flourish,1))] data-starting-style:opacity-0",
          "data-ending-style:scale-[calc(1-0.4*var(--vs-flourish,1))] data-ending-style:opacity-0 data-ending-style:duration-[calc(150ms*var(--vs-speed,1))] data-ending-style:ease-house",
          "[&_:is(path,line,polyline)]:[stroke-dasharray:var(--vs-dash,30)] [&_:is(path,line,polyline)]:[stroke-dashoffset:0]",
          "[&_:is(path,line,polyline)]:starting:[stroke-dashoffset:var(--vs-dash,30)]",
          "[&_:is(path,line,polyline)]:[transition:stroke-dashoffset_calc(260ms*var(--vs-speed,1)*var(--vs-flourish,1))_var(--ease-house)_calc(70ms*var(--vs-speed,1)*var(--vs-flourish,1))]",
          "motion-reduce:transition-none! motion-reduce:[&_:is(path,line,polyline)]:[transition:none]",
        ),
        className,
      )}
      {...props}
    />
  )
}

export { Checkbox, CheckboxIndicator }
