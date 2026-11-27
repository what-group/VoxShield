"use client"

import {
  Input as InputPart,
  InputClear as InputClearPart,
  InputGroup as InputGroupPart,
} from "@ui-sdk/react/input"
import * as React from "react"

import { cn } from "@workspace/ui/lib/utils"

function withClass<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

export * from "@ui-sdk/react/input"

const ringMotion =
  "outline-offset-[calc(10px*var(--vs-flourish,1))] " +
  "[transition:outline-offset_calc(160ms*var(--vs-speed,1))_var(--ease-house),outline-width_calc(160ms*var(--vs-speed,1))_var(--ease-house),outline-color_0s_linear_calc(160ms*var(--vs-speed,1)),box-shadow_calc(150ms*var(--vs-speed,1))_var(--ease-house),background-color_calc(150ms*var(--vs-speed,1))_var(--ease-house)] " +
  "motion-reduce:[transition:none]!"

function Input({ className, ...props }: React.ComponentProps<typeof InputPart>) {
  return (
    <InputPart className={withClass(
      cn(
        ringMotion, "focus-visible:outline-offset-0 focus-visible:[transition:outline-offset_calc((150ms+750ms*var(--vs-flourish,1))*var(--vs-speed,1))_var(--ease-spring),outline-width_calc((150ms+750ms*var(--vs-flourish,1))*var(--vs-speed,1))_var(--ease-spring),outline-color_calc((150ms+550ms*var(--vs-flourish,1))*var(--vs-speed,1))_var(--ease-house),box-shadow_calc(150ms*var(--vs-speed,1))_var(--ease-house),background-color_calc(150ms*var(--vs-speed,1))_var(--ease-house)]",
      ),
      className,
    )} {...props} />
  )
}

function InputGroup({ className, ...props }: React.ComponentProps<typeof InputGroupPart>) {
  return (
    <InputGroupPart
      className={withClass(
        cn(
          ringMotion, "has-[input:focus-visible]:outline-offset-0 has-[input:focus-visible]:[transition:outline-offset_calc((150ms+750ms*var(--vs-flourish,1))*var(--vs-speed,1))_var(--ease-spring),outline-width_calc((150ms+750ms*var(--vs-flourish,1))*var(--vs-speed,1))_var(--ease-spring),outline-color_calc((150ms+550ms*var(--vs-flourish,1))*var(--vs-speed,1))_var(--ease-house),box-shadow_calc(150ms*var(--vs-speed,1))_var(--ease-house),background-color_calc(150ms*var(--vs-speed,1))_var(--ease-house)]",
        ),
        className,
      )}
      {...props}
    />
  )
}

function InputClear({ className, ...props }: React.ComponentProps<typeof InputClearPart>) {
  return (
    <InputClearPart
      className={withClass(
        cn(
          "[transition:scale_calc(300ms*var(--vs-speed,1))_var(--ease-pop),opacity_calc(200ms*var(--vs-speed,1))_var(--ease-house),rotate_calc(300ms*var(--vs-speed,1))_var(--ease-pop),color_calc(150ms*var(--vs-speed,1)),background-color_calc(150ms*var(--vs-speed,1))]",
          "starting:scale-[calc(1-0.5*var(--vs-flourish,1))] starting:rotate-[calc(-45deg*var(--vs-flourish,1))] starting:opacity-0 active:scale-[calc(1-0.15*var(--vs-flourish,1))]",
          "motion-reduce:[transition:none]!",
        ),
        className,
      )}
      {...props}
    />
  )
}

export { Input, InputClear, InputGroup }
