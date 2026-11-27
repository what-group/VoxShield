"use client"

export * from "@workspace/ui/components/voxshield/primitives/aspect-ratio"

import * as React from "react"

import {
  AspectRatio as AspectRatioPrimitive,
  AspectRatioImage as AspectRatioImagePrimitive,
} from "@workspace/ui/components/voxshield/primitives/aspect-ratio"
import { Speed, type SpeedProps } from "@workspace/ui/lib/voxshield"
import { withClass } from "@workspace/ui/lib/class-name"
import { cn } from "@workspace/ui/lib/utils"

function AspectRatio({ speed, className, ...props }: React.ComponentProps<typeof AspectRatioPrimitive> & SpeedProps) {
  return (
    <Speed speed={speed}>
      <AspectRatioPrimitive
        className={withClass(cn("w-full overflow-hidden rounded-[var(--aspect-ratio-radius,14px)] bg-[var(--aspect-ratio-face,var(--muted))]",
          "after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:shadow-[inset_0_0_0_1px_rgb(0_0_0/0.07)] dark:after:shadow-[inset_0_0_0_1px_rgb(255_255_255/0.08)]"), className)}
        {...props}
      />
    </Speed>
  )
}

function AspectRatioImage({ className, ...props }: React.ComponentProps<typeof AspectRatioImagePrimitive>) {
  return (
    <AspectRatioImagePrimitive
      className={withClass(cn("[object-fit:var(--aspect-ratio-fit,cover)] [object-position:var(--aspect-ratio-position-x,50%)_var(--aspect-ratio-position-y,50%)]",
        "saturate-[var(--aspect-ratio-saturation,1)] contrast-[var(--aspect-ratio-contrast,1)] brightness-[var(--aspect-ratio-brightness,1)]"), className)}
      {...props}
    />
  )
}

export { AspectRatio, AspectRatioImage }
