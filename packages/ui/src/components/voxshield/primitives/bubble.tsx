"use client"

import { createParts } from "@ui-sdk/react/primitive"
import * as React from "react"

import { bubble, bubbleGroup } from "@workspace/ui/components/voxshield/core/bubble-core"
import { cn } from "@workspace/ui/lib/utils"

function withClass<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

const { Root: BubbleRoot, Content: BubbleContentPart, Reactions: BubbleReactionsPart } = createParts(bubble, {
  root: "div",
  content: "div",
  reactions: "div",
})
const { Root: BubbleGroupRoot } = createParts(bubbleGroup, { root: "div" })

function BubbleGroup({ className, ...props }: React.ComponentProps<typeof BubbleGroupRoot>) {
  return (
    <BubbleGroupRoot
      className={withClass(
        "*:data-[slot=bubble]:[transition-delay:calc((min(sibling-index(),6)-1)*90ms*var(--vs-speed,1)*var(--vs-flourish,1))]", className)}
      {...props}
    />
  )
}

function Bubble({ className, ...props }: React.ComponentProps<typeof BubbleRoot>) {
  return (
    <BubbleRoot
      className={withClass(
        cn(
          "group/bubble origin-bottom-left rtl:origin-bottom-right data-[align=end]:origin-bottom-right rtl:data-[align=end]:origin-bottom-left",
          "transition-[scale,translate,opacity,filter] duration-[calc(560ms*var(--vs-speed,1))] ease-pop",
          "data-starting-style:scale-[calc(0.95-0.35*var(--vs-flourish,1))] data-starting-style:translate-y-2 data-starting-style:opacity-0 data-starting-style:blur-[calc(6px*var(--vs-flourish,1))] data-starting-style:transition-none",
          "motion-reduce:transition-none!",
        ),
        className,
      )}
      {...props}
    />
  )
}

function BubbleContent({ className, ...props }: React.ComponentProps<typeof BubbleContentPart>) {
  return (
    <BubbleContentPart
      className={withClass(
        cn(
          "[button&,a&]:transition-[scale] [button&,a&]:duration-[calc(200ms*var(--vs-speed,1))] [button&,a&]:ease-pop [button&,a&]:active:scale-[calc(1-0.03*var(--vs-flourish,1))]",
          "motion-reduce:transition-none!",
        ),
        className,
      )}
      {...props}
    />
  )
}

function BubbleReactions({ className, ...props }: React.ComponentProps<typeof BubbleReactionsPart>) {
  return (
    <BubbleReactionsPart
      className={withClass(
        cn(
          "data-[side=bottom]:origin-top data-[side=top]:origin-bottom",
          "transition-[scale,opacity,filter] duration-[calc(480ms*var(--vs-speed,1))] ease-pop delay-[calc(260ms*var(--vs-speed,1)*var(--vs-flourish,1))]",
          "data-starting-style:scale-[calc(0.95-0.55*var(--vs-flourish,1))] data-starting-style:opacity-0 data-starting-style:blur-[calc(3px*var(--vs-flourish,1))] data-starting-style:transition-none",
          "motion-reduce:transition-none!",
        ),
        className,
      )}
      {...props}
    />
  )
}

export { Bubble, BubbleContent, BubbleGroup, BubbleReactions }
