"use client"

/* Animated drop-in for `@ui-sdk/react/switch`: same parts, same props. Swap the import and keep your code.
   This file adds motion only. Colours, radii, shadows and spacing stay yours. */

import { Switch as SwitchPart, SwitchThumb as SwitchThumbPart } from "@ui-sdk/react/switch"
import * as React from "react"

import { cn } from "@workspace/ui/lib/utils"

export * from "@ui-sdk/react/switch"

/* UI SDK accepts a class name or a function of state; keep both working. */
function withClass<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

/* The track is the thumb's positioning box. Size the thumb with two variables:
   `--vs-switch-thumb` (its resting width, 16px by default) and `--vs-switch-pad` (the gap
   to the track's edge, 2px). The thumb fills the track's height minus the pad. */
function Switch({ className, ...props }: React.ComponentProps<typeof SwitchPart>) {
  return (
    <SwitchPart
      className={withClass("group/vs-switch relative [--vs-switch-pad:2px] [--vs-switch-thumb:16px]", className)}
      {...props}
    />
  )
}

/* Stretch: the thumb's two edges move separately. The edge facing the other side leaves at
   once and the far edge follows 80ms later, so the thumb stretches toward where it is going
   and closes up there. While the switch is held, the thumb widens by 4px toward the middle. The lag and
   the widening are flourish: at --vs-flourish 0 (Subtle) the thumb simply slides. */
function SwitchThumb({ className, ...props }: React.ComponentProps<typeof SwitchThumbPart>) {
  return (
    <SwitchThumbPart
      className={withClass(
        cn(
          "absolute top-(--vs-switch-pad) bottom-(--vs-switch-pad) w-auto",
          /* Off: hugs the start. On: hugs the end. */
          "left-(--vs-switch-pad) right-[calc(100%-var(--vs-switch-pad)-var(--vs-switch-thumb))]",
          "data-checked:right-(--vs-switch-pad) data-checked:left-[calc(100%-var(--vs-switch-pad)-var(--vs-switch-thumb))]",
          /* Held: 4px wider toward the middle. */
          "group-not-data-disabled/vs-switch:group-not-data-readonly/vs-switch:group-active/vs-switch:right-[calc(100%-var(--vs-switch-pad)-var(--vs-switch-thumb)-4px*var(--vs-flourish,1))]",
          "group-not-data-disabled/vs-switch:group-not-data-readonly/vs-switch:group-active/vs-switch:data-checked:right-(--vs-switch-pad)",
          "group-not-data-disabled/vs-switch:group-not-data-readonly/vs-switch:group-active/vs-switch:data-checked:left-[calc(100%-var(--vs-switch-pad)-var(--vs-switch-thumb)-4px*var(--vs-flourish,1))]",
          /* The leading edge goes first, the trailing edge 80ms later. */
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
