"use client"

import { Separator as SeparatorPart } from "@ui-sdk/react/separator"
import * as React from "react"

import { cn } from "@workspace/ui/lib/utils"

export * from "@ui-sdk/react/separator"

function withClass<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

const keyframes =
  "@keyframes vs-separator-x{from{scale:0 1}}@keyframes vs-separator-y{from{scale:1 0}}@keyframes vs-separator-label{from{opacity:0;scale:0.9;filter:blur(4px)}}"

function Separator({ className, ...props }: React.ComponentProps<typeof SeparatorPart>) {
  return (
    <>
      <style href="vs-separator" precedence="default">
        {keyframes}
      </style>
      <SeparatorPart
        className={withClass(
          cn(
            "origin-center motion-reduce:animate-none! animate-[vs-separator-x_calc(720ms*var(--vs-speed,1)*var(--vs-flourish,1))_var(--ease-spring)_backwards]",
            "data-[orientation=vertical]:origin-top data-[orientation=vertical]:animate-[vs-separator-y_calc(640ms*var(--vs-speed,1)*var(--vs-flourish,1))_var(--ease-spring)_backwards]",
            "has-[+[data-slot=separator-label]]:origin-right [[data-slot=separator-label]+&]:origin-left",
            "[animation-delay:calc((min(sibling-index(),10)-1)*calc(40ms*var(--vs-speed,1))*var(--vs-flourish,1))]",
            "motion-reduce:animate-none!",
          ),
          className,
        )}
        {...props}
      />
    </>
  )
}

function SeparatorLabel({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="separator-label"
      className={cn(
        "motion-reduce:animate-none! animate-[vs-separator-label_calc(420ms*var(--vs-speed,1)*var(--vs-flourish,1))_var(--ease-house)_calc(320ms*var(--vs-speed,1)*var(--vs-flourish,1))_backwards]",
        "motion-reduce:animate-none!",
        className,
      )}
      {...props}
    />
  )
}

export { Separator, SeparatorLabel }
