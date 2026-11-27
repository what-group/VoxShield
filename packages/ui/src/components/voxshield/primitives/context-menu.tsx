"use client"

import {
  contextMenuMotion,
  Menu,
  MenuCheckboxItem,
  MenuContent as MenuContentPart,
  MenuContextTrigger,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuItemIcon,
  MenuItemIndicator,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuShortcut,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
} from "@workspace/ui/components/voxshield/primitives/menu"
import * as React from "react"

import { withClass } from "@workspace/ui/lib/class-name"

export * from "@workspace/ui/components/voxshield/primitives/menu"

function ContextMenuContent<Payload = unknown>({
  className,
  ...props
}: React.ComponentProps<typeof MenuContentPart<Payload>>) {
  return <MenuContentPart<Payload> className={withClass(contextMenuMotion, className)} {...props} />
}

export {
  Menu as ContextMenu,
  MenuCheckboxItem as ContextMenuCheckboxItem,
  ContextMenuContent,
  MenuGroup as ContextMenuGroup,
  MenuGroupLabel as ContextMenuGroupLabel,
  MenuItem as ContextMenuItem,
  MenuItemIcon as ContextMenuItemIcon,
  MenuItemIndicator as ContextMenuItemIndicator,
  contextMenuMotion,
  MenuRadioGroup as ContextMenuRadioGroup,
  MenuRadioItem as ContextMenuRadioItem,
  MenuSeparator as ContextMenuSeparator,
  MenuShortcut as ContextMenuShortcut,
  MenuSub as ContextMenuSub,
  MenuSubContent as ContextMenuSubContent,
  MenuSubTrigger as ContextMenuSubTrigger,
  MenuContextTrigger as ContextMenuTrigger,
}
