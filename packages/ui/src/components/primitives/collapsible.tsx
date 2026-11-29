"use client"

import { CollapsiblePanel as CollapsiblePanelPart } from "@ui-sdk/react/collapsible"
import * as React from "react"

import { withClass } from "@workspace/ui/lib/class-name"
import { cn } from "@workspace/ui/lib/utils"

export * from "@ui-sdk/react/collapsible"

function CollapsiblePanel({ className, ...props }: React.ComponentProps<typeof CollapsiblePanelPart>) {
  return (
    <CollapsiblePanelPart
      className={withClass(
        cn(
          "h-(--collapsible-panel-height) overflow-hidden",
          "transition-[height] duration-[calc(380ms*var(--vs-speed,1))] ease-house",
          "data-starting-style:h-0 data-ending-style:h-0 data-ending-style:duration-[calc(260ms*var(--vs-speed,1))]",
          "*:transition-[opacity,translate,filter] *:duration-[calc(420ms*var(--vs-speed,1))] *:ease-spring",
          "*:[transition-delay:calc((min(sibling-index(),10)-1)*calc(32ms*var(--vs-speed,1)*var(--vs-flourish,1))+calc(40ms*var(--vs-speed,1)*var(--vs-flourish,1)))]",
          "data-starting-style:*:translate-y-[calc(0.5rem*var(--vs-flourish,1))] data-starting-style:*:opacity-0 data-starting-style:*:blur-[calc(4px*var(--vs-flourish,1))] data-starting-style:*:transition-none",
          "data-ending-style:*:opacity-0 data-ending-style:*:blur-[calc(4px*var(--vs-flourish,1))] data-ending-style:*:duration-[calc(150ms*var(--vs-speed,1))] data-ending-style:*:ease-house data-ending-style:*:[transition-delay:0ms]",
          "motion-reduce:transition-none! motion-reduce:*:transition-none",
        ),
        className,
      )}
      {...props}
    />
  )
}

export { CollapsiblePanel }
