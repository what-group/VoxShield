"use client"

import { Menubar as MenubarPart } from "@ui-sdk/react/menubar"
import * as React from "react"

import { MenuTrigger as MenuTriggerBase } from "@workspace/ui/components/voxshield/primitives/menu"
import { withClass } from "@workspace/ui/lib/class-name"
import { cn } from "@workspace/ui/lib/utils"

export * from "@workspace/ui/components/voxshield/primitives/menu"
export * from "@ui-sdk/react/menubar"

function Menubar({ className, ...props }: React.ComponentProps<typeof MenubarPart>) {
  return (
    <MenubarPart
      className={withClass(
        cn(
          "relative isolate [anchor-scope:--vs-bar]",
          "before:pointer-events-none before:absolute before:-z-10 before:hidden before:bg-[color-mix(in_oklch,currentColor_9%,transparent)]",
          "before:[position-anchor:--vs-bar] before:top-[anchor(top)] before:right-[anchor(right)] before:bottom-[anchor(bottom)] before:left-[anchor(left)]",
          "before:[transition:top_calc(300ms*var(--vs-speed,1))_var(--ease-spring),right_calc(300ms*var(--vs-speed,1))_var(--ease-spring),bottom_calc(300ms*var(--vs-speed,1))_var(--ease-spring),left_calc(300ms*var(--vs-speed,1))_var(--ease-spring),opacity_calc(150ms*var(--vs-speed,1))_var(--ease-house)]",
          "has-[>[data-slot=menu-trigger]:hover,>[data-slot=menu-trigger][data-open],>[data-slot=menu-trigger]:focus-visible]:before:block starting:before:opacity-0",
          "motion-reduce:before:[transition:none]!",
        ),
        className,
      )}
      {...props}
    />
  )
}

function MenuTrigger({ className, ...props }: React.ComponentProps<typeof MenuTriggerBase>) {
  return (
    <MenuTriggerBase
      className={withClass("hover:[anchor-name:--vs-bar] focus-visible:[anchor-name:--vs-bar] data-open:[anchor-name:--vs-bar]", className)}
      {...props}
    />
  )
}

export { Menubar, MenuTrigger }
