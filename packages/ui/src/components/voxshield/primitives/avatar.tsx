"use client"

import { Avatar as AvatarRoot, AvatarImage as AvatarImagePart } from "@ui-sdk/react/avatar"
import * as React from "react"

import { cn } from "@workspace/ui/lib/utils"

function withClass<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

export * from "@ui-sdk/react/avatar"

function Avatar({ className, ...props }: React.ComponentProps<typeof AvatarRoot>) {
  return (
    <AvatarRoot
      className={withClass(
        cn(
          "[transition:translate_calc(460ms*var(--vs-speed,1))_var(--ease-spring),scale_calc(220ms*var(--vs-speed,1))_var(--ease-pop)] [&:is(button,a)]:active:scale-[calc(1-0.08*var(--vs-flourish,1))]",
          "motion-reduce:transition-none!",
        ),
        className,
      )}
      {...props}
    />
  )
}

function AvatarImage({ className, ...props }: React.ComponentProps<typeof AvatarImagePart>) {
  return (
    <AvatarImagePart
      className={withClass(
        cn(
          "[transition:opacity_calc(420ms*var(--vs-speed,1))_var(--ease-house),filter_calc(560ms*var(--vs-speed,1))_var(--ease-house),scale_calc(680ms*var(--vs-speed,1))_var(--ease-spring)]",
          "not-data-[loading-status=loaded]:scale-[calc(1+0.25*var(--vs-flourish,1))] not-data-[loading-status=loaded]:blur-[calc(10px*var(--vs-flourish,1))]",
          "starting:scale-[calc(1+0.25*var(--vs-flourish,1))] starting:opacity-0 starting:blur-[calc(10px*var(--vs-flourish,1))]",
          "motion-reduce:transition-none!",
        ),
        className,
      )}
      {...props}
    />
  )
}

function AvatarGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="avatar-group"
      className={cn(
        "isolate flex items-center *:relative",
        "[&>*:is(:hover,[data-hovered])]:z-10 [&>*:is(:hover,[data-hovered])]:-translate-y-[calc(0.25rem*var(--vs-flourish,1))]",
        "[&>*:is(:hover,[data-hovered])~*]:translate-x-[calc(0.375rem*var(--vs-flourish,1))] [&>*:has(~*:is(:hover,[data-hovered]))]:-translate-x-[calc(0.375rem*var(--vs-flourish,1))]",
        className,
      )}
      {...props}
    />
  )
}

function AvatarGroupCount({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="avatar-group-count"
      className={cn("transition-[translate] duration-[calc(460ms*var(--vs-speed,1))] ease-spring motion-reduce:transition-none!", className)}
      {...props}
    />
  )
}

export { Avatar, AvatarGroup, AvatarGroupCount, AvatarImage }
