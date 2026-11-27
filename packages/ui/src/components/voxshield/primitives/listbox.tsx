"use client"

import {
  Listbox as ListboxPart,
  ListboxItem as ListboxItemPart,
  ListboxItemIndicator as ListboxItemIndicatorPart,
  type ListboxProps,
} from "@ui-sdk/react/listbox"
import * as React from "react"

import { cn } from "@workspace/ui/lib/utils"

function withClass<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

export * from "@ui-sdk/react/listbox"

const keyframes = "@keyframes vs-pop-in{from{scale:0.6}}"

function Listbox<T = string, Multiple extends boolean | undefined = false>({
  className,
  ...props
}: ListboxProps<T, Multiple>) {
  const [ready, setReady] = React.useState(false)
  React.useEffect(() => {
    const timer = setTimeout(() => setReady(true), 150)
    return () => clearTimeout(timer)
  }, [])
  return (
    <>
      <style href="vs-listbox-pop" precedence="default">
        {keyframes}
      </style>
      <ListboxPart<T, Multiple>
        {...({
          ...props,
          "data-vs-ready": ready || undefined,
          className: withClass(
            cn(
              "group/vs-lb relative isolate [anchor-scope:--vs-hl]",
              "before:pointer-events-none before:absolute before:-z-10 before:hidden before:bg-[color-mix(in_oklch,currentColor_9%,transparent)]",
              "before:[position-anchor:--vs-hl] before:top-[anchor(top)] before:right-[anchor(right)] before:bottom-[anchor(bottom)] before:left-[anchor(left)]",
              "before:[transition:top_calc(260ms*var(--vs-speed,1))_var(--ease-spring),right_calc(260ms*var(--vs-speed,1))_var(--ease-spring),bottom_calc(260ms*var(--vs-speed,1))_var(--ease-spring),left_calc(260ms*var(--vs-speed,1))_var(--ease-spring),opacity_calc(150ms*var(--vs-speed,1))_var(--ease-house)]",
              "has-[[data-slot=listbox-item]:hover]:before:block focus-within:has-[[data-highlighted]]:before:block starting:before:opacity-0",
              "motion-reduce:before:[transition:none]!",
            ),
            className,
          ),
        } as ListboxProps<T, Multiple>)}
      />
    </>
  )
}

function ListboxItem<T = string>({ className, ...props }: React.ComponentProps<typeof ListboxItemPart<T>>) {
  return (
    <ListboxItemPart<T>
      className={withClass(
        cn(
          "hover:[anchor-name:--vs-hl] data-highlighted:[anchor-name:--vs-hl]",
          "group-has-[[data-slot=listbox-item]:hover]/vs-lb:data-highlighted:not-hover:[anchor-name:none]",
        ),
        className,
      )}
      {...props}
    />
  )
}

function ListboxItemIndicator({ className, ...props }: React.ComponentProps<typeof ListboxItemIndicatorPart>) {
  return (
    <ListboxItemIndicatorPart
      className={withClass(
        cn(
          "[&_:is(path,polyline)]:[stroke-dasharray:24] [&_:is(path,polyline)]:[stroke-dashoffset:24]",
          "[&_:is(path,polyline)]:transition-[stroke-dashoffset] [&_:is(path,polyline)]:duration-[calc(260ms*var(--vs-speed,1)*var(--vs-flourish,1))] [&_:is(path,polyline)]:ease-house",
          "data-selected:[&_:is(path,polyline)]:[stroke-dashoffset:0] data-selected:[&_:is(path,polyline)]:delay-[calc(75ms*var(--vs-speed,1)*var(--vs-flourish,1))]",
          "data-selected:[&_:is(path,polyline)]:starting:[stroke-dashoffset:24]",
          "motion-reduce:animate-none! group-data-vs-ready/vs-lb:data-selected:[animation:vs-pop-in_calc(380ms*var(--vs-speed,1)*var(--vs-flourish,1))_var(--ease-pop)]",
          "motion-reduce:[&_:is(path,polyline)]:transition-none motion-reduce:animate-none!",
        ),
        className,
      )}
      {...props}
    />
  )
}

export { Listbox, ListboxItem, ListboxItemIndicator }
