"use client"

export * from "@workspace/ui/components/voxshield/primitives/separator"

import * as React from "react"

import {
  Separator as SeparatorPrimitive,
  SeparatorLabel as SeparatorLabelPrimitive,
} from "@workspace/ui/components/voxshield/primitives/separator"
import { Speed, type SpeedProps } from "@workspace/ui/lib/voxshield"
import { cn } from "@workspace/ui/lib/utils"

function withClass<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

function Separator({ speed, className, ...props }: React.ComponentProps<typeof SeparatorPrimitive> & SpeedProps) {
  return (
    <Speed speed={speed}>
      <SeparatorPrimitive
        className={withClass(
          cn(
            "shrink-0 bg-[var(--separator-line,var(--border))]",
            "data-[orientation=horizontal]:h-[var(--separator-thickness,1px)] data-[orientation=horizontal]:w-full",
            "data-[orientation=vertical]:w-[var(--separator-thickness,1px)]",
            props.orientation === "vertical" && "self-stretch",
            "[[data-slot=separator-label]+&]:flex-1 has-[+[data-slot=separator-label]]:flex-1",
          ),
          className,
        )}
        {...props}
      />
    </Speed>
  )
}

function SeparatorLabel({ className, ...props }: React.ComponentProps<typeof SeparatorLabelPrimitive>) {
  return (
    <SeparatorLabelPrimitive
      className={cn("shrink-0 px-[var(--separator-label-gap,0.75rem)] text-[length:var(--separator-font,12px)] leading-none text-[color:var(--separator-ink,var(--muted-foreground))]", className)}
      {...props}
    />
  )
}

export { Separator, SeparatorLabel }
