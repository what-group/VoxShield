"use client"

import {
  DrawerClose as DrawerClosePart,
  DrawerContent as DrawerContentPart,
  DrawerTrigger as DrawerTriggerPart,
} from "@ui-sdk/react/drawer"
import * as React from "react"

import { cn } from "@workspace/ui/lib/utils"

function withClass<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

export * from "@ui-sdk/react/drawer"

const press =
  "transition-[scale] duration-[calc(200ms*var(--vs-speed,1))] ease-pop not-data-disabled:not-data-pending:active:scale-[calc(1-0.04*var(--vs-flourish,1))] motion-reduce:transition-none!"

const cascadeKeyframes = "@keyframes vs-cascade{from{opacity:0;translate:0 8px;filter:blur(4px)}}@media (prefers-reduced-motion:reduce){@keyframes vs-cascade{from{opacity:0}}}"

function DrawerTrigger({ className, ...props }: React.ComponentProps<typeof DrawerTriggerPart>) {
  return <DrawerTriggerPart className={withClass(press, className)} {...props} />
}

function DrawerClose({ className, ...props }: React.ComponentProps<typeof DrawerClosePart>) {
  return <DrawerClosePart className={withClass(press, className)} {...props} />
}

function DrawerContent({ className, ...props }: React.ComponentProps<typeof DrawerContentPart>) {
  return (
    <>
      <style href="vs-cascade" precedence="default">
        {cascadeKeyframes}
      </style>
      <DrawerContentPart
        className={withClass(
          cn(
            "[&>*:not([data-slot$=-close],[data-slot$=-arrow])]:animate-[vs-cascade_calc(420ms*var(--vs-speed,1)*var(--vs-flourish,1))_var(--ease-spring)_backwards]",
            "[&>*:not([data-slot$=-close],[data-slot$=-arrow])]:[animation-delay:calc((calc(60ms*var(--vs-speed,1))+(min(sibling-index(),10)-1)*calc(40ms*var(--vs-speed,1)))*var(--vs-flourish,1))]",
            "[--vs-sheet-progress:var(--drawer-progress,1)] *:opacity-[calc(0.55+var(--vs-sheet-progress,1)*0.45)]",
            "motion-reduce:[&>*]:animate-none",
          ),
          className,
        )}
        {...props}
      />
    </>
  )
}

export { DrawerClose, DrawerContent, DrawerTrigger }
