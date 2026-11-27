"use client"

export * from "@workspace/ui/components/voxshield/primitives/collapsible"

import * as React from "react"

import {
  Collapsible as CollapsibleRoot,
  CollapsiblePanel as CollapsiblePanelPart,
  CollapsibleTrigger as CollapsibleTriggerPart,
} from "@workspace/ui/components/voxshield/primitives/collapsible"
import { Speed, type SpeedProps } from "@workspace/ui/lib/voxshield"
import { cn } from "@workspace/ui/lib/utils"

function withClass<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

function Collapsible({ speed, className, ...props }: React.ComponentProps<typeof CollapsibleRoot> & SpeedProps) {
  return (
    <Speed speed={speed}>
      <CollapsibleRoot className={withClass("flex w-full flex-col", className)} {...props} />
    </Speed>
  )
}

function CollapsibleTrigger({
  className,
  children,
  ...props
}: React.ComponentProps<typeof CollapsibleTriggerPart>) {
  return (
    <CollapsibleTriggerPart
      className={withClass(
        cn(
          "group/collapsible-trigger flex h-[var(--collapsible-height,2.25rem)] w-full cursor-pointer items-center gap-[var(--collapsible-gap,0.75rem)] rounded-[var(--collapsible-radius,9px)] bg-[var(--collapsible-face,transparent)] px-2.5 text-left text-[length:var(--collapsible-font,13px)] leading-none font-medium text-[color:var(--collapsible-muted,var(--muted-foreground))] outline-none select-none",
          "[transition:color_calc(150ms*var(--vs-speed,1)),background-color_calc(150ms*var(--vs-speed,1)),scale_calc(220ms*var(--vs-speed,1))_var(--ease-pop)] motion-reduce:transition-none!",
          "not-data-disabled:hover:bg-[var(--collapsible-face,color-mix(in_oklab,var(--foreground)_4.5%,transparent))] not-data-disabled:hover:text-[color:var(--collapsible-ink,var(--foreground))]",
          "not-data-disabled:active:scale-[calc(1-0.02*var(--vs-flourish,1))] not-data-disabled:active:bg-[color-mix(in_oklab,var(--collapsible-face,transparent),var(--foreground)_7%)]",
          "data-open:text-[color:var(--collapsible-ink,var(--foreground))]",
          "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          "data-disabled:cursor-not-allowed data-disabled:opacity-40",
        ),
        className,
      )}
      {...props}
    >
      {(state) => (
        <>
          <span className="min-w-0 flex-1 truncate">
            {typeof children === "function" ? children(state) : children}
          </span>
          <svg
            aria-hidden
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="size-4 shrink-0 transition-[rotate] duration-[calc(480ms*var(--vs-speed,1))] ease-spring group-data-open/collapsible-trigger:rotate-180 motion-reduce:transition-none!"
          >
            <path d="m4 6 4 4 4-4" />
          </svg>
        </>
      )}
    </CollapsibleTriggerPart>
  )
}

function CollapsiblePanel({ className, ...props }: React.ComponentProps<typeof CollapsiblePanelPart>) {
  return <CollapsiblePanelPart className={className} {...props} />
}

export { Collapsible, CollapsiblePanel, CollapsibleTrigger }

export { createCollapsibleController } from "@workspace/ui/components/voxshield/primitives/collapsible"
