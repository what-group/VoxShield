"use client"

import {
  AutocompleteClear as AutocompleteClearPart,
  AutocompleteContent as AutocompleteContentPart,
  AutocompleteItem as AutocompleteItemPart,
  AutocompleteList as AutocompleteListPart,
  AutocompleteTrigger as AutocompleteTriggerPart,
} from "@ui-sdk/react/autocomplete"
import * as React from "react"

import { cn } from "@workspace/ui/lib/utils"

function withClass<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

export * from "@ui-sdk/react/autocomplete"

const press =
  "transition-[scale,color,background-color,opacity] duration-[calc(200ms*var(--vs-speed,1))] ease-pop active:scale-[calc(1-0.1*var(--vs-flourish,1))] motion-reduce:transition-none!"

function AutocompleteContent({ className, ...props }: React.ComponentProps<typeof AutocompleteContentPart>) {
  return (
    <AutocompleteContentPart
      className={withClass(
        cn(
          "group/vs-content origin-(--transform-origin) transition-[opacity,scale,translate,filter] duration-[calc(380ms*var(--vs-speed,1))] ease-spring",
          "data-starting-style:scale-[calc(0.95-0.09*var(--vs-flourish,1))] data-starting-style:opacity-0 data-starting-style:blur-[calc(6px*var(--vs-flourish,1))]",
          "data-[side=bottom]:data-starting-style:-translate-y-2 data-[side=top]:data-starting-style:translate-y-2",
          "data-[side=left]:data-starting-style:translate-x-2 data-[side=right]:data-starting-style:-translate-x-2",
          "data-[presentation=sheet]:data-starting-style:scale-100 data-[presentation=sheet]:data-starting-style:blur-none data-[presentation=sheet]:data-starting-style:translate-none data-[presentation=sheet]:data-ending-style:scale-100 data-[presentation=sheet]:data-ending-style:blur-none data-[presentation=sheet]:data-ending-style:translate-none",
          "data-ending-style:scale-[0.96] data-ending-style:opacity-0 data-ending-style:blur-[calc(2px*var(--vs-flourish,1))] data-ending-style:duration-[calc(150ms*var(--vs-speed,1))] data-ending-style:ease-house",
          "motion-reduce:transition-none!",
        ),
        className,
      )}
      {...props}
    />
  )
}

function AutocompleteList({ className, ...props }: React.ComponentProps<typeof AutocompleteListPart>) {
  return (
    <AutocompleteListPart
      className={withClass(
        cn(
          "relative isolate [anchor-scope:--vs-hl]",
          "before:pointer-events-none before:absolute before:-z-10 before:bg-[color-mix(in_oklch,currentColor_9%,transparent)] before:opacity-0",
          "before:[position-anchor:--vs-hl] before:top-[anchor(top)] before:right-[anchor(right)] before:bottom-[anchor(bottom)] before:left-[anchor(left)]",
          "before:transition-[top,right,bottom,left,opacity] before:duration-[calc(260ms*var(--vs-speed,1))] before:ease-spring",
          "has-[[data-highlighted]]:before:opacity-100",
          "motion-reduce:before:transition-none!",
        ),
        className,
      )}
      {...props}
    />
  )
}

function AutocompleteItem({ className, ...props }: React.ComponentProps<typeof AutocompleteItemPart>) {
  return (
    <AutocompleteItemPart
      className={withClass(
        cn(
          "transition-[opacity,translate,filter] duration-[calc(420ms*var(--vs-speed,1)*var(--vs-flourish,1))] ease-spring [transition-delay:calc((min(sibling-index(),10)-1)*calc(32ms*var(--vs-speed,1))*var(--vs-flourish,1))]",
          "group-data-starting-style/vs-content:translate-y-[calc(0.5rem*var(--vs-flourish,1))] group-data-starting-style/vs-content:opacity-0 group-data-starting-style/vs-content:blur-[calc(4px*var(--vs-flourish,1))]",
          "group-data-ending-style/vs-content:[transition-delay:0ms]",
          "group-data-starting-style/vs-content:transition-none",
          "data-highlighted:[anchor-name:--vs-hl]",
          "motion-reduce:transition-none!",
        ),
        className,
      )}
      {...props}
    />
  )
}

function AutocompleteTrigger({ className, ...props }: React.ComponentProps<typeof AutocompleteTriggerPart>) {
  return (
    <AutocompleteTriggerPart
      className={withClass(
        cn(
          press,
          "[&_svg]:transition-[rotate] [&_svg]:duration-[calc(420ms*var(--vs-speed,1))] [&_svg]:ease-spring data-open:[&_svg]:rotate-180 motion-reduce:[&_svg]:transition-none",
        ),
        className,
      )}
      {...props}
    />
  )
}

function AutocompleteClear({ className, ...props }: React.ComponentProps<typeof AutocompleteClearPart>) {
  return (
    <AutocompleteClearPart
      className={withClass(
        cn(
          press, "duration-[calc(360ms*var(--vs-speed,1))] starting:scale-[calc(1-0.5*var(--vs-flourish,1))] starting:opacity-0",
        ),
        className,
      )}
      {...props}
    />
  )
}

export { AutocompleteClear, AutocompleteContent, AutocompleteItem, AutocompleteList, AutocompleteTrigger }
