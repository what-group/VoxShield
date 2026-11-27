"use client"

export * from "@workspace/ui/components/voxshield/primitives/menubar"

import {
  Menubar as MenubarRoot,
  MenuTrigger as MenuTriggerPart,
} from "@workspace/ui/components/voxshield/primitives/menubar"
import * as React from "react"

import { MenuContentDefaults } from "@workspace/ui/components/voxshield/menu"
import { withClass } from "@workspace/ui/lib/class-name"
import { cn } from "@workspace/ui/lib/utils"
import { Speed, type SpeedProps } from "@workspace/ui/lib/voxshield"

const menubarTheme = "[--menu-surface:var(--menubar-surface)] [--menu-ink:var(--menubar-ink)] [--menu-highlight:var(--menubar-highlight)] [--menu-danger:var(--menubar-danger)] [--menu-radius:var(--menubar-radius)] [--menu-item-radius:var(--menubar-item-radius)]"

const contentDefaults = { align: "start", sideOffset: 6, className: menubarTheme } as const

function Menubar({
  speed,
  className,
  ...props
}: React.ComponentProps<typeof MenubarRoot> & SpeedProps) {
  return (
    <Speed speed={speed}>
      <MenuContentDefaults value={contentDefaults}>
        <MenubarRoot
          className={withClass(
            cn(
              "flex items-center gap-[var(--menubar-gap,0.125rem)] data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch",
              "before:rounded-[var(--menubar-item-radius,8px)] before:bg-[var(--menubar-highlight,var(--accent))]",
              "data-disabled:opacity-50",
            ),
            className,
          )}
          {...props}
        />
      </MenuContentDefaults>
    </Speed>
  )
}

function MenuTrigger({
  className,
  ...props
}: React.ComponentProps<typeof MenuTriggerPart>) {
  return (
    <MenuTriggerPart
      className={withClass(
        cn(
          "inline-flex h-[var(--menubar-height,1.75rem)] shrink-0 cursor-default items-center justify-center gap-1.5 rounded-[var(--menubar-item-radius,8px)] px-2.5 text-[13px] leading-none font-medium whitespace-nowrap text-[color:var(--menubar-ink,var(--foreground))] outline-none select-none [&_svg]:size-4 [&_svg]:shrink-0",
          "hover:text-[color:var(--menubar-ink,var(--accent-foreground))] data-open:text-[color:var(--menubar-ink,var(--accent-foreground))]",
          "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          "aria-disabled:pointer-events-none aria-disabled:opacity-40 data-disabled:pointer-events-none data-disabled:opacity-40",
        ),
        className,
      )}
      {...props}
    />
  )
}

export {
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuContextTrigger,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuItemIcon,
  MenuItemIndicator,
  MenuItems,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuShortcut,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  type MenuData,
} from "@workspace/ui/components/voxshield/menu"
export { Menubar, MenuTrigger }
