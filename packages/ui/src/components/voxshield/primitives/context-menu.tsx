"use client"

import {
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

import { cn } from "@workspace/ui/lib/utils"

function withClass<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

export * from "@workspace/ui/components/voxshield/primitives/menu"

const contextMenuMotion = cn(
  "data-starting-style:[translate:0_0] data-starting-style:scale-[calc(0.95-0.35*var(--vs-flourish,1))] data-starting-style:blur-[calc(8px*var(--vs-flourish,1))]",
  "data-ending-style:scale-[0.94]",
  "motion-reduce:data-starting-style:scale-100 motion-reduce:data-starting-style:blur-none motion-reduce:data-ending-style:scale-100",
)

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
