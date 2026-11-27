"use client"

import { createParts } from "@ui-sdk/react/primitive"
import * as React from "react"

import { marker } from "@workspace/ui/components/voxshield/core/marker-core"
import { cn } from "@workspace/ui/lib/utils"

const { Root: MarkerRoot, Icon: MarkerIconPart, Content: MarkerContentPart } = createParts(marker, {
  root: "div",
  icon: "span",
  content: "span",
})

function withClass<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

const keyframes =
  "@keyframes vs-marker-in{from{opacity:0;translate:0 6px;filter:blur(4px)}}" +
  "@keyframes vs-marker-pop{from{opacity:0;scale:0.5}}" +
  "@keyframes vs-marker-line{from{scale:0 1}}" +
  "@keyframes vs-marker-sweep{from{background-position:100% 0}to{background-position:0 0}}"

function Marker({ className, ...props }: React.ComponentProps<typeof MarkerRoot>) {
  return (
    <>
      <style href="vs-marker" precedence="default">
        {keyframes}
      </style>
      <MarkerRoot
        className={withClass(
          cn(
            "data-[variant=separator]:before:origin-right data-[variant=separator]:after:origin-left",
            "rtl:data-[variant=separator]:before:origin-left rtl:data-[variant=separator]:after:origin-right",
            "data-[variant=separator]:before:animate-[vs-marker-line_calc(700ms*var(--vs-speed,1)*var(--vs-flourish,1))_var(--ease-spring)_backwards]",
            "data-[variant=separator]:after:animate-[vs-marker-line_calc(700ms*var(--vs-speed,1)*var(--vs-flourish,1))_var(--ease-spring)_backwards]",
            "data-[variant=border]:after:origin-left rtl:data-[variant=border]:after:origin-right",
            "data-[variant=border]:after:animate-[vs-marker-line_calc(820ms*var(--vs-speed,1)*var(--vs-flourish,1))_var(--ease-house)_backwards]",
            "motion-reduce:before:animate-none! motion-reduce:after:animate-none!",
          ),
          className,
        )}
        {...props}
      />
    </>
  )
}

function MarkerIcon({ className, ...props }: React.ComponentProps<typeof MarkerIconPart>) {
  return (
    <MarkerIconPart
      className={withClass(
        cn(
          "inline-flex",
          "not-data-pending:animate-[vs-marker-pop_calc(460ms*var(--vs-speed,1)*var(--vs-flourish,1))_var(--ease-pop)_calc(60ms*var(--vs-speed,1)*var(--vs-flourish,1))_backwards]",
          "motion-reduce:animate-none!",
        ),
        className,
      )}
      {...props}
    />
  )
}

function MarkerContent({ className, ...props }: React.ComponentProps<typeof MarkerContentPart>) {
  return (
    <MarkerContentPart
      className={withClass(
        cn(
          "not-data-pending:animate-[vs-marker-in_calc(480ms*var(--vs-speed,1)*var(--vs-flourish,1))_var(--ease-spring)_backwards]",
          "data-pending:bg-[linear-gradient(90deg,currentColor_0_32%,color-mix(in_oklch,currentColor_15%,transparent)_50%,currentColor_68%_100%)]",
          "data-pending:bg-size-[300%_100%] data-pending:bg-clip-text data-pending:[-webkit-text-fill-color:transparent]",
          "data-pending:animate-[vs-marker-sweep_calc(1800ms*var(--vs-speed,1))_var(--ease-house)_infinite]",
          "rtl:data-pending:[animation-direction:reverse]",
          "motion-reduce:animate-none! motion-reduce:data-pending:bg-none! motion-reduce:data-pending:[-webkit-text-fill-color:currentColor]!",
        ),
        className,
      )}
      {...props}
    />
  )
}

export { Marker, MarkerContent, MarkerIcon }
