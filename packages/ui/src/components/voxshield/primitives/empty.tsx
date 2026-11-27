"use client"

import { createParts } from "@ui-sdk/react/primitive"
import * as React from "react"

import { empty } from "@workspace/ui/components/voxshield/core/empty-core"
import { withClass } from "@workspace/ui/lib/class-name"
import { cn } from "@workspace/ui/lib/utils"

const {
  Root: EmptyRoot,
  Header: EmptyHeaderPart,
  Media: EmptyMediaPart,
  Title: EmptyTitlePart,
  Description: EmptyDescriptionPart,
  Content: EmptyContentPart,
} = createParts(empty, { root: "div", header: "div", media: "div", title: "div", description: "p", content: "div" })

const keyframes =
  "@keyframes vs-empty-rise{from{opacity:0;translate:0 10px;filter:blur(6px)}}" +
  "@keyframes vs-empty-pop{from{opacity:0;scale:0.6;filter:blur(4px)}}" +
  "@keyframes vs-empty-draw{from{stroke-dasharray:80;stroke-dashoffset:80}to{stroke-dasharray:80;stroke-dashoffset:0}}" +
  "@media (prefers-reduced-motion:reduce){@keyframes vs-empty-rise{from{opacity:0}}@keyframes vs-empty-pop{from{opacity:0}}@keyframes vs-empty-draw{from{opacity:1}}}"

const rise = "animate-[vs-empty-rise_calc(560ms*var(--vs-speed,1)*var(--vs-flourish,1))_var(--ease-spring)_backwards] motion-reduce:animate-none"

function Empty({ className, ...props }: React.ComponentProps<typeof EmptyRoot>) {
  return (
    <>
      <style href="vs-empty" precedence="default">
        {keyframes}
      </style>
      <EmptyRoot
        className={withClass("transition-opacity duration-[calc(240ms*var(--vs-speed,1))] ease-house data-starting-style:opacity-0 motion-reduce:transition-none", className)}
        {...props}
      />
    </>
  )
}

const EmptyHeader = EmptyHeaderPart

function EmptyMedia({ className, ...props }: React.ComponentProps<typeof EmptyMediaPart>) {
  return (
    <EmptyMediaPart
      className={withClass(cn("animate-[vs-empty-pop_calc(560ms*var(--vs-speed,1)*var(--vs-flourish,1))_var(--ease-pop)_backwards]",
        "[&_svg_*]:animate-[vs-empty-draw_calc(720ms*var(--vs-speed,1)*var(--vs-flourish,1))_var(--ease-house)_backwards] [&_svg_*]:[animation-delay:calc(160ms*var(--vs-speed,1)*var(--vs-flourish,1))]",
        "[&>img]:animate-[vs-empty-pop_calc(560ms*var(--vs-speed,1)*var(--vs-flourish,1))_var(--ease-pop)_backwards] [&>img]:[animation-delay:calc((min(sibling-index(),6)-1)*70ms*var(--vs-speed,1)*var(--vs-flourish,1))]",
        "motion-reduce:animate-none motion-reduce:[&_svg_*]:animate-none motion-reduce:[&>img]:animate-none"), className)}
      {...props}
    />
  )
}

function EmptyTitle({ className, ...props }: React.ComponentProps<typeof EmptyTitlePart>) {
  return <EmptyTitlePart className={withClass(cn(rise, "[animation-delay:calc(110ms*var(--vs-speed,1)*var(--vs-flourish,1))]"), className)} {...props} />
}

function EmptyDescription({ className, ...props }: React.ComponentProps<typeof EmptyDescriptionPart>) {
  return <EmptyDescriptionPart className={withClass(cn(rise, "[animation-delay:calc(170ms*var(--vs-speed,1)*var(--vs-flourish,1))]"), className)} {...props} />
}

function EmptyContent({ className, ...props }: React.ComponentProps<typeof EmptyContentPart>) {
  return (
    <EmptyContentPart
      className={withClass(cn("*:animate-[vs-empty-rise_calc(560ms*var(--vs-speed,1)*var(--vs-flourish,1))_var(--ease-spring)_backwards]",
        "*:[animation-delay:calc((230ms+(min(sibling-index(),6)-1)*60ms)*var(--vs-speed,1)*var(--vs-flourish,1))]",
        "motion-reduce:*:animate-none"), className)}
      {...props}
    />
  )
}

export { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle }
