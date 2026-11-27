"use client"

export * from "@workspace/ui/components/voxshield/primitives/hover-card"

import {
  HoverCard as HoverCardRoot,
  HoverCardArrow as HoverCardArrowPart,
  HoverCardContent as HoverCardContentPart,
  HoverCardTrigger as HoverCardTriggerPart,
} from "@workspace/ui/components/voxshield/primitives/hover-card"
import * as React from "react"

import { Speed, type SpeedProps, useSpeedStyle } from "@workspace/ui/lib/voxshield"
import { cn } from "@workspace/ui/lib/utils"

function withClass<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

function HoverCard({ speed, ...props }: React.ComponentProps<typeof HoverCardRoot> & SpeedProps) {
  return (
    <Speed speed={speed}>
      <HoverCardRoot {...props} />
    </Speed>
  )
}

function HoverCardTrigger({
  className,
  ...props
}: React.ComponentProps<typeof HoverCardTriggerPart>) {
  return (
    <HoverCardTriggerPart
      className={withClass(
        cn(
          "cursor-pointer rounded-[3px] font-medium text-[color:var(--hover-card-link,var(--foreground))] underline decoration-foreground/25 decoration-1 underline-offset-[3px] outline-none",
          "transition-[text-decoration-color,background-color] duration-[calc(150ms*var(--vs-speed,1))] ease-house",
          "hover:decoration-foreground/70 data-open:decoration-foreground/70",
          "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          "motion-reduce:transition-none!",
        ),
        className,
      )}
      {...props}
    />
  )
}

function HoverCardContent<Payload = unknown>({
  className,
  sideOffset = 8,
  style,
  ...props
}: React.ComponentProps<typeof HoverCardContentPart<Payload>>) {
  return (
    <HoverCardContentPart<Payload>
      sideOffset={sideOffset}
      className={withClass(
        cn(
          "m-0 w-[var(--hover-card-width,18rem)] max-w-[calc(100vw-16px)] border-0 p-[var(--hover-card-padding,1rem)] text-[13px] outline-none",
          "rounded-[var(--hover-card-radius,14px)] bg-[var(--hover-card-surface,var(--popover))] text-[color:var(--hover-card-ink,var(--popover-foreground))]",
          "shadow-[0_0_0_1px_rgb(0_0_0/0.06),0_2px_6px_-2px_rgb(0_0_0/0.08),0_12px_32px_-8px_rgb(0_0_0/0.18)]",
          "dark:shadow-[0_0_0_1px_rgb(255_255_255/0.08),0_12px_32px_-8px_rgb(0_0_0/0.7)]",
        ),
        className,
      )}
      {...props} style={useSpeedStyle(style)}
    />
  )
}

function HoverCardArrow({
  className,
  ...props
}: React.ComponentProps<typeof HoverCardArrowPart>) {
  return (
    <HoverCardArrowPart
      className={withClass(
        cn(
          "pointer-events-none h-[7px] w-3.5 text-[color:var(--hover-card-surface,var(--popover))]",
          "data-[side=bottom]:bottom-full data-[side=top]:top-full",
          "data-[side=left]:left-full data-[side=left]:h-3.5 data-[side=left]:w-[7px] data-[side=right]:right-full data-[side=right]:h-3.5 data-[side=right]:w-[7px]",
          "[&>svg]:absolute [&>svg]:top-1/2 [&>svg]:left-1/2 [&>svg]:h-[7px] [&>svg]:w-3.5 [&>svg]:-translate-1/2",
          "data-[side=top]:[&>svg]:rotate-180 data-[side=left]:[&>svg]:rotate-90 data-[side=right]:[&>svg]:-rotate-90",
        ),
        className,
      )}
      {...props}
    >
      <svg viewBox="0 0 14 7" aria-hidden className="overflow-visible">
        <path
          d="M0 7.5 L5.6 1.2 Q7 -0.3 8.4 1.2 L14 7.5"
          fill="currentColor"
          className="stroke-black/[0.06] dark:stroke-white/[0.08]"
          strokeWidth="1"
        />
      </svg>
    </HoverCardArrowPart>
  )
}

export { HoverCard, HoverCardArrow, HoverCardContent, HoverCardTrigger }

export { createHoverCardController } from "@workspace/ui/components/voxshield/primitives/hover-card"
