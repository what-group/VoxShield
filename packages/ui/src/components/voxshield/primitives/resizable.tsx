"use client"

import {
  ResizableHandle as ResizableHandlePart,
  ResizablePanel as ResizablePanelPart,
} from "@ui-sdk/react/resizable"
import * as React from "react"

import { cn } from "@workspace/ui/lib/utils"

function withClass<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

export * from "@ui-sdk/react/resizable"

function ResizablePanel({ className, ...props }: React.ComponentProps<typeof ResizablePanelPart>) {
  return (
    <ResizablePanelPart
      className={withClass(
        cn(
          "transition-[flex-basis,flex-grow] duration-[calc(460ms*var(--vs-speed,1))] ease-spring",
          "in-data-dragging:transition-none motion-reduce:transition-none!",
        ),
        className,
      )}
      {...props}
    />
  )
}

function ResizableHandle({ className, ...props }: React.ComponentProps<typeof ResizableHandlePart>) {
  return (
    <ResizableHandlePart
      className={withClass(
        cn(
          "group/vs-handle",
          "after:pointer-events-none after:opacity-0 after:[scale:var(--vs-line-x,1)_var(--vs-line-y,1)]",
          "data-[orientation=horizontal]:[--vs-line-y:calc(1-var(--vs-flourish,1))] data-[orientation=vertical]:[--vs-line-x:calc(1-var(--vs-flourish,1))]",
          "data-hovering:after:opacity-100 data-dragging:after:opacity-100 focus-visible:after:opacity-100",
          "data-[orientation=horizontal]:data-hovering:[--vs-line-y:1] data-[orientation=horizontal]:data-dragging:[--vs-line-y:1] data-[orientation=horizontal]:focus-visible:[--vs-line-y:1]",
          "data-[orientation=vertical]:data-hovering:[--vs-line-x:1] data-[orientation=vertical]:data-dragging:[--vs-line-x:1] data-[orientation=vertical]:focus-visible:[--vs-line-x:1]",
          "after:[transition:scale_calc(520ms*var(--vs-speed,1))_var(--ease-spring),opacity_calc(160ms*var(--vs-speed,1))_var(--ease-house)]",
          "not-data-hovering:not-data-dragging:after:[transition:scale_calc(260ms*var(--vs-speed,1))_var(--ease-house),opacity_calc(260ms*var(--vs-speed,1))_var(--ease-house)]",
          "data-disabled:after:hidden motion-reduce:after:[transition:none]!",
        ),
        className,
      )}
      {...props}
    />
  )
}

function ResizableGrip({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="resizable-grip"
      aria-hidden
      className={cn(
        "relative isolate before:absolute before:inset-0 before:-z-10",
        "before:[transition:top_calc(420ms*var(--vs-speed,1))_var(--ease-spring),bottom_calc(420ms*var(--vs-speed,1))_var(--ease-spring),left_calc(420ms*var(--vs-speed,1))_var(--ease-spring),right_calc(420ms*var(--vs-speed,1))_var(--ease-spring)]",
        "group-data-[orientation=horizontal]/vs-handle:group-data-hovering/vs-handle:group-not-data-dragging/vs-handle:before:-inset-y-[calc(0.25rem*var(--vs-flourish,1))]",
        "group-data-[orientation=horizontal]/vs-handle:group-data-dragging/vs-handle:before:-inset-y-[calc(0.75rem*var(--vs-flourish,1))]",
        "group-data-[orientation=vertical]/vs-handle:group-data-hovering/vs-handle:group-not-data-dragging/vs-handle:before:-inset-x-[calc(0.25rem*var(--vs-flourish,1))]",
        "group-data-[orientation=vertical]/vs-handle:group-data-dragging/vs-handle:before:-inset-x-[calc(0.75rem*var(--vs-flourish,1))]",
        "motion-reduce:before:[transition:none]!",
        className,
      )}
      {...props}
    />
  )
}

export { ResizableGrip, ResizableHandle, ResizablePanel }
