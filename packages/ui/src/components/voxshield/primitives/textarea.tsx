"use client"

import { Textarea as TextareaPart } from "@ui-sdk/react/textarea"
import * as React from "react"

import { cn } from "@workspace/ui/lib/utils"

function withClass<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

export * from "@ui-sdk/react/textarea"

function Textarea({ className, ...props }: React.ComponentProps<typeof TextareaPart>) {
  return (
    <TextareaPart
      className={withClass(
        cn(
          "outline-offset-[calc(10px*var(--vs-flourish,1))] focus-visible:outline-offset-0",
          "[transition:outline-offset_calc(160ms*var(--vs-speed,1))_var(--ease-house),outline-width_calc(160ms*var(--vs-speed,1))_var(--ease-house),outline-color_0s_linear_calc(160ms*var(--vs-speed,1)),box-shadow_calc(150ms*var(--vs-speed,1))_var(--ease-house),background-color_calc(150ms*var(--vs-speed,1))_var(--ease-house)] focus-visible:[transition:outline-offset_calc(900ms*var(--vs-speed,1))_var(--ease-spring),outline-width_calc(900ms*var(--vs-speed,1))_var(--ease-spring),outline-color_calc(700ms*var(--vs-speed,1))_var(--ease-house),box-shadow_calc(150ms*var(--vs-speed,1))_var(--ease-house),background-color_calc(150ms*var(--vs-speed,1))_var(--ease-house)]",
          "motion-reduce:[transition:none]!",
        ),
        className,
      )}
      {...props}
    />
  )
}

export { Textarea }
