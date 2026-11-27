"use client"

import { Switch as SwitchPart, SwitchThumb as SwitchThumbPart } from "@ui-sdk/react/switch"
import * as React from "react"

import { cn } from "@workspace/ui/lib/utils"

export * from "@ui-sdk/react/switch"

function withClass<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

function Switch({ className, ...props }: React.ComponentProps<typeof SwitchPart>) {
  return (
    <SwitchPart
      className={withClass("group/vs-switch relative [--vs-switch-pad:2px] [--vs-switch-thumb:16px]", className)}
      {...props}
    />
  )
}

function SwitchThumb({ className, ...props }: React.ComponentProps<typeof SwitchThumbPart>) {
  return (
    <SwitchThumbPart
      className={withClass(
        cn(
          "absolute top-(--vs-switch-pad) bottom-(--vs-switch-pad) w-auto",
          "left-(--vs-switch-pad) right-[calc(100%-var(--vs-switch-pad)-var(--vs-switch-thumb))]",
          "data-checked:right-(--vs-switch-pad) data-checked:left-[calc(100%-var(--vs-switch-pad)-var(--vs-switch-thumb))]",
          "group-not-data-disabled/vs-switch:group-not-data-readonly/vs-switch:group-active/vs-switch:right-[calc(100%-var(--vs-switch-pad)-var(--vs-switch-thumb)-4px*var(--vs-flourish,1))]",
          "group-not-data-disabled/vs-switch:group-not-data-readonly/vs-switch:group-active/vs-switch:data-checked:right-(--vs-switch-pad)",
          "group-not-data-disabled/vs-switch:group-not-data-readonly/vs-switch:group-active/vs-switch:data-checked:left-[calc(100%-var(--vs-switch-pad)-var(--vs-switch-thumb)-4px*var(--vs-flourish,1))]",
          "data-checked:[transition:right_calc(260ms*var(--vs-speed,1))_var(--ease-spring),left_calc((260ms+160ms*var(--vs-flourish,1))*var(--vs-speed,1))_var(--ease-spring)_calc(80ms*var(--vs-flourish,1)*var(--vs-speed,1)),background-color_calc(200ms*var(--vs-speed,1)),box-shadow_calc(200ms*var(--vs-speed,1))]",
          "data-unchecked:[transition:left_calc(260ms*var(--vs-speed,1))_var(--ease-spring),right_calc((260ms+160ms*var(--vs-flourish,1))*var(--vs-speed,1))_var(--ease-spring)_calc(80ms*var(--vs-flourish,1)*var(--vs-speed,1)),background-color_calc(200ms*var(--vs-speed,1)),box-shadow_calc(200ms*var(--vs-speed,1))]",
          "group-active/vs-switch:[transition:left_calc(200ms*var(--vs-speed,1))_var(--ease-pop),right_calc(200ms*var(--vs-speed,1))_var(--ease-pop),background-color_calc(200ms*var(--vs-speed,1)),box-shadow_calc(200ms*var(--vs-speed,1))]!",
          "motion-reduce:[transition:none]!",
        ),
        className,
      )}
      {...props}
    />
  )
}

export { Switch, SwitchThumb }
