"use client"

export * from "@workspace/ui/components/voxshield/primitives/skeleton"

import * as React from "react"

import { Skeleton as SkeletonPrimitive, SkeletonSwap as SkeletonSwapPrimitive } from "@workspace/ui/components/voxshield/primitives/skeleton"
import { Speed, type SpeedProps } from "@workspace/ui/lib/voxshield"
import { withClass } from "@workspace/ui/lib/class-name"
import { cn } from "@workspace/ui/lib/utils"

const look = cn(
  "rounded-[var(--skeleton-radius,8px)] bg-[var(--skeleton-face,color-mix(in_oklab,var(--foreground)_7%,transparent))] dark:bg-[var(--skeleton-face,color-mix(in_oklab,var(--foreground)_8%,transparent))]",
  "[--vs-shimmer:var(--skeleton-sweep,color-mix(in_oklch,var(--background)_80%,transparent))] dark:[--vs-shimmer:var(--skeleton-sweep,color-mix(in_oklch,var(--foreground)_10%,transparent))]",
)

function Skeleton({ speed, className, ...props }: React.ComponentProps<typeof SkeletonPrimitive> & SpeedProps) {
  return (
    <Speed speed={speed}>
      <SkeletonPrimitive
        className={withClass(look, className)}
        {...props}
      />
    </Speed>
  )
}

const SkeletonSwap = SkeletonSwapPrimitive

export { Skeleton, SkeletonSwap }
