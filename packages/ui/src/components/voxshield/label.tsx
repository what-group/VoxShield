"use client"

export * from "@workspace/ui/components/voxshield/primitives/label"

import * as React from "react"

import { Label as LabelPrimitive, LabelMarker as LabelMarkerPrimitive } from "@workspace/ui/components/voxshield/primitives/label"
import { Speed, type SpeedProps } from "@workspace/ui/lib/voxshield"
import { cn } from "@workspace/ui/lib/utils"

function withClass<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

function Label({ speed, className, ...props }: React.ComponentProps<typeof LabelPrimitive> & SpeedProps) {
  return (
    <Speed speed={speed}>
      <LabelPrimitive
        className={withClass(
          cn(
            "inline-flex items-center gap-[var(--label-gap,0.375rem)] text-[length:var(--label-font,13px)] leading-none font-medium text-[color:var(--label-ink,var(--muted-foreground))] select-none",
            "data-focused:text-[color:var(--label-focus,var(--foreground))] data-invalid:text-[color:var(--label-invalid,var(--destructive))]",
            "has-[[data-disabled]]:opacity-50",
          ),
          className,
        )}
        {...props}
      />
    </Speed>
  )
}

function LabelMarker({ className, ...props }: React.ComponentProps<typeof LabelMarkerPrimitive>) {
  return (
    <LabelMarkerPrimitive
      className={cn(
        "rounded-[var(--label-marker-radius,9999px)] bg-[var(--label-marker,var(--muted))] px-1.5 py-[3px] text-[10.5px] leading-none font-medium text-[color:var(--label-marker-ink,var(--muted-foreground))]",
        "[transition:scale_calc(420ms*var(--vs-speed,1))_var(--ease-pop),opacity_calc(420ms*var(--vs-speed,1))_var(--ease-pop),translate_calc(420ms*var(--vs-speed,1))_var(--ease-pop),color_calc(180ms*var(--vs-speed,1))_var(--ease-house),background-color_calc(180ms*var(--vs-speed,1))_var(--ease-house)]",
        "motion-reduce:[transition:none]!",
        "group-data-focused/vs-label:bg-[color-mix(in_oklab,var(--label-marker,var(--foreground))_7%,transparent)] group-data-focused/vs-label:text-[color:var(--label-focus,var(--foreground))]",
        "group-data-invalid/vs-label:bg-[color-mix(in_oklab,var(--label-invalid,var(--destructive))_10%,transparent)] group-data-invalid/vs-label:text-[color:var(--label-invalid,var(--destructive))]",
        className,
      )}
      {...props}
    />
  )
}

export { Label, LabelMarker }
