"use client"

import { createParts } from "@ui-sdk/react/primitive"
import type { StateOf } from "@ui-sdk/core"
import * as React from "react"

import { card } from "@workspace/ui/components/voxshield/core/card-core"
import { cn } from "@workspace/ui/lib/utils"

const keyframes =
  "@keyframes vs-card-in{from{opacity:0;scale:.97;filter:blur(6px)}}" +
  "@keyframes vs-card-part{from{opacity:0;translate:0 12px;filter:blur(5px)}}"

const parts = createParts(card, {
  root: "div",
  header: "div",
  title: "div",
  description: "div",
  action: "div",
  content: "div",
  footer: "div",
})

type CardRootState = StateOf<typeof card, "root">

function withClass<S>(ours: string, theirs: string | ((state: S) => string | undefined) | undefined) {
  return typeof theirs === "function" ? (state: S) => cn(ours, theirs(state)) : cn(ours, theirs)
}

const cardMotion = cn(
  "group/card relative isolate",
  "animate-[vs-card-in_calc(520ms*var(--vs-speed,1)*var(--vs-flourish,1))_var(--ease-spring)_backwards] motion-reduce:animate-none!",
  "[&>*]:animate-[vs-card-part_calc(560ms*var(--vs-speed,1)*var(--vs-flourish,1))_var(--ease-spring)_backwards] motion-reduce:[&>*]:animate-none",
  "[&>*]:[animation-delay:calc(calc(70ms*var(--vs-speed,1)*var(--vs-flourish,1))+(min(sibling-index(),10)-1)*calc(70ms*var(--vs-speed,1)*var(--vs-flourish,1)))]",
  "[transition:translate_calc(420ms*var(--vs-speed,1))_var(--ease-spring),box-shadow_calc(320ms*var(--vs-speed,1))_var(--ease-house),scale_calc(280ms*var(--vs-speed,1))_var(--ease-pop)]",
  "[&[data-interactive]:is(:hover,[data-hovered])]:-translate-y-[calc(0.125rem*var(--vs-flourish,1))]",
  "[&[data-interactive]:is(:hover,[data-hovered]):is(:active,[data-pressed])]:translate-y-0 [&[data-interactive]:is(:active,[data-pressed])]:scale-[calc(1-0.015*var(--vs-flourish,1))]",
  "motion-reduce:[transition:none]!",
  "data-spotlight:before:pointer-events-none data-spotlight:before:absolute data-spotlight:before:inset-0 data-spotlight:before:-z-10 data-spotlight:before:rounded-[inherit]",
  "data-spotlight:before:bg-[radial-gradient(300px_circle_at_var(--vs-x,50%)_var(--vs-y,0%),var(--vs-spotlight,color-mix(in_oklch,currentColor_13%,transparent)),transparent_70%)]",
  "data-spotlight:before:opacity-0 data-spotlight:before:transition-opacity data-spotlight:before:duration-[calc(320ms*var(--vs-speed,1))] data-spotlight:before:ease-house",
  "data-spotlight:[&:is(:hover,[data-hovered])]:before:opacity-100 motion-reduce:before:transition-none!",
)

function Card({ className, ...props }: React.ComponentProps<typeof parts.Root>) {
  return (
    <>
      <style href="vs-card" precedence="default">
        {keyframes}
      </style>
      <parts.Root className={withClass<CardRootState>(cardMotion, className)} {...props} />
    </>
  )
}

function CardHeader({ className, ...props }: React.ComponentProps<typeof parts.Header>) {
  return (
    <parts.Header
      className={withClass(
        cn(
          "[&>*]:animate-[vs-card-part_calc(560ms*var(--vs-speed,1)*var(--vs-flourish,1))_var(--ease-spring)_backwards] motion-reduce:[&>*]:animate-none",
          "[&>*]:[animation-delay:calc(calc(110ms*var(--vs-speed,1)*var(--vs-flourish,1))+(min(sibling-index(),10)-1)*calc(60ms*var(--vs-speed,1)*var(--vs-flourish,1)))]",
        ),
        className,
      )}
      {...props}
    />
  )
}

const CardTitle = parts.Title
const CardDescription = parts.Description
const CardAction = parts.Action
const CardContent = parts.Content
const CardFooter = parts.Footer

export { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle }
