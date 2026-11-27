"use client"

import { createParts } from "@ui-sdk/react/primitive"
import type { StateOf } from "@ui-sdk/core"
import * as React from "react"

import { skeleton, skeletonSwap } from "@workspace/ui/components/voxshield/core/skeleton-core"
import { cn } from "@workspace/ui/lib/utils"

const keyframes = "@keyframes vs-shimmer{0%{translate:-100% 0}62%,100%{translate:100% 0}}"

function withClass<S>(ours: string, theirs: string | ((state: S) => string | undefined) | undefined) {
  return typeof theirs === "function" ? (state: S) => cn(ours, theirs(state)) : cn(ours, theirs)
}

const { Root: SkeletonRoot } = createParts(skeleton, { root: "div" })
const swap = createParts(skeletonSwap, { root: "div", fallback: "div", content: "div" })

function Skeleton({ className, ...props }: React.ComponentProps<typeof SkeletonRoot>) {
  return (
    <>
      <style href="vs-skeleton" precedence="default">
        {keyframes}
      </style>
      <SkeletonRoot
        className={withClass<StateOf<typeof skeleton, "root">>(
          cn(
            "relative isolate overflow-hidden",
            "data-shimmer:after:absolute data-shimmer:after:inset-0 data-shimmer:after:bg-[linear-gradient(90deg,transparent,var(--vs-shimmer,color-mix(in_oklch,currentColor_7%,transparent))_50%,transparent)]",
            "data-shimmer:after:-translate-x-full data-shimmer:after:animate-[vs-shimmer_calc(1800ms*var(--vs-speed,1))_var(--ease-house)_infinite]",
            "motion-reduce:after:hidden motion-reduce:after:animate-none!",
          ),
          className,
        )}
        {...props}
      />
    </>
  )
}

type SwapState = StateOf<typeof skeletonSwap, "root">

function SkeletonSwap({
  loading,
  fallback,
  className,
  contentClassName,
  children,
  ...props
}: Omit<React.ComponentProps<typeof swap.Root>, "loading" | "children"> & {
  loading: boolean
  fallback: React.ReactNode
  contentClassName?: string
  children?: React.ReactNode
}) {
  return (
    <swap.Root loading={loading} className={withClass<SwapState>("grid", className)} {...props}>
      <swap.Fallback
        className={cn(
          "[grid-area:1/1] transition-[opacity,filter] duration-[calc(240ms*var(--vs-speed,1))] ease-house motion-reduce:transition-none!",
          "not-data-loading:pointer-events-none not-data-loading:opacity-0 not-data-loading:blur-[calc(2px*var(--vs-flourish,1))] not-data-loading:[&_[data-slot=skeleton]]:after:[animation-play-state:paused]",
        )}
      >
        {fallback}
      </swap.Fallback>
      <swap.Content
        className={cn(
          "[grid-area:1/1]",
          "*:transition-[opacity,translate,filter] *:duration-[calc(560ms*var(--vs-speed,1))] *:ease-spring",
          "*:starting:translate-y-[calc(0.75rem*var(--vs-flourish,1))] *:starting:opacity-0 *:starting:blur-[calc(6px*var(--vs-flourish,1))]",
          "*:[transition-delay:calc(calc(90ms*var(--vs-speed,1))+(min(sibling-index(),10)-1)*calc(60ms*var(--vs-speed,1))*var(--vs-flourish,1))]",
          "data-loading:*:translate-y-[calc(0.75rem*var(--vs-flourish,1))] data-loading:*:opacity-0 data-loading:*:blur-[calc(6px*var(--vs-flourish,1))] data-loading:*:duration-[calc(160ms*var(--vs-speed,1))] data-loading:*:ease-house data-loading:*:[transition-delay:0ms]",
          "motion-reduce:*:transition-none",
          contentClassName,
        )}
      >
        {children}
      </swap.Content>
    </swap.Root>
  )
}

export { Skeleton, SkeletonSwap }
