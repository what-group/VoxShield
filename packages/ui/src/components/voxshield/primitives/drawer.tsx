"use client"

import {
  DrawerClose as DrawerClosePart,
  DrawerContent as DrawerContentPart,
  DrawerTrigger as DrawerTriggerPart,
} from "@ui-sdk/react/drawer"
import * as React from "react"

import { withClass } from "@workspace/ui/lib/class-name"
import { cascadeChildren, cascadeKeyframes } from "@workspace/ui/lib/styles"
import { cn } from "@workspace/ui/lib/utils"

export * from "@ui-sdk/react/drawer"

const press =
  "transition-[scale] duration-[calc(200ms*var(--vs-speed,1))] ease-pop not-data-disabled:not-data-pending:active:scale-[calc(1-0.04*var(--vs-flourish,1))] motion-reduce:transition-none!"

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
            cascadeChildren,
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
