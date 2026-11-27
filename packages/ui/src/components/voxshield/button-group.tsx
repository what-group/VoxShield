"use client"

export * from "@workspace/ui/components/voxshield/primitives/button-group"

import * as React from "react"

import {
  ButtonGroup as ButtonGroupPrimitive,
  ButtonGroupSeparator as ButtonGroupSeparatorPrimitive,
  ButtonGroupText as ButtonGroupTextPrimitive,
} from "@workspace/ui/components/voxshield/primitives/button-group"
import { Speed, type SpeedProps } from "@workspace/ui/lib/voxshield"
import { cn } from "@workspace/ui/lib/utils"

function withClass<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

function ButtonGroup({ speed, className, ...props }: React.ComponentProps<typeof ButtonGroupPrimitive> & SpeedProps) {
  return (
    <Speed speed={speed}>
      <ButtonGroupPrimitive
        className={withClass(
          cn(
            "flex w-fit items-stretch",
            "has-[>[data-slot=button-group]]:gap-[var(--button-group-gap,0.5rem)]",
            "[&>*]:focus-visible:z-10 [&>*:hover]:z-[5]",
            "data-[orientation=horizontal]:[&>*:not([data-slot=button-group]):not(:first-child)]:-ms-px",
            "data-[orientation=horizontal]:[&>*:not([data-slot=button-group]):not(:first-child)]:rounded-s-none",
            "data-[orientation=horizontal]:[&>*:not([data-slot=button-group]):not(:last-child)]:rounded-e-none",
            "data-[orientation=vertical]:flex-col data-[orientation=vertical]:[&>*:not([data-slot=button-group])]:w-auto!",
            "data-[orientation=vertical]:[&>*:not([data-slot=button-group]):not(:first-child)]:-mt-px",
            "data-[orientation=vertical]:[&>*:not([data-slot=button-group]):not(:first-child)]:rounded-t-none",
            "data-[orientation=vertical]:[&>*:not([data-slot=button-group]):not(:last-child)]:rounded-b-none",
            "[&>[data-slot=button]:active]:scale-[calc(1-0.025*var(--vs-flourish,1))]!",
            "*:data-[slot=input]:flex-1 *:data-[slot=native-select]:min-w-0",
          ),
          className,
        )}
        {...props}
      />
    </Speed>
  )
}

function ButtonGroupText({ className, ...props }: React.ComponentProps<typeof ButtonGroupTextPrimitive>) {
  return (
    <ButtonGroupTextPrimitive
      className={withClass(
        cn(
          "flex shrink-0 items-center gap-[var(--button-group-gap,0.375rem)] rounded-[var(--button-group-radius,9px)] bg-[var(--button-group-face,var(--muted))] px-[var(--button-group-inset-x,0.75rem)] text-[length:var(--button-group-font,13px)] leading-none font-medium whitespace-nowrap text-[color:var(--button-group-ink,var(--muted-foreground))]",
          "shadow-[inset_0_0_0_1px_rgb(0_0_0/0.06)] dark:shadow-[inset_0_0_0_1px_rgb(255_255_255/0.06)]",
          "[&_svg]:pointer-events-none [&_svg]:shrink-0",
        ),
        className,
      )}
      {...props}
    />
  )
}

function ButtonGroupSeparator({ className, ...props }: React.ComponentProps<typeof ButtonGroupSeparatorPrimitive>) {
  return (
    <ButtonGroupSeparatorPrimitive
      className={withClass(
        cn(
          "bg-[var(--button-group-line,var(--border))]",
          "data-[orientation=vertical]:my-2 data-[orientation=vertical]:w-px data-[orientation=horizontal]:mx-2 data-[orientation=horizontal]:h-px",
        ),
        className,
      )}
      {...props}
    />
  )
}

export { ButtonGroup, ButtonGroupSeparator, ButtonGroupText }
