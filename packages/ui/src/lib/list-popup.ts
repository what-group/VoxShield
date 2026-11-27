import { highlightAnchor, popupExit, sheetStill } from "@workspace/ui/lib/styles"
import { cn } from "@workspace/ui/lib/utils"

export const listPress =
  "transition-[scale,color,background-color,opacity] duration-[calc(200ms*var(--vs-speed,1))] ease-pop active:scale-[calc(1-0.1*var(--vs-flourish,1))] motion-reduce:transition-none!"

export const listPopup = cn(
  "group/vs-content origin-(--transform-origin) transition-[opacity,scale,translate,filter] duration-[calc(380ms*var(--vs-speed,1))] ease-spring",
  "data-starting-style:scale-[calc(0.95-0.09*var(--vs-flourish,1))] data-starting-style:opacity-0 data-starting-style:blur-[calc(6px*var(--vs-flourish,1))]",
  "data-[side=bottom]:data-starting-style:-translate-y-2 data-[side=top]:data-starting-style:translate-y-2",
  "data-[side=left]:data-starting-style:translate-x-2 data-[side=right]:data-starting-style:-translate-x-2",
  sheetStill,
  popupExit,
  "motion-reduce:transition-none!",
)

export const listHighlight = cn(
  "relative isolate [anchor-scope:--vs-hl]",
  "before:pointer-events-none before:absolute before:-z-10 before:bg-[color-mix(in_oklch,currentColor_9%,transparent)] before:opacity-0",
  highlightAnchor,
  "before:transition-[top,right,bottom,left,opacity] before:duration-[calc(260ms*var(--vs-speed,1))] before:ease-spring",
  "has-[[data-highlighted]]:before:opacity-100",
  "motion-reduce:before:transition-none!",
)

export const listRow = cn(
  "transition-[opacity,translate,filter] duration-[calc(420ms*var(--vs-speed,1)*var(--vs-flourish,1))] ease-spring [transition-delay:calc((min(sibling-index(),10)-1)*calc(32ms*var(--vs-speed,1))*var(--vs-flourish,1))]",
  "group-data-starting-style/vs-content:translate-y-[calc(0.5rem*var(--vs-flourish,1))] group-data-starting-style/vs-content:opacity-0 group-data-starting-style/vs-content:blur-[calc(4px*var(--vs-flourish,1))]",
  "group-data-ending-style/vs-content:[transition-delay:0ms]",
  "group-data-starting-style/vs-content:transition-none",
  "data-highlighted:[anchor-name:--vs-hl]",
  "motion-reduce:transition-none!",
)

export const listTrigger = cn(
  listPress,
  "[&_svg]:transition-[rotate] [&_svg]:duration-[calc(420ms*var(--vs-speed,1))] [&_svg]:ease-spring data-open:[&_svg]:rotate-180 motion-reduce:[&_svg]:transition-none",
)

export const listClear = cn(
  listPress,
  "duration-[calc(360ms*var(--vs-speed,1))] starting:scale-[calc(1-0.5*var(--vs-flourish,1))] starting:opacity-0",
)
