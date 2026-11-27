"use client"

export * from "@workspace/ui/components/voxshield/primitives/context-menu"

import * as React from "react"

import {
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuContentDefaults,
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
} from "@workspace/ui/components/voxshield/menu"
import { contextMenuMotion } from "@workspace/ui/components/voxshield/primitives/context-menu"
import { withClass } from "@workspace/ui/lib/class-name"

const contextTheme = "[--menu-surface:var(--context-menu-face,var(--popover))] [--menu-ink:var(--context-menu-ink,var(--popover-foreground))] [--menu-highlight:var(--context-menu-accent,var(--accent))] [--menu-danger:var(--context-menu-danger,var(--destructive))] [--menu-radius:var(--context-menu-radius,14px)] [--menu-item-radius:var(--context-menu-item-radius,8px)] [--menu-row-height:var(--context-menu-row-height,2rem)]"

const contentDefaults = { sideOffset: 2, className: contextTheme }

function ContextMenu(props: React.ComponentProps<typeof Menu>) {
  return (
    <MenuContentDefaults value={contentDefaults}>
      <Menu {...props} />
    </MenuContentDefaults>
  )
}

function ContextMenuContent<Payload = unknown>({ className, ...props }: React.ComponentProps<typeof MenuContent<Payload>>) {
  return <MenuContent<Payload> className={withClass(contextMenuMotion, className)} {...props} />
}

export {
  ContextMenu,
  MenuCheckboxItem as ContextMenuCheckboxItem,
  ContextMenuContent,
  MenuGroup as ContextMenuGroup,
  MenuGroupLabel as ContextMenuGroupLabel,
  MenuItem as ContextMenuItem,
  MenuItemIcon as ContextMenuItemIcon,
  MenuItemIndicator as ContextMenuItemIndicator,
  MenuItems as ContextMenuItems,
  MenuRadioGroup as ContextMenuRadioGroup,
  MenuRadioItem as ContextMenuRadioItem,
  MenuSeparator as ContextMenuSeparator,
  MenuShortcut as ContextMenuShortcut,
  MenuSub as ContextMenuSub,
  MenuSubContent as ContextMenuSubContent,
  MenuSubTrigger as ContextMenuSubTrigger,
  MenuContextTrigger as ContextMenuTrigger,
}
