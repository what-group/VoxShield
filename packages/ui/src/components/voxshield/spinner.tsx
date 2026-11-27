"use client"

export * from "@workspace/ui/components/voxshield/primitives/spinner"

import * as React from "react"

import { Spinner as SpinnerPrimitive } from "@workspace/ui/components/voxshield/primitives/spinner"
import { Speed, type SpeedProps } from "@workspace/ui/lib/voxshield"
import { cn } from "@workspace/ui/lib/utils"

function withClass<C>(className: C, ...base: string[]): C {
  return (typeof className === "function"
    ? (state: unknown) => cn(...base, (className as (state: unknown) => string | undefined)(state))
    : cn(...base, className as string | undefined)) as C
}

type SpinnerSize = "sm" | "md" | "lg"

const sizes: Record<SpinnerSize, string> = {
  sm: "size-[var(--spinner-diameter,0.875rem)]",
  md: "size-[var(--spinner-diameter,1rem)]",
  lg: "size-[var(--spinner-diameter,1.5rem)]",
}

function Spinner({
  size = "md",
  speed,
  className,
  ...props
}: React.ComponentProps<typeof SpinnerPrimitive> & {
  size?: SpinnerSize
} & SpeedProps) {
  return (
    <Speed speed={speed}>
      <SpinnerPrimitive className={withClass(className, sizes[size],
        "text-[color:var(--spinner-ink,currentColor)] opacity-[var(--spinner-opacity,1)]",
        "[&_circle]:[stroke-width:var(--spinner-ring-stroke,2.5)] [&_line]:[stroke-width:var(--spinner-spoke-stroke,2.25)]",
        "[&_circle:first-child]:[stroke:var(--spinner-track,currentColor)] [&_circle:first-child]:opacity-[var(--spinner-track-opacity,0.16)]",
        "[&_circle+circle]:[stroke-linecap:var(--spinner-cap,round)] [&_line]:[stroke-linecap:var(--spinner-cap,round)]")} {...props} />
    </Speed>
  )
}

export { Spinner, type SpinnerSize }
